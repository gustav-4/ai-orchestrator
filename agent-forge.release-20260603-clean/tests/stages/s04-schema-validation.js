import * as specificationAgent from "../../agents/specificationAgent.js";
import * as taskGraphAgent from "../../agents/taskGraphAgent.js";
import * as stageGeneratorAgent from "../../agents/stageGeneratorAgent.js";

const validSpecificationInput = {
  userInput: "Build a deterministic agent compiler.\n- must expose agents\n- must validate JSON"
};

const invalidSpecificationInput = {
  userInput: ""
};

export default function runStage() {
  const validSpec = specificationAgent.run(validSpecificationInput);
  const validTaskGraph = taskGraphAgent.run(validSpec);
  const validStages = stageGeneratorAgent.run(validTaskGraph);

  if (!validSpec.scope || !validTaskGraph.tasks.length || !validStages.stages.length) {
    return false;
  }

  let invalidInputRejected = false;
  try {
    specificationAgent.run(invalidSpecificationInput);
  } catch (error) {
    invalidInputRejected = error.name === "ValidationError";
  }

  if (!invalidInputRejected) {
    return false;
  }

  const invalidOutput = { ...validSpec, scope: 123 };
  const outputCheck = specificationAgent.validateOutput(invalidOutput);
  return outputCheck.valid === false;
}
