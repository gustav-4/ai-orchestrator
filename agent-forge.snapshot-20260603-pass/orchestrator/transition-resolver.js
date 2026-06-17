export const RESOLVER_VERSION = "1.0.0";

import { loadPolicy } from "../policy/engine/policy-loader.js";
import { evaluatePolicy } from "../policy/engine/policy-evaluator.js";
import { buildDecisionRecord } from "../policy/engine/decision-record-builder.js";
import { writeDecisionRecord } from "../policy/engine/decision-record-writer.js";
import {
  assertValidState
} from "./states.js";

/**
 * Explicit deterministic state mapping.
 * fromState + event + decision → nextState
 */

function mapNextState({ fromState, event, decision }) {
  // BLOCK and RETRY remain in same state
  if (decision === "BLOCK_TRANSITION") {
    return fromState;
  }

  if (decision === "RETRY_TRANSITION") {
    return fromState;
  }

  // ALLOW and FAIL require explicit mapping
  if (decision === "ALLOW_TRANSITION" || decision === "FAIL_TRANSITION") {
    const mapping = {
      GENERATION_RUNNING: {
        STAGE_SUCCEEDED: "GENERATION_COMPLETED",
        STAGE_FAILED: "GENERATION_FAILED"
      }
    };

    const stateMapping = mapping[fromState];

    if (!stateMapping) {
      throw new Error(
        `No state mapping defined for fromState: ${fromState}`
      );
    }

    const nextState = stateMapping[event];

    if (!nextState) {
      throw new Error(
        `No state mapping defined for event '${event}' in state '${fromState}'`
      );
    }

    return nextState;
  }

  throw new Error(`Unknown policy decision effect: ${decision}`);
}

/**
 * Policy-driven transition resolver.
 * Deterministic.
 * No implicit defaults.
 */
export function resolveTransition({
  runId,
  correlationId,
  stage,
  fromState,
  event,
  context,
  inputSnapshotRef
}) {
  // Validate incoming state
  assertValidState(fromState);

  const policyBundle = loadPolicy("transition-policy.v1.json");

  const policyDecision = evaluatePolicy({
    policyBundle,
    context
  });

  const decisionRecord = buildDecisionRecord({
    runId,
    correlationId,
    stage,
    fromState,
    event,
    context,
    inputSnapshotRef,
    policyDecision
  });

  writeDecisionRecord(decisionRecord);

  const transitionAllowed =
    policyDecision.decision === "ALLOW_TRANSITION";

  const nextState = mapNextState({
    fromState,
    event,
    decision: policyDecision.decision
  });

  // Validate outgoing state
  assertValidState(nextState);

  return {
    transitionAllowed,
    nextState,
    transitionReason: policyDecision.reason,
    policyDecisionRecordId: decisionRecord.recordId
  };
}