import { academies } from '../data/academies.js';

const game = (id, title, coreSkill, mechanic, winCondition, feedback, progression) => ({
  id, title, coreSkill, mechanic, winCondition, feedback, progression
});

const design = (academyId, simulation, games) => ({ academyId, simulation, games });

const legacyAcademyGameDesigns = [
  design('anglais-a', {
    environment: 'Interactive English newsroom with interviews, audio clips and source documents.',
    mission: 'Build and deliver a verified English news report for an international audience.',
    observationMechanic: 'Listen to varied speakers, inspect source reliability and track vocabulary in context.',
    solutionEvidence: 'Accurate comprehension, evidence-linked claims, coherent spoken and written English.'
  }, [
    game('anglais-a-listening-detective','Listening Detective','Auditory discrimination','Replay short audio fragments, distinguish connected speech and accents, then pin each heard detail to a transcript timeline.','Recover the required facts without inventing unheard information.','Marks exact audio evidence and explains missed phonemes or inferred details.','Moves from clear speech to faster natural speech, accents and background noise.'),
    game('anglais-a-argument-arena','Argument Arena','Argumentation','Construct claims from evidence cards, challenge counterclaims and spend limited speaking turns defending a position.','Defend a coherent position while accurately addressing the strongest counterargument.','Scores evidence relevance, logical links, clarity and fair treatment of opposing views.','Adds ambiguous evidence, stricter time and more complex audiences.'),
    game('anglais-a-story-weaver','Story Weaver','Written expression','Arrange branching story beats, choose precise vocabulary and revise sentences to preserve tone and continuity.','Produce a consistent story meeting audience, genre and language constraints.','Highlights cohesion, grammar patterns, register and vocabulary precision.','Progresses from guided paragraphs to open-ended multi-scene narratives.')
  ]),
  design('arts-plastiques', {
    environment: 'Digital studio with layered canvas, materials, lighting and a visual reference wall.',
    mission: 'Create a visual composition that communicates a defined idea under material constraints.',
    observationMechanic: 'Manipulate composition, value, contrast, texture, scale and visual hierarchy.',
    solutionEvidence: 'A coherent artifact plus an explanation linking formal choices to intended meaning.'
  }, [
    game('arts-plastiques-composition-lab','Composition Lab','Visual hierarchy','Drag, scale, crop and layer shapes while balancing negative space, contrast and focal points on a live canvas.','Make the intended focal point readable under a brief-specific constraint.','Visualizes balance, contrast and hierarchy issues with before/after comparisons.','Introduces asymmetry, limited palettes and competing focal elements.'),
    game('arts-plastiques-material-forge','Material Forge','Material experimentation','Combine virtual media, tools and surface treatments; test how each changes texture, opacity and edge quality.','Select a material process that achieves the target visual effect.','Connects observed outcomes to material properties and technique choices.','Moves from single-medium studies to mixed-media constraints.'),
    game('arts-plastiques-critique-gallery','Critique Gallery','Visual analysis','Inspect anonymous artworks, annotate evidence and compare interpretations against formal visual features.','Submit an interpretation supported by specific observable details.','Separates observation from inference and flags unsupported claims.','Adds unfamiliar styles, multiple plausible readings and comparative critique.')
  ]),
  design('civics', {
    environment: 'Civic assembly simulator with public proposals, stakeholder briefs and institutional rules.',
    mission: 'Evaluate a public policy proposal and defend a fair, evidence-based recommendation.',
    observationMechanic: 'Map rights, responsibilities, institutions, stakeholder interests and procedural constraints.',
    solutionEvidence: 'Correct institutional reasoning, balanced stakeholder analysis and a justified proposal.'
  }, [
    game('civics-institution-mapper','Institution Mapper','Institutional literacy','Route real-world civic scenarios through a map of institutions, responsibilities and decision powers.','Identify the institution with the relevant authority and explain its limits.','Shows jurisdiction mismatches and missing procedural steps.','Adds shared powers, oversight and multi-level governance.'),
    game('civics-rights-balancer','Rights Balancer','Rights reasoning','Resolve fictional policy dilemmas by comparing rights, duties, proportionality and competing public interests.','Propose a proportionate response that accounts for affected rights.','Explains trade-offs and identifies overlooked groups or principles.','Introduces conflicting rights and incomplete evidence.'),
    game('civics-public-hearing','Public Hearing','Deliberation','Allocate speaking time, question witnesses and assemble a proposal from evidence submitted by different stakeholders.','Reach a defensible recommendation while accurately representing dissent.','Scores listening, source use, fairness and argument quality.','Adds new evidence mid-hearing and limited consensus windows.')
  ]),
  design('economie', {
    environment: 'Interactive market district with households, firms, prices, inventories and policy controls.',
    mission: 'Explain a market outcome and choose a policy response while tracking unintended effects.',
    observationMechanic: 'Change supply, demand, incentives and constraints; inspect curves and market indicators.',
    solutionEvidence: 'A causal explanation supported by model outputs and explicit assumptions.'
  }, [
    game('economie-market-equilibrium','Market Equilibrium','Supply-demand reasoning','Adjust demand and supply shocks on a live market board and watch equilibrium price and quantity update.','Predict the direction of change and justify it before revealing the model result.','Compares prediction with model output and identifies curve-shift confusion.','Adds simultaneous shocks, elasticities and delayed adjustment.'),
    game('economie-incentive-designer','Incentive Designer','Incentive analysis','Design a contract or policy with budget limits, behavioral responses and competing participant objectives.','Align incentives with the target outcome without violating constraints.','Shows distributional effects, unintended incentives and opportunity cost.','Moves from one-agent choices to strategic multi-agent responses.'),
    game('economie-resource-allocation','Resource Allocation','Marginal reasoning','Allocate scarce resources across projects using marginal benefit, costs, uncertainty and changing returns.','Produce the strongest feasible allocation and explain rejected alternatives.','Reports marginal trade-offs and sensitivity to assumptions.','Adds uncertainty, externalities and changing resource limits.')
  ]),
  design('espagnol', {
    environment: 'Spanish-speaking city exploration with conversations, signs, audio and cultural context.',
    mission: 'Complete a practical journey by understanding and communicating accurately in Spanish.',
    observationMechanic: 'Interact with speakers, interpret contextual clues and adapt register to each situation.',
    solutionEvidence: 'Comprehension, appropriate vocabulary, grammatical control and successful communication.'
  }, [
    game('espagnol-conversation-route','Conversation Route','Spoken interaction','Choose and construct spoken responses in branching conversations where each reply changes the interlocutor’s next turn.','Complete the exchange while preserving meaning and appropriate register.','Pinpoints grammar, vocabulary and pragmatic mismatches in context.','Progresses from scripted exchanges to spontaneous follow-up questions.'),
    game('espagnol-listening-market','Market Listening','Listening comprehension','Match spoken requests, prices and descriptions to objects while audio plays at adjustable natural speed.','Identify all requested items and details from spoken evidence.','Replays relevant audio and distinguishes similar-sounding forms.','Adds regional vocabulary, faster speech and distractor details.'),
    game('espagnol-grammar-builder','Grammar Builder','Morphosyntax','Assemble sentences by selecting tense, agreement and clause structures to express changing intentions.','Build accurate sentences that preserve the intended meaning.','Explains agreement and tense errors rather than only marking wrong answers.','Moves from sentence repair to connected speech and writing.')
  ]),
  design('geopolitics-ir', {
    environment: 'International relations analysis room with actor maps, timelines, indicators and source dossiers.',
    mission: 'Analyze a fictional international crisis and produce calibrated scenarios and policy options.',
    observationMechanic: 'Track actors, interests, capabilities, dependencies, signals and uncertain information.',
    solutionEvidence: 'Multi-causal analysis, source criticism, plausible scenarios and explicit uncertainty.'
  }, [
    game('geopolitics-actor-network','Actor Network','Systems mapping','Build a dynamic influence network by linking actors, interests, dependencies and leverage points.','Explain the system’s key relationships without confusing correlation and control.','Highlights unsupported links and missing actors.','Adds indirect influence, changing alliances and incomplete data.'),
    game('geopolitics-source-intelligence','Source Intelligence','Source evaluation','Compare fictional diplomatic statements, datasets and media reports for provenance, bias and corroboration.','Produce a claim ledger with confidence calibrated to the evidence.','Separates fact, interpretation, allegation and unknowns.','Adds contradictory reports and manipulated context.'),
    game('geopolitics-scenario-room','Scenario Room','Strategic foresight','Construct branching scenarios from drivers, uncertainties and signposts, then stress-test policy options.','Deliver multiple plausible scenarios with indicators that distinguish them.','Scores causal coherence and uncertainty calibration, not prediction certainty.','Adds interacting shocks and second-order consequences.')
  ]),
  design('hg-anglais', {
    environment: 'Bilingual history-geography field desk with English-language maps, archives and datasets.',
    mission: 'Explain a historical-geographical issue in English using evidence from maps and sources.',
    observationMechanic: 'Switch between map layers, source extracts and English analytical vocabulary.',
    solutionEvidence: 'Accurate disciplinary analysis expressed clearly in English.'
  }, [
    game('hg-anglais-map-narrator','Map Narrator','Spatial explanation','Select and compare two cells on synchronized thematic heat and canopy maps, infer a directional spatial relationship, then write an evidence-backed explanation using precise English geography terms.','Identify a high-heat low-canopy pattern and explain the exact spatial relationship with values from both map layers.','Separately checks target-cell selection, directional relation, data citation and cartographic English; explains each missing reasoning step.','Fades map-reading prompts, sentence frames and vocabulary support after observed unassisted successes, then introduces new regions and map variables.'),

    game('hg-anglais-archive-debate','Archive Debate','Historical argument','Arrange English source excerpts by reliability and construct a claim-counterclaim evidence chain.','Defend a historical interpretation with contextualized source evidence.','Checks source attribution, chronology and argument structure.','Introduces conflicting primary and secondary sources.'),
    game('hg-anglais-concept-bridge','Concept Bridge','Bilingual disciplinary fluency','Match French and English disciplinary concepts, then apply each in a short analytical response.','Use accurate English terminology without losing conceptual precision.','Distinguishes translation errors from conceptual misunderstandings.','Progresses to nuanced essays and oral synthesis.')
  ]),
  design('histoire-geographie', {
    environment: 'Historical atlas and archive workspace with layered maps, primary sources and timelines.',
    mission: 'Reconstruct and explain a place-based historical change from multiple sources.',
    observationMechanic: 'Compare map layers, date events, contextualize documents and trace spatial change.',
    solutionEvidence: 'Chronological accuracy, source criticism, spatial reasoning and causal explanation.'
  }, [
    game('histoire-geographie-time-architect','Time Architect','Chronology','Build a synchronized timeline from dated evidence and identify sequences, overlaps and turning points.','Create a chronology that respects evidence and distinguishes simultaneity from causation.','Marks date conflicts and unsupported causal jumps.','Adds uncertain dates, multiple regions and long-term change.'),
    game('histoire-geographie-map-forensics','Map Forensics','Spatial reasoning','Overlay historical maps, measure changing boundaries and infer patterns from geographic evidence.','Explain a spatial transformation with map-based evidence.','Highlights scale, projection and legend interpretation errors.','Adds incomplete maps and changing map conventions.'),
    game('histoire-geographie-source-court','Source Court','Historiography','Cross-examine documents by author, audience, purpose, context and corroboration.','Reach a balanced conclusion that states what sources can and cannot prove.','Separates source content from source reliability.','Introduces propaganda, silence in archives and competing interpretations.')
  ]),
  design('informatique', {
    environment: 'Interactive developer workbench with code editor, debugger, data structures and test runner.',
    mission: 'Design, implement and debug a small program under correctness and performance constraints.',
    observationMechanic: 'Execute code stepwise, inspect state, trace data and run tests against edge cases.',
    solutionEvidence: 'Passing tests, sound reasoning, readable implementation and documented limitations.'
  }, [
    game('informatique-debug-trace','Debug Trace','Program tracing','Step through a running program, inspect variables and call stacks, then isolate the first incorrect state transition.','Find and repair the root cause while preserving existing behavior.','Shows failing invariants and distinguishes symptom from cause.','Adds asynchronous flows, state interactions and hidden edge cases.'),
    game('informatique-algorithm-forge','Algorithm Forge','Algorithm design','Compose data structures and algorithm blocks, then benchmark them on varied input distributions.','Meet correctness and complexity constraints across test cases.','Displays operation counts, edge-case failures and trade-offs.','Progresses from basic search to graph and optimization problems.'),
    game('informatique-security-lab','Security Lab','Defensive security reasoning','Harden a toy application by reviewing permissions, input validation, data flow and threat scenarios in a sandbox.','Close the documented defensive gaps without breaking required functionality.','Explains attack surfaces and validates fixes with safe test cases.','Adds trust boundaries, dependency risks and layered defenses.'),
    game('informatique-hardware-diagnostic-lab','Hardware Diagnostic Lab','PC hardware diagnostics','Investigate fictional PC incidents by correlating documented motherboard indicators, memory training signals, GPU initialization status and thermal telemetry.','Defend a diagnosis with sufficient evidence while respecting safe boundaries.','Explains which observations support or weaken each hypothesis without directing physical intervention.','Progresses from display-path isolation to memory signal correlation and thermal telemetry analysis.')
  ]),
  design('mathematiques', {
    environment: 'Dynamic mathematical exploration studio with graphing, geometry and symbolic workspaces.',
    mission: 'Model and solve a novel quantitative problem, then justify the method rigorously.',
    observationMechanic: 'Manipulate parameters, construct diagrams, inspect graphs and test conjectures.',
    solutionEvidence: 'Correct result, valid reasoning, proof or justification and interpretation.'
  }, [
    game('mathematiques-proof-builder','Proof Builder','Mathematical proof','Arrange logical statements, definitions and lemmas into a valid proof graph with dependency checks.','Construct a proof whose every inference is justified.','Identifies the first unsupported inference and missing assumptions.','Moves from guided proofs to counterexamples and open conjectures.'),
    game('mathematiques-function-lab','Function Lab','Functional reasoning','Manipulate parameters and observe live changes to graphs, roots, extrema and transformations.','Predict and explain graph behavior for unseen parameter values.','Compares predictions with exact and visual evidence.','Adds piecewise functions, compositions and parameter constraints.'),
    game('mathematiques-problem-strategy','Problem Strategy','Problem solving','Choose and combine representations, heuristics and intermediate lemmas under a limited attempt budget.','Solve a non-routine problem and explain why the chosen strategy works.','Tracks dead ends, useful representations and hint dependence.','Introduces unfamiliar structures and transfer problems.')
  ]),
  design('maths-anglais', {
    environment: 'Bilingual quantitative research desk with English problem statements, graphs and technical vocabulary.',
    mission: 'Solve a mathematical investigation and communicate the reasoning in precise English.',
    observationMechanic: 'Switch between symbolic representations and English terminology without changing the mathematics.',
    solutionEvidence: 'Mathematical correctness plus accurate English explanation and notation.'
  }, [
    game('maths-anglais-terminology-sort','Terminology Sort','Mathematical vocabulary','Classify English mathematical terms by definition, notation and example, then use them in context.','Select and correctly apply terms in unfamiliar English problem statements.','Explains near-synonyms and common false friends.','Moves from matching to writing definitions and proofs.'),
    game('maths-anglais-word-problem','Word Problem Decoder','Quantitative translation','Extract quantities, relations and constraints from English scenarios and build a mathematical model.','Translate the statement into a correct model before solving.','Shows where linguistic interpretation changed the mathematical structure.','Adds dense wording, irrelevant data and multi-step constraints.'),
    game('maths-anglais-proof-presenter','Proof Presenter','Technical communication','Turn a symbolic solution into a structured English explanation with definitions and logical connectors.','Present a correct solution that another learner can follow.','Scores logical completeness and language precision separately.','Progresses from short explanations to full mathematical reports.')
  ]),
  design('musique', {
    environment: 'Interactive music studio with piano roll, rhythm grid, instrument tracks and audio analysis.',
    mission: 'Create and revise a short composition that satisfies musical constraints.',
    observationMechanic: 'Hear and edit rhythm, pitch, harmony, timbre, dynamics and arrangement in real time.',
    solutionEvidence: 'A coherent composition and an explanation of musical decisions.'
  }, [
    game('musique-rhythm-engine','Rhythm Engine','Rhythmic perception and subdivision','Reconstruct 16-step patterns by distinguishing quarter-note pulse, offbeat subdivisions and syncopated accents.','Reconstruct a reference pattern while preserving pulse, attacks and rests.','Separates missed attacks from extra attacks and explains where the subdivision was misread.','Progresses from steady pulse to offbeats, syncopation, rests and changing tempo.'),
    game('musique-harmony-lab','Harmony Lab','Harmonic reasoning','Build chord progressions and hear voice-leading changes while constraints update in real time.','Create a progression that meets harmonic and expressive goals.','Shows chord function, voice-leading and tension-resolution effects.','Introduces modulation, non-diatonic chords and richer textures.'),
    game('musique-arrangement-director','Arrangement Director','Arrangement','Assign musical roles across tracks while balancing register, density, dynamics and timbre.','Produce a balanced arrangement where each part has a clear function.','Reports masking, register clashes and dynamic imbalance.','Moves from small ensembles to complex layered arrangements.')
  ]),
  design('physique-chimie', {
    environment: 'Interactive physics and chemistry laboratory with motion canvas, measurement tools and safe virtual experiments.',
    mission: 'Predict, manipulate and explain a physical or chemical system using a validated model.',
    observationMechanic: 'Change bounded parameters and inspect live motion, vectors, graphs, measurements and particle-level views.',
    solutionEvidence: 'Prediction, model assumptions, quantitative comparison and causal explanation.'
  }, [
    game('physique-chimie-motion-pilot','Motion Pilot','Kinematics','Control a virtual object by predicting position and velocity from initial conditions and acceleration; compare trajectory and graphs live.','Reach a target state within tolerance and explain the kinematic model.','Overlays predicted and simulated trajectories with residual error.','Adds multi-stage motion, measurement noise and model limits.'),
    game('physique-chimie-reaction-designer','Reaction Designer','Chemical stoichiometry','Balance reaction systems and adjust bounded reactant quantities while tracking particles and limiting reagents.','Predict product amounts and identify the limiting reagent correctly.','Connects symbolic equations to particle counts and conservation.','Adds mixtures, yield and multi-step reactions.'),
    game('physique-chimie-lab-investigator','Lab Investigator','Experimental design','Choose variables, controls and measurement procedures in a virtual experiment, then analyze generated data.','Design a test that distinguishes competing explanations.','Reports uncertainty, confounders and data-quality limitations.','Introduces noisy data, repeated trials and competing models.')
  ]),
  design('svt', {
    environment: 'Virtual life-science field station with microscope, ecosystem map, specimen records and lab instruments.',
    mission: 'Investigate a biological or Earth-system question and defend a conclusion from observations.',
    observationMechanic: 'Inspect specimens, alter safe experimental conditions and track populations or system variables.',
    solutionEvidence: 'Biological reasoning, controlled comparisons, data interpretation and uncertainty.'
  }, [
    game('svt-ecosystem-balance','Ecosystem Balance','Ecological systems','Adjust habitat conditions and observe food-web, population and resource interactions over simulated time.','Explain a population change through interacting ecological factors.','Shows causal chains and unintended effects across the food web.','Adds seasonal change, invasive species and limited observations.'),
    game('svt-microscope-explorer','Microscope Explorer','Biological observation','Navigate virtual microscope samples, adjust magnification and classify structures from visual evidence.','Identify structures and justify classification with observed features.','Distinguishes observable evidence from assumed function.','Moves from clear samples to ambiguous structures and comparisons.'),
    game('svt-experiment-designer','Experiment Designer','Experimental method','Design a controlled investigation by selecting variables, controls, sample sizes and measurements.','Produce a testable method that can distinguish the stated hypotheses.','Flags confounders, weak controls and overclaimed conclusions.','Adds ethical constraints, variability and field-study limitations.')
  ]),
  design('technologie', {
    environment: 'Engineering design workshop with CAD-like blocks, component library, virtual prototyping and test bench.',
    mission: 'Design, prototype and improve a system that meets user needs and technical constraints.',
    observationMechanic: 'Assemble components, inspect system behavior and test load, energy and failure conditions.',
    solutionEvidence: 'A tested prototype, requirements traceability and justified design iterations.'
  }, [
    game('technologie-prototype-forge','Prototype Forge','Design iteration','Assemble a modular prototype, run tests and revise components based on measured failures.','Meet functional requirements with a traceable design rationale.','Links each failure to the affected requirement and design choice.','Adds competing requirements and tighter resource limits.'),
    game('technologie-circuit-sleuth','Circuit Sleuth','Systems reasoning','Trace signals through interactive circuits and identify how component changes affect system outputs.','Build a functioning circuit and explain its signal path.','Visualizes current paths, logic states and incorrect connections.','Progresses from simple circuits to integrated control systems.'),
    game('technologie-failure-analysis','Failure Analysis','Reliability engineering','Inspect simulated failure evidence, rank hypotheses and choose diagnostic tests before changing the design.','Identify a supported root cause and verify the corrective change.','Separates symptoms, contributing factors and confirmed causes.','Adds intermittent failures and interacting subsystems.')
  ]),
  design('voltaire', {
    environment: 'French language atelier with annotated texts, grammar tools, editorial briefs and oral presentation space.',
    mission: 'Revise and defend a French text for a specific audience, purpose and register.',
    observationMechanic: 'Edit syntax, spelling, punctuation, argument structure and rhetorical choices with contextual feedback.',
    solutionEvidence: 'Accurate language, coherent structure, stylistic control and justified revisions.'
  }, [
    game('voltaire-sentence-surgeon','Sentence Surgeon','Syntax and grammar','Reconstruct complex sentences by diagnosing agreement, clause structure, punctuation and ambiguity.','Produce a grammatically sound sentence preserving intended meaning.','Explains the grammatical rule and the effect of each correction.','Moves from isolated errors to complex syntactic editing.'),
    game('voltaire-editorial-desk','Editorial Desk','Orthographic accuracy','Edit a live manuscript under a style guide, tracking recurring error patterns and consistency.','Deliver a clean text with all required corrections and consistent conventions.','Groups mistakes by rule and tracks recurring patterns.','Adds longer texts, stylistic constraints and proofreading under time.'),
    game('voltaire-rhetoric-stage','Rhetoric Stage','Rhetorical expression','Build an argument using claims, evidence, examples and rhetorical devices for a specified audience.','Deliver a persuasive, coherent argument without unsupported claims.','Scores structure, evidence, register and rhetorical effectiveness.','Progresses from short speeches to nuanced written argumentation.')
  ])
];


