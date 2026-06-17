function validateScopeConsistency(spec, taskGraph) {

  if (!spec || !taskGraph) {
    return { valid: false, reason: "Fehlende Daten." };
  }

  if (spec.scope.trim() !== taskGraph.project_scope.trim()) {
    return {
      valid: false,
      reason: "TaskGraph Scope stimmt nicht mit Specification Scope überein."
    };
  }

  return { valid: true };
}

export {
  validateScopeConsistency
};