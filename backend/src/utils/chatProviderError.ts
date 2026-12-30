/*
 * Libre WebUI
 * Copyright (C) 2025 Kroonen AI, Inc.
 * Licensed under the Apache License, Version 2.0 (the "License");
 */

/** Messages on this boundary can be persisted and returned to the browser. */
export class ChatProviderError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly retryable = false
  ) {
    super(message);
    this.name = 'ChatProviderError';
  }
}

export function chatProviderHttpError(
  status: number,
  payload?: unknown,
  requestId?: string
): ChatProviderError {
  const error = (
    payload as { error?: { code?: unknown; param?: unknown } } | null
  )?.error;
  const reference =
    requestId && /^(?:req[_-]|request[_-])[a-zA-Z0-9_-]{1,64}$/.test(requestId)
      ? ` Request ID: ${requestId}.`
      : '';
  const make = (code: string, message: string, retryable = false) =>
    new ChatProviderError(
      code,
      `${message} (HTTP ${status}).${reference}`,
      retryable
    );
  if (status === 401 || status === 403)
    return make(
      'provider-auth',
      'The provider rejected the credential or access to this operation'
    );
  if (error?.code === 'insufficient_quota')
    return make(
      'provider-quota',
      'The provider account has insufficient quota'
    );
  if (status === 429)
    return make(
      'provider-rate-limit',
      'The provider rate limit was reached',
      true
    );
  if (error?.code === 'model_not_found' || status === 404)
    return make(
      'provider-model-or-endpoint',
      'The provider could not find the selected model or API endpoint'
    );
  if (error?.code === 'context_length_exceeded')
    return make(
      'provider-context-limit',
      'The conversation exceeds the provider context limit'
    );
  if (status === 408 || status === 504)
    return make('provider-timeout', 'The provider timed out', true);
  if (status >= 500)
    return make(
      'provider-unavailable',
      'The provider could not serve the request',
      true
    );
  const parameter = [
    'model',
    'messages',
    'input',
    'tools',
    'stream',
    'stream_options',
    'max_tokens',
    'max_completion_tokens',
    'max_output_tokens',
    'reasoning_effort',
    'temperature',
    'top_p',
  ].find(name => name === error?.param);
  return make(
    'provider-request-rejected',
    parameter
      ? `The provider rejected the request parameter "${parameter}"`
      : 'The provider rejected the chat request; check the API mode and model settings'
  );
}

export function assertChatAnswer(content: string, finishReason?: string): void {
  if (content.trim()) return;
  if (finishReason === 'length' || finishReason === 'max_tokens') {
    throw new ChatProviderError(
      'chat-output-limit',
      'The token limit was reached before the model produced text. Increase the output limit or reduce reasoning.'
    );
  }
  if (finishReason === 'content_filter') {
    throw new ChatProviderError(
      'chat-output-filtered',
      'The provider filtered the response before returning text.'
    );
  }
  throw new ChatProviderError(
    'chat-empty-response',
    'The model completed the request without returning a text answer.'
  );
}
