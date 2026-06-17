export const PROJECT_ROOT_DIRS = [
  "agents",
  "schemas",
  "prompts",
  "lib",
  "tests",
  "orchestrator",
  "policy",
  ".audit"
];

export const PROJECT_FILES = [
  "package.json",
  "index.js",
  "compile-runner.js",
  "execution-engine.js",
  "stage-runner.js",
  "stage-registry.js",
  "orchestrator.js",

  "lib/validate.js",
  "lib/manifest.js",
  "lib/loadSchema.js",
  "lib/projectRoot.js",
  "lib/webSearch.js",
  "lib/researchEngine.js",
  "lib/cursorSupervisor.js",
  "lib/execution-state.js",

  "agents/specificationAgent.js",
  "agents/taskGraphAgent.js",
  "agents/stageGeneratorAgent.js",

  "schemas/specification-input.schema.json",
  "schemas/specification-output.schema.json",
  "schemas/taskGraph-input.schema.json",
  "schemas/taskGraph-output.schema.json",
  "schemas/stageGenerator-input.schema.json",
  "schemas/stageGenerator-output.schema.json",

  "prompts/specificationPrompt.js",
  "prompts/taskGraphPrompt.js",
  "prompts/stageGeneratorPrompt.js",

  "orchestrator/states.js",
  "orchestrator/events.js",
  "orchestrator/transition-resolver.js",
  "orchestrator/decision-record.js",
  "orchestrator/execution-controller.js",
  "orchestrator/replay-engine.js",
  "orchestrator/run-snapshot.js",

  "policy/policies/transition-policy.v1.json",
  "policy/schemas/policy-decision.schema.json",
  "policy/schemas/policy-decision-record.schema.json",
  "policy/engine/policy-hasher.js",
  "policy/engine/policy-loader.js",
  "policy/engine/policy-evaluator.js",
  "policy/engine/predicate-registry.js",
  "policy/engine/decision-record-hasher.js",
  "policy/engine/decision-record-writer.js",
  "policy/engine/decision-record-builder.js",

  "tests/stages/s01-project-structure.js",
  "tests/stages/s02-node-entry.js",
  "tests/stages/s03-agents.js",
  "tests/stages/s04-schema-validation.js",
  "tests/stages/s05-prompt-templates.js",
  "tests/stages/s06-stage-runner.js",
  "tests/stages/s07-binary-output.js",
  "tests/stages/s08-package-json.js",
  "tests/stages/s09-dependencies.js",
  "tests/stages/s10-file-completeness.js",
  "tests/stages/s11-spec-conformance.js",
  "tests/stages/s12-output-format.js",
  "tests/stages/s13-atomic-steps.js",
  "tests/stages/s14-cursor-supervisor.js",
  "tests/stages/s15-decision-record-hash-stability.js",
  "tests/stages/s16-transition-resolver-regression.js"
];

export const AGENT_FILES = [
  "specificationAgent.js",
  "taskGraphAgent.js",
  "stageGeneratorAgent.js"
];