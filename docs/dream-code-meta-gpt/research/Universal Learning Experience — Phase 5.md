# Phase 5 — Universal Learning Experience

**Status:** Research and acceptance criteria prepared. Product implementation not yet started.

## Objective

Create one coherent, accessible learning journey shared by all 16 academies and Human Mastery. The common learner loop is:

**Understand the goal → acquire or retrieve knowledge → practice with appropriate guidance → receive actionable feedback → apply independently → revisit later → inspect evidence and choose the next step.**

Academy-specific content, representations, rubrics and progression policies remain configurable. The shared experience owns navigation, interaction states, accessibility, learner control, privacy defaults and evidence capture.

## Evidence synthesis

### Stronger evidence / established design principles

1. **Retrieval and spacing:** Use low-stakes recall and application across sessions; do not treat a single fixed review interval as universally optimal. The US Institute of Education Sciences (IES) practice guide recommends spacing learning, quizzing to re-expose learners to key content, and interleaving worked examples with problem-solving.  
   - https://ies.ed.gov/ncee/wwc/Practiceguide/1
   - https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf

2. **Worked examples and cognitive load:** Put explanations beside the diagram, equation or text they explain. For novices, provide worked examples and graduated guidance; fade support as independent performance improves. Do not overload learners with long explanations or too many simultaneous representations.  
   - https://link.springer.com/article/10.1007/s10648-019-09465-5

3. **Feedback:** Feedback should identify what was successful, explain a misconception or next step, and provide an opportunity to act on it. Feedback can be timely without mandating instant feedback for every activity.  
   - https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/feedback
   - https://educationendowmentfoundation.org.uk/news/eef-blog-using-evidence-to-deliver-feedback-effectively

4. **Metacognition and agency:** Teach learners to plan, monitor and evaluate their work; do not assume they already know how to self-regulate. Offer bounded choices and transparent recommendations.  
   - https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/metacognition
   - https://udlguidelines.cast.org/more/about-guidelines-3-0/

5. **Accessibility:** Treat WCAG 2.2 AA as a release target, including keyboard operation, visible and unobscured focus, reflow, adequate target sizes, non-drag alternatives, accessible feedback announcements, captions/transcripts where relevant and manual assistive-technology testing.  
   - https://www.w3.org/TR/WCAG22/

6. **Privacy and child-centred defaults:** Minimize learner data, avoid public profiles/rankings and unnecessary tracking, define retention and deletion, and use age-appropriate notices. Confirm Senegal and any other applicable jurisdictional requirements before real deployment; UK ICO guidance is useful design material but is not itself Senegalese legal advice.  
   - https://gem-report-2023.unesco.org/recommendations/
   - https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/designing-products-that-protect-privacy/childrens-code-design-guidance/protect-children-s-privacy-by-default
   - https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/the-children-s-code-and-education-technologies-edtech

### Evidence with important boundaries

- Mastery-learning approaches show variable outcomes; additional support and repeated opportunities are useful design ideas, but a universal pass percentage, attempt count or lockout policy is not justified.  
  https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/mastery-learning
- Interleaving is most useful when learners need to distinguish related approaches or concepts; do not randomly mix unrelated content or remove initial instruction.  
  https://bera-journals.onlinelibrary.wiley.com/doi/full/10.1002/rev3.3266
- UDL provides a strong design framework, but more formats and choices are not automatically better. Options must be integrated, purposeful and manageable.  
  https://bera-journals.onlinelibrary.wiley.com/doi/10.1111/bjet.13328
- Gamification is a supporting motivational layer, not evidence of learning. Avoid public leaderboards, punitive streaks, time-online rewards and manipulative pressure.
- Adaptive scheduling, scaffold fading and recommendation explanations are product hypotheses until tested against delayed, unassisted learning and transfer outcomes.

## Proposed architecture

### P0 — Shared learning experience foundation

- **Learn:** versioned objectives, short coherent lesson blocks, diagrams/media, worked examples and explanations.
- **Practice:** guided attempts, optional graduated hints, worked-example access and independent attempts.
- **Feedback:** task-specific feedback, misconception explanation, next action and chance to revise.
- **Apply:** labs, simulations, projects, argumentation and real-context problems, with subject-appropriate evidence.
- **Review:** objective-based retrieval across sessions, with visible reasons for recommendations.
- **Progress:** private view of objectives demonstrated, in development, or awaiting more evidence.

### Core content contract

`Academy → Domain → Concept → Objective → LessonBlock / WorkedExample / Activity → Attempt → Feedback → Evidence`

Each published objective should include:
- learner-facing objective and success criteria;
- concept and academy identifiers;
- prerequisites and related concepts;
- versioned content and assessment/rubric links;
- appropriate modalities and accessibility metadata;
- permitted supports and what counts as independent evidence.

Each attempt should record only the minimum necessary: objective/item version, response or artifact reference, support used, timestamps, outcome and feedback version. Server-side identity and permissions are mandatory before storing real learner data.

### Shared interface and state model

Routes or equivalent views:
- **Learn**
- **Practice**
- **Apply**
- **Review**
- **Progress**