const FLAGSHIP_CONFIG = Object.freeze({
  'anglais-a': ['anglais-a-listening-detective', 'listening-detective', 'Listening Detective'],
  'arts-plastiques': ['arts-plastiques-composition-lab', 'composition-lab', 'Composition Lab'],
  civics: ['civics-institution-mapper', 'institution-mapper', 'Institution Mapper'],
  economie: ['economie-market-equilibrium', 'market-equilibrium', 'Market Equilibrium'],
  espagnol: ['espagnol-conversation-route', 'conversation-route', 'Conversation Route'],
  'geopolitics-ir': ['geopolitics-source-intelligence', 'source-intelligence', 'Source Intelligence'],
  'hg-anglais': ['hg-anglais-map-narrator', 'map-narrator', 'Map Narrator'],
  'histoire-geographie': ['histoire-geographie-time-architect', 'time-architect', 'Time Architect'],
  informatique: ['informatique-hardware-diagnostic-lab', 'hardware-diagnostic-lab', 'Hardware Diagnostic Lab'],
  mathematiques: ['mathematiques-function-lab', 'function-lab', 'Function Lab'],
  'maths-anglais': ['equation-expedition', 'equation-expedition', 'Equation Expedition', 'maths-anglais-word-problem'],
  musique: ['musique-rhythm-engine', 'rhythm-engine', 'Rhythm Engine'],
  'physique-chimie': ['physique-chimie-motion-pilot', 'motion-pilot', 'Motion Pilot'],
  svt: ['svt-ecosystem-balance', 'ecosystem-balance', 'Ecosystem Balance'],
  technologie: ['technologie-prototype-forge', 'prototype-forge', 'Prototype Forge'],
  voltaire: ['atelier-des-mots', 'atelier-des-mots', 'Atelier des Mots', 'voltaire-sentence-surgeon']
});

