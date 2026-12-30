# Lesson Quality Audit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the quality and depth of every Knowledge Empire lesson auditable and visible, while preserving honest coverage and independent mastery decisions.

**Architecture:** A deterministic audit engine evaluates thirteen pedagogical dimensions. Lessons Space shows the results independently from concept coverage. Lesson enrichment then proceeds academy by academy using the audit, with quality and source review gates.

**Tech Stack:** React 19, JavaScript ES modules, Node built-in test runner, existing CSS.

**Spec:** docs/superpowers/specs/2026-12-30-lesson-quality-and-learning-depth.md

## Global Constraints
- Keep 16 canonical academies and 117 concepts.
- Do not force transversal subject combinations.
- Preserve prerequisites and academy-specific mastery trees.
- No lesson reading or formative check may award mastery.
- Cognitive adaptation does not reorder prerequisites.
- No fabricated media or simulation assets.
- No production Supabase migration or deployment.

## Review Focus
- Missing or malformed source URLs must not count as traceability.
- Duplicate or unknown lesson-to-concept mappings must not count as coverage.
- Empty or malformed objectives, examples, feedback and review metadata must remain incomplete.
- Unreviewed lessons must not be marked review-ready.
- A challenge must allow one or several relevant competencies without fixed subject recipes.

### Task 1: Lesson quality audit engine
Files: src/engines/lessonQualityAuditEngine.js; tests/lessonQualityAuditEngine.test.js
Interfaces: auditLessonQuality(lesson) -> {status, checks, missing, passed, total, score, masteryDecision}; auditCurriculumQuality({academies, lessons}) -> {status, academyCount, lessonCount, reviewReady, needsEnrichment, invalid, uncoveredConceptCount, academyReports}.
- [x] Write tests for complete, incomplete and invalid lesson records.
- [x] Verify RED on missing engine.
- [x] Implement the audit engine.
- [ ] Re-run CI after final UI changes.

### Task 2: Lessons Space quality visibility
Files: src/components/LessonsSpace.jsx; src/styles.css; tests/lessonsSpace.test.js
Interfaces: consume auditCurriculumQuality({academies, lessons}); display lesson quality status, passed/total dimensions and missing areas; keep concept coverage independent from quality.
- [x] Add UI acceptance test before UI implementation.
- [ ] Render a curriculum-wide quality panel and per-academy quality summaries.
- [ ] Keep missing dimensions readable and accessible.
- [ ] Run all unit tests and production build.

### Task 3: Lesson enrichment programme
Files: src/data/lessonCatalog.js in bounded academy-specific batches; add tests for lesson-specific pedagogical requirements.
Interfaces: each lesson retains stable academy/concept identity and prerequisite graph; add four level pathways, examples, feedback, misconception correction, retrieval, spaced review, transfer, metacognition, sources and reviewer metadata.
- [ ] Audit all current lesson records.
- [ ] Enrich one academy at a time, beginning with missing prerequisite concepts.
- [ ] Add subject-specific accuracy and source review.
- [ ] Re-run complete CI after each batch.

## Verification
- Run npm test for all 984+ tests.
- Run npm run build.
- Review every newly enriched lesson against the thirteen dimensions.
- Keep unresolved gaps explicit.