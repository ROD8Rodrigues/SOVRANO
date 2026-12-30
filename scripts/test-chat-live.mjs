import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test, { before } from 'node:test';

const base = process.env.SOVRANO_TEST_URL;
const username = process.env.SOVRANO_TEST_USERNAME;
const password = process.env.SOVRANO_TEST_PASSWORD;
const model = process.env.SOVRANO_TEST_OLLAMA_MODEL || 'qwen3:1.7b';

assert(
  base && username && password,
  'Set SOVRANO_TEST_URL, SOVRANO_TEST_USERNAME and SOVRANO_TEST_PASSWORD for a disposable test instance.'
);

let token;
async function request(path, body, signal = AbortSignal.timeout(180_000)) {
  const response = await fetch(new URL(`/api${path}`, base), {
    method: body ? 'POST' : 'GET',
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });
  if (!response.ok) {
    assert.fail(`${path}: HTTP ${response.status}`);
  }
  return response;
}

const json = async (...args) => (await (await request(...args)).json()).data;

before(async () => {
  token = (await json('/auth/login', { username, password })).token;
  assert(token, 'The test instance must support bearer sessions.');
});

const newChat = async (selection = { model, providerType: 'ollama' }) => {
  const { id } = await json('/chat/sessions', selection);
  return `/chat/sessions/${id}`;
};

async function queue(chat, message, options = {}) {
  const id = randomUUID();
  await json(`${chat}/generations`, {
    message,
    assistantMessageId: id,
    options: { think: false },
    ...options,
  });
  return id;
}

async function readEvents(chat, id, onEvent) {
  const response = await request(`${chat}/events?generation=${id}`);
  let buffer = '';
  for await (const bytes of response.body.pipeThrough(
    new TextDecoderStream()
  )) {
    buffer += bytes;
    let end = buffer.indexOf('\n\n');
    while (end !== -1) {
      const frame = buffer.slice(0, end);
      buffer = buffer.slice(end + 2);
      end = buffer.indexOf('\n\n');
      const data = frame.split('\n').find(line => line.startsWith('data:'));
      if (!data) continue;
      const event = JSON.parse(data.slice(5));
      await onEvent?.(event);
      if (event.type === 'done' || event.type === 'error') return event;
    }
  }
  assert.fail('The chat event stream ended without a terminal event.');
}

test('Ollama streams real output and replays the committed answer', async () => {
  const chat = await newChat();
  const id = await queue(chat, 'Reply with only the word SOVRANO.');
  let deltas = '';
  const result = await readEvents(chat, id, event => {
    if (event.type === 'chunk') deltas += event.content;
  });
  assert.equal(result.type, 'done', result.error);
  assert(result.content.trim());
  assert.equal(deltas, result.content);
  const saved = (await json(chat)).messages.find(message => message.id === id);
  assert.equal(saved?.content, result.content);
  assert.equal((await readEvents(chat, id)).content, result.content);
});

test('Ollama creates a calendar event only after approval and confirms the real result', async () => {
  const chat = await newChat();
  const title = `SOVRANO audit ${randomUUID().slice(0, 8)}`;
  const start = Date.parse('2027-01-15T17:00:00Z');
  const calendar = `/calendar/events?from=${start - 1000}&to=${start + 1000}`;
  const id = await queue(
    chat,
    `Create a calendar event titled "${title}" on January 15, 2027 at 14:00 in UTC-03:00. Use the calendar tool and confirm after it succeeds.`,
    {
      tools: true,
      toolSelection: { builtinTools: ['create_calendar_event'], serverIds: [] },
    }
  );
  let toolSucceeded = false;
  const result = await readEvents(chat, id, async event => {
    if (event.type === 'chat.approval.v1') {
      assert.equal(event.toolCall.name, 'create_calendar_event');
      assert.equal(
        (await json(calendar)).some(item => item.title === title),
        false
      );
      await json(`/tools/approvals/${event.approvalId}`, { approve: true });
    } else if (event.type === 'chat.tool-result.v1') {
      assert.equal(event.status, 'succeeded', event.preview);
      toolSucceeded = true;
    } else if (event.type === 'chunk' && event.content.trim()) {
      assert(toolSucceeded, 'The answer appeared before the tool succeeded.');
    }
  });
  assert.equal(result.type, 'done', result.error);
  assert(toolSucceeded);
  assert(result.content.includes(title));
  const events = (await json(calendar)).filter(event => event.title === title);
  assert.equal(events.length, 1);
  assert.equal(events[0].startAt, start);
  assert.equal(
    (await json(chat)).messages.find(message => message.id === id)?.content,
    result.content
  );
});

test('Cancel stops a live Ollama generation without saving a completed response', async () => {
  const chat = await newChat();
  const id = await queue(
    chat,
    'Count from one to one thousand, one line per number.'
  );
  let cancelled = false;
  const result = await readEvents(chat, id, async event => {
    if (event.type === 'chunk' && !cancelled) {
      await json(`${chat}/generations/${id}/cancel`, {});
      cancelled = true;
    }
  });
  assert(cancelled);
  assert.equal(result.type, 'error');
  assert.equal(result.code, 'chat-cancelled');
  assert.equal(
    (await json(chat)).messages.some(message => message.id === id),
    false
  );
});

if (model === 'qwen3:1.7b') {
  test('A real reasoning-only Ollama turn is reported as an output limit, without an empty assistant message', async () => {
    const chat = await newChat();
    const id = await queue(chat, 'Explain how a river delta forms.', {
      options: { think: true, num_predict: 1 },
    });
    const result = await readEvents(chat, id);
    assert.equal(result.type, 'error');
    assert.equal(result.code, 'chat-output-limit');
    assert.equal(
      (await json(chat)).messages.some(message => message.id === id),
      false
    );
  });
}

test('Provider settings report missing credentials and chat never falls back to another provider', async () => {
  for (const provider of ['openai', 'huggingface']) {
    const probe = await json(`/plugins/discover/${provider}`, {
      testConnection: true,
    });
    assert.equal(probe.outcome, 'missing_credentials', probe.reason);
  }
  const chat = await newChat({
    model: 'gpt-6.2-sol',
    providerType: 'plugin',
    providerId: 'openai',
  });
  const id = await queue(chat, 'Reply with only the word SOVRANO.');
  const result = await readEvents(chat, id);
  assert.equal(result.type, 'error');
  assert.equal(result.code, 'provider-inactive');
  assert.equal(
    (await json(chat)).messages.some(message => message.id === id),
    false
  );
});

if (process.env.SOVRANO_TEST_CLAUD === '1') {
  test('SOVRANO Claud advertises its actual alias and streams an Ollama-backed answer', async () => {
    const probe = await json('/plugins/discover/sovrano-claud', {
      testConnection: true,
    });
    assert.equal(probe.outcome, 'unchanged', probe.reason);
    assert(probe.models.includes('sovrano-claud'));
    await json('/plugins/activate/sovrano-claud', {});
    const chat = await newChat({
      model: 'sovrano-claud',
      providerType: 'plugin',
      providerId: 'sovrano-claud',
    });
    const id = await queue(chat, 'Responda somente com a palavra SOVRANO.');
    let streamed = false;
    const result = await readEvents(chat, id, event => {
      if (event.type === 'chunk' && event.content.trim()) streamed = true;
    });
    assert.equal(result.type, 'done', result.error);
    assert(streamed);
    assert(result.content.trim());
    assert.equal(
      (await json(chat)).messages.find(message => message.id === id)?.content,
      result.content
    );
  });
}
