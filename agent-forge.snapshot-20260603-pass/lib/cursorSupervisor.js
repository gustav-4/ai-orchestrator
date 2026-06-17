import OpenAI from "openai";
import fs from "fs";
import { spawn } from "child_process";
import path from "path";

function logSeparator() {
  console.log("--------------------------------------------------");
}

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function runLLMPrompt(prompt) {
  const response = await client.responses.create({
    model: "gpt-4.1",
    input: prompt
  });

  if (!response.output_text) {
    throw new Error("No output from model.");
  }

  return response.output_text.trim();
}

function executeNodeFile(filePath) {
  return new Promise((resolve) => {
    const child = spawn("node", [filePath], { shell: true });

    child.stdout.on("data", (data) => {
      process.stdout.write(data.toString());
    });

    child.stderr.on("data", (data) => {
      process.stderr.write(data.toString());
    });

    child.on("close", (code) => {
      resolve(code === 0);
    });
  });
}

async function executeAtomicStep(stepDescription) {
  logSeparator();
  console.log("Executing step:");
  console.log(stepDescription);
  logSeparator();

  const prompt = `
Return ONLY executable Node.js code.
No explanations.
No markdown.
No backticks.
The code must perform exactly this:

${stepDescription}
`;

  try {
    const code = await runLLMPrompt(prompt);

    const tempFile = path.resolve("__temp_exec.js");
    fs.writeFileSync(tempFile, code, "utf-8");

    const success = await executeNodeFile(tempFile);

    fs.unlinkSync(tempFile);

    return success;
  } catch (error) {
    console.error("Execution error:", error.message);
    return false;
  }
}

export async function runSupervisor(compiledResult) {
  const { stages } = compiledResult;

  if (!stages || !Array.isArray(stages.stages)) {
    throw new Error("Invalid stages structure.");
  }

  for (const stage of stages.stages) {
    console.log(`\n=== Running Stage ${stage.stage_id} ===`);

    for (const step of stage.atomic_steps) {
      const success = await executeAtomicStep(step);

      if (!success) {
        console.log(`Step failed: ${step}`);
        return false;
      }
    }
  }

  return true;
}