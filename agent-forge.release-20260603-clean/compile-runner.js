import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { spawnSync } from "child_process";

import * as specificationAgent from "./agents/specificationAgent.js";
import * as taskGraphAgent from "./agents/taskGraphAgent.js";
import * as stageGeneratorAgent from "./agents/stageGeneratorAgent.js";
import { executeStages } from "./execution-engine.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const packageJsonPath = path.join(__dirname, "package.json");
const executionEnginePath = path.join(__dirname, "execution-engine.js");

function sha256(input) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

function stableStringify(obj) {
  if (Array.isArray(obj)) {
    return `[${obj.map(stableStringify).join(",")}]`;
  }

  if (obj && typeof obj === "object") {
    const keys = Object.keys(obj).sort();
    return `{${keys
      .map((k) => `"${k}":${stableStringify(obj[k])}`)
      .join(",")}}`;
  }

  return JSON.stringify(obj);
}

function computeEnvironmentHash() {
  const envData = {
    node_version: process.version,
    platform: process.platform,
    arch: process.arch,
    package_hash: sha256(fs.readFileSync(packageJsonPath, "utf8")),
    execution_engine_hash: sha256(
      fs.readFileSync(executionEnginePath, "utf8")
    )
  };

  return {
    environment: envData,
    environment_hash: sha256(stableStringify(envData))
  };
}

function writeArtifactWithIntegrity(artifactPath, contentObject, ciMode) {
  const serialized = JSON.stringify(contentObject, null, 2);
  const newHash = sha256(serialized);

  if (fs.existsSync(artifactPath)) {
    const existingContent = fs.readFileSync(artifactPath, "utf8");
    const existingHash = sha256(existingContent);

    if (existingHash !== newHash) {
      throw new Error("Artifact integrity violation detected.");
    }

    return newHash;
  }

  if (ciMode) {
    throw new Error("CI mode forbids new artifact creation.");
  }

  fs.writeFileSync(artifactPath, serialized, "utf8");
  return newHash;
}

async function runCompiler(userInput, ciMode = false) {
  const specification = await specificationAgent.run({ userInput });
  const taskGraph = await taskGraphAgent.run(specification);
  const stages = await stageGeneratorAgent.run(taskGraph);

  const execution = executeStages(stages);

  const coreOutput = {
    specification,
    task_graph: taskGraph,
    stages,
    execution
  };

  const inputHash = sha256(userInput);
  const outputHash = sha256(stableStringify(coreOutput));

  const artifactsDir = path.join(__dirname, "artifacts");
  if (!fs.existsSync(artifactsDir)) {
    fs.mkdirSync(artifactsDir);
  }

  const artifactPath = path.join(artifactsDir, `${inputHash}.json`);
  const artifact_integrity_hash = writeArtifactWithIntegrity(
    artifactPath,
    coreOutput,
    ciMode
  );

  const { environment, environment_hash } = computeEnvironmentHash();

  return {
    meta: {
      compiler_version: JSON.parse(
        fs.readFileSync(packageJsonPath, "utf8")
      ).version,
      input_hash: inputHash,
      output_hash: outputHash,
      artifact_integrity_hash,
      environment_hash,
      generated_at: ciMode
        ? "CI_MODE"
        : new Date().toISOString()
    },
    environment,
    ...coreOutput
  };
}

function runDeterminismTest() {
  const input = "Determinism validation test.";

  const first = spawnSync("node", [fileURLToPath(import.meta.url), input], {
    encoding: "utf8"
  });

  const second = spawnSync("node", [fileURLToPath(import.meta.url), input], {
    encoding: "utf8"
  });

  if (first.status !== 0 || second.status !== 0) {
    return false;
  }

  const firstJson = JSON.parse(first.stdout);
  const secondJson = JSON.parse(second.stdout);

  return (
    firstJson.meta.input_hash === secondJson.meta.input_hash &&
    firstJson.meta.output_hash === secondJson.meta.output_hash &&
    firstJson.meta.environment_hash === secondJson.meta.environment_hash &&
    firstJson.meta.artifact_integrity_hash ===
      secondJson.meta.artifact_integrity_hash
  );
}

if (process.argv[2] === "--determinism-test") {
  const passed = runDeterminismTest();
  console.log(passed ? "S14: PASS" : "S14: FAIL");
  process.exit(passed ? 0 : 1);
}

const ciMode = process.argv.includes("--ci");

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv
    .slice(2)
    .filter((a) => a !== "--ci")
    .join(" ")
    .trim();

  if (!args) {
    console.error("User input required.");
    process.exit(1);
  }

  runCompiler(args, ciMode)
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));
      process.exit(result.execution.execution_summary.success ? 0 : 1);
    })
    .catch((error) => {
      console.error("Compilation failed:", error.message);
      process.exit(1);
    });
}