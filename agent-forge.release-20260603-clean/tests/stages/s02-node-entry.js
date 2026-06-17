import { spawnSync } from "child_process";
import path from "path";
import { projectRoot } from "../../lib/projectRoot.js";

export default function runStage() {
  const entry = path.join(projectRoot, "index.js");
  const result = spawnSync(process.execPath, [entry], {
    cwd: projectRoot,
    encoding: "utf8"
  });

  return result.status === 0 && !result.error;
}
