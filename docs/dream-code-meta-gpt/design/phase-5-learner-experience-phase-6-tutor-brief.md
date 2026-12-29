# Knowledge Empire — Phase 5 learner experience / Phase 6 tutor design brief

**Status:** PROPOSED — awaiting product approval before behavior-changing implementation  
**Repository:** `sampasonko2011-blip/Knowledge-empire-`  
**Branch:** `product/learning-experience-foundation`  
**Observed base revision:** `a6a477903931127528e90c97099557f7f33ee097`  
**Scope:** Phase 5 vertical slice that creates a safe foundation for Phase 6; this does not unlock or implement the AI tutor.

## 1. Product outcome

Turn the existing academy prototype into the first real, shared learner journey. A learner should be able to understand a goal, study a short lesson, attempt a task, receive actionable feedback, revise, apply the idea in a new context, and review what the evidence does and does not show.

The tutor should ultimately make itself less necessary over time. Success is independent performance after support is removed, not chat volume, time-on-platform, assisted accuracy, or the model's own mastery assertion.

## 2. Observed baseline

- The current React application is a single-page academy catalogue with a physics motion simulation and academy-specific simulation/game briefs.
- Academy game cards explicitly identify themselves as design-only, not yet playable.
- Phase 5 already has:
  - lesson contract validation (schema 2.0.0);
  - an in-memory session orchestrator for Learn → Practice → Feedback → Apply → Review → Progress;
  - a presentation mapper for those stages.
- The orchestrator separates assisted work from independent evidence and does not claim durable persistence.
- The stage presentation mapper is not yet connected to the React learner experience.
- Existing engines cover adaptive learning, adaptive pathways, concept learning units, curriculum, learning pathways, mastery orchestration, assessment and knowledge transfer. The implementation must inspect and reuse these rather than create duplicate models.
- Current package scripts use Node's built-in test runner (`node --test`) and Vite production build. No React component testing library is currently declared.
- Current UI has no demonstrated authenticated learner account, server-side authorization, durable persistence, or complete shared learner loop.

## 3. Proposed first increment — narrow vertical slice

**Recommendation:** integrate one reusable learner-experience panel into the existing academy selection flow, using a small, clearly labelled Mathematics fractions demonstration as the first content fixture. Keep the component and session contract subject-neutral; the sample lesson is only a pilot fixture, not a hard-coded restriction to Mathematics.

The first slice should:
1. Present a student-readable objective and observable success criteria.
2. Present concise explanation content and one worked example.
3. Allow a learner to start practice and submit a response.
4. Record whether a hint or other assistance was used.
5. Show feedback tied to the response, including a concrete next action.
6. Require a revision/application artifact before review.
7. Show a completion summary that explicitly says a completed session is not proof of durable mastery.
8. Keep session state in memory only; do not label it saved or persistent.
9. Expose clear restart/exit behavior and avoid collecting personal data.

The UI should consume the existing `learningExperienceOrchestrator` and `learningExperiencePresentation` contracts. It should not reimplement stage transitions inside React.

## 4. Architecture boundaries

- **Content contract:** validates versioned lesson content and evidence policy.
- **Session orchestrator:** owns allowed state transitions and evidence provenance.
- **Presentation model:** owns stage copy and permitted next-event metadata.
- **React learner experience:** renders the current session and dispatches explicit events; it must not invent transitions.
- **Existing domain engines:** remain responsible for subject-specific concepts, pathways, assessment, transfer and mastery. Integrate them through explicit adapters only when a real requirement is demonstrated.
- **Persistence:** out of scope for this first UI slice. A future persistence layer must distinguish draft, saving, saved, retryable failure and submitted states based on actual backend acknowledgements.
- **AI tutor:** out of scope until Phase 6 gates. Do not add a general free-form chatbot as a shortcut.

## 5. Pedagogical evidence and design implications

### Supported principles, with boundaries

