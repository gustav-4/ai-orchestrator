import crypto from "crypto";
import { randomUUID } from "crypto";
import { computeDecisionRecordHash } from "./decision-record-hasher.js";
import { loadSchema } from "../../lib/loadSchema.js";
import { validate } from "../../lib/validate.js";
import path from "path";
import { fileURLToPath } from "url";

/**
 * Stable canonical JSON stringify
 */
function canonicalize(value) {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalize).join(",")}]`;
  }

  if (value && typeof value === "object") {
    const keys = Object.keys(value).sort();
    return `{${keys
      .map(key => `"${key}":${canonicalize(value[key])}`)
      .join(",")}}`;
  }

  return JSON.stringify(value);
}

function computeContextHash(context) {
  const canonical = canonicalize(context);

  return crypto
    .createHash("sha256")
    .update(canonical)
    .digest("hex");
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RECORD_SCHEMA_PATH = path.join(
  __dirname,
  "..",
  "schemas",
  "policy-decision-record.schema.json"
);

/**
 * Deterministic DecisionRecord builder.
 * Supports injected idGenerator and clock for testing.
 */
export function buildDecisionRecord(
  {
    runId,
    correlationId,
    stage,
    fromState,
    event,
    context,
    inputSnapshotRef,
    policyDecision
  },
  {
    idGenerator = () => randomUUID(),
    clock = () => new Date().toISOString()
  } = {}
) {
  const record = {
    recordType: "PolicyDecisionRecord",
    schemaVersion: "1.0.0",
    recordId: idGenerator(),
    createdAt: clock(),
    runId,
    correlationId,
    stage,
    fromState,
    event,
    contextHash: computeContextHash(context),
    inputSnapshotRef,
    policyDecision
  };

  const recordHash = computeDecisionRecordHash(record);

  record.recordHash = recordHash;

  const schema = loadSchema(RECORD_SCHEMA_PATH);
  validate(schema, record);

  return record;
}