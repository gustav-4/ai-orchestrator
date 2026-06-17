import fs from "fs";
import path from "path";
import { projectRoot } from "../../lib/projectRoot.js";

export default function runStage() {
  const packagePath = path.join(projectRoot, "package.json");
  const pkg = JSON.parse(fs.readFileSync(packagePath, "utf8"));

  if (pkg.name !== "agent-forge") {
    return false;
  }

  if (!pkg.scripts?.start || !pkg.scripts?.test) {
    return false;
  }

  return true;
}
