import { runSupervisor } from "./agent-compiler/lib/cursorSupervisor.js";

async function main() {
  const testCompiledResult = {
    stages: {
      stages: [
        {
          stage_id: 1,
          atomic_steps: [
            "Create a file called test.txt and write 'hello world' inside it."
          ]
        }
      ]
    }
  };

  const result = await runSupervisor(testCompiledResult);

  console.log("\nSupervisor finished:", result);
}

main().catch(err => {
  console.error("Fatal error:");
  console.error(err);
});