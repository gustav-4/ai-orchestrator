import crypto from "crypto";

export function createDecisionRecord({
  fromState,
  event,
  transitionId,
  toState
}) {
  const payload = {
    timestamp: new Date().toISOString(),
    fromState,
    event,
    transitionId,
    toState
  };

  const decisionHash = crypto
    .createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex");

  return {
    ...payload,
    decisionHash
  };
}