const experienceIdByAcademy = Object.freeze({
  'anglais-a': 'listening-detective', 'arts-plastiques': 'composition-lab',
  civics: 'institution-mapper', economie: 'market-equilibrium',
  espagnol: 'conversation-route', 'geopolitics-ir': 'source-intelligence',
  'hg-anglais': 'map-narrator', 'histoire-geographie': 'time-architect',
  informatique: 'hardware-diagnostic-lab', mathematiques: 'function-lab',
  'maths-anglais': 'equation-expedition', musique: 'rhythm-engine',
  'physique-chimie': 'motion-pilot', svt: 'ecosystem-balance',
  technologie: 'prototype-forge', voltaire: 'atelier-des-mots'
});

export const academyGameBlueprints = Object.freeze(legacyAcademyGameDesigns.map(entry => Object.freeze({
  ...entry,
  games: Object.freeze(entry.games.map(item => Object.freeze({...item})))
})));

export const academyFlagshipDesigns = Object.freeze(legacyAcademyGameDesigns.map(entry => {
  const config = FLAGSHIP_CONFIG[entry.academyId];
  const sourceId = config?.[3] ?? config?.[0];
  const source = entry.games.find(item => item.id === sourceId);
  if (!config || !source) return null;
  const flagship = {
    ...source,
    id: config[0],
    title: config[2],
    academyId: entry.academyId,
    experienceId: experienceIdByAcademy[entry.academyId],
    flagshipId: config[0],
    coreSkill: entry.academyId === 'histoire-geographie' ? 'Historical chronology, causality and spatial reasoning' : source.coreSkill.length < 15 ? source.coreSkill + ' and applied reasoning' : source.coreSkill,
    modes: entry.games
      .map(item => ({...item, academyId: entry.academyId, flagshipId: config[0], legacyId: item.id, modeType: item.id === sourceId ? 'primary_mode' : 'secondary_mode'})),
    qualityDimensions: ['disciplinary_authenticity','core_loop','player_agency','mechanical_depth','mission_design','feedback','progression_replayability','accessibility','responsive_inputs','reliability_save_resume','performance_polish','evidence_integrity'],
    masteryDecision: 'not_assessed'
  };
  return {
    academyId: entry.academyId,
    simulation: entry.simulation,
    games: [flagship]
  };
}).filter(Boolean));

