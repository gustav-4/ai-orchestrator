import MODEL_CONFIG from "../config/model.config.js";
import { getModelConfig } from "./modelRegistry.js";

function selectModel(taskRequirements = {}) {
  const defaultModel = MODEL_CONFIG.defaultModel;

  const model = getModelConfig(defaultModel);

  if (taskRequirements.strictJson && !model.supportsStrictJson) {
    throw new Error("Selected model does not support strict JSON.");
  }

  if (taskRequirements.temperatureZero && !model.supportsTemperatureZero) {
    throw new Error("Selected model does not support temperature 0.");
  }

  if (
    taskRequirements.requiredMaxOutputTokens &&
    taskRequirements.requiredMaxOutputTokens > model.maxOutputTokens
  ) {
    throw new Error("Selected model does not support required max output tokens.");
  }

  return {
    selectedModel: defaultModel,
    reason: "Default model satisfies all deterministic capability checks."
  };
}

export {
  selectModel
};