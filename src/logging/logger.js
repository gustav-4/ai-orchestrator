function logInfo(event, data = {}) {
  const logEntry = {
    level: "INFO",
    timestamp: new Date().toISOString(),
    event,
    ...data
  };

  console.log(JSON.stringify(logEntry, null, 2));
}

function logError(event, data = {}) {
  const logEntry = {
    level: "ERROR",
    timestamp: new Date().toISOString(),
    event,
    ...data
  };

  console.error(JSON.stringify(logEntry, null, 2));
}

export {
  logInfo,
  logError
};