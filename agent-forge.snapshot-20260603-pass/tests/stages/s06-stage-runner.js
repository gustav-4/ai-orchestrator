import { STAGES } from "../../stage-registry.js";

export default async function runS06() {
  if (!Array.isArray(STAGES)) return false;

  if (STAGES.length === 0) return false;

  const hasValidShape = STAGES.every(
    (stage) =>
      typeof stage.id === "string" &&
      typeof stage.run === "function"
  );

  return hasValidShape;
}