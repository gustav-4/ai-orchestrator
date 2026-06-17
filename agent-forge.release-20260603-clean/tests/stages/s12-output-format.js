import { PROJECT_FILES } from "../../lib/manifest.js";

export default function runStage() {
  const uniquePaths = new Set(PROJECT_FILES);
  if (uniquePaths.size !== PROJECT_FILES.length) {
    return false;
  }

  return PROJECT_FILES.every((filePath) => filePath.includes("/") || filePath.includes("."));
}
