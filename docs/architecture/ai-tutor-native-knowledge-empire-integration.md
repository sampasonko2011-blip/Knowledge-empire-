# AI Tutor — Native Knowledge Empire integration contract

- Status: PROPOSED architecture alignment, grounded in existing repository engines
- Date: 2026-12-23
- Branch: `phase6/stale-provider-response-gate`
- Scope: clarify the product architecture before further Phase 6 implementation

## 1. Product intent

The AI Tutor is not a separate learning product, a second knowledge base, or a generic chatbot bolted onto Knowledge Empire.

It is the conversational intelligence and adaptive teaching interface of the existing Knowledge Empire system. It receives a learner's question, interprets the educational goal, consults the relevant knowledge and learner context, selects a pedagogical intervention, and coordinates existing learning engines.

The learner should experience one coherent system: Knowledge Empire knows the curriculum and its relationships; the learner model provides provisional evidence about what this learner understands; the tutor turns that context into an appropriate explanation, question, activity, or simulation.

## 2. Existing repository foundations — observed

The inspected revision already contains meaningful foundations:

- `src/data/knowledgeGraphs.js` and `src/engines/knowledgeGraph.js`: subject knowledge graphs, concept identifiers, levels and prerequisite relationships.
- `src/engines/masteryOrchestrator.js`: mastery requires independent concept examination, applied challenge and delayed-retention evidence; assisted performance alone is insufficient.
- `src/engines/schoolAssessmentEngine.js`: structured assessment construction and grading contracts.
- `src/engines/aiTutorPolicyEngine.js`: pedagogical intervention selection across lesson, practice, assessment, simulation, lab, project, discussion, creative and transfer activities. It does not generate factual content, grade learners or update mastery.
- `src/engines/conversationalTutorOrchestrator.js`: conversation and turn preparation, policy selection, provider-request construction and quarantine of unverified model output.
- `src/engines/simulationDomainRegistry.js`, `simulationDomainDispatcher.js` and `simulationRuntime.js`: registered domain-specific simulation adapters and deterministic simulation execution.
- `tests/learnerTutorPolicyIntegration.test.js`: learner-facing factual lesson copy remains withheld until the evidence/policy gate authorizes it.
- `docs/dream-code-meta-gpt/design/phase-5-learner-experience-phase-6-tutor-brief.md`: defines the learner loop, reuse of existing engines, evidence boundaries, support fading and independence as the success criterion.

These are existing components to integrate, not a reason to rebuild parallel tutor, knowledge-graph, assessment, simulation or mastery systems.

## 3. Target request-to-teaching flow

1. **Understand the learner request.** Parse the question, target concept, academy, learning objective, requested depth and activity context. Ask a clarifying question if the target is ambiguous.
2. **Build a bounded learner context.** Retrieve only relevant learner-state fields: prior independent evidence, recent attempts, hint/support history, confirmed or suspected misconceptions, prerequisites, accessibility preferences and current assessment mode. Treat uncertain inferences as hypotheses, not facts.
3. **Retrieve Knowledge Empire knowledge.** Resolve the concept in the canonical knowledge graph; inspect prerequisites, related concepts, reviewed learning material, examples, assessment items and compatible simulation models. Retrieval is contextual and provenance-aware; "access to the whole system" means integrated, governed access to relevant knowledge, not dumping every record into a prompt.
4. **Select the pedagogical strategy.** Use the existing AI Tutor policy engine and learner evidence to choose among explanation, Socratic question, hint, worked example, alternate representation, guided practice, simulation, lab, project, discussion or transfer task. Do not let the language model unilaterally override independent-assessment policy or evidence requirements.
5. **Generate the conversational teaching response.** The language model is the natural-language reasoning and generation component inside this flow. It receives a structured, bounded context and an explicit intervention contract. It is not the authority for curriculum truth, answer keys, simulation results or mastery.
6. **Execute deterministic learning tools where applicable.** For a simulation, create/validate a mission and dispatch it to the existing domain registry/runtime. The model may explain the mission, ask for a prediction and interpret validated outputs, but it must not fabricate the numerical result. For objective assessment, use the assessment engine and its answer/rubric contracts.
7. **Verify before display.** Factual claims must be grounded in eligible, current, claim-linked learning evidence. Provider output remains unverified until the response and evidence gates accept it. If evidence is missing, contradictory or stale, withhold the factual claim, express uncertainty, ask for clarification or offer a safe non-factual next step.
8. **Collect learning evidence with provenance.** Record learner attempt, assistance level, task context and the source of any assessment. Provider-generated text itself is not learning evidence.
9. **Update the learner model only through authorized evidence paths.** Distinguish assisted performance, independent performance, assessment evidence and delayed retention. A single cognitive diagnostic or one interaction must not become a permanent learner label or a mastery claim.
10. **Adapt the next step.** Recompute the recommended explanation, prerequisite review, difficulty, simulation or transfer activity from the updated evidence. Fade assistance when independent evidence supports it.

