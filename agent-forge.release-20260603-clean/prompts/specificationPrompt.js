export function buildSpecificationPrompt({ userInput }) {
  return [
    "You are a strict specification extractor.",
    "",
    "Rules:",
    "- Do NOT invent technologies.",
    "- Do NOT assume frameworks.",
    "- If something is unclear, put it in explicit_unknowns.",
    "- Return only valid JSON.",
    "",
    "User input:",
    userInput
  ].join("\n");
}
