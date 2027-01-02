# Knowledge Empire — 16 AAA Flagship Games Design

**Status:** Approved direction; implementation and quality evidence pending.
**Canonical branch:** `product/daily-quests-human-mastery`
**Scope:** Consolidate the existing 49 academy game blueprints into exactly 16 canonical, bespoke flagship games — one per academy — while retaining secondary concepts as modes/challenges inside the relevant flagship.

## Product outcome

A learner enters one academy and encounters one recognisable flagship game with a coherent world, a distinctive disciplinary core loop, meaningful player agency, progressive mastery depth, clear feedback and replayable missions. Secondary game concepts remain available as named modes, mission types, scenarios or challenge modifiers inside that flagship; they are not presented as independent games.

The 16 existing playable routes remain the delivery surface:
- Anglais A — Listening Detective
- Arts plastiques — Composition Lab
- Civics — Institution Mapper
- Économie — Market Equilibrium
- Espagnol — Conversation Route
- Geopolitics & IR — Source Intelligence
- HG Anglais — Map Narrator
- Histoire-Géographie — Time Architect
- Informatique — Hardware Diagnostic Lab
- Mathématiques — Function Lab
- Maths Anglais — Equation Expedition
- Musique — Rhythm Engine
- Physique-Chimie — Motion Pilot
- SVT — Ecosystem Balance
- Technologie — Prototype Forge
- Voltaire — Atelier des Mots

## Architecture

Each academy design exposes exactly one item in `games`. That item is the canonical flagship and carries:
- stable canonical ID and title;
- academy-specific core skill, primary mechanic, win condition, feedback and progression;
- a playable experience identifier that maps to the existing academy component/campaign;
- a `modes` array containing the existing secondary blueprint concepts (no secondary mode is counted as a separate flagship).

The existing 49 blueprint concepts are preserved as modes. The two bespoke campaigns (Equation Expedition and Atelier des Mots) remain the canonical game identity for Maths Anglais and Voltaire; their existing blueprint concepts become modes within those games.

Expose explicit lookups for a canonical flagship and its modes. Existing mission adapters must continue to accept their established blueprint IDs while resolving them to the canonical flagship. Do not break saved identifiers or learning mission payloads.

## AAA quality target — evidence-gated, not a label

AAA is a target to be demonstrated, never inferred from a name, route, screenshot or passing unit suite. Each game is evaluated on a 0–4 scale for these dimensions:

1. Disciplinary authenticity and meaningful learning integration.
2. Distinctive, legible core loop (player action → consequence → feedback → progression).
3. Player agency and genuinely manipulable systems.
4. Mechanical depth, skill expression and fair challenge.
5. Level/mission design, pacing and meaningful variety.
6. Immediate, actionable feedback and explainability.
7. Progression, replayability and challenge scaling.
8. Accessibility (keyboard/touch, readable contrast/text, reduced motion, non-audio-only signals).
9. Responsive mobile/tablet/desktop behavior and input quality.
10. Reliability, error recovery, save/resume and deterministic replay where applicable.
11. Performance and visual/audio polish on target devices.
12. Evidence integrity: formative game outcomes never fabricate mastery; Human Mastery gates remain independent.

A dimension can be scored only with a recorded evidence reference and a test/playtest method. Missing evidence yields `UNPROVEN`; any score below 3 yields `REJECTED` for the AAA gate; all 12 dimensions at 3+ with evidence yields `VALIDATED` for that game. This is a quality rubric, not a claim that any current game already meets AAA.

## Hard invariants

- Exactly 16 academies and exactly 16 canonical flagship games, one per academy.
- Exactly one canonical game in each academy's `games` array.
- All 49 existing academy blueprint IDs remain discoverable as modes, including each flagship's primary-mode alias and remain compatible with mission adapters.
- No game is considered complete merely because it has a route, registry entry, static mock-up or SSR markup.
- No fake 3D, fabricated assets, fake audio, fake persistence, client-only mastery or unsupported quality claims.
- Human Mastery remains Execution → Generalization → Transfer → Stress; a game score or formative practice does not award a gate.
- Keep all subject-specific scope intact, including hardware architecture in Informatique.
- No merge, production migration, deployment or publication without separate explicit approval.

## Verification strategy

- Unit tests: exact academy/game cardinality, unique IDs, one flagship per academy, modes preserved, mode lookup, compatibility aliases and malformed-registry rejection.
- Integration tests: all 16 existing experiences render with real interactive controls and are correctly bound to the canonical game ID.
- Interaction tests: meaningful state change, feedback, invalid-input recovery, replay/reset and persistence/resume behavior for each game.
- Accessibility and responsive checks: keyboard/touch, reduced motion, labels, contrast, layout at mobile/tablet/desktop widths.
- Performance and device QA: real browser/device measurements; no performance claim without measurements.
- Quality review: 12-dimension evidence ledger per game; untested dimensions stay UNPROVEN.

## Non-goals of the first consolidation tranche

- Rebuilding all 16 game implementations in one risky rewrite.
- Replacing bespoke games with a generic game shell.
- Publishing or merging the branch.
- Creating or applying production Supabase migrations.
- Declaring AAA achieved before evidence is collected.
