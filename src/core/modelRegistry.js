const MODEL_REGISTRY = {
  "gpt-5.5-2026-04-23": {
    provider: "openai",
    supportsStrictJson: true,
    supportsTemperatureZero: true,
    maxOutputTokens: 8192,
    supportsToolCalling: true,
    version: "2026-04-23"
  }
};

function getModelConfig(modelName) {
  const model = MODEL_REGISTRY[modelName];

  if (!model) {
    throw new Error(`Model not registered: ${modelName}`);
  }

  return model;
}

function listAvailableModels() {
  return Object.keys(MODEL_REGISTRY);
}

export {
  MODEL_REGISTRY,
  getModelConfig,
  listAvailableModels
};