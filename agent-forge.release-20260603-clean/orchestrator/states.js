/**
 * Formal Deterministic State Registry
 * B1 – Formal State Model
 *
 * No implicit states.
 * No dynamic creation.
 * All states must be explicitly registered here.
 */

export const STATE_REGISTRY = Object.freeze({
  GENERATION_RUNNING: Object.freeze({
    terminal: false,
    failure: false
  }),

  GENERATION_COMPLETED: Object.freeze({
    terminal: true,
    failure: false
  }),

  GENERATION_FAILED: Object.freeze({
    terminal: true,
    failure: true
  })
});

/**
 * Returns true if state exists in registry.
 */
export function isRegisteredState(state) {
  return Object.prototype.hasOwnProperty.call(STATE_REGISTRY, state);
}

/**
 * Throws if state is not registered.
 */
export function assertValidState(state) {
  if (!isRegisteredState(state)) {
    throw new Error(`Unregistered state: ${state}`);
  }
}

/**
 * Returns state metadata.
 */
export function getStateMeta(state) {
  assertValidState(state);
  return STATE_REGISTRY[state];
}

export const STATES = STATE_REGISTRY;
