const MODEL_CONFIG = {
  defaultModel: "gpt-5.5-2026-04-23",

  maxOutputTokens: 2000,

  retryCount: 2,

  timeoutMs: 15000,

  deterministic: true,

  retryableStatusCodes: [408, 429, 500, 502, 503, 504],

  exponentialBackoffBaseMs: 500,

  maxBackoffMs: 4000
};

export default MODEL_CONFIG;