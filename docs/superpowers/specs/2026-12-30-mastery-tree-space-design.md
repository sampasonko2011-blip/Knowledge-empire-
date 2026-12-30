# Knowledge Empire — Mastery Tree Space Design

## Intent
Expose the existing Universal Human Mastery Tree as a first-class learner-facing space, so learners can explore the 21 curated domains, their fields/subfields, sectors, academy links and prerequisite pathways.

## Goals
- Reuse `buildUniversalMasteryTree()`, `getMasteryLadder()`, and the existing canonical taxonomy.
- Display all 21 domains and their hierarchical fields/subfields.
- Display each domain's sectors and prerequisite-aware learning pathway.
- Show the nine canonical mastery stages without claiming any learner has completed them.
- Preserve the explicit qualification boundary for professional domains.
- Mount the space in the existing React home without removing or replacing current academy routes.

## Non-goals
- Do not create new domains or change the canonical 21-domain taxonomy.
- Do not fabricate learner progress, mastery, grades or personalized cognitive profiles.
- Do not add database tables, RLS policies, migrations or Supabase writes in this slice.
- Do not rewrite the mastery engines or academy mapping.

## Approaches
1. Rebuild a separate taxonomy and tree engine: rejected because the canonical engine already exists and duplication would drift.
2. Render the canonical tree directly in a dedicated React space: selected; smallest path, single source of truth, no backend assumptions.
3. Persist learner tree state in Supabase now: deferred because this slice is read-only and the current schema/policies are not yet designed for learner-wide evidence.

## Architecture
A dedicated `MasteryTreeSpace` component consumes the canonical engine output. Native disclosure elements provide accessible domain expansion. The interface explicitly labels mastery status as not assessed; the nine-stage ladder is explanatory, not a learner progress meter.

## Constraints
- Exactly 21 canonical Human Mastery domains and the existing 16 academies remain unchanged.
- Keep GitHub as source of truth.
- Work only on `product/daily-quests-human-mastery`.
- No merge, production deploy, Supabase schema change, or secret modification.
- Test-first; preserve existing application behavior.

## Acceptance
- All 21 domain names render exactly once.
- Each domain exposes fields, subfields, sectors and pathways.
- The nine canonical mastery stages are visible and are not marked complete.
- Professional qualification boundaries remain explicit.
- All existing tests and production build pass.
