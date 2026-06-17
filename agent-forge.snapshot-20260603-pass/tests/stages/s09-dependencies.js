import fs from "fs";
import path from "path";
import { builtinModules } from "module";
import { projectRoot } from "../../lib/projectRoot.js";
import { PROJECT_FILES } from "../../lib/manifest.js";

const BUILTIN_SET = new Set(builtinModules.map((m) => m.replace(/^node:/, "")));

export default function runStage() {
  const packagePath = path.join(projectRoot, "package.json");
  const pkg = JSON.parse(fs.readFileSync(packagePath, "utf8"));
  const dependencies = Object.keys(pkg.dependencies || {});
  const devDependencies = Object.keys(pkg.devDependencies || {});

  const importPattern = /from\s+["']([^"']+)["']/g;
  const externalImports = new Set();

  for (const relativePath of PROJECT_FILES) {
    if (!relativePath.endsWith(".js")) {
      continue;
    }

    const content = fs.readFileSync(path.join(projectRoot, relativePath), "utf8");
    let match = importPattern.exec(content);
    while (match) {
      const specifier = match[1];
      if (specifier.startsWith(".") || specifier.startsWith("node:")) {
        match = importPattern.exec(content);
        continue;
      }

      const topLevel = specifier.split("/")[0];
      if (BUILTIN_SET.has(topLevel)) {
        match = importPattern.exec(content);
        continue;
      }

      externalImports.add(topLevel);
      match = importPattern.exec(content);
    }
  }

  const declared = new Set([...dependencies, ...devDependencies]);
  for (const external of externalImports) {
    if (!declared.has(external)) {
      return false;
    }
  }

  for (const dependency of declared) {
    if (!externalImports.has(dependency)) {
      return false;
    }
  }

  return true;
}
