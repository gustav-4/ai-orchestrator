import path from "path";
import { pathToFileURL } from "url";
import * as specificationAgent from "./agents/specificationAgent.js";
import * as taskGraphAgent from "./agents/taskGraphAgent.js";
import * as stageGeneratorAgent from "./agents/stageGeneratorAgent.js";

export { specificationAgent, taskGraphAgent, stageGeneratorAgent };

export function compile(userInput) {
  const specification = specificationAgent.run({ userInput });
  const taskGraph = taskGraphAgent.run(specification);
  const stages = stageGeneratorAgent.run(taskGraph);
  return { specification, taskGraph, stages };
}

function isDirectExecution() {
  if (!process.argv[1]) {
    return false;
  }
  return pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
}

function main() {
  const userInput = process.argv.slice(2).join(" ").trim();
  if (!userInput) {
    process.exit(0);
  }

  const compiled = compile(userInput);

  console.log(JSON.stringify(compiled, null, 2));

  process.exit(0);
}

if (isDirectExecution()) {
  main();
}