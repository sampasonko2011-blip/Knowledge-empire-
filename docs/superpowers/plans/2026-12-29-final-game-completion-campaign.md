# Knowledge Empire Final Game Completion Campaign

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Bring all 16 academy flagship experiences to a verified, replayable, recoverable release candidate without falsely treating route availability or local practice as mastery evidence.

**Architecture:** Preserve each experience's own game engine and mechanics. Add narrowly scoped, versioned local-session persistence only where absent, validate restored state against authoritative scenario registries, and never restore derived feedback, results, or mastery claims as trusted evidence. Keep Rhythm progression server-authoritative in Supabase.

**Tech Stack:** React 19, Vite 7, JavaScript ES modules, Node.js built-in test runner, Supabase PostgreSQL and Edge Functions, GitHub Actions.

**Spec:** User-approved Knowledge Empire requirements and existing architecture contracts in `docs/architecture/`.

## Global Constraints

- Exactly 16 flagship games: one per academy; subactivities remain inside each flagship game.
- GitHub remains source of truth; work on `fix/phase8-forge-progression-proof`.
- No merge to `main`, no branch deletion, no force-push, no deployment, no publication without separate explicit approval.
- Do not create production CORS allowlists until the production origin is selected.
- Do not store or restore scores, derived feedback, mastery claims, or trusted evidence in client persistence.
- Validate every stored identifier against the authoritative game/scenario registry.
- Storage failures must degrade safely to fresh session state without crashing gameplay.
- Preserve the distinct mechanics, campaign structure, and accessibility of each game.
- Unknown ≠ zero; missing evidence remains UNPROVEN.

## Review Focus

- Browser storage getter itself throws before storage access — exercise getter failure.
- Storage quota/read/write/remove errors — preserve safe defaults and usable gameplay.
- Saved scenario IDs or option IDs no longer exist after a game update — reject incompatible state.
- Cross-field inconsistency (e.g. selected institution and authority level) — reject the whole snapshot.
- Malformed nested objects, arrays, NaN/Infinity, duplicate selections, and unknown keys — reject safely.
- Derived result/feedback/mastery injected into saved data — never trust or restore it.
- Session state at a completed or intermediate boundary — preserve only legitimate resumable state.
- React state and persistence state diverge after reset, scenario switch, or unmount — test the integrated behavior.

---

## Task 1: Motion Pilot persistence

**Files:**
- Create: `src/engines/motionPilotPersistence.js`
- Create: `tests/motionPilotPersistence.test.js` (already pushed as RED candidate; verify CI before implementation)
- Modify: `src/components/MotionPilotExperience.jsx`

**Interfaces:**
- `createMotionPilotSnapshot(value = {})`
- `restoreMotionPilotSnapshot(storage)`
- `saveMotionPilotSnapshot(snapshot, storage)`
- `clearMotionPilotSnapshot(storage)`
- Persist motion parameters, unfinished prediction, paused playhead, and preparation completion only.
- Never persist simulation evaluation, result feedback, mastery, or evidence.

- [ ] Verify the RED workflow for commit `a9770febdaa0ebd122f20358add7586a49d740ef`.
- [ ] Implement the minimal validator and safe storage boundary after RED is observed.
- [ ] Wire initial React state to restoration and autosave on relevant state changes.
- [ ] Reset persisted state when the learner explicitly resets the model.
- [ ] Run `node --test tests/motionPilotPersistence.test.js`.
- [ ] Run `npm test` and `npm run build` through GitHub Actions.
- [ ] Inspect the diff and verify the result is not presented as mastery evidence.

## Task 2: Source Intelligence persistence

**Files:**
- Create: `src/games/sourceIntelligencePersistence.js`
- Create: `tests/sourceIntelligencePersistence.test.js`
- Modify: `src/components/SourceIntelligenceExperience.jsx`

**Interfaces:**
- Persist dossier ID, claim ID, selected source IDs, and confidence selection.
- Validate dossier, claim, and source IDs against `listSourceIntelligenceDossiers()`.
- Do not persist or restore evaluator result/verdict as trusted evidence.

- [ ] Write tests for valid restore, dossier/claim coherence, invalid source IDs, forged result rejection, and storage failures.
- [ ] Observe RED in CI.
- [ ] Implement minimal persistence module.
- [ ] Wire React restore/autosave/reset behavior.
- [ ] Run focused test, full `npm test`, and `npm run build`.

## Task 3: Time Architect persistence

**Files:**
- Create: `src/games/timeArchitectPersistence.js`
- Create: `tests/timeArchitectPersistence.test.js`
- Modify: `src/components/TimeArchitectExperience.jsx`

**Interfaces:**
- Persist challenge ID, event ordering, causal selection, source reference, temporal relation, and attempt count only if the challenge engine confirms them valid.
- Validate all event IDs and source references against `getTimeArchitectChallenge()`.
- Do not persist or restore evaluation results as evidence.

- [ ] Write tests for event permutation, invalid source, inconsistent relation, attempts, forged result, and storage errors.
- [ ] Observe RED in CI.
- [ ] Implement the validator and storage boundary.
- [ ] Wire React restore/autosave/reset behavior.
- [ ] Run focused test, full `npm test`, and `npm run build`.

## Task 4: Audit the remaining 13 experiences

**Files:** Existing components, game engines, persistence modules, and tests.

- [ ] Build a 16-row evidence matrix mapping each academy to exactly one flagship game.
- [ ] For each game, inspect actual mission count, gameplay actions, win/feedback conditions, replay/reset, difficulty progression, and accessibility.
- [ ] Inspect persistence modules and React wiring independently.
- [ ] Reuse and verify existing persistence for Composition Lab, Conversation Route, Ecosystem Balance, Hardware Diagnostic, Institution Mapper, Listening Detective, Map Narrator, and Market Equilibrium.
- [ ] Inspect Rhythm Engine's server progression separately from local practice.
- [ ] Add only missing behavior; do not duplicate or replace validated mechanics.
- [ ] Run focused and full regression suites after each change.

## Task 5: Supabase Rhythm final security and integration gate

- [ ] Verify deployed Edge Function source/version and JWT enforcement.
- [ ] Verify RLS, grants, SECURITY DEFINER search paths, and server-only RPC execution rights.
- [ ] Verify idempotency for same key/same payload and same key/different payload.
- [ ] Verify concurrency/replay protection and server-derived user identity.
- [ ] Run authenticated tests with two isolated test users; if safe test identities are unavailable, mark UNPROVEN.
- [ ] Do not weaken RLS or deploy a CORS change without a confirmed production origin and separate approval.

## Task 6: Git divergence and release readiness

- [ ] Review the one commit on `main` after common ancestor `369eba49`; its only changed file is `src/utils/rhythmAuthLifecycle.js`.
- [ ] Compare the main and working-branch versions and tests; record whether the difference is semantic or formatting-only.
- [ ] Prepare a safe reconciliation recommendation; do not merge/rebase without approval.
- [ ] Verify full CI and production build on the final candidate SHA.
- [ ] Run Chromium and WebKit browser flows; physical iPad Safari remains a user-device gate.
- [ ] Produce a final release report with all 16 games, backend, security, accessibility, tests, known limitations, and explicit go/no-go.
- [ ] Stop before publication; request separate approval.

## Completion contract

A game is COMPLETE only when its own gameplay, progression, persistence, integrity, accessibility, and automated verification gates are evidenced. A whole-platform release candidate is COMPLETE only when all 16 game rows are COMPLETE, Supabase security/integration is validated, Git reconciliation is approved and completed, CI/build are green, and browser/device gates are recorded. Publication remains a separate approval.
