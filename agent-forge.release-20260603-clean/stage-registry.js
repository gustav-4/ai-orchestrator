import runS01 from "./tests/stages/s01-project-structure.js";
import runS02 from "./tests/stages/s02-node-entry.js";
import runS03 from "./tests/stages/s03-agents.js";
import runS04 from "./tests/stages/s04-schema-validation.js";
import runS05 from "./tests/stages/s05-prompt-templates.js";
import runS06 from "./tests/stages/s06-stage-runner.js";
import runS07 from "./tests/stages/s07-binary-output.js";
import runS08 from "./tests/stages/s08-package-json.js";
import runS09 from "./tests/stages/s09-dependencies.js";
import runS10 from "./tests/stages/s10-file-completeness.js";
import runS11 from "./tests/stages/s11-spec-conformance.js";
import runS12 from "./tests/stages/s12-output-format.js";
import runS13 from "./tests/stages/s13-atomic-steps.js";
import runS14 from "./tests/stages/s14-cursor-supervisor.js";
import runS15 from "./tests/stages/s15-decision-record-hash-stability.js";
import runS16 from "./tests/stages/s16-transition-resolver-regression.js";

export const STAGES = [
  { id: "S1", run: runS01 },
  { id: "S2", run: runS02 },
  { id: "S3", run: runS03 },
  { id: "S4", run: runS04 },
  { id: "S5", run: runS05 },
  { id: "S6", run: runS06 },
  { id: "S7", run: runS07 },
  { id: "S8", run: runS08 },
  { id: "S9", run: runS09 },
  { id: "S10", run: runS10 },
  { id: "S11", run: runS11 },
  { id: "S12", run: runS12 },
  { id: "S13", run: runS13 },
  { id: "S14", run: runS14 },
  { id: "S15", run: runS15 },
  { id: "S16", run: runS16 }
];
