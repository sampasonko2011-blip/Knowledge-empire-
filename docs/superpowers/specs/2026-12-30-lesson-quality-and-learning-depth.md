# Lesson Quality and Learning Depth — Design

## Objective
Make lesson quality measurable and visible without equating catalogue presence with complete instruction or mastery. Lessons must support learners from foundations to advanced independent use.

## Product rules
- Keep the canonical 16 academies and 117 concept graph unchanged.
- Preserve exclusive academy-specific learning paths and prerequisites.
- Transversal competency is optional and challenge-driven: never require a fixed subject combination. A challenge may call for one or several competencies, and the learner chooses a defensible approach.
- A lesson is not review-ready merely because it has an explanation, example and formative check.
- Each lesson should progressively include measurable objectives, prerequisites, clear explanation, worked examples with reasoning, formative feedback, misconception correction, active retrieval, spaced review, transfer tasks, metacognitive prompts, traceable sources and pedagogical review.
- Support foundation, core, advanced and challenge pathways without assuming age or school grade determines mastery.
- Cognitive observations may adapt sequencing, explanation mode and practice; they must not silently rewrite prerequisite order or declare mastery.
- Tutor can explain and coach; independent assessment authority alone may validate mastery.
- Never fabricate video or simulation assets. Only show real, authored media or interactive models.
- Report missing content honestly. Do not promote unreviewed content to complete status.

## Architecture
- lessonQualityAuditEngine.js audits lesson completeness and curriculum-level coverage.
- LessonsSpace.jsx displays separate concept coverage and pedagogy quality.
- Lesson content evolves in versioned records; sources and reviewer metadata are explicit.
- Curriculum maps remain the source of concept identity and prerequisite ordering.

## Quality dimensions
1. Identity and concept mapping.
2. Measurable learning objectives.
3. Substantive and accurate explanation.
4. Explicit prerequisites.
5. Foundation/core/advanced/challenge pathways.
6. Worked examples with reasoning.
7. Formative checks with feedback.
8. Misconceptions and corrective guidance.
9. Active retrieval.
10. Spaced review.
11. Transfer tasks and metacognition.
12. Traceable sources.
13. Pedagogical review.

## Acceptance
- Audit reports each lesson's missing dimensions.
- Curriculum report keeps all 16 academies and 117 concepts visible.
- Existing shallow lessons remain needs_enrichment; no false green.
- UI displays pedagogy quality separately from concept coverage.
- Unit tests and production build pass.
- No production database migration or deployment in this tranche.