# Dream Code Meta GPT — Knowledge Empire Evidence Ledger

**Purpose:** durable project evidence for routing, critique, future decisions and method refinement.
**Status:** project corpus / decision-support record. This file does not train model weights or create autonomous persistent learning.

## Current checkpoint
- Working branch: `product/learning-experience-foundation`
- Base commit: `8a19a762afa67de69c94fc57768eb9cde2a095a7`
- Latest observed commit at ledger creation: `9b86b203f7868732e3bcb0066cbd904015188b66`
- Main branch untouched; no merge, deployment or release performed.
- Roadmap governance: preserve the existing eight-phase roadmap. Do not add a ninth phase or rename phases. Exact canonical phase titles and exit criteria remain UNPROVEN until the original roadmap source is recovered.

## OBSERVED — taxonomy inventory
From `src/data/humanKnowledgeTaxonomy.js` at the working branch:
- 21 universal Human Mastery domains.
- 122 fields.
- 462 named subfields.
- This is a broad curated taxonomy, not proof of exhaustive coverage of all human knowledge.
- The taxonomy has domain pathways and educational-only qualification boundaries for regulated professional domains.
- Human Mastery uses a nine-stage ladder: foundation, competence, application, advanced, integration, creation, simulation, independent-capability, frontier.
- The 16 school academies remain separate from the universal taxonomy and are linked through `humanMasteryAcademyLinks.js`.

## OBSERVED — 16 academy inventory
Anglais A; Arts plastiques; Civics; Économie; Espagnol; Geopolitics & IR; HG Anglais; Histoire-Géographie; Informatique; Mathématiques; Maths Anglais; Musique; Physique-Chimie; SVT; Technologie; Voltaire.

## OBSERVED — product implementation boundary
- `src/App.jsx` renders the 16 academy cards and a Motion Pilot physics simulation.
- Six learning modules are represented in the interface: Learn, Practice, Prove, Apply, Analyze, Mini-Games.
- Presence of a module label or engine is not proof of a complete learner journey.
- The game registry contains designed experiences; design entries are not proof that 48 mini-games are playable.
- Existing tests cover academy graph structure, taxonomy, Human Mastery links, mastery paths, adaptive learning, assessments, simulations and other engines. Test existence is not test execution.
- The README is still only a minimal title; the canonical eight-phase roadmap document was not located in the inspected branch.

## VALIDATED — scoped Informatique correction
The academy scope agreed with the user is hardware-focused, not a coding curriculum.
Changes on the working branch:
1. Added a `computer-hardware` field under `computing-ai-cybersecurity`.
2. Added subfields: computer architecture; CPU and processor architecture; motherboards and chipsets; voltage regulator modules (VRM); memory and storage systems; GPU architecture; power delivery and cooling; firmware and BIOS/UEFI; peripheral interfaces and expansion buses; system compatibility and diagnostics.
3. Updated the Informatique academy description to hardware architecture and components.
4. Updated Human Mastery links for Informatique to the hardware field and computer systems field.
5. Added a regression test requiring hardware coverage and rejecting programming/debogging as the academy's stated scope.
6. Updated CI push triggers to include `product/**` branches.
Commits:
- `051b8c777cd9764f43aac8c038d17119fa05e2b0` — regression test first (RED intended).
- `40cf2d737f19b73f4ee20090814d9a7bae3d3e3c` — hardware taxonomy, academy description and links.
- `9b86b203f7868732e3bcb0066cbd904015188b66` — CI trigger for product branches.
Static post-write inspection confirmed the hardware field, required topics, link and test are present. CI run `50482977799` was observed queued at the last check; result pending. Do not claim tests passed until the workflow completes.

## PROPOSED — next product work
1. Recover the exact canonical eight-phase roadmap from source/history before assigning phase completion.
2. Build a complete subdomain coverage matrix for each of the 16 academies: domain → field → subfield → concept → prerequisite → lesson → practice → assessment → simulation/project → transfer evidence.
3. Preserve distinct subject identities; do not force one generic curriculum template across all disciplines.
4. Make Human Mastery and cognitive assessment visible as learner-facing experiences, including transparent statistics, reset semantics and evidence history.
5. Convert designed simulations and mini-games into playable, feedback-rich learning activities.
6. Establish persistence and an end-to-end learner journey only after verifying the current data and app architecture.

