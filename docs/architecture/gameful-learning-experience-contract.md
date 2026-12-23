# Knowledge Empire — gameful learning experience contract

- Status: PROPOSED product/architecture contract grounded in existing repository foundations
- Date: 2026-12-23
- Audited base: `d1275ef3478d3c40b237028f33c9b5f7b9874a06`
- Branch: `phase6/stale-provider-response-gate`

## 1. Product intent — learning should feel like an adventure

Knowledge Empire should feel inviting, expressive, responsive and rewarding to explore. The learner enters a coherent world of academies, missions, experiments, creative challenges, discoveries and mastery paths.

The desired "SWAG" is product character: confident visual identity, meaningful motion and feedback, satisfying interactions, memorable mission framing, polished mini-games and a sense that each action advances a meaningful journey. It must not become noisy decoration or a pressure loop.

Every session should offer an interesting mission, a reason to think, visible progress and a meaningful next discovery — while genuine mastery remains earned through independent learning evidence.

## 2. Existing foundations — observed

- `src/engines/gameDesignRegistry.js`: academy-specific simulation blueprints and three distinct mini-game designs per academy.
- `tests/gameDesignRegistry.test.js`: validates academy coverage and three distinct mechanics per academy.
- `tests/globalGameDesignCoverage.test.js`: validates design coverage while explicitly preserving `blueprintStatus: design_blueprint_only` and `runtimeStatus: not_verified`.
- `src/engines/learningExperienceOrchestrator.js`: shared Learn → Practice → Feedback → Apply → Review → Progress state machine.
- `src/engines/learningExperiencePresentation.js`: learner-facing stage presentations and allowed next actions.
- `src/engines/masteryOrchestrator.js`: authority for mastery decisions using independent evidence requirements.
- `src/engines/aiTutorPolicyEngine.js`: selects pedagogical activity/intervention.

These are substantial design and contract foundations. They do not prove that every mini-game is playable, that XP/reward systems exist, or that the whole experience is already game-like at runtime.

## 3. Shared experience loop

1. **Discover:** enter an academy, concept, story hook or challenge; show why it matters.
2. **Choose:** offer a few meaningful next actions (learn, investigate, practice, simulate, create, debate, apply).
3. **Play / Explore:** interact with a subject-specific mechanic, not a generic quiz skin.
4. **Think:** predict, explain, select evidence, construct, compare or decide.
5. **Feedback:** make the consequence of reasoning visible; identify what changed and why.
6. **Prove:** when appropriate, offer an independent challenge without hidden assistance.
7. **Progress:** show explored concepts, skills under development, evidence earned and available next missions.
8. **Return:** recommend a purposeful next step or spaced review, without guilt or pressure.

Learners can choose another eligible activity. The tutor explains recommendations but does not force one fixed path.

## 4. Three layers — never conflate them

- **Game presentation:** narrative framing, mission names, visual states, animations, sound preferences, collectibles/cosmetics and navigation.
- **Learning activity:** task mechanics, objectives, item/mission versions, attempts, hints, artifacts, feedback and outcomes. Reuse existing game blueprints, simulation adapters, lesson contracts and learning-experience state machine.
- **Evidence and mastery authority:** decides whether an attempt is assisted or independent, evidence is valid, retention/transfer is demonstrated and mastery can be awarded.

The game layer may celebrate a verified achievement; it cannot manufacture one.

## 5. Reward principles

Potential rewards (PROPOSED, not implemented):
- discovery of a new concept or academy pathway;
- mission completion with a meaningful artifact;
- independent demonstration of a skill;
- evidence-based explanation;
- correction of a misconception followed by success on a fresh task;
- delayed retention or transfer;
- thoughtful creative, practical or collaborative work.

Potential reward forms: private concept constellations, mission stamps, skill emblems tied to evidence level, cosmetic customization of a private workspace, narrative chapters, optional side quests unlocked by prerequisite readiness, personal bests with clear task context, and collections of learner-created artifacts.

Do not award mastery points for time online, streak maintenance, opening the app, number of messages, answer spam, repeated identical retries or accepting an AI explanation. Avoid random reward mechanics and paid/competitive pressure.

If XP is later introduced, define separate auditable categories (e.g. exploration, practice effort, independent proof, transfer). A single aggregate XP total must never imply academic mastery. Mastery remains sourced from the mastery engine.

