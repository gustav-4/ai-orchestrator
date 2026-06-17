import assert from "assert";
import { resolveTransition } from "../../orchestrator/transition-resolver.js";

const baseInput = {
  runId: "run-test",
  correlationId: "corr-test",
  stage: "GENERATION",
  fromState: "GENERATION_RUNNING",
  event: "STAGE_SUCCEEDED",
  context: {
    event: "STAGE_SUCCEEDED"
  },
  inputSnapshotRef: "audit://snapshot/test"
};

export default function runStage() {
  try {
    const resultAllow = resolveTransition(baseInput);

    assert.strictEqual(resultAllow.transitionAllowed, true);
    assert.strictEqual(resultAllow.nextState, "GENERATION_COMPLETED");
    assert.ok(resultAllow.policyDecisionRecordId);

    const resultBlock = resolveTransition({
      ...baseInput,
      context: {
        event: "UNKNOWN_EVENT"
      }
    });

    assert.strictEqual(resultBlock.transitionAllowed, false);
    assert.strictEqual(resultBlock.nextState, "GENERATION_RUNNING");

    const resultRetry = resolveTransition({
      ...baseInput,
      context: {
        event: "FORCE_RETRY"
      }
    });

    assert.strictEqual(resultRetry.transitionAllowed, false);
    assert.strictEqual(resultRetry.nextState, "GENERATION_RUNNING");
    assert.ok(resultRetry.policyDecisionRecordId);

    const resultFail = resolveTransition({
      ...baseInput,
      event: "STAGE_FAILED",
      context: {
        event: "STAGE_FAILED"
      }
    });

    assert.strictEqual(resultFail.transitionAllowed, false);
    assert.strictEqual(resultFail.nextState, "GENERATION_RUNNING");
    assert.ok(resultFail.policyDecisionRecordId);

    assert.throws(() => {
      resolveTransition({
        ...baseInput,
        fromState: "UNKNOWN_STATE"
      });
    });

    const resultUnknownEffect = resolveTransition({
      ...baseInput,
      context: {
        event: "FORCE_UNKNOWN_EFFECT"
      }
    });

    assert.strictEqual(resultUnknownEffect.transitionAllowed, false);
    assert.strictEqual(resultUnknownEffect.nextState, "GENERATION_RUNNING");
    assert.ok(resultUnknownEffect.policyDecisionRecordId);

    return true;
  } catch {
    return false;
  }
}
