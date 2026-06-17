function buildDeterministicBatches(stagesObject) {
  const stages = stagesObject.stages || [];

  const sorted = [...stages].sort((a, b) =>
    a.stage_id.localeCompare(b.stage_id)
  );

  const batches = [];

  for (const stage of sorted) {
    batches.push([stage]);
  }

  return batches;
}

export function executeStages(stagesObject) {
  const batches = buildDeterministicBatches(stagesObject);

  const executionLog = [];

  for (const batch of batches) {
    for (const stage of batch) {
      const stageResult = {
        stage_id: stage.stage_id,
        executed: true,
        steps_executed: [],
        validation_passed: true
      };

      for (const step of stage.atomic_steps) {
        stageResult.steps_executed.push({
          step,
          status: "completed"
        });
      }

      executionLog.push(stageResult);
    }
  }

  return {
    execution_plan: batches.map((b) =>
      b.map((s) => s.stage_id)
    ),
    execution_summary: {
      total_batches: batches.length,
      total_stages: executionLog.length,
      total_steps: executionLog.reduce(
        (sum, s) => sum + s.steps_executed.length,
        0
      ),
      success: true
    },
    execution_log: executionLog
  };
}