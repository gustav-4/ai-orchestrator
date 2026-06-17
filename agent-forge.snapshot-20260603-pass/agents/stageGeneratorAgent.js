import { loadSchema } from "../lib/loadSchema.js";
import { validateAgainstSchema, ValidationError } from "../lib/validate.js";
import { buildStageGeneratorPrompt } from "../prompts/stageGeneratorPrompt.js";

export const agentId = "stageGenerator";

const inputSchema = loadSchema("schemas/stageGenerator-input.schema.json");
const outputSchema = loadSchema("schemas/stageGenerator-output.schema.json");

export function validateInput(data) {
  return validateAgainstSchema(inputSchema, data);
}

export function validateOutput(data) {
  return validateAgainstSchema(outputSchema, data);
}

function buildStageForTask(task) {
  return {
    stage_id: `S${task.id.slice(1)}`,
    related_task: task.id,
    atomic_steps: [
      `Implement requirement: ${task.description}`,
      `Validate requirement: ${task.description}`
    ],
    validation_plan: [
      `Verify ${task.id} is implemented.`,
      `Verify ${task.id} passes validation.`
    ]
  };
}

export function run(input) {
  const inputCheck = validateInput(input);
  if (!inputCheck.valid) {
    throw new ValidationError("Invalid stage generator agent input.", inputCheck.errors);
  }

  buildStageGeneratorPrompt({
    projectScope: input.project_scope,
    tasks: input.tasks
  });

  const output = {
    project_scope: input.project_scope,
    stages: input.tasks.map(buildStageForTask)
  };

  const outputCheck = validateOutput(output);
  if (!outputCheck.valid) {
    throw new ValidationError("Invalid stage generator agent output.", outputCheck.errors);
  }

  return output;
}
