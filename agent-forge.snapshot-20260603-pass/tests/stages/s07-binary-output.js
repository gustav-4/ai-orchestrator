import { spawnSync } from "child_process";
import path from "path";
import { projectRoot } from "../../lib/projectRoot.js";

export default async function runS07() {
  const runnerPath = path.join(projectRoot, "stage-runner.js");

  const result = spawnSync(process.execPath, [runnerPath], {
    encoding: "utf-8",
    env: {
      ...process.env,
      STAGE_BINARY_TEST: "1"
    }
  });

  if (typeof result.stdout !== "string") return false;

  const lines = result.stdout
    .trim()
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return false;

  const lastLine = lines[lines.length - 1];

  if (!lastLine.startsWith("OVERALL: ")) return false;

  const overall = lastLine.replace("OVERALL: ", "");

  if (overall !== "PASS" && overall !== "FAIL") return false;

  if (overall === "PASS" && result.status !== 0) return false;
  if (overall === "FAIL" && result.status !== 1) return false;

  return true;
}