function calculateConfidenceScore(spec, taskGraph, stages) {

  let score = 100;

  if (spec.explicit_unknowns.length > 0) {
    score -= spec.explicit_unknowns.length * 2;
  }

  if (spec.assumptions_detected.length > 0) {
    score -= spec.assumptions_detected.length * 1.5;
  }

  if (taskGraph.tasks.length === 0) {
    score -= 20;
  }

  if (!stages || !stages.stages || stages.stages.length === 0) {
    score -= 30;
  }

  if (score < 0) score = 0;

  return {
    score: Math.round(score),
    classification:
      score >= 85 ? "high" :
      score >= 60 ? "medium" :
      "low"
  };
}

export {
  calculateConfidenceScore
};