const LEGACY_MODE_LOOKUP = new Map(legacyAcademyGameDesigns.flatMap(entry =>
  entry.games.map(item => [entry.academyId + ':' + item.id, {
    ...item,
    academyId: entry.academyId,
    flagshipId: FLAGSHIP_CONFIG[entry.academyId]?.[0],
    legacyId: item.id
  }])
));

export const academyGameDesigns = academyGameBlueprints;

export function getAcademyFlagship(academyId) {
  return academyFlagshipDesigns.find(entry => entry.academyId === academyId)?.games[0] ?? null;
}

export function getAcademyGameMode(academyId, modeId) {
  return LEGACY_MODE_LOOKUP.get(academyId + ':' + modeId) ?? null;
}

export function getAcademyGameDesign(academyId) {
  return academyGameDesigns.find((entry) => entry.academyId === academyId) ?? null;
}

export function getAcademyFlagshipDesign(academyId) {
  return academyFlagshipDesigns.find((entry) => entry.academyId === academyId) ?? null;
}

const PLAYABLE_ACADEMY_EXPERIENCES = new Set([
  'anglais-a',
  'arts-plastiques',
  'civics',
  'economie',
  'informatique',
  'physique-chimie',
  'espagnol',
  'geopolitics-ir',
  'mathematiques',
  'histoire-geographie',
  'hg-anglais',
  'svt',
  'musique',
  'maths-anglais',
  'technologie',
  'voltaire'
]);