## Research evidence ledger
- Formative assessment umbrella review (2024): https://www.mdpi.com/2071-1050/16/17/7826
  Practical implication: use formative evidence to adapt teaching, but communicate uncertainty; included meta-analyses had mostly low/very-low certainty.
- Expanded Evidence-Centered Design for learning and assessment systems (2019): https://pmc.ncbi.nlm.nih.gov/articles/PMC6498139/
  Practical implication: specify learning claims, observable evidence and interpretation together, not assessment scores in isolation.
- National Academies, How People Learn II — assessment and feedback: https://www.nationalacademies.org/read/24783/chapter/9
  Practical implication: align formative, summative and program-level assessment to their distinct purposes; no single test serves all purposes.
- Evidence review on metacognition and self-regulation: https://files.eric.ed.gov/fulltext/ED612286.pdf
  Practical implication: metacognition measurement is difficult; prefer task-specific observable evidence and calibration over generic self-report labels.
- Meta-analysis of ten learning techniques (2021): https://doi.org/10.3389/feduc.2021.581216
  Practical implication: distributed practice and practice testing are promising, but effects depend on outcomes, feedback and transfer distance.

## Router lessons
- GitHub is the source of truth for code state and branch history.
- Superpowers/TDD is required before behavior changes: establish a failing test, implement the smallest correct change, rerun targeted tests, then full test/build.
- Figma is for learner-facing information architecture and interaction design, not proof of runtime behavior.
- Exa is for external research and evidence triangulation, not for inventing project facts.
- Do not invoke all tools by default. Route by the uncertainty and deliverable.
- Distinguish AVAILABLE, CONNECTED, INVOKED, EXECUTED, VALIDATED and COMPLETED.

## Open questions / unknowns
- Exact canonical names, deliverables and acceptance criteria of all eight phases.
- Complete per-academy subdomain depth and curriculum alignment.
- Which of the 48 mini-games and 16 simulations are implemented versus only designed.
- Persistence, learner account model, privacy/security posture and iPad Safari behavior.
- End-to-end learning journey and cognitive assessment validity.


## 2026-12-19 — Biology coverage expansion
- User requested broader subject coverage and explicit notice before/after curriculum improvements.
- OBSERVED: Biology was already a field inside Human Mastery > Natural Sciences and was linked to the SVT academy. Therefore, creating a separate Biology academy immediately would duplicate the existing school subject without evidence that SVT cannot contain the scope.
- VALIDATED: expanded the existing Natural Sciences > Biology subfield list on the working branch. Added foundational biology/scientific inquiry, biochemistry, cell biology, membrane transport/signaling, molecular biology, genetics, genomics, epigenetics, evolutionary biology, systematics/phylogenetics, developmental biology, botany/plant physiology, zoology/animal physiology, human biology, microbiology, virology, mycology, parasitology, immunology, neuroscience, ecology, population/community biology, conservation/biodiversity, marine/freshwater biology, ethology, reproductive biology, biotechnology, bioinformatics, systems/synthetic biology, laboratory methods and biostatistics.
- Commit: 457daf838403ff7bfc8e20bc157416281d5166b3
- Existing SVT -> Natural Sciences -> Biology link remains valid because the field ID is unchanged.
- Research consulted: College Board AP Biology Course and Exam Description; IB Biology guide; Hong Kong Education Bureau Biology curriculum guide; C-ID Biology Sequence for Majors; Cary & Branchaw (2017), Conceptual Elements / Vision and Change framework.
- Research synthesis: core coverage should span molecules, cells, organisms and ecosystems; include evolution, information flow, structure-function, energy/matter transformations, systems thinking, inquiry and lab methods.
- UNPROVEN: no local test execution or completed CI run has yet been observed for this commit. Figma coverage note was added to the existing blueprint (nodes 5:2 and 5:3 under frame 2:2).
- Decision rule: add a new academy only when curriculum requirements, learner-facing distinction and navigation evidence justify a separate learning identity. Otherwise expand the relevant existing academy and Human Mastery field.
