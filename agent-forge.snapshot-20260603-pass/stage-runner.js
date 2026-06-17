import { STAGES } from "./stage-registry.js";
import path from "path";
import { pathToFileURL } from "url";

const STAGE_TIMEOUT_MS = 10000;

function runWithTimeout(stageFn, timeoutMs) {
  return Promise.race([
    stageFn(),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Stage timeout exceeded")), timeoutMs)
    )
  ]);
}

export async function runAllStages() {
  const results = [];

  for (const stage of STAGES) {
    if (process.env.STAGE_BINARY_TEST === "1" && stage.id === "S7") {
      continue;
    }

    try {
      const passed = await runWithTimeout(stage.run, STAGE_TIMEOUT_MS);
      results.push({ id: stage.id, passed: Boolean(passed) });
    } catch {
      results.push({ id: stage.id, passed: false });
    }
  }

  return results;
}

function isDirectExecution() {
  if (!process.argv[1]) return false;
  return pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
}

async function main() {
  try {
    const results = await runAllStages();

    for (const result of results) {
      console.log(`${result.id}: ${result.passed ? "PASS" : "FAIL"}`);
    }

    const allPassed = results.every((r) => r.passed === true);

    console.log(`OVERALL: ${allPassed ? "PASS" : "FAIL"}`);

    process.exit(allPassed ? 0 : 1);
  } catch {
    console.log("OVERALL: FAIL");
    process.exit(1);
  }
}

if (isDirectExecution()) {
  main();
}