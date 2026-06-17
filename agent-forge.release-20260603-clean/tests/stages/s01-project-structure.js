import fs from "fs";
import path from "path";
import { projectRoot } from "../../lib/projectRoot.js";
import { PROJECT_FILES, PROJECT_ROOT_DIRS } from "../../lib/manifest.js";

const IGNORED_ENTRIES = new Set([`node_modules`, `package-lock.json`, `.audit`, `patch-replay.cjs`]);

function walkFiles(dir, relativeBase = "") {
  const files = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    if (IGNORED_ENTRIES.has(entry.name)) {
      continue;
    }

    const relativePath = relativeBase
      ? `${relativeBase}/${entry.name}`
      : entry.name;

    if (entry.isDirectory()) {
      files.push(...walkFiles(path.join(dir, entry.name), relativePath));
    } else {
      files.push(relativePath);
    }
  }

  return files;
}

export default function runStage() {
  for (const dirName of PROJECT_ROOT_DIRS) {
    const dirPath = path.join(projectRoot, dirName);
    if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) {
      return false;
    }
  }

  const stagesDir = path.join(projectRoot, "tests", "stages");
  if (!fs.existsSync(stagesDir) || !fs.statSync(stagesDir).isDirectory()) {
    return false;
  }

  if (!fs.existsSync(path.join(projectRoot, "package.json"))) {
    return false;
  }

  for (const filePath of PROJECT_FILES) {
    const fullPath = path.join(projectRoot, filePath);
    if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
      return false;
    }
  }

  const actualFiles = walkFiles(projectRoot);
  const allowed = new Set(PROJECT_FILES);

  for (const file of actualFiles) {
    if (!allowed.has(file)) {
      return false;
    }
  }

  return true;
}

