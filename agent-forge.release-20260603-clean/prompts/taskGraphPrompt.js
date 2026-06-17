export function buildTaskGraphPrompt({ scope, functionalRequirements, nonFunctionalRequirements }) {
  return [
    "You are a strict task graph builder.",
    "",
    "Project scope:",
    scope,
    "",
    "Functional requirements:",
    ...functionalRequirements.map((item) => `- ${item}`),
    "",
    "Non-functional requirements:",
    ...nonFunctionalRequirements.map((item) => `- ${item}`),
    "",
    "Return only valid JSON."
  ].join("\n");
}
