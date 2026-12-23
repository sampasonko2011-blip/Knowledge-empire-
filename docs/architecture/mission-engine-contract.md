# Mission Engine Contract

Status: Proposed architecture contract; no playable-game or mastery claim.
Branch baseline: `phase6/tutor-core` at `49d53b74a8c5f95793e3b7c355afe8c84ca1339e`.
Scope: connect existing academy game blueprints and learning-experience sessions without creating a parallel curriculum, mastery system, or reward ledger.

## 1. Verified baseline

- `src/engines/gameDesignRegistry.js` contains 16 academy designs and 3 distinct mini-game blueprints per academy (48 blueprints total).
- A blueprint describes environment, mission, observation mechanic, solution evidence, core skill, mechanic, win condition, feedback, and progression. It is design metadata, not an executable game.
- `src/engines/learningExperienceOrchestrator.js` already owns the learner-session lifecycle: Learn, Practice, Feedback, Apply, Review, Progress. It distinguishes assisted from independent attempts and application evidence.
- `src/engines/learningExperiencePresentation.js` provides stage presentation metadata.
- `src/engines/simulationMissionEngine.js` currently registers one executable domain model: 2D constant-acceleration kinematics for Physique-Chimie. It generates guided-exploration, application, and transfer missions. This does not make all 48 blueprints playable simulations.
- `src/engines/aiTutorPolicyEngine.js` selects pedagogical interventions; it explicitly does not generate factual content, grade learners, or update mastery.

## 2. Mission Engine responsibility

The Mission Engine is an orchestration and adaptation layer, not a second source of curriculum truth. It must:
1. Resolve academy and concept identifiers against canonical academy/knowledge registries.
2. Select a compatible blueprint from `gameDesignRegistry` using the learner's current objective, evidence-backed state, prerequisites, accessibility needs, and available runtime capability.
3. Resolve a real activity adapter (lesson, retrieval practice, simulation, project, discussion, creative task, or transfer) supported by existing engines.
4. Produce a validated mission specification with objective, steps, constraints, interaction contract, feedback contract, evidence requirements, and completion conditions.
5. Start or advance the existing learning-experience session through its legal transitions.
6. Return an explicit unavailable/unsupported result when no compatible executable adapter exists. Never pretend a blueprint was executed.

## 3. Contract boundaries

- `gameDesignRegistry`: canonical design blueprints only; do not duplicate or mutate its catalog in the Mission Engine.
- `knowledgeGraph` / academy registries: canonical concept identity, relationships and prerequisites.
- `aiTutorPolicyEngine`: pedagogical strategy recommendation; Mission Engine translates the recommendation into an available activity.
- `simulationMissionEngine` and simulation runtime: executable simulation capability. Availability is determined by registered domain models and runtime support, not by a blueprint's prose.
- `learningExperienceOrchestrator`: authoritative session lifecycle and attempt/evidence boundaries.
- `learningExperiencePresentation`: presentation metadata; UI remains a separate consumer.
- mastery/evidence engines: sole authority for mastery decisions. Mission completion is not mastery.

## 4. Proposed mission specification

A mission specification should be versioned and immutable once started, and contain:
- stable mission/session identifiers and schema version;
- academyId, conceptId, objectiveId and source blueprint ID;
- activityType and adapterId with adapter capability/version;
- learner-state snapshot reference and the evidence freshness/provenance used for adaptation;
- ordered steps, learner actions, hints and accessibility alternatives;
- completion criteria and evidence policy;
- reward preview (if any), separate from mastery;
- explicit runtime status: planned, ready, running, completed, unavailable, rejected, or failed.

Do not copy sensitive learner data into mission definitions. Store references or the minimum task-specific context required.

## 5. Selection and adaptation rules

- Prefer the smallest effective intervention selected by Tutor Policy: explanation, worked example, retrieval, guided simulation, application, discussion, creative production, or transfer.
- Use only evidence that is present, attributable, sufficiently fresh for the decision, and relevant to the target skill. Unknown is not zero; missing evidence must not be interpreted as a weakness or mastery.
- Adapt difficulty from demonstrated performance, hint dependence, misconception evidence, and prerequisite status—not from time online, message count, streaks, or engagement alone.
- Preserve learner agency: allow a clear explanation of why an activity was selected and an accessible alternative when possible.
- A blueprint with no executable adapter must be offered as a future design or replaced by a supported activity, never rendered as a live game.

## 6. Completion, rewards and evidence

Keep separate:
- activity/mission completion;
- XP or cosmetic progression;
- independent performance evidence;
- durable mastery decisions.

Rewards may celebrate verified learning artifacts, successful independent application, useful revision, or validated transfer. They must not be awarded for time spent, daily streaks, raw message volume, or unverified assisted success. XP never changes mastery state. A completed mission cannot directly write mastery.

Assisted attempts remain assisted. Hints, worked examples, model-generated responses, and AI corrections cannot be relabelled as independent evidence. The existing learning-experience and mastery policies remain authoritative.

## 7. Safety, integrity and accessibility

- Validate every mission specification before execution; reject unknown schemas, mismatched academy/concept/model IDs, unsupported adapters, and malformed criteria.
- Treat learner text and provider output as untrusted input. No model output can grant itself execution authority or award evidence.
- Simulations must expose model assumptions, limits, and the distinction between simulated output and real-world outcomes.
- Provide keyboard, touch, screen-reader and reduced-motion-compatible interaction contracts at the adapter/UI boundary.
- Avoid manipulative engagement loops, punitive streak loss, public ranking pressure, and reward schedules that incentivize excessive use.

## 8. Test strategy (TDD)

Before implementation, add contract tests proving:
1. all 16 academies resolve exactly three existing blueprint references (48 total), with no duplicate IDs;
2. unsupported blueprint/runtime combinations return unavailable rather than claiming execution;
3. supported simulation missions resolve only registered domain models and prerequisites;
4. mission creation does not mutate blueprint registry entries;
5. mission lifecycle uses legal learning-session transitions only;
6. assisted attempts never become independent evidence;
7. mission completion and rewards never update mastery;
8. missing/stale learner evidence does not silently alter difficulty;
9. malformed, cross-academy, unknown-version and provider-injected specifications fail closed;
10. accessibility alternatives and model assumptions survive serialization and presentation.

Run focused Node tests first, then the full `node --test` suite and `npm run build` as required by repository CI.

## 9. Explicit non-goals for this slice

- Implementing 48 playable mini-games.
- Adding a second XP, learner-profile, curriculum, mastery, or persistence database.
- Choosing or installing a new backend.
- Publishing or redesigning the UI.
- Treating the current single kinematics model as broad simulation coverage.

## 10. Exit criteria

The Mission Engine contract is ready for implementation only when its tests establish that it composes existing registries and engines, accurately reports runtime capability, preserves independent-evidence boundaries, and fails closed. Phase 7 pilot readiness additionally requires a complete learner journey through Tutor Context, Tutor Policy, Mission Engine, an actual activity adapter, learning-session lifecycle, and independently validated learning evidence.
