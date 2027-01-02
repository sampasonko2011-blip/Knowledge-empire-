# Mastery Tree Space Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a learner-facing, read-only Mastery Tree Space backed by the canonical 21-domain taxonomy and existing mastery engines.

**Architecture:** A focused React component renders `buildUniversalMasteryTree()` output with accessible native disclosures. It displays the nine canonical stages as a reference ladder, never as learner-earned progress.

**Tech Stack:** React 19, JavaScript ES modules, Node built-in test runner, existing CSS.

**Spec:** `docs/superpowers/specs/2026-12-30-mastery-tree-space-design.md`

## Global Constraints
- Keep the 21 Human Mastery domains and 16 academies unchanged.
- Reuse existing taxonomy and mastery engines; do not duplicate them.
- No invented learner progress or mastery awards.
- No Supabase writes or schema changes.
- No merge or production deployment.

## Review Focus
- Invalid taxonomy: show a bounded unavailable state, not an empty success.
- Empty domain fields/sectors/pathways: preserve graceful rendering.
- Professional domains: retain formal qualification boundary.
- Long taxonomy: keep each domain independently collapsible and keyboard accessible.
- Missing academy links: do not fabricate mappings.

---

### Task 1: Mastery Tree Space UI

**Files:**
- Create: `src/components/MasteryTreeSpace.jsx`
- Modify: `src/App.jsx`
- Modify: `src/styles.css`
- Test: `tests/masteryTreeSpace.test.js`

**Interfaces:**
- Consumes: `buildUniversalMasteryTree() -> { status, domains, academyLinks, coverageBoundary }`; `getMasteryLadder() -> [{ id, label }]`.
- Produces: default React component `MasteryTreeSpace()`; read-only taxonomy presentation.

- [ ] **Step 1: Write the failing test** — `tests/masteryTreeSpace.test.js`: SSR render contains all 21 canonical domain names exactly once, all nine ladder labels, the not-assessed boundary, and professional qualification notice.
- [ ] **Step 2: Run RED** — GitHub Actions `npm test` must fail because the component import does not exist.
- [ ] **Step 3: Implement the component** — render all domains as accessible `details/summary`; show fields/subfields, sectors, pathways, academy links and qualification boundary.
- [ ] **Step 4: Mount the component** — add the import and a dedicated home section without altering existing routes.
- [ ] **Step 5: Add responsive styles** — preserve mobile layout, visible focus and reduced-motion behavior.
- [ ] **Step 6: Verify GREEN** — run full `npm test` and `npm run build` through GitHub Actions for the exact branch head.
- [ ] **Step 7: Review diff** — inspect changed files and compare the branch with main; leave PR #4 draft and unmerged.