Every activity must have clear states: `ready`, `in_progress`, `saving`, `saved`, `failed_retryable`, `submitted`, `awaiting_review`, `reviewed`. Retry must be idempotent; a failed network response must not duplicate attempts or progress.

Learners should be able to see why an activity is recommended, choose another eligible activity, defer optional review and return to a saved draft. A pending human review must never be represented as completed mastery.

### P0 acceptance criteria

1. Every lesson begins with an objective and observable success criteria.
2. Every scored activity maps to a versioned objective and rubric.
3. Worked examples are adjacent to the material they explain.
4. A representative incorrect response receives actionable feedback and a chance to retry or solve a related item.
5. Support used is distinguished from independent demonstration.
6. The core learner flows are operable by keyboard and screen reader and are tested at narrow mobile widths.
7. Save, failure and retry states are distinct; retries do not duplicate attempts.
8. No public ranking, punitive streak, countdown pressure or reward for time spent.
9. No cross-academy learner-data access without explicit authorization; privacy and retention rules are documented before real learner records are stored.
10. Mastery is not inferred from lesson completion, repeated identical items or supported success alone.

### P1 — Evidence-informed adaptation

- Versioned review scheduling and deliberate mixed practice.
- Scaffold fading based on demonstrated independence, not merely clicks or time.
- Mastery evidence separates supported practice, independent demonstration, delayed retention and transfer.
- Educator review/override is recorded with reason and provenance.
- Learner planning, calibration and reflection are taught within subject learning.

### P2 — Controlled evaluation before personalization expansion

Compare simple transparent pathways with adaptive alternatives. Predefine outcomes:
- delayed unassisted performance;
- transfer to new items and contexts;
- calibration between confidence and performance;
- accessibility barriers and subgroup differences;
- learner agency and educator workload.

Participation, time-on-task and streaks are not substitutes for learning outcomes. Keep the simpler design if personalization does not demonstrate a meaningful learning benefit without unacceptable inequity or burden.

## Existing codebase observation and boundary

At the inspected branch snapshot, `src/App.jsx` is a single React page with an academy catalogue, one physics motion simulation and academy game/simulation design cards. The game cards explicitly identify themselves as design-only rather than playable. The app has a simple global module overview but no verified shared Learn/Practice/Apply/Review/Progress journey, persistence, authenticated learner identity, or server-side data permissions in this inspected file. This is an observed limited code snapshot, not a claim about every repository file.

## Extension routing proposal

- **GitHub:** source of truth for implementation, tests, branch and CI; use now.
- **Superpowers:** always use TDD, systematic debugging and verification-before-completion for behavioral work.
- **Parallel:** research and synthesize broad educational evidence; invoked for this Phase 5 research.
- **Exa:** source discovery and complementary evidence search; invoked for this Phase 5 research.
- **Figma:** consider for a later visual-system/prototype checkpoint when the interaction brief is stable; not required to begin the architecture.
- **Context7:** use only when implementation depends on current React/Vite or accessibility-library APIs; not required for the current plain React architecture.
- **Browser / Playwright:** add when interactive flows exist and need keyboard, viewport, screen-reader-adjacent and end-to-end verification; not invoked yet.
- **Data / analytics:** only after lawful, consented and minimized evaluation data exists; no learner data is currently available or needed for this architecture checkpoint.
- **Privacy/legal review:** required before collecting real data from minors or deploying across jurisdictions. This is a human/legal review requirement, not something a plugin can certify.

## Open risks

- No backend/authentication or real learner persistence has been verified in this checkpoint.
- No real learner dataset or controlled learning-outcome evaluation exists.
- Accessibility requires manual testing with actual assistive technologies in addition to automated checks.
- Rubric quality and mastery thresholds must be academy-specific and empirically reviewed.
- The Phase 4 transfer adjudication integration is a prerequisite for representing human-reviewed transfer evidence accurately; passing unit tests alone does not validate human assessor identity or real-world process integrity.

## Research provenance

- Parallel web research response ID: `resp_3991b039-6ffa-42a2-95e6-d56e184e1e95`.
- Exa web search was invoked for complementary source discovery; its results included IES guidance, EEF feedback, CAST UDL, W3C WCAG 2.2 and a 2024 second-level UDL systematic review.
- Claims are design inputs, not proof that the Knowledge Empire implementation has achieved these outcomes.


## 2026-12-19 research refresh and Phase 5 implementation gate

### New synthesis from Parallel and Exa

Parallel's Phase 5 synthesis reinforces a single shared loop across all academies:

**Understand the goal → study or retrieve → attempt → receive usable feedback → apply independently → revisit later → inspect evidence and choose the next step.**

Additional requirements to carry into implementation:

