import path from "path";
import { pathToFileURL } from "url";
import { compile } from "./index.js";
import { runSupervisor } from "./lib/cursorSupervisor.js";

import { STATES } from "./orchestrator/states.js";
import { EVENTS } from "./orchestrator/events.js";
import { resolveTransition } from "./orchestrator/transition-resolver.js";
import { createDecisionRecord } from "./orchestrator/decision-record.js";

export async function run(userInput) {
  let currentState = STATES.INIT;
  const decisionLog = [];

  function transition(event) {
    const transitionDef = resolveTransition(currentState, event);

    if (!transitionDef) {
      throw new Error(
        `No transition defined for state ${currentState} with event ${event}`
      );
    }

    const record = createDecisionRecord({
      fromState: currentState,
      event,
      transitionId: transitionDef.id,
      toState: transitionDef.to
    });

    decisionLog.push(record);
    currentState = transitionDef.to;
  }

  try {
    transition(EVENTS.START_REQUESTED);
    transition(EVENTS.STAGE_STARTED);

    const compiled = compile(userInput);

    transition(EVENTS.STAGE_SUCCEEDED);

    transition(EVENTS.STAGE_STARTED);

    const success = await runSupervisor(compiled);

    if (success) {
      transition(EVENTS.STAGE_SUCCEEDED);
    } else {
      transition(EVENTS.STAGE_FAILED);
    }

    return {
      finalState: currentState,
      decisionLog
    };
  } catch (error) {
    return {
      finalState: STATES.FAILED,
      error: error.message,
      decisionLog
    };
  }
}

function isDirectExecution() {
  if (!process.argv[1]) {
    return false;
  }
  return pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
}

if (isDirectExecution()) {
  const userInput = process.argv.slice(2).join(" ").trim();

  if (!userInput) {
    console.log(
      JSON.stringify({ finalState: STATES.INIT, decisionLog: [] }, null, 2)
    );
  } else {
    run(userInput).then(result => {
      console.log(JSON.stringify(result, null, 2));
    });
  }
}