## 4. Cognitive diagnostic and adaptive teaching

The cognitive examination/diagnostic should produce a structured, provisional profile, not a fixed "learning type".

Potential dimensions include:
- demonstrated prerequisite knowledge by concept;
- reasoning strategies and error patterns;
- verbal, symbolic, visual and applied task performance;
- response to hints and worked examples;
- confidence/calibration where measured;
- independent retention and transfer evidence;
- uncertainty and coverage gaps in the diagnostic itself.

The tutor uses this profile as one input alongside current task evidence and learner choice. It should choose the best-supported approach for the current concept and objective, not permanently classify the learner as a visual/auditory/kinesthetic learner. If evidence is sparse or conflicting, begin with a low-risk strategy and test which representation helps.

## 5. Simulation generation versus simulation execution

"Generate a simulation" means the tutor can compose a pedagogically appropriate mission using a supported domain model and existing simulation adapters.

Required sequence:
- identify the concept and learning objective;
- select a registered model for the correct academy/domain;
- construct a schema-valid mission with bounded parameters and explicit assumptions;
- invite the learner to predict or choose parameters when pedagogically useful;
- validate and run the deterministic simulation adapter;
- present actual outputs, graphs and assumptions;
- ask the learner to compare prediction with outcome;
- collect the learner's interpretation as an activity artifact, not automatic proof of mastery.

If no compatible registered model exists, the tutor must not pretend to have executed a simulation. It can offer an explanation, thought experiment or clearly labelled proposed simulation design instead.

## 6. Knowledge base versus learner-state persistence

These are related but distinct concerns:

- **Knowledge base:** canonical curriculum, concept graph, prerequisite links, reviewed sources, learning objects, simulation model definitions and assessment specifications. It evolves through governed content/versioning workflows.
- **Learner state:** individual progress, diagnostic observations, attempts, support history and evidence references. It requires appropriate authorization, privacy controls and durable storage.
- **Conversation/turn state:** active conversation identity, messages and provider receipts. Its authoritative owner must support the transactional invariant in ADR-0001.

The AI Tutor should access all three through explicit interfaces. The fact that Knowledge Empire contains the knowledge graph does not itself prove that learner-state or conversation persistence is durable or transactionally safe. Do not collapse all data into one ungoverned "AI memory".

## 7. Authority boundaries

| Responsibility | Authority |
|---|---|
| Curriculum structure and concept relationships | Knowledge Empire knowledge graph/content |
| Pedagogical intervention selection | AI Tutor policy engine |
| Natural-language response drafting | AI provider/model, under the contract |
| Factual authorization | Verified learning evidence and response gates |
| Simulation calculations | Registered deterministic simulation adapter |
| Objective grading | Assessment engine / validated rubric |
| Mastery decision | Mastery orchestrator using required independent proofs |
| Active-turn freshness and receipt uniqueness | Authoritative transactional persistence adapter (not yet identified) |

## 8. Phase 6 implementation sequence

1. Map existing knowledge, learner diagnostic, assessment, simulation, retrieval and mastery contracts; identify exact input/output schemas and avoid duplicate engines.
2. Define one typed/context contract that references canonical IDs and versioned evidence rather than copying the entire database into the model prompt.
3. Integrate the tutor policy engine with knowledge retrieval and learner-state inputs.
4. Define a provider-generation adapter that receives only the authorized intervention/context and returns a typed candidate.
5. Route simulation requests through the existing registry/dispatcher/runtime.
6. Verify provider output and cited claims before any learner-facing rendering.
7. Preserve independent assessment and mastery boundaries.
8. Complete ADR-0001 by identifying the actual server-side persistence owner, then implement the durable atomic active-turn/receipt adapter.
9. Add end-to-end contract tests for question → retrieval → policy → provider candidate → verification → simulation/activity → evidence capture, including refusal and stale-context cases.

## 9. Non-goals and safeguards

- No separate tutor database duplicating the canonical curriculum.
- No generic free-form chatbot bypassing the policy engine.
- No model-authored simulation numbers or answer keys treated as authoritative.
- No automatic mastery update from assistant messages, hints, assisted answers or a single diagnostic.
- No permanent cognitive/learning-style label from weak evidence.
- No disclosure of unrelated learner data to the provider; context is minimized to what the current task needs.
- No browser-only storage presented as production authority for cross-device conversations.
- No database/vendor choice, infrastructure installation, UI change, merge or deployment in this architecture-document increment.

## 10. Acceptance criteria for the integrated tutor

A learner can ask a question in natural language; the system identifies the relevant canonical concept and prerequisites; the learner's validated evidence informs an appropriate teaching strategy; the tutor gives a grounded explanation or asks a useful question; a simulation request routes to a compatible deterministic model and presents actual outputs; the learner can challenge or request another representation; independent assessment remains protected; and only eligible evidence updates mastery.

The tutor is considered successful when it improves accurate, independent, retained and transferable learning — not when it merely produces fluent answers.
