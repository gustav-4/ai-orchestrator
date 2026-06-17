let failureCount = 0;
let lastFailureTime = null;
let circuitOpen = false;

const FAILURE_THRESHOLD = 3;
const COOLDOWN_MS = 30000; // 30 Sekunden

function recordFailure() {
  failureCount++;
  lastFailureTime = Date.now();

  if (failureCount >= FAILURE_THRESHOLD) {
    circuitOpen = true;
  }
}

function recordSuccess() {
  failureCount = 0;
  circuitOpen = false;
  lastFailureTime = null;
}

function isCircuitOpen() {
  if (!circuitOpen) return false;

  const now = Date.now();

  if (lastFailureTime && now - lastFailureTime > COOLDOWN_MS) {
    failureCount = 0;
    circuitOpen = false;
    lastFailureTime = null;
    return false;
  }

  return true;
}

function getCircuitState() {
  return {
    failureCount,
    circuitOpen,
    lastFailureTime,
    cooldownMs: COOLDOWN_MS
  };
}

export {
  recordFailure,
  recordSuccess,
  isCircuitOpen,
  getCircuitState
};