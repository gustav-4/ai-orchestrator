import crypto from "crypto";

function createHash(data) {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(data))
    .digest("hex");
}

function verifyHashConsistency(previousHash, currentData) {
  const currentHash = createHash(currentData);

  return {
    valid: previousHash !== currentHash,
    currentHash
  };
}

export {
  createHash,
  verifyHashConsistency
};