- **Structured intelligent tutoring can help, but outcomes vary by design and comparison condition.** A 2025 systematic review of 28 K–12 ITS studies (4,597 students) found generally positive effects, attenuated when compared with non-intelligent tutoring systems; it also called for longer interventions, larger and more diverse samples, and more ethical investigation.
- **Generative AI can raise assisted practice scores while weakening unaided performance.** In a 2025 high-school mathematics field experiment, GPT Base increased practice grades by 48% but reduced subsequent unaided exam grades by 17%; a hint-oriented guarded tutor mitigated the observed harm, but this does not establish a general learning benefit across subjects.
- **Hints should preserve learner work.** Prefer a contextual cue or partial strategy before revealing a worked solution; if the learner remains stuck, teach the prerequisite or model the reasoning, then return to a fresh unaided task. This escalation policy is a product hypothesis to test, not a universal law.
- **Learner models must distinguish prediction from mastery.** A systematic review of Bayesian Knowledge Tracing found that many studies evaluate next-answer prediction, while relatively few validate inferred mastery against post-tests. A model that predicts the next response accurately is not automatically a valid measure of durable knowledge.
- **Transfer needs explicit definition.** Specify changes in context, content, representation, task and cueing; report near transfer separately from far transfer. A novel-looking question is not automatically far transfer.
- **Feedback, worked examples, retrieval practice and self-regulation have broader evidence bases**, but effects vary with subject, prior knowledge, task and implementation. Do not prescribe one fixed feedback ladder or review interval for all 16 academies.

### Phase 6 design constraints

The future AI tutor should:
- ground factual teaching in versioned, teacher-reviewed subject material and deterministic answer checks where possible;
- distinguish facts, inferences, uncertainty and unknowns;
- diagnose misconceptions as hypotheses requiring confirmation, never labels inferred from one wrong answer;
- select among explanation, worked example, hint, Socratic question, alternate representation, practice or human referral based on the learner's work and learning objective;
- fade support only when independent evidence warrants it;
- let learners challenge an explanation, ask for another representation, request human help or use a non-AI path;
- expose evidence and uncertainty to educators and avoid automatic high-stakes grading, placement or disciplinary decisions;
- avoid collecting unnecessary chat transcripts or inferred learner traits.

## 6. Safety, privacy and accessibility

- Treat learners as minors: age-appropriate AI disclosure, clear boundaries, no simulated intimacy, no solicitation of secrets, and an educator-approved human escalation path.
- Keep real accounts and personal learner data out of this first increment.
- Before any real learner data: complete a child-rights/privacy impact assessment, data minimization, access-control, retention/deletion, audit, vendor/subprocessor and applicable-jurisdiction review (including Senegal).
- Target WCAG 2.2 AA with semantic structure, keyboard access, visible focus, accessible names and states, responsive reflow, and manual assistive-technology checks. Automated checks alone do not establish conformance.

## 7. Test and acceptance plan

### First UI slice
- Unit tests for the stage/event contract and all relevant rejection paths.
- Server-rendered React markup tests (using existing React DOM server support) for meaningful headings, accessible labels, status announcements and correct stage copy, if the current project supports this without adding a dependency.
- Full existing `node --test` suite and `vite build`.
- Browser verification once a preview URL exists: keyboard-only flow, narrow viewport/reflow, stage progression, invalid actions, focus visibility and console/network errors.
- Manual accessibility review remains necessary.

### Phase 6 readiness gates (not satisfied by this brief)
- Subject-specific, reviewed knowledge sources and answer/evidence contracts exist.
- Learner state is provisional, explainable and validated against independent assessment.
- Tutor responses are evaluated for factuality, unsupported claims, misconception diagnosis, harmful output, bias, accessibility and calibration.
- Hint/reveal behavior is evaluated for assisted-vs-unassisted learning, not engagement alone.
- Delayed retention and genuinely novel transfer are measured using pre-specified tasks and an active comparison.
- Teacher/learner control, privacy, safety and human escalation are reviewed before any live minor-data use.

## 8. Extension routing

- **GitHub:** canonical source, branch, commits and CI.
- **Superpowers:** brainstorming/design approval, writing plan, TDD, systematic debugging, review and verification.
- **Replit:** no existing Knowledge Empire app was found in the connected editable app list. Do not create a parallel codebase; reconsider only if an isolated runtime/preview is needed and can remain subordinate to GitHub.
- **Figma:** connected, but current team seat is View-only. No editable design artifact can be created with the observed permission. Revisit after edit access is available; meanwhile keep the interaction contract in versioned docs.
- **KERNEL + Playwright:** defer until an accessible preview URL exists. No target app URL is currently available for meaningful E2E.
- **Parallel + Exa:** invoked for the current evidence synthesis; source findings and limitations are recorded here.
- **Context7:** not invoked yet; use before coding against any version-sensitive external API/library.

## 9. Decision requested

Approve or amend this narrow first increment:

> Build one reusable, subject-neutral learner-experience panel, integrated into the current academy flow, with a Mathematics fractions demonstration fixture; use the existing contract/orchestrator/presentation model; keep state in memory; add semantic and keyboard-accessible UI; do not add a chatbot, backend, learner accounts, persistence or deployment in this increment.

If approved, the next step is a short implementation plan followed by test-first integration on this branch. No merge, deployment, deletion or change to `main` is included.
