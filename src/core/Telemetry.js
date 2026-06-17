let totalRequests = 0;
let totalSuccess = 0;
let totalFailures = 0;
let totalLatencyMs = 0;

function recordRequest() {
  totalRequests++;
}

function recordSuccess(latencyMs) {
  totalSuccess++;
  totalLatencyMs += latencyMs;
}

function recordFailure() {
  totalFailures++;
}

function getTelemetrySnapshot() {
  const avgLatency =
    totalSuccess > 0
      ? Math.round(totalLatencyMs / totalSuccess)
      : 0;

  const errorRate =
    totalRequests > 0
      ? Number((totalFailures / totalRequests).toFixed(4))
      : 0;

  const successRate =
    totalRequests > 0
      ? Number((totalSuccess / totalRequests).toFixed(4))
      : 0;

  return {
    totalRequests,
    totalSuccess,
    totalFailures,
    avgLatencyMs: avgLatency,
    successRate,
    errorRate
  };
}

export {
  recordRequest,
  recordSuccess,
  recordFailure,
  getTelemetrySnapshot
};