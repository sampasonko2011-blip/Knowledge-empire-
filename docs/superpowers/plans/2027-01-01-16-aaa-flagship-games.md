# 16 AAA Flagship Games — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expose exactly 16 canonical, bespoke flagship games (one per academy) while preserving all existing secondary game concepts as compatible modes and maintaining honest quality evidence.

**Architecture:** Add a canonical portfolio layer over the existing academy game blueprints and dedicated playable experiences. It selects one flagship per academy, nests every secondary blueprint under that flagship as a mode, preserves legacy blueprint IDs for mission adapters, and provides a strict evidence-based AAA quality gate. Existing game components are not replaced by a generic shell.

**Tech Stack:** React 19, JavaScript ES modules, Node built-in test runner, existing Vite build and GitHub Actions CI.

**Spec:** `docs/superpowers/specs/2027-01-01-16-aaa-flagship-games.md`

## Global Constraints

- Exactly 16 canonical academies and 16 canonical flagship games.
- Preserve all legacy secondary blueprint IDs as modes.
- One bespoke playable experience per academy; no generic placeholder.
- No route, SSR, screenshot or registry entry alone proves playability or AAA quality.
- Human Mastery gates remain Execution → Generalization → Transfer → Stress.
- No practice or game score awards mastery.
- No fabricated media, fake persistence or fake 3D.
- No merge, production migration, deployment or publication without explicit approval.

## Review Focus

- Duplicate/missing academy IDs must fail closed.
- Duplicate flagship IDs and duplicate mode IDs must be rejected.
- Unknown legacy mode references must not be silently dropped.
- Maths Anglais and Voltaire must retain their bespoke campaign IDs.
- A quality score without evidence must remain UNPROVEN.

---

### Task 1: Canonical flagship portfolio contract

**Files:**
- Create: `src/engines/flagshipGamePortfolio.js`
- Create: `tests/flagshipGamePortfolio.test.js`

**Interfaces:**
- `flagshipGamePortfolio`: immutable 16-entry portfolio.
- `getAcademyFlagship(academyId)`: canonical flagship or null.
- `getFlagshipMode(academyId, modeId)`: preserved secondary mode or null.
- `validateFlagshipPortfolio(portfolio, academyList)`: `{ errors }`.
- `evaluateFlagshipQuality(assessment)`: evidence-gated 12-dimension AAA decision.

- [ ] Write RED tests for 16 academies, one flagship each, legacy modes, bespoke campaigns, malformed registry and quality evidence.
- [ ] Run RED and confirm failure is caused by missing contract exports.
- [ ] Implement the minimum portfolio and quality gate.
- [ ] Run focused tests and verify GREEN.
- [ ] Run full `npm test` and `npm run build`.
- [ ] Commit the implementation.

### Task 2: Experience and mission compatibility

**Files:**
- Modify: `src/engines/gameDesignRegistry.js` only if needed for canonical access.
- Modify: `src/games/academyPracticeMissionAdapter.js` only if needed to preserve legacy mode resolution.
- Test: `tests/academyPracticeMissionAdapter.test.js`, `tests/academyExperienceSmoke.integration.test.js`.

- [ ] Verify all existing blueprint IDs still resolve to the correct academy and canonical flagship.
- [ ] Verify all 16 experiences map to exactly one canonical flagship.
- [ ] Verify practice payloads retain the legacy `gameId`, expose the canonical flagship ID, and remain formative-only.
- [ ] Run full suite and build.

### Task 3: Quality evidence ledger and game-by-game delivery

**Files:**
- Create: `docs/AAA_FLAGSHIP_QUALITY_LEDGER.md`
- Add per-game tests and evidence links as each game is improved.

- [ ] Score 12 quality dimensions for each flagship only when evidence exists.
- [ ] Mark unsupported or untested dimensions UNPROVEN.
- [ ] Improve one flagship at a time with real interaction, feedback, replay, accessibility, responsiveness and measured performance.
- [ ] Conduct browser/device playtests; do not claim AAA before evidence passes.
- [ ] Complete all 16 reviews before release readiness.

## Verification

- Exact 16/16 portfolio cardinality, 16/16 academy coverage, one canonical flagship per academy.
- All 48 historical blueprint IDs remain available as modes.
- No duplicate or orphaned IDs.
- All 16 game experiences have actual interactive behavior and no placeholder routes.
- Unit tests, integration tests, production build, accessibility, responsiveness, performance and playtest evidence.
- No merge, migration or publication.