## 6. AI Tutor's role

The AI Tutor is the in-world guide, strategist and responsive teaching partner — not a detached chatbot and not a game master that invents outcomes.

It should understand learner intent; retrieve canonical knowledge and authorized learner evidence through Tutor Context Engine; select a strategy using the existing policy; frame a task as a compelling mission without changing its objective; adapt difficulty/support to evidence while preserving learner choice; orchestrate only registered simulations and playable activities; narrate validated results; preserve independent assessment; celebrate only verified progress; and suggest a purposeful next mission, review or transfer challenge.

Tone: energetic, clear, respectful, curious and age-appropriate. Never patronizing, manipulative, excessively verbose or falsely congratulatory. Provide a calm/minimal presentation mode.

## 7. Subject-specific mechanics

Each academy preserves its discipline's natural mode of thinking: languages use listening, dialogue, argument and storytelling; arts use composition, materials, critique and making; civics/geopolitics/history use evidence, perspectives and causal reasoning; economics uses models, incentives and trade-offs; mathematics/sciences use prediction, experiments, proofs and model interpretation; computing/technology use systems reasoning and diagnosis; music uses listening, structure, composition and reflection.

The three existing mini-game blueprints per academy are the design inventory. Each eventually needs a runtime adapter, interaction contract, accessibility alternative, evidence rules and tests. Do not claim playable coverage until verified.

## 8. UX quality bar — "SWAG" with usability

- Coherent design system and strong academy identity, not 16 unrelated apps.
- Clear mission hierarchy: one primary action, few secondary choices, visible objective and success criteria.
- Immediate, meaningful feedback; no gratuitous animation.
- Responsive transitions with reduced-motion support.
- Keyboard, screen-reader, touch and non-drag alternatives.
- Truthful progress states: explored, practicing, independently demonstrated, retention pending, transfer demonstrated.
- Accessible contrast, legible typography, uncluttered screens and predictable navigation.
- Sound and motion optional; pause, exit, resume where persistence supports it, or choose another route without penalty.

## 9. Safety, motivation and privacy

Especially for school-age learners: no public leaderboards, public ranking or public learner profiles by default; no punitive streak loss, countdown pressure, guilt copy or FOMO; no rewards for time spent or compulsive checking; no loot boxes or pay-to-progress; no public disclosure of learner diagnostics; minimize data and keep progress private by default; use inclusive, non-shaming themes; keep competitive modes optional and focused on task performance rather than learner worth.

## 10. Implementation sequence

1. Inventory game registry, learning-session contract, mastery evidence and UI surfaces.
2. Define a shared Mission/activity adapter referencing canonical academy, concept, objective, blueprint and version IDs; do not duplicate content/evidence.
3. Define events: mission started, attempt submitted, feedback reviewed, artifact created, independent proof verified, retention/transfer verified, mission completed.
4. Build one vertical slice using one existing mini-game blueprint and the current learning state machine.
5. Test that unverified provider output cannot emit rewards; assisted work cannot earn independent-proof rewards; duplicate/stale events cannot double-award; mission completion does not imply mastery.
6. Connect AI Tutor policy/context to mission adapter.
7. Add visual design and motion/sound after interaction/evidence contracts stabilize.
8. Expand academy coverage incrementally; each mini-game needs runtime, accessibility, evidence and regression tests.
9. Evaluate engagement alongside delayed unaided learning, transfer, agency, accessibility and wellbeing. Reject changes that increase engagement while degrading learning or wellbeing.

## 11. Acceptance criteria

A learner can understand a compelling mission and its objective; choose meaningful activities; interact with a discipline-specific mechanic; receive actionable feedback and revise; see private truthful progress; receive a celebration only from a verified event; ask the AI Tutor for adaptive help; complete an independent task without hidden assistance; understand that mission completion, XP and mastery are distinct; and leave without penalty.

Animations, XP, badges, mini-game names or high session time alone are not acceptance. The decisive outcome remains accurate, independent, retained and transferable learning.

## 12. Explicit non-goals

No new XP economy, reward database, leaderboard, game engine or duplicate mini-game registry. No UI implementation, WebsitePublisher changes, provider/database/authentication/persistence decision, merge, publish or deployment in this increment.

This document aligns gameful learning with the existing architecture; it does not claim runtime implementation.
