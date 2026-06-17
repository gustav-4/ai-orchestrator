import { getPredicate, getPredicateRegistryVersion } from "./predicate-registry.js";

const EVALUATOR_VERSION = "1.1.0";

export function evaluatePolicy({ policyBundle, context }) {
  const { policy, policyId, policyVersion, policyHash } = policyBundle;

  const sortedRules = [...policy.rules].sort((a, b) => {
    if (a.priority !== b.priority) {
      return b.priority - a.priority;
    }
    return a.ruleId.localeCompare(b.ruleId);
  });

  for (const rule of sortedRules) {
    const { matched, predicateResults } = evaluateRule(rule, context);

    if (matched) {
      return {
        decision: rule.effect,
        policyId,
        policyVersion,
        policyHash,
        matchedRuleId: rule.ruleId,
        reason: rule.reason,
        predicateResults,
        evaluatorVersion: EVALUATOR_VERSION,
        predicateRegistryVersion: getPredicateRegistryVersion()
      };
    }
  }

  return {
    decision: policy.defaultEffect,
    policyId,
    policyVersion,
    policyHash,
    matchedRuleId: null,
    reason: "Default effect applied.",
    predicateResults: [],
    evaluatorVersion: EVALUATOR_VERSION,
    predicateRegistryVersion: getPredicateRegistryVersion()
  };
}

function evaluateRule(rule, context) {
  if (!rule.when || !rule.when.all) {
    return { matched: false, predicateResults: [] };
  }

  const predicateResults = [];

  for (const condition of rule.when.all) {
    if (condition.predicate) {
      const predicateFn = getPredicate(condition.predicate);

      const result = predicateFn({
        context,
        args: condition.args || {}
      });

      predicateResults.push({
        predicate: condition.predicate,
        result: result.result,
        reason: result.reason || null
      });

      if (!result.result) {
        return { matched: false, predicateResults };
      }

      continue;
    }

    const fieldValue = context[condition.field];

    if (condition.op === "eq") {
      if (fieldValue !== condition.value) {
        return { matched: false, predicateResults };
      }
    } else {
      return { matched: false, predicateResults };
    }
  }

  return { matched: true, predicateResults };
}