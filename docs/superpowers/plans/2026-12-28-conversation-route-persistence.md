# Conversation Route Session Persistence Plan

**Goal:** Resume a learner's Spanish Conversation Route practice after closing or reloading the experience without changing its conversational mechanics.

**Architecture:** Add a dedicated persistence module beside the existing Conversation Route domain logic. Store only the scenario index, selected option, submitted option identifier, and consecutive-success count; validate all identifiers against the canonical scenario catalogue and recompute feedback through the existing evaluator after restoration.

**Tech Stack:** Existing JavaScript ES modules, Node.js built-in test runner, React state/effect, browser localStorage. No dependency additions.

## Global Constraints
- Preserve the three existing branching Spanish scenarios and their feedback.
- Keep the experience practice-only; do not award mastery or independent evidence.
- Invalid or unavailable storage must fall back to a fresh playable session.
- Reset may remove only the Conversation Route save.
- No Supabase schema change, deployment, merge, or publication.

## Review Focus
- Stored scenario index outside the current scenario catalogue.
- Selected or submitted option identifier not belonging to the restored scenario.
- A submitted result that conflicts with the saved consecutive-success count.
- Malformed JSON or localStorage access/write/remove failures.
- A selected answer that was not submitted must not restore as evaluated.

## Task 1: Define persistence behavior with tests
- [ ] Add tests for fresh state, round-trip restore, strict rejection, storage failure, reset isolation, and unsubmitted selection behavior.
- [ ] Run the new tests and observe the expected RED failure.

## Task 2: Implement validated session persistence
- [ ] Add a versioned, game-specific storage module.
- [ ] Validate state against canonical scenario and option identifiers.
- [ ] Run the targeted tests and verify GREEN.

## Task 3: Integrate the React experience
- [ ] Restore session state on mount and persist state transitions.
- [ ] Recompute submitted feedback through the existing evaluator.
- [ ] Preserve existing scenario switching, retry, hint fading, and reset behavior.
- [ ] Run the complete test suite and production build.

## Completion checks
- CI must pass on the development branch.
- No merge, deploy, or publication.
- Browser/iPad physical behavior remains a separate manual validation item.
