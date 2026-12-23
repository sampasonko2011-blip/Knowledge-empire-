# AI Tutor integration audit — current implementation versus target

- Status: OBSERVED / VALIDATED audit; implementation gaps remain
- Date: 2026-12-23
- Audited revision: `9c4493d6e913f1c352f8b213a21d4819db2daac3`
- Branch: `phase6/stale-provider-response-gate`

## Executive result

The recent architecture documents are directionally correct and consistent with the inspected engines. CI #601 is GREEN: unit tests and production build completed successfully.

However, GREEN means the existing repository tests and build pass. It does not mean the integrated AI Tutor, learner diagnosis, knowledge retrieval, provider execution, simulation orchestration, or durable persistence are implemented end to end.

The AI Tutor should remain a native conversational orchestration layer over Knowledge Empire's canonical knowledge and learning engines. It must not become a second knowledge base or an ungoverned chatbot.

## Verified existing foundations

| Area | Observed implementation | Status |
|---|---|---|
| Curriculum graph | `src/data/knowledgeGraphs.js`, `src/engines/knowledgeGraph.js`; concept IDs and prerequisite graph validation/pathway helpers | PRESENT |
| Pedagogical policy | `src/engines/aiTutorPolicyEngine.js`; activity-specific intervention and independent-assessment protection | PRESENT |
| Conversation orchestration | `src/engines/conversationalTutorOrchestrator.js`; conversation, prepared turn, policy, provider-request shape and output quarantine | PRESENT, PARTIAL |
| Response gate | Provider output can be routed through `acceptTutorProviderResultThroughGate`; local acceptance returns unrenderable candidate only | PRESENT, PARTIAL |
| Evidence resolver | `src/engines/evidenceResolver.js`; pinned source/version/claim, source scope, digest/excerpt integrity and freshness checks | PRESENT, PARTIAL |
| Assessment | `src/engines/schoolAssessmentEngine.js` and related assessment modules | PRESENT |
| Mastery | `src/engines/masteryOrchestrator.js`; independent concept exam, applied challenge and delayed-retention proofs | PRESENT |
| Simulation registry/dispatcher | Academy + model routing, mission validation and adapter execution | PRESENT, PARTIAL |
| Simulation runtime | A concrete kinematics constant-acceleration model is present | PRESENT, LIMITED COVERAGE |
| Learner experience | `src/components/LearnerExperience.js`; fractions demonstration with temporary in-memory session | DEMO / LOCAL STATE |

## Important gaps confirmed by source inspection

1. **No dedicated Tutor Context Engine was found.** The orchestrator accepts a caller-supplied `learnerState` object (defaulting to empty) and constructs a narrow context from the conversation. It does not itself retrieve learner evidence, diagnostics, knowledge graph prerequisites, approved learning objects or compatible simulation models.

2. **No dedicated cognitive-diagnostic engine was found in the audited tree.** The learner experience contains a fixed fractions demonstration and sample misconception feedback; that is not a validated, general cognitive diagnostic profile. Any cognitive profile must be treated as provisional until a real assessment instrument and evidence model exist.

3. **No integrated knowledge-retrieval path was found in the conversational orchestrator.** The current provider request has an empty `sourceRefs` array and carries the conversation's academy/concept/objective/activity context. The evidence resolver is a useful lower-level component, but it is not itself a complete curriculum retrieval service.

4. **Provider execution is not implemented by turn preparation.** The orchestrator prepares a provider request; the preparation code explicitly does not invoke a provider. Provider output is quarantined and cannot render or count as learning evidence.

5. **Simulation orchestration is not yet connected to tutor conversation.** Registry and dispatcher contracts exist and are tested, but the audited tutor orchestrator does not select/create/run a simulation mission. The concrete runtime coverage inspected includes kinematics; broad academy coverage must not be assumed.

6. **Learner state and conversation persistence are not production-durable in this repository.** The demo explicitly describes temporary in-memory session state. ADR-0001 remains PROPOSED; no production backend or transactional persistence owner is identified in the audited branch.

7. **Locale/i18n infrastructure was not found.** This is not a blocker for Tutor Context Engine or Phase 6 core architecture. UI localization can be added when product language requirements are defined; it is separate from backend persistence and learner-context retrieval.

## Review of the recent architecture documents

- `adr-0001-transactional-active-turn-receipts.md`: correct to defer vendor choice and require one transaction for active-turn identity comparison plus receipt insertion. Durable cross-process behavior remains UNPROVEN.
- `deployment-topology-inventory.md`: correctly distinguishes repository evidence from external hosting/backend possibilities.
- `ai-tutor-native-knowledge-empire-integration.md`: correctly defines the native tutor model, evidence boundaries, simulation authority and mastery constraints. Its implementation sequence should explicitly treat the cognitive diagnostic and Tutor Context Engine as missing work, not existing engines.

No contradiction requires reversing the architectural direction. The main risk is mistaking documented target behavior for shipped implementation.

## Recommended implementation order

1. **Contract inventory first:** map canonical knowledge graph, content/source registry, learner experience state, assessment results, misconception feedback, mastery evidence, simulation mission and response-gate schemas. Identify exact owners and version fields.
2. **Build Tutor Context Engine as an adapter/orchestrator, not a new database:** accept a learner request and authorized interfaces; resolve concept/prerequisites; fetch only relevant approved knowledge and learner evidence; return a typed, bounded, provenance-carrying context.
3. **Connect the existing policy engine:** pass validated learner evidence and the current assessment mode; preserve the independent-assessment no-help invariant.
4. **Add provider generation behind a server-side boundary:** provider credentials never enter browser code; provider returns a typed candidate, not authority.
5. **Connect simulation mission planning to existing registry/dispatcher/runtime:** only registered models execute; unsupported models produce a clearly labelled alternative, never fabricated simulation output.
6. **Verify factual output and stale-turn identity before rendering.**
7. **Persist learner state, conversation state and receipts through an identified backend owner:** complete ADR-0001 and test against the actual transactional engine before claiming durable guarantees.
8. **Add end-to-end integration tests:** request → retrieval → learner context → policy → provider candidate → verification → optional simulation → evidence capture → authorized mastery update.

## Locale / local development clarification

No locale package or database should be installed merely to begin this architecture work.

- If "locale" means language/region formatting: not required for the Tutor Context Engine. Add i18n only when supported UI languages, translation ownership and formatting requirements are decided.
- If "local" means running the app locally: the existing Vite development script is enough for frontend work.
- If "local" means a local database/server: do not choose one yet. The production persistence owner and deployment topology must be established first. A local in-memory or SQLite prototype cannot be represented as the production cross-process authority without topology and concurrency proof.

## Acceptance boundary

Phase 6 can claim the integrated tutor only when a real learner request is grounded in canonical Knowledge Empire content, adapted using validated learner evidence, routed through the existing policy and simulation/assessment engines, verified before display, and recorded without turning assisted model output into mastery evidence. Transactional turn/receipt persistence requires separate real-engine concurrency and restart proof.

No provider, database, locale package, UI change, merge or deployment is introduced by this audit.
