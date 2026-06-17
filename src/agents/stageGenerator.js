import { executeStructuredRequest } from "../core/ModelAdapter.js";

async function generateStages(taskGraph) {

  if (!taskGraph || !taskGraph.tasks || !taskGraph.project_scope) {
    throw new Error("Ungültiger TaskGraph übergeben.");
  }

  const jsonSchema = {
    type: "object",
    properties: {
      project_scope: { type: "string" },
      stages: {
        type: "array",
        items: {
          type: "object",
          properties: {
            stage_id: { type: "string" },
            related_task: { type: "string" },
            atomic_steps: {
              type: "array",
              items: { type: "string" }
            },
            validation_plan: {
              type: "array",
              items: { type: "string" }
            }
          },
          required: [
            "stage_id",
            "related_task",
            "atomic_steps",
            "validation_plan"
          ],
          additionalProperties: false
        }
      }
    },
    required: ["project_scope", "stages"],
    additionalProperties: false
  };

  const systemPrompt = `
You are a strict build-stage decomposer.

Rules:
- Do NOT invent technologies.
- Do NOT assume frameworks.
- Decompose each task into atomic implementation steps.
- Each atomic step must represent one minimal, testable change.
- Provide a validation_plan for each stage.
- Only use information logically derivable from the task description.
- Return only valid JSON.
`;

  const userPrompt = `
Project Scope:
${taskGraph.project_scope}

Tasks:
${JSON.stringify(taskGraph.tasks, null, 2)}
`;

  const result = await executeStructuredRequest({
    systemPrompt,
    userPrompt,
    jsonSchema,
    phaseName: "stages"
  });

  return result;
}

export {
  generateStages
};