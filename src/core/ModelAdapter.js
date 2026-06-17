import OpenAI from "openai";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/*
  GLOBAL MODEL LOCK
*/
const MODEL_LOCK = {
  model: "gpt-5.5-2026-04-23"
};

/*
  Load token budgets
*/
const tokenConfigPath = path.join(process.cwd(), "config", "tokenBudgets.json");
const tokenBudgets = JSON.parse(fs.readFileSync(tokenConfigPath));

function getTokenLimit(phaseName) {
  return tokenBudgets[phaseName] || tokenBudgets.default || 1000;
}

async function executeStructuredRequest({
  systemPrompt,
  userPrompt,
  jsonSchema,
  phaseName
}) {
  try {

    const maxTokens = getTokenLimit(phaseName);

    const response = await client.responses.create({
      model: MODEL_LOCK.model,
      max_output_tokens: maxTokens,

      input: [
        {
          role: "system",
          content: [
            { type: "input_text", text: systemPrompt }
          ]
        },
        {
          role: "user",
          content: [
            { type: "input_text", text: userPrompt }
          ]
        }
      ],

      text: {
        format: {
          type: "json_schema",
          name: "structured_output",
          schema: jsonSchema
        }
      }
    });

    if (!response.output_text) {
      throw new Error("Leere Modellantwort erhalten.");
    }

    const parsed = JSON.parse(response.output_text);

    if (typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Ungültige Struktur vom Modell erhalten.");
    }

    return parsed;

  } catch (error) {

    console.error({
      level: "ERROR",
      timestamp: new Date().toISOString(),
      event: "MODEL_CALL_FAILED",
      error: error.message
    });

    throw error;
  }
}

export {
  executeStructuredRequest
};