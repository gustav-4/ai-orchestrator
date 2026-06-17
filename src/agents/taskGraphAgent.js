function generateTaskGraph(spec) {

  if (!spec || !spec.functional_requirements || !spec.non_functional_requirements) {
    throw new Error("Ungültige Specification übergeben.");
  }

  const tasks = [];

  let counter = 1;

  for (const requirement of spec.functional_requirements) {
    tasks.push({
      id: `T${counter}`,
      description: requirement,
      depends_on: [],
      type: "functional",
      validation_required: true
    });
    counter++;
  }

  for (const requirement of spec.non_functional_requirements) {
    tasks.push({
      id: `T${counter}`,
      description: requirement,
      depends_on: [],
      type: "non_functional",
      validation_required: true
    });
    counter++;
  }

  return {
    project_scope: spec.scope,
    tasks
  };
}

export {
  generateTaskGraph
};