export function hasPlayableAcademyExperience(academyId) {
  return PLAYABLE_ACADEMY_EXPERIENCES.has(academyId);
}

export function getAcademyExperience(academyId, academyList = academies) {
  const academy = academyList.find((entry) => entry.id === academyId) ?? null;
  if (!academy) return null;
  const design = getAcademyGameDesign(academyId);
  if (!design) return null;
  return {
    academy,
    simulation: design.simulation,
    games: design.games
  };
}

export function validateGameDesignRegistry(registry = academyGameDesigns, academyList = academies) {
  const errors = [];
  if (!Array.isArray(registry)) return { errors: ['registry_must_be_array'] };
  const expectedIds = new Set(academyList.map(academy => academy.id));
  const seenAcademies = new Set();

  for (const entry of registry) {
    if (!entry || !expectedIds.has(entry.academyId)) {
      errors.push('unknown_academy');
      continue;
    }
    const entryErrorStart = errors.length;
    if (seenAcademies.has(entry.academyId)) {
      errors.push('duplicate_academy:' + entry.academyId);
      errors.push('unknown_or_duplicate_academy');
    }
    seenAcademies.add(entry.academyId);
    if (!Array.isArray(entry.games) || entry.games.length < 3) {
      errors.push('insufficient_blueprints:' + entry.academyId);
      continue;
    }
    const ids = new Set();
    const skills = new Set();
    const mechanics = new Set();
    for (const blueprint of entry.games) {
      if (!blueprint || typeof blueprint.id !== 'string' || !blueprint.id.trim()) {
        errors.push('missing_blueprint_id:' + entry.academyId);
        continue;
      }
      if (ids.has(blueprint.id)) errors.push('duplicate_blueprint_id:' + blueprint.id);
      ids.add(blueprint.id);
      if (typeof blueprint.title !== 'string' || !blueprint.title.trim()) errors.push('missing_title:' + blueprint.id);
      if (typeof blueprint.coreSkill !== 'string' || blueprint.coreSkill.trim().length < 3) errors.push('invalid_core_skill:' + blueprint.id);
      else if (skills.has(blueprint.coreSkill)) errors.push('duplicate_core_skill:' + entry.academyId);
      skills.add(blueprint.coreSkill);
      if (typeof blueprint.mechanic !== 'string' || blueprint.mechanic.trim().length < 35) errors.push('invalid_mechanic:' + blueprint.id);
      else if (mechanics.has(blueprint.mechanic)) errors.push('duplicate_mechanic:' + entry.academyId);
      mechanics.add(blueprint.mechanic);
      for (const field of ['winCondition', 'feedback', 'progression']) {
        if (typeof blueprint[field] !== 'string' || blueprint[field].trim().length < 15) {
          errors.push('invalid_' + field + ':' + blueprint.id);
        }
      }
    }
    if (errors.length > entryErrorStart && !errors.some(error => error === 'duplicate_or_weak_mechanic:' + entry.academyId)) {
      errors.push('duplicate_or_weak_mechanic:' + entry.academyId);
    }
  }
  for (const academyId of expectedIds) {
    if (!seenAcademies.has(academyId)) errors.push('missing_academy:' + academyId);
  }
  return { errors };
}

