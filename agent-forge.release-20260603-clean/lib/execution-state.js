import fs from "fs";
import path from "path";
import { assertValidState, getStateMeta } from "../orchestrator/states.js";
import { createRunSnapshot } from "../orchestrator/run-snapshot.js";

const EXECUTION_DIR = path.resolve(".audit", "execution");

function ensureExecutionDir() {
  if (!fs.existsSync(EXECUTION_DIR)) {
    fs.mkdirSync(EXECUTION_DIR, { recursive: true });
  }
}

function getExecutionFilePath(runId) {
  if (!runId || typeof runId !== "string") {
    throw new Error("Invalid runId");
  }

  return path.join(
    EXECUTION_DIR,
    `execution-state.${runId}.json`
  );
}

export function initializeExecutionState(runId, initialState) {
  assertValidState(initialState);

  const meta = getStateMeta(initialState);

  if (meta.terminal) {
    throw new Error(
      `Cannot initialize with terminal state: ${initialState}`
    );
  }

  ensureExecutionDir();

  const filePath = getExecutionFilePath(runId);

  if (fs.existsSync(filePath)) {
    throw new Error(
      `Execution state already exists for runId: ${runId}`
    );
  }

  const artifact = {
    runId,
    currentState: initialState,
    lastEvent: null,
    lastDecisionRecordId: null,
    updatedAt: new Date().toISOString()
  };

  fs.writeFileSync(
    filePath,
    JSON.stringify(artifact, null, 2),
    "utf-8"
  );

  // Create immutable snapshot
  createRunSnapshot(runId);

  return artifact;
}

export function loadExecutionState(runId) {
  const filePath = getExecutionFilePath(runId);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Execution state not found for runId: ${runId}`);
  }

  const raw = fs.readFileSync(filePath, "utf-8");
  const artifact = JSON.parse(raw);

  assertValidState(artifact.currentState);

  return artifact;
}

export function persistExecutionState({
  runId,
  currentState,
  lastEvent,
  lastDecisionRecordId
}) {
  assertValidState(currentState);
  ensureExecutionDir();

  const filePath = getExecutionFilePath(runId);

  const artifact = {
    runId,
    currentState,
    lastEvent: lastEvent ?? null,
    lastDecisionRecordId: lastDecisionRecordId ?? null,
    updatedAt: new Date().toISOString()
  };

  fs.writeFileSync(
    filePath,
    JSON.stringify(artifact, null, 2),
    "utf-8"
  );

  return artifact;
}
