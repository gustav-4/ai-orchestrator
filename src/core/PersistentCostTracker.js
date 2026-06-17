import fs from "fs";
import path from "path";
import COST_CONFIG from "../config/cost.config.js";

const DATA_DIR = path.resolve("data");
const STATE_FILE = path.join(DATA_DIR, "cost-state.json");

function getTodayDateString() {
  const now = new Date();
  return now.toISOString().split("T")[0];
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadState() {
  ensureDataDir();

  if (!fs.existsSync(STATE_FILE)) {
    return {
      date: getTodayDateString(),
      totalInputTokens: 0,
      totalOutputTokens: 0,
      totalCostUsd: 0
    };
  }

  const raw = fs.readFileSync(STATE_FILE, "utf-8");
  const parsed = JSON.parse(raw);

  if (parsed.date !== getTodayDateString()) {
    return {
      date: getTodayDateString(),
      totalInputTokens: 0,
      totalOutputTokens: 0,
      totalCostUsd: 0
    };
  }

  return parsed;
}

function saveState(state) {
  ensureDataDir();
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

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

  const state = loadState();

  state.totalInputTokens += usage.input_tokens || 0;
  state.totalOutputTokens += usage.output_tokens || 0;

  const callCost = calculateCost(model, usage);
  state.totalCostUsd += callCost;

  if (
    COST_CONFIG.hardStopOnLimit &&
    state.totalCostUsd >= COST_CONFIG.dailyBudgetUsd
  ) {
    saveState(state);
    throw new Error(
      `DAILY BUDGET EXCEEDED: $${state.totalCostUsd.toFixed(4)} / $${COST_CONFIG.dailyBudgetUsd}`
    );
  }

  saveState(state);
}

function getCostSummary() {
  const state = loadState();
  return {
    date: state.date,
    totalInputTokens: state.totalInputTokens,
    totalOutputTokens: state.totalOutputTokens,
    totalCostUsd: Number(state.totalCostUsd.toFixed(6)),
    dailyBudgetUsd: COST_CONFIG.dailyBudgetUsd
  };
}

export {
  recordUsage,
  getCostSummary
};