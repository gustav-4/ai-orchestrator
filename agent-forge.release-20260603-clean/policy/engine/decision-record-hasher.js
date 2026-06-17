import crypto from "crypto";

/**
 * Stable canonical JSON stringify.
 * Ensures deterministic key ordering.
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

/**
 * Computes recordHash.
 * IMPORTANT:
 * - recordHash field MUST be excluded from hashing.
 * - Canonicalized before hashing.
 */
export function computeDecisionRecordHash(record) {
  const { recordHash, ...withoutHash } = record;

  const canonical = canonicalize(withoutHash);

  return crypto
    .createHash("sha256")
    .update(canonical)
    .digest("hex");
}