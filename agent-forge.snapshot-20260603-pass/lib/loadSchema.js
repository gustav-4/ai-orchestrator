import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function loadSchema(schemaPath) {
  const fullPath = path.isAbsolute(schemaPath)
    ? schemaPath
    : path.join(projectRoot, schemaPath);

  return JSON.parse(fs.readFileSync(fullPath, "utf8"));
}
