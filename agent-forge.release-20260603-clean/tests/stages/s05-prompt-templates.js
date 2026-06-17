import { buildSpecificationPrompt } from "../../prompts/specificationPrompt.js";
import { buildTaskGraphPrompt } from "../../prompts/taskGraphPrompt.js";
import { buildStageGeneratorPrompt } from "../../prompts/stageGeneratorPrompt.js";

function isDeterministic(generator, input) {
  const first = generator(input);
  const second = generator(input);
  return first === second && first.length > 0;
}

export default function runStage() {
  const specificationInput = { userInput: "Example scope with one requirement." };
  const taskGraphInput = {
    scope: "Example scope",
    functionalRequirements: ["Requirement A"],
    nonFunctionalRequirements: ["Deterministic output"]
  };
  const stageInput = {
    projectScope: "Example scope",
    tasks: [
      {
        id: "T1",
        description: "Requirement A",
        type: "functional"
      }
    ]
  };

  if (!isDeterministic(buildSpecificationPrompt, specificationInput)) {
    return false;
  }

  if (!isDeterministic(buildTaskGraphPrompt, taskGraphInput)) {
    return false;
  }

  const stagePrompt = buildStageGeneratorPrompt(stageInput);
  return stagePrompt.includes("T1: Requirement A (functional)");
}
