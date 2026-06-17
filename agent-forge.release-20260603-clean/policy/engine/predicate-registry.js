const PREDICATE_REGISTRY_VERSION = "1.0.0";

/**
 * Deterministic predicate registry.
 * No side effects.
 * No IO.
 * No randomness.
 * No time-based logic.
 */

export const predicateRegistry = {
  /**
   * Example predicate:
   * Checks if a context field exists and is truthy.
   */
  fieldExists: ({ context, args }) => {
    const field = args?.field;

    if (typeof field !== "string") {
      return {
        result: false,
        reason: "Invalid or missing 'field' argument."
      };
    }

    return {
      result: Boolean(context[field]),
      reason: context[field]
        ? `Field '${field}' exists and is truthy.`
        : `Field '${field}' is missing or falsy.`
    };
  }
};

export function getPredicate(name) {
  const predicate = predicateRegistry[name];

  if (!predicate) {
    throw new Error(`Unknown predicate: ${name}`);
  }

  return predicate;
}

export function getPredicateRegistryVersion() {
  return PREDICATE_REGISTRY_VERSION;
}