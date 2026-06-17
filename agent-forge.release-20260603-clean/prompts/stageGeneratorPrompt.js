export function buildStageGeneratorPrompt({ projectScope, tasks }) {
  const taskLines = tasks.map(
    (task) => `${task.id}: ${task.description} (${task.type})`
  );

  return [
    "You are a strict build-stage decomposer.",
    "",
    "Project scope:",
    projectScope,
    "",
    "Tasks:",
    ...taskLines,
    "",
    "Return only valid JSON."
  ].join("\n");
}
