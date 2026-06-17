import * as specificationAgent from "../../agents/specificationAgent.js";
import * as taskGraphAgent from "../../agents/taskGraphAgent.js";
import * as stageGeneratorAgent from "../../agents/stageGeneratorAgent.js";

export default function runStage() {
  const specification = specificationAgent.run({
    userInput: "Atomic compiler pipeline.\n- must validate schemas\n- must emit stages"
  });
  const taskGraph = taskGraphAgent.run(specification);
  const stages = stageGeneratorAgent.run(taskGraph);

  if (stages.stages.length !== taskGraph.tasks.length) {
    return false;
  }

  return stages.stages.every((stage) => {
    const singleTaskBinding = stage.related_task.length > 0;
    const hasAtomicSteps =
      Array.isArray(stage.atomic_steps) &&
      stage.atomic_steps.length >= 1 &&
      stage.atomic_steps.every((step) => typeof step === "string" && step.length > 0);
    const hasValidationPlan =
      Array.isArray(stage.validation_plan) &&
      stage.validation_plan.length >= 1;

    return singleTaskBinding && hasAtomicSteps && hasValidationPlan;
  });
}
