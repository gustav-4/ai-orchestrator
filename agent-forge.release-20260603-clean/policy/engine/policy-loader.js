import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { hashPolicy } from "./policy-hasher.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function loadPolicy(fileName) {
  const policyPath = path.join(
    __dirname,
    "..",
    "policies",
    fileName
  );

  if (!fs.existsSync(policyPath)) {
    throw new Error(`Policy file not found: ${fileName}`);
  }

  const raw = fs.readFileSync(policyPath, "utf-8");
  const policy = JSON.parse(raw);

  validatePolicyStructure(policy);

  const policyHash = hashPolicy(policy);

  return {
    policy,
    policyId: policy.policyId,
    policyVersion: policy.policyVersion,
    policyHash
  };
}

function validatePolicyStructure(policy) {
  if (!policy.policyId || typeof policy.policyId !== "string") {
    throw new Error("Invalid policy: policyId missing or invalid.");
  }

  if (!policy.policyVersion || typeof policy.policyVersion !== "string") {
    throw new Error("Invalid policy: policyVersion missing or invalid.");
  }

  if (!Array.isArray(policy.rules)) {
    throw new Error("Invalid policy: rules must be an array.");
  }

  if (!policy.defaultEffect || typeof policy.defaultEffect !== "string") {
    throw new Error("Invalid policy: defaultEffect missing or invalid.");
  }
}