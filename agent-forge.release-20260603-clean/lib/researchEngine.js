function detectAppType(text) {
  const lower = text.toLowerCase();
  if (lower.includes("web") || lower.includes("frontend")) return "web";
  if (lower.includes("api") || lower.includes("backend")) return "api";
  if (lower.includes("cli")) return "cli";
  return "generic";
}

export function run(userInput) {
  const appType = detectAppType(userInput);

  return {
    detectedAppType: appType,
    recommendedPackages: [],
    securityGuidelines: []
  };
}