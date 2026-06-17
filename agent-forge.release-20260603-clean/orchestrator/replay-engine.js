import fs from "fs";
import path from "path";
import crypto from "crypto";
import { loadExecutionState } from "../lib/execution-state.js";
import { loadRunSnapshot } from "./run-snapshot.js";
import { assertValidState, STATES } from "./states.js";
import { loadPolicy } from "../policy/engine/policy-loader.js";
import { RESOLVER_VERSION } from "./transition-resolver.js";

/**
 * E2 – Replay Engine with Drift Detection
 * Read-only.
 * No mutation.
 */

const DECISION_DIR = path.resolve(".audit", "decision-records");

function sha256(input) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

function computeStateModelHash() {
  return sha256(JSON.stringify(STATES));
}

function computeCodeFingerprint() {
  const files = [
    "policy/policies/transition-policy.v1.json",
    "orchestrator/states.js",
    "orchestrator/transition-resolver.js",
    "policy/engine/decision-record-builder.js"
  ];

  const combined = files
    .map((file) => {
      if (!fs.existsSync(file)) return "";
      return fs.readFileSync(file, "utf-8");
    })
    .join("\n");

  return sha256(combined);
}

function loadDecisionRecordsForRun(runId) {
  if (!fs.existsSync(DECISION_DIR)) {
    return [];
  }

  const files = fs.readdirSync(DECISION_DIR);

  const records = [];

  for (const file of files) {
    if (!file.endsWith(".json")) continue;

    const fullPath = path.join(DECISION_DIR, file);
    const raw = fs.readFileSync(fullPath, "utf-8");
    const parsed = JSON.parse(raw);

    if (parsed.runId === runId) {
      records.push(parsed);
    }
  }

  records.sort((a, b) => {
    return new Date(a.createdAt || a.timestamp) - new Date(b.createdAt || b.timestamp);
  });

  return records;
}

function resolveRecordedTargetState(record) {
  if (record.nextState || record.toState) {
    return record.nextState || record.toState;
  }

  const decision = record.policyDecision && record.policyDecision.decision;

  if (decision === "BLOCK_TRANSITION" || decision === "RETRY_TRANSITION") {
    return record.fromState;
  }

  if (record.fromState === "GENERATION_RUNNING" && record.event === "STAGE_SUCCEEDED") {
    return "GENERATION_COMPLETED";
  }

  if (record.fromState === "GENERATION_RUNNING" && record.event === "STAGE_FAILED") {
    return "GENERATION_FAILED";
  }

  throw new Error("Unable to reconstruct target state from decision record.");
}

export function replayExecution(
  runId,
  { strictDriftCheck = false } = {}
) {
  if (!runId || typeof runId !== "string") {
    throw new Error("Invalid runId");
  }

  const decisionRecords = loadDecisionRecordsForRun(runId);

  if (decisionRecords.length === 0) {
    throw new Error(`No decision records found for runId: ${runId}`);
  }

  // Reconstruct state
  const firstRecord = decisionRecords[0];

  let reconstructedState = firstRecord.fromState;

  assertValidState(reconstructedState);

  for (const record of decisionRecords) {
    if (record.fromState !== reconstructedState) {
      throw new Error(
        `Replay integrity error: expected fromState ${reconstructedState} but got ${record.fromState}`
      );
    }

    const targetState = resolveRecordedTargetState(record);

    assertValidState(targetState);

    reconstructedState = targetState;
  }

  const persisted = loadExecutionState(runId);

  const integrityValid =
    reconstructedState === persisted.currentState;

  // Drift detection
  const snapshot = loadRunSnapshot(runId);

  const currentPolicyHash = loadPolicy("transition-policy.v1.json").policyHash;
  const currentStateModelHash = computeStateModelHash();
  const currentCodeFingerprint = computeCodeFingerprint();

  const drift = {
    policyHashChanged:
      snapshot.policyHash !== currentPolicyHash,

    stateModelChanged:
      snapshot.stateModelHash !== currentStateModelHash,

    resolverVersionChanged:
      snapshot.resolverVersion !== RESOLVER_VERSION,

    codeFingerprintChanged:
      snapshot.codeFingerprint !== currentCodeFingerprint
  };

  const driftDetected =
    drift.policyHashChanged ||
    drift.stateModelChanged ||
    drift.resolverVersionChanged ||
    drift.codeFingerprintChanged;

  if (strictDriftCheck && driftDetected) {
    throw new Error("DriftDetectedError: environment mismatch detected");
  }

  return {
    reconstructedFinalState: reconstructedState,
    persistedFinalState: persisted.currentState,
    decisionCount: decisionRecords.length,
    integrityValid,
    drift
  };
}