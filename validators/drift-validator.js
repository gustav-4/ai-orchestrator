function validateDrift(previousPhaseOutput, currentPhaseOutput) {

  if (!previousPhaseOutput || !currentPhaseOutput) {
    return { valid: false, reason: "Fehlende Vergleichsdaten." };
  }

  const prevScope = previousPhaseOutput.project_scope || previousPhaseOutput.scope;
  const currentScope = currentPhaseOutput.project_scope || currentPhaseOutput.scope;

  if (!prevScope || !currentScope) {
    return { valid: false, reason: "Scope nicht vergleichbar." };
  }

  if (prevScope.trim() !== currentScope.trim()) {
    return {
      valid: false,
      reason: "Scope-Drift zwischen Phasen erkannt."
    };
  }

  return { valid: true };
}

export {
  validateDrift
};