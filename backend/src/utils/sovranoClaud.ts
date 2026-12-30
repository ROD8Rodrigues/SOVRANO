/*
 * Copyright © 2026 Christopher Chanquet — SOVRANO.
 */

export const SOVRANO_CLAUD_PLUGIN_ID = 'sovrano-claud';

export class SovranoClaudChatError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly requestId?: string
  ) {
    super(message);
  }
}

export function missingClaudKey() {
  return new SovranoClaudChatError(
    'sovrano-claud-key-missing',
    'Salve a chave local do SOVRANO Claud em Configurações → Conexões de provedores.'
  );
}

export function claudConnectionError() {
  return new SovranoClaudChatError(
    'sovrano-claud-unreachable',
    'Não foi possível conectar ao motor SOVRANO Claud. Verifique se o serviço está em execução.'
  );
}

const ENGINE_ERRORS = {
  image_not_supported:
    'O SOVRANO Claud não tem um modelo de visão configurado. Envie apenas texto em uma conversa sem imagens.',
  empty_output_length:
    'O limite de geração foi atingido antes de sair texto. Desative o raciocínio ou aumente o limite de tokens.',
  empty_output: 'O modelo não retornou texto nem ferramentas.',
  provider_stream_interrupted:
    'A conexão com o Ollama terminou antes de concluir a resposta.',
  invalid_api_key: 'Chave de API inválida.',
  model_not_found: 'O modelo público do SOVRANO Claud não foi encontrado.',
  model_not_installed: 'O modelo solicitado não está instalado no Ollama.',
  model_unavailable:
    'O modelo solicitado está indisponível. Confira o estado do Ollama e dos modelos no SOVRANO Claud.',
  provider_timeout: 'Tempo limite ao comunicar com o provedor ollama.',
  request_timeout: 'Tempo limite da requisição excedido.',
};

export function claudResponseError(
  payload: unknown,
  status: number,
  requestId?: string
): SovranoClaudChatError {
  const code = (payload as { error?: { code?: unknown } } | null)?.error?.code;
  const safeId =
    requestId && /^[a-zA-Z0-9-]{1,64}$/.test(requestId) ? requestId : undefined;
  if (
    typeof code === 'string' &&
    Object.prototype.hasOwnProperty.call(ENGINE_ERRORS, code)
  ) {
    return new SovranoClaudChatError(
      code,
      ENGINE_ERRORS[code as keyof typeof ENGINE_ERRORS],
      safeId
    );
  }
  return new SovranoClaudChatError(
    'sovrano-claud-response-error',
    status === 401
      ? ENGINE_ERRORS.invalid_api_key
      : `O motor SOVRANO Claud não concluiu a resposta (HTTP ${status}).`,
    safeId
  );
}
