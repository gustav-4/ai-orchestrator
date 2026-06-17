import { STAGES } from "../../stage-registry.js";

export default async function runS11() {
  if (!Array.isArray(STAGES)) return false;

  if (STAGES.length < 1) return false;

  const idsAreSequential = STAGES.every((stage, index) => {
    const expectedId = `S${index + 1}`;
    return stage.id === expectedId;
  });

  if (!idsAreSequential) return false;

  const allHaveRunFunction = STAGES.every(
    (stage) =>
      typeof stage.id === "string" &&
      typeof stage.run === "function"
  );

  return allHaveRunFunction;
}