# Game Quality and Prototype Contract

Status: proposed engineering standard for Phase 6; acceptance gate before Phase 7.
Scope: all 16 academies and every game added to their portfolios.

## Product principle

Knowledge Empire is a learning world with a portfolio of genuinely different games. Three seed blueprints per academy are a starting floor, not a target or maximum. A game belongs to an academy because its learning mechanic depends on that discipline, not because its labels or art have been reskinned.

## Required quality dimensions

Every game proposal and implementation must specify:

1. **Disciplinary identity** — the target concept, prerequisite knowledge, authentic representations, and why its core mechanic is native to this academy.
2. **Core gameplay loop** — player goal, meaningful actions, system response, feedback, retry/variation, and a clear completion condition. No passive quiz wrapper presented as a game.
3. **Interaction and agency** — manipulable objects, decisions, construction, investigation, experimentation, or another meaningful action; input and output must be observable.
4. **Pedagogical validity** — explicit learning objective, expected reasoning, common misconceptions, scaffolding, independent attempt, and transfer opportunity.
5. **Adaptive challenge** — difficulty changes only from relevant learner evidence; adaptation must be explainable and bounded.
6. **Feedback quality** — timely, specific, actionable feedback that distinguishes error types and supports a new attempt without silently supplying independent-assessment answers.
7. **Progression and replayability** — varied missions, meaningful unlocks, increasing conceptual depth, and more than cosmetic score chasing.
8. **Presentation quality** — coherent art direction, readable hierarchy, purposeful animation/audio, responsive layouts, and clear state transitions.
9. **Accessibility and input parity** — keyboard, touch, reduced-motion support, contrast, readable text, non-color-only cues, and accessible alternatives for audio/visual-only information.
10. **Reliability and performance** — deterministic rules where appropriate, graceful invalid-state handling, no lost progress, responsive interaction, and bounded resource use.
11. **Evidence integrity** — separate game score, assisted completion, independent performance, transfer evidence, and mastery decision. Simulation output is not real-world qualification.
12. **Privacy and safety** — no public leaderboards or social exposure by default for minors; collect only necessary learning data; no manipulative streaks or engagement rewards.

## Portfolio diversity rules

- Each academy must retain at least three distinct seed blueprints.
- Portfolios are unbounded by an exact count; additions must pass the same quality checks.
- Within one academy, games must target meaningfully different skills or use materially different mechanics.
- Across academies, shared engine infrastructure is allowed, but the player-facing mechanic, content model, feedback, and assessment evidence must remain discipline-authentic.
- A generic template with changed nouns, colors, or questions does not count as a distinct game.
- Prefer a small number of excellent, fully playable games over many empty stubs.

## Prototype and release workflow

1. Design brief and discipline review.
2. Test-first mechanics and learning-evidence contract.
3. Implement a runnable, isolated prototype.
4. Verify core loop, failure states, accessibility, responsive behavior, and performance.
5. Run pedagogical review against the objective and misconceptions.
6. Record known limitations and evidence.
7. Promote only after review; publishing/deployment is a separate authorization.

The intended WebsitePublisher path `/prototype` is a visual test destination only if the platform can provide an unpublished/staging surface. WebsitePublisher page creation and edits publish immediately; do not use them for unapproved sandbox changes. Until an unpublished surface is verified, keep prototypes in the repository or a local preview and use WebsitePublisher's read-only preview only to inspect already-published pages.

## Minimum acceptance gate for a playable game

- [ ] A player can start, act, receive system feedback, retry, and finish.
- [ ] The main mechanic is unique to the intended learning objective.
- [ ] At least one non-trivial decision or manipulation changes the game state.
- [ ] Success and failure conditions are explicit and test-covered.
- [ ] The feedback explains the reasoning gap and supports a next attempt.
- [ ] An independent attempt is distinguishable from a tutor-assisted attempt.
- [ ] Keyboard and touch interactions are usable.
- [ ] Accessibility and reduced-motion behavior are checked.
- [ ] No score, XP, streak, or completion flag is treated as mastery by itself.
- [ ] The game has passed automated tests and a human playtest before release.

## Phase 6 / Phase 7 boundary

Phase 6 may establish contracts, prototypes, adapters, and integration evidence. Phase 7 begins only when the integrated tutor, context, mission, and learning-experience systems can deliver a complete learner journey with verified evidence. Phase 8 challenges the whole product adversarially, including pedagogy, security, accessibility, performance, and regressions.
