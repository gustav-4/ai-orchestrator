import fs from "fs";
import path from "path";
import { projectRoot } from "../../lib/projectRoot.js";
import { PROJECT_FILES } from "../../lib/manifest.js";

const forbiddenMarkers = [
  `${"TO"}${"DO"}`,
  `${"FIX"}${"ME"}`,
  `${"hier ein"}${"fügen"}`,
  `${"insert"}${" here"}`
];

export default function runStage() {
  for (const relativePath of PROJECT_FILES) {
    const fullPath = path.join(projectRoot, relativePath);
    const content = fs.readFileSync(fullPath, "utf8").trim();

    if (!content) {
      return false;
    }

    for (const marker of forbiddenMarkers) {
      if (content.includes(marker)) {
        return false;
      }
    }

    if (relativePath.endsWith(".json")) {
      JSON.parse(content);
    }
  }

  return true;
}
