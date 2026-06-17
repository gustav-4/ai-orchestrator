import { loadSchema } from "../lib/loadSchema.js";
import { validateAgainstSchema, ValidationError } from "../lib/validate.js";
import { buildTaskGraphPrompt } from "../prompts/taskGraphPrompt.js";

export const agentId = "taskGraph";

const inputSchema = loadSchema("schemas/taskGraph-input.schema.json");
const outputSchema = loadSchema("schemas/taskGraph-output.schema.json");

export function validateInput(data) {
  return validateAgainstSchema(inputSchema, data);
}

export function validateOutput(data) {
  return validateAgainstSchema(outputSchema, data);
}

function buildTasks(spec) {
  const tasks = [];
  let counter = 1;

  for (const requirement of spec.functional_requirements) {
    tasks.push({
      id: `T${counter}`,
      description: requirement,
      depends_on: [],
      type: "functional",
      validation_required: true
    });
    counter += 1;
  }

  for (const requirement of spec.non_functional_requirements) {
    tasks.push({
      id: `T${counter}`,
      description: requirement,
      depends_on: [],
      type: "non_functional",
      validation_required: true
    });
    counter += 1;
  }

  return tasks;
}

export function run(input) {
  const inputCheck = validateInput(input);
  if (!inputCheck.valid) {
    throw new ValidationError("Invalid task graph agent input.", inputCheck.errors);
  }

  buildTaskGraphPrompt({
    scope: input.scope,
    functionalRequirements: input.functional_requirements,
    nonFunctionalRequirements: input.non_functional_requirements
  });

  const output = {
    project_scope: input.scope,
    tasks: buildTasks(input)
  };

  const outputCheck = validateOutput(output);
  if (!outputCheck.valid) {
    throw new ValidationError("Invalid task graph agent output.", outputCheck.errors);
  }

  return output;
}
