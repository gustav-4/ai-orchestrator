import fs from "fs";
import path from "path";

import { generateSpecification } from "./src/agents/specificationAgent.js";
import { generateTaskGraph } from "./src/agents/taskGraphAgent.js";
import { generateStages } from "./src/agents/stageGenerator.js";

import { validateSchema } from "./validators/schema-validator.js";
import { validateForbiddenPatterns } from "./validators/forbidden-pattern-validator.js";
import { validateComplexity } from "./validators/complexity-validator.js";
import { validateDrift } from "./validators/drift-validator.js";
import { validateScopeConsistency } from "./validators/scope-consistency-validator.js";
import { calculateConfidenceScore } from "./validators/confidence-score.js";
import { validateSchemaIntegrity } from "./validators/schema-integrity-validator.js";
import { createHash } from "./validators/hash-chain.js";

async function runPhase({
  name,
  execute,
  schemaPath,
  outputFile,
  previousPhaseOutput,
  previousHash
}) {
  const maxAttempts = 2;
  let attempt = 0;

  const schemaIntegrity = validateSchemaIntegrity(schemaPath);
  if (!schemaIntegrity.valid) {
    throw new Error(schemaIntegrity.reason);
  }

  while (attempt <= maxAttempts) {
    attempt++;

    try {

      const result = await execute();

      const schemaCheck = validateSchema(schemaPath, result);
      if (!schemaCheck.valid) continue;

      const forbiddenCheck = validateForbiddenPatterns(result);
      if (!forbiddenCheck.valid) continue;

      const complexityCheck = validateComplexity(result);
      if (!complexityCheck.valid) continue;

      if (previousPhaseOutput) {
        const driftCheck = validateDrift(previousPhaseOutput, result);
        if (!driftCheck.valid) continue;
      }

      const hash = createHash(result);

      const artifact = {
        meta: {
          phase: name,
          hash,
          previousHash: previousHash || null,
          timestamp: new Date().toISOString()
        },
        payload: result
      };

      const outputPath = path.join(process.cwd(), outputFile);
      fs.writeFileSync(outputPath, JSON.stringify(artifact, null, 2));

      return { result, hash };

    } catch (error) {
      if (attempt > maxAttempts) {
        throw new Error(`Phase ${name} endgültig fehlgeschlagen.`);
      }
    }
  }
}

async function run() {

  const input = process.argv.slice(2).join(" ");

  if (!input) {
    console.log("Bitte eine App-Beschreibung angeben.");
    process.exit(1);
  }

  const specPhase = await runPhase({
    name: "specification",
    execute: () => generateSpecification(input),
    schemaPath: "./schemas/phase-1.schema.json",
    outputFile: "spec.json"
  });

  const spec = specPhase.result;

  const scopeCheck = validateScopeConsistency(spec, {
    project_scope: spec.scope
  });

  if (!scopeCheck.valid) {
    throw new Error(scopeCheck.reason);
  }

  const taskPhase = await runPhase({
    name: "taskGraph",
    execute: () => generateTaskGraph(spec),
    schemaPath: "./schemas/phase-2.schema.json",
    outputFile: "tasks.json",
    previousPhaseOutput: spec,
    previousHash: specPhase.hash
  });

  const taskGraph = taskPhase.result;

  const stagePhase = await runPhase({
    name: "stages",
    execute: () => generateStages(taskGraph),
    schemaPath: "./schemas/phase-3.schema.json",
    outputFile: "stages.json",
    previousPhaseOutput: taskGraph,
    previousHash: taskPhase.hash
  });

  const stages = stagePhase.result;

  const confidence = calculateConfidenceScore(spec, taskGraph, stages);

  fs.writeFileSync(
    path.join(process.cwd(), "confidence.json"),
    JSON.stringify(confidence, null, 2)
  );

  console.log("Build abgeschlossen.");
  console.log("Confidence:", confidence.score, confidence.classification);
}

run();