- Keep objectives, learner-facing success criteria, rubric versions and evidence links explicit.
- Keep explanations adjacent to diagrams, equations and other representations; avoid unnecessary split attention.
- Use worked examples and graduated scaffolding where prior knowledge is low; fade support only when independent performance supports doing so.
- Interleave related/confusable problem types when learners need to choose a method; do not randomize unrelated topics.
- Give feedback that names the relevant success or misconception, offers a next action and allows the learner to act on it. Do not force the same instant-feedback pattern on every modality.
- Build the shared experience around learner control, bounded choices, transparent recommendations, drafts and honest save/failure states.
- Do not turn streaks, leaderboards, time spent or engagement into mastery evidence.
- Treat accessibility and child-centred privacy as release requirements, not optional enhancements.

### Evidence and limits

- IES practice guide: spacing, retrieval/quizzing and interleaving worked examples with problem solving. These are evidence-informed design choices, not a universal schedule or ratio.
  - https://ies.ed.gov/ncee/wwc/Practiceguide/1
  - https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf
- EEF feedback guidance: effective feedback is specific, actionable and connected to a next learning step; feedback frequency should not be mechanically standardized.
  - https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/feedback
- EEF mastery learning: evidence varies; use additional support and opportunities without imposing universal pass percentages or lockout rules.
  - https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/mastery-learning
- EEF metacognition: explicitly teach planning, monitoring and evaluation.
  - https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/metacognition
- CAST UDL 3.0: use flexible access and agency, but avoid giving learners so many unstructured options that the interface adds cognitive load.
  - https://udlguidelines.cast.org/more/about-guidelines-3-0/
- W3C WCAG 2.2: use AA as the accessibility target and combine automated checks with manual keyboard and assistive-technology tests.
  - https://www.w3.org/TR/WCAG22/
- UNESCO and ICO guidance are design inputs for privacy-by-default and child-centred data minimization. ICO guidance is UK-specific and is not a legal determination for Senegal; jurisdictional review is still required before launch.
  - https://gem-report-2023.unesco.org/recommendations/
  - https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/designing-products-that-protect-privacy/childrens-code-design-guidance/protect-children-s-privacy-by-default

Exa surfaced additional practical product-evaluation material, including the ISTE EdTech Product Evaluation Guide (2023), emphasizing student goals, chunking, retrieval, accessible content, assessment alignment, success criteria and actionable feedback:
- https://cdn.iste.org/www-root/2023-06/ISTE_Edtech_Product_Evaluation_Guide-2023_06.pdf

### Phase 5 implementation order — proposed

1. **P0 shared shell and content contract:** objective, success criteria, versioned lesson blocks, examples, activity, attempt, feedback and evidence.
2. **P0 shared learner loop:** Learn, Practice, Apply, Review and Progress states; responsive and keyboard-accessible interactions; save/failure/retry semantics.
3. **P0 feedback and evidence:** feedback with a concrete next action; distinguish supported work from independent demonstration; no automatic mastery from completion.
4. **P1 review and progression:** versioned retrieval scheduling, deliberate mixed practice, transparent recommendations, and evidence-based support/fading.
5. **P2 evaluation:** compare transparent baseline against adaptive alternatives using delayed unassisted performance and novel transfer as outcomes, with accessibility, learner agency and educator workload as guardrails.

### New implementation observations

- The existing app is still a single React page. It has a catalogue of academies, a physics motion simulation and academy-specific simulation/game design cards; the latter explicitly say they are design-only, not playable.
- Existing engines already include adaptive learning, adaptive learning paths, concept learning units, curriculum framework, learning pathways and mastery orchestration. They must be inspected and reused before introducing duplicate Phase 5 engines.
- The shared Learn/Practice/Apply/Review/Progress experience, authenticated persistence and server-side learner permissions are not yet demonstrated by the inspected App.jsx.
- The new Phase 5 work should begin with architecture and testable learner flows, not an immediate full visual rewrite.

### Extension router — refresh

- **GitHub — INVOKED:** repository state, branch, source files, CI and documentation.
- **Superpowers — INVOKED:** evidence-first repo work, TDD, systematic debugging, review and verification.
- **Parallel — INVOKED:** broad evidence synthesis for Phase 5; response ID resp_3991b039-6ffa-42a2-95e6-d56e184e1e95.
- **Exa — INVOKED:** complementary source discovery; surfaced ISTE product-evaluation guide and UDL/feedback sources.
- **Figma — PROPOSED for a later step:** use only after the shared learner-flow brief is agreed, to establish the design system and reviewable screens.
- **Context7 — conditional:** activate when coding against current React/Vite or a specific component/accessibility library API.
- **Browser / Playwright — PROPOSED:** activate as soon as the shared flows exist for viewport, keyboard and end-to-end verification.
- **Data — not available for outcome analysis yet:** no learner dataset exists; do not invent efficacy metrics.
- **Privacy/legal review — required human gate:** before any real learner data, accounts or deployment, especially for minors and multiple jurisdictions.

### Gate status

Phase 5 research and acceptance criteria are prepared. Phase 5 product implementation is **not started**. Phase 4.4 now has a tested code-level bridge from a pending transfer record to the adjudication engine, but assessor identity, qualifications and independence are still untrusted input assertions. The CI passing result is software-contract evidence only, not psychometric validation or proof of a real assessor workflow.
