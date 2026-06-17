import { loadSchema } from "../lib/loadSchema.js";
import { validateAgainstSchema, ValidationError } from "../lib/validate.js";
import { buildSpecificationPrompt } from "../prompts/specificationPrompt.js";

export const agentId = "specification";

const inputSchema = loadSchema("schemas/specification-input.schema.json");
const outputSchema = loadSchema("schemas/specification-output.schema.json");

export function validateInput(data) {
  // ✅ Only validate defined schema properties
  const schemaInput = {
    userInput: data.userInput
  };

  return validateAgainstSchema(inputSchema, schemaInput);
}

export function validateOutput(data) {
  return validateAgainstSchema(outputSchema, data);
}

function detectAppType(text) {
  const lower = text.toLowerCase();
  if (lower.includes("web") || lower.includes("frontend")) return "web";
  if (lower.includes("api") || lower.includes("backend")) return "api";
  if (lower.includes("cli")) return "cli";
  return "generic";
}

function deriveSpecification(userInput) {
  const trimmed = userInput.trim();
  const lines = trimmed.split("\n").map((line) => line.trim()).filter(Boolean);
  const scope = lines[0] || trimmed;

  return {
    scope,
    functional_requirements: [trimmed],
    non_functional_requirements: [
      "Output must be deterministic and testable."
    ],
    constraints: [
      "Do not invent unspecified technologies."
    ],
    explicit_unknowns: [],
    assumptions_detected: []
  };
}

export function run(input) {
  const inputCheck = validateInput(input);
  if (!inputCheck.valid) {
    throw new ValidationError("Invalid specification agent input.", inputCheck.errors);
  }

  buildSpecificationPrompt({ userInput: input.userInput });

  const baseSpec = deriveSpecification(input.userInput);
  const appType = detectAppType(input.userInput);

  const nonFunctional = [...baseSpec.non_functional_requirements];
  const constraints = [...baseSpec.constraints];

  // ✅ research is optional and safe
  const research = input.research || {};

  if (research.recommendedPackages?.length) {
    for (const pkg of research.recommendedPackages) {
      nonFunctional.push(`Use ${pkg.name} version ${pkg.version}.`);
    }
  }

  if (research.securityGuidelines?.length) {
    for (const rule of research.securityGuidelines) {
      constraints.push(rule);
    }
  }

  if (appType === "web") {
    constraints.push("Follow OWASP security guidelines.");
  }

  if (appType === "api") {
    constraints.push("Implement input validation and rate limiting.");
  }

  const output = {
    ...baseSpec,
    non_functional_requirements: nonFunctional,
    constraints: constraints
  };

  const outputCheck = validateOutput(output);
  if (!outputCheck.valid) {
    throw new ValidationError("Invalid specification agent output.", outputCheck.errors);
  }

  return output;
}