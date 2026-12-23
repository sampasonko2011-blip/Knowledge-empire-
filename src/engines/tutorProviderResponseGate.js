// TDD scaffold: behavior intentionally unimplemented.
// This module exists so the behavioral tests can execute instead of failing at import time.
export function createTutorProviderResponseGate() {
  return {
    async accept() {
      return {
        status: 'rejected',
        errors: ['provider_response_gate_not_implemented'],
        renderable: false,
        learningEvidence: 'none',
        masteryDecision: 'not_assessed'
      };
    }
  };
}
