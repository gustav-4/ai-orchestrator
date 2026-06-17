import MODEL_CONFIG from "../config/model.config.js";
import { getCostSummary } from "./PersistentCostTracker.js";
import COST_CONFIG from "../config/cost.config.js";

/*
  Grobe Token-Schätzung:
  ~4 Zeichen ≈ 1 Token (konservativ)
*/
function estimateTokensFromString(str) {
  if (!str) return 0;
  return Math.ceil(str.length / 4);
}

function validatePromptSize(systemPrompt, userPrompt) {

  const combined = `${systemPrompt || ""}\n${userPrompt || ""}`;
  const estimatedTokens = estimateTokensFromString(combined);

  const maxAllowed = 4000; // Sicherheitslimit

  if (estimatedTokens > maxAllowed) {
    throw new Error(
      `PROMPT TOO LARGE: estimated ${estimatedTokens} tokens (limit ${maxAllowed})`
    );
  }

  return estimatedTokens;
}

function validateBudgetPreCheck(estimatedInputTokens, modelName) {

  const pricing = COST_CONFIG.pricing[modelName];
  if (!pricing) return;

  const estimatedInputCost =
    (estimatedInputTokens / 1000) * pricing.input;

  const current = getCostSummary();

  const projectedTotal =
    current.totalCostUsd + estimatedInputCost;

  if (
    COST_CONFIG.hardStopOnLimit &&
    projectedTotal >= COST_CONFIG.dailyBudgetUsd
  ) {
    throw new Error(
      `BUDGET PRE-CHECK FAILED: projected $${projectedTotal.toFixed(4)} exceeds $${COST_CONFIG.dailyBudgetUsd}`
    );
  }
}

export {
  validatePromptSize,
  validateBudgetPreCheck
};