export function validateFlagshipDesignRegistry(registry = academyFlagshipDesigns, academyList = academies) {
  const errors = [];
  if (!Array.isArray(registry)) return { errors: ['registry_must_be_array'] };
  const expected = new Set(academyList.map(academy => academy.id));
  const seenAcademies = new Set();
  const seenFlagships = new Set();
  for (const entry of registry) {
    if (!entry || !expected.has(entry.academyId)) {
      errors.push('unknown_academy');
      continue;
    }
    if (seenAcademies.has(entry.academyId)) errors.push('duplicate_academy:' + entry.academyId);
    seenAcademies.add(entry.academyId);
    if (!Array.isArray(entry.games) || entry.games.length !== 1) {
      errors.push('exactly_one_flagship:' + entry.academyId);
      continue;
    }
    const flagship = entry.games[0];
    if (seenFlagships.has(flagship.id)) errors.push('duplicate_flagship:' + flagship.id);
    seenFlagships.add(flagship.id);
    for (const field of ['title','coreSkill','mechanic','winCondition','feedback','progression','experienceId']) {
      if (typeof flagship[field] !== 'string' || flagship[field].trim().length < 1) {
        errors.push('missing_flagship_' + field + ':' + entry.academyId);
      }
    }
    if (!Array.isArray(flagship.modes) || flagship.modes.length < 3) {
      errors.push('missing_legacy_modes:' + entry.academyId);
      continue;
    }
    const modeIds = new Set();
    for (const mode of flagship.modes) {
      if (!mode || typeof mode.id !== 'string' || !mode.id.trim()) {
        errors.push('missing_mode_id:' + entry.academyId);
        continue;
      }
      if (modeIds.has(mode.id)) errors.push('duplicate_mode_id:' + entry.academyId + ':' + mode.id);
      modeIds.add(mode.id);
      if (!['primary_mode', 'secondary_mode'].includes(mode.modeType)) {
        errors.push('invalid_mode_type:' + entry.academyId + ':' + mode.id);
      }
      if (typeof mode.legacyId !== 'string' || mode.legacyId !== mode.id) {
        errors.push('legacy_mode_id_mismatch:' + entry.academyId + ':' + mode.id);
      }
    }
    if (flagship.modes.filter(mode => mode.modeType === 'primary_mode').length !== 1) {
      errors.push('exactly_one_primary_mode:' + entry.academyId);
    }
  }
  for (const academyId of expected) {
    if (!seenAcademies.has(academyId)) errors.push('missing_academy:' + academyId);
  }
  return { errors };
}
