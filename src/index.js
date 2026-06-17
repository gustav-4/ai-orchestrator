import "dotenv/config";
import { executeStructuredRequest } from "./core/ModelAdapter.js";
import { getCostSummary } from "./core/PersistentCostTracker.js";
import { getTelemetrySnapshot } from "./core/Telemetry.js";

async function main() {
  try {

    const systemPrompt = "You are a structured task planner.";
    const userPrompt =
      "Create a high-level task list for building a todo app with authentication.";

    const jsonSchema = {
      type: "object",
      properties: {
        tasks: {
          type: "array",
          items: { type: "string" }
        }
      },
      required: ["tasks"],
      additionalProperties: false
    };

    const result = await executeStructuredRequest({
      systemPrompt,
      userPrompt,
      jsonSchema,
      taskRequirements: { reasoning: true }
    });

    console.log("FINAL RESULT:");
    console.log(JSON.stringify(result, null, 2));

    console.log("COST SUMMARY:");
    console.log(JSON.stringify(getCostSummary(), null, 2));

    console.log("TELEMETRY:");
    console.log(JSON.stringify(getTelemetrySnapshot(), null, 2));

  } catch (err) {
    console.error("EXECUTION FAILED:");
    console.error(err.message);
  }
}

main();