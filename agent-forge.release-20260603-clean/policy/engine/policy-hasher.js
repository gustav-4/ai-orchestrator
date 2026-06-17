import crypto from "crypto";

/**
 * Canonical JSON stringify (stable key order)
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

export function hashPolicy(policyObject) {
  const canonical = canonicalize(policyObject);

  return crypto
    .createHash("sha256")
    .update(canonical)
    .digest("hex");
}