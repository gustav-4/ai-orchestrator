import fs from "fs";
import path from "path";
import crypto from "crypto";
import { RESOLVER_VERSION } from "./transition-resolver.js";
import { loadPolicy } from "../policy/engine/policy-loader.js";
import { STATES } from "./states.js";

/**
 * E1 – Immutable Run Snapshot
 */

const EXECUTION_DIR = path.resolve(".audit", "execution");

function ensureExecutionDir() {
  if (!fs.existsSync(EXECUTION_DIR)) {
    fs.mkdirSync(EXECUTION_DIR, { recursive: true });
  }
}

function sha256(input) {
  return crypto
    .createHash("sha256")
    .update(input)
    .digest("hex");
}

function getSnapshotPath(runId) {
  return path.join(
    EXECUTION_DIR,
    `run-snapshot.${runId}.json`
  );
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

export function createRunSnapshot(runId) {
  ensureExecutionDir();

  const snapshotPath = getSnapshotPath(runId);

  if (fs.existsSync(snapshotPath)) {
    throw new Error(
      `Run snapshot already exists for runId: ${runId}`
    );
  }

  const snapshot = {
    runId,
    createdAt: new Date().toISOString(),
    policyHash: loadPolicy("transition-policy.v1.json").policyHash,
    stateModelHash: computeStateModelHash(),
    resolverVersion: RESOLVER_VERSION,
    codeFingerprint: computeCodeFingerprint()
  };

  fs.writeFileSync(
    snapshotPath,
    JSON.stringify(snapshot, null, 2),
    "utf-8"
  );

  return snapshot;
}

export function loadRunSnapshot(runId) {
  const snapshotPath = getSnapshotPath(runId);

  if (!fs.existsSync(snapshotPath)) {
    throw new Error(
      `Run snapshot not found for runId: ${runId}`
    );
  }

  const raw = fs.readFileSync(snapshotPath, "utf-8");
  return JSON.parse(raw);
}