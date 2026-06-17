import { resolveTransition } from "./transition-resolver.js";
import {
  loadExecutionState,
  persistExecutionState
} from "../lib/execution-state.js";

/**
 * B2 – Execution Controller
 *
 * Deterministic orchestration layer.
 * Resolver remains pure.
 * ExecutionState remains explicit.
 */

export function applyTransitionAndPersist({
  runId,
  correlationId,
  stage,
  event,
  context,
  inputSnapshotRef
}) {
  // 1. Load current execution state
  const currentExecutionState = loadExecutionState(runId);

  const { currentState } = currentExecutionState;

  // 2. Resolve transition
  const result = resolveTransition({
    runId,
    correlationId,
    stage,
    fromState: currentState,
    event,
    context,
    inputSnapshotRef
  });

  // 3. Persist new state
  const updatedArtifact = persistExecutionState({
    runId,
    currentState: result.nextState,
    lastEvent: event,
    lastDecisionRecordId: result.policyDecisionRecordId
  });

  return {
    transitionAllowed: result.transitionAllowed,
    previousState: currentState,
    nextState: result.nextState,
    executionState: updatedArtifact,
    transitionReason: result.transitionReason
  };
}