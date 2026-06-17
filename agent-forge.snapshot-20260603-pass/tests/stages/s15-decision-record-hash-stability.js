import assert from "assert";
import { buildDecisionRecord } from "../../policy/engine/decision-record-builder.js";

function fixedId() {
  return "11111111-1111-1111-1111-111111111111";
}

function fixedClock() {
  return "2026-06-01T00:00:00.000Z";
}

const baseInput = {
  runId: "run-1",
  correlationId: "corr-1",
  stage: "GENERATION",
  fromState: "GENERATION_RUNNING",
  event: "STAGE_SUCCEEDED",
  context: {
    a: 1,
    b: 2
  },
  inputSnapshotRef: "audit://snapshot/1",
  policyDecision: {
    decision: "ALLOW_TRANSITION",
    policyId: "transition-policy",
    policyVersion: "1.0.0",
    policyHash: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    matchedRuleId: "rule-1",
    reason: "ok",
    evaluatorVersion: "1.0.0",
    predicateRegistryVersion: "1.0.0",
    predicateResults: []
  }
};

export default function runStage() {
  try {
    const record1 = buildDecisionRecord(baseInput, {
      idGenerator: fixedId,
      clock: fixedClock
    });

    const record2 = buildDecisionRecord(baseInput, {
      idGenerator: fixedId,
      clock: fixedClock
    });

    assert.strictEqual(record1.contextHash, record2.contextHash);
    assert.strictEqual(record1.recordHash, record2.recordHash);

    const record3 = buildDecisionRecord(baseInput, {
      idGenerator: () => "22222222-2222-2222-2222-222222222222",
      clock: fixedClock
    });

    assert.strictEqual(record1.contextHash, record3.contextHash);
    assert.notStrictEqual(record1.recordHash, record3.recordHash);

    const record4 = buildDecisionRecord(baseInput, {
      idGenerator: fixedId,
      clock: () => "2026-06-02T00:00:00.000Z"
    });

    assert.strictEqual(record1.contextHash, record4.contextHash);
    assert.notStrictEqual(record1.recordHash, record4.recordHash);

    return true;
  } catch {
    return false;
  }
}
