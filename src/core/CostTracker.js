import COST_CONFIG from "../config/cost.config.js";

let totalInputTokens = 0;
let totalOutputTokens = 0;
let totalCostUsd = 0;

function calculateCost(model, usage) {
  if (!usage) return 0;

  const pricing = COST_CONFIG.pricing[model];
  if (!pricing) return 0;

  const inputCost =
    (usage.input_tokens / 1000) * pricing.input;

  const outputCost =
    (usage.output_tokens / 1000) * pricing.output;

  return inputCost + outputCost;
}

function recordUsage(model, usage) {
  if (!usage) return;

  totalInputTokens += usage.input_tokens || 0;
  totalOutputTokens += usage.output_tokens || 0;

  const callCost = calculateCost(model, usage);
  totalCostUsd += callCost;

  if (
    COST_CONFIG.hardStopOnLimit &&
    totalCostUsd >= COST_CONFIG.dailyBudgetUsd
  ) {
    throw new Error(
      `DAILY BUDGET EXCEEDED: $${totalCostUsd.toFixed(4)} / $${COST_CONFIG.dailyBudgetUsd}`
    );
  }
}

function getCostSummary() {
  return {
    totalInputTokens,
    totalOutputTokens,
    totalCostUsd: Number(totalCostUsd.toFixed(6)),
    dailyBudgetUsd: COST_CONFIG.dailyBudgetUsd
  };
}

export {
  recordUsage,
  getCostSummary
};