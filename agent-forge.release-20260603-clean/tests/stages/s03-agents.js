import fs from "fs";
import path from "path";
import { projectRoot } from "../../lib/projectRoot.js";
import { AGENT_FILES } from "../../lib/manifest.js";

export default async function runStage() {
  const agentsDir = path.join(projectRoot, "agents");
  const files = fs.readdirSync(agentsDir).filter((name) => name.endsWith(".js"));

  if (files.length !== AGENT_FILES.length) {
    return false;
  }

  for (const fileName of AGENT_FILES) {
    if (!files.includes(fileName)) {
      return false;
    }

    const module = await import(`../../agents/${fileName}`);
    if (!module.agentId || typeof module.run !== "function") {
      return false;
    }
  }

  return true;
}
