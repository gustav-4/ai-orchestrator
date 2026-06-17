import { executeStructuredRequest } from "../core/ModelAdapter.js";

async function generateSpecification(userInput) {

  const jsonSchema = {
    type: "object",
    properties: {
      scope: { type: "string" },
      functional_requirements: {
        type: "array",
        items: { type: "string" }
      },
      non_functional_requirements: {
        type: "array",
        items: { type: "string" }
      },
      constraints: {
        type: "array",
        items: { type: "string" }
      },
      explicit_unknowns: {
        type: "array",
        items: { type: "string" }
      },
      assumptions_detected: {
        type: "array",
        items: { type: "string" }
      }
    },
    required: [
      "scope",
      "functional_requirements",
      "non_functional_requirements",
      "constraints",
      "explicit_unknowns",
      "assumptions_detected"
    ],
    additionalProperties: false
  };

  const systemPrompt = `
You are a strict specification extractor.

Rules:
- Do NOT invent technologies.
- Do NOT assume frameworks.
- If something is unclear, put it in explicit_unknowns.
- If you must infer something, list it in assumptions_detected.
- Only extract what is logically derivable from the text.
- Return only valid JSON.
`;

  const userPrompt = userInput;

  const result = await executeStructuredRequest({
    systemPrompt,
    userPrompt,
    jsonSchema,
    phaseName: "specification"
  });

  return result;
}

export {
  generateSpecification
};