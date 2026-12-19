import { academies as canonicalAcademies } from '../data/academies.js';
import { knowledgeGraphs as canonicalAcademyGraphs } from '../data/knowledgeGraphs.js';
import { humanKnowledgeDomains as canonicalHumanKnowledgeDomains, validateHumanKnowledgeTaxonomy } from '../data/humanKnowledgeTaxonomy.js';
import { validateKnowledgeGraph } from './knowledgeGraph.js';
import { validateHumanMasteryAcademyLinks } from './humanMasteryAcademyLinks.js';
import { getCurriculumImportStatus } from './curriculumFrameworkEngine.js';
import { academyGameDesigns as canonicalAcademyGameDesigns, validateGameDesignRegistry } from './gameDesignRegistry.js';

const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

function unique(values) {
  return [...new Set(values)];
}

/**
 * Produces a structural validation report for academy graphs, Human Mastery
 * taxonomy/links and the configured Senegal curriculum framework.
 *
 * It deliberately does not infer authored lesson, assessment, simulation,
 * game, learner-progress or mastery coverage from structural registries.
 */
export function buildGlobalKnowledgeValidationReport({
  academyList = canonicalAcademies,
  academyGraphs = canonicalAcademyGraphs,
  domains = canonicalHumanKnowledgeDomains,
  links,
  gameDesigns = canonicalAcademyGameDesigns
} = {}) {
  const errors = [];
  const coverageGaps = [];
  const safeAcademies = Array.isArray(academyList) ? academyList : [];
  const safeGraphs = isRecord(academyGraphs) ? academyGraphs : {};
  const academyIds = new Set();

  if (!Array.isArray(academyList)) errors.push('academies_must_be_array');
  if (!isRecord(academyGraphs)) errors.push('academy_graphs_must_be_object');

  for (const academy of safeAcademies) {
    if (!isRecord(academy) || typeof academy.id !== 'string' || !academy.id.trim()) {
      errors.push('invalid_academy_definition');
      continue;
    }
    if (academyIds.has(academy.id)) errors.push('duplicate_academy_id:' + academy.id);
    academyIds.add(academy.id);
  }

  const graphEntries = Object.entries(safeGraphs);
  const graphSubjects = new Map();
  const graphByAcademy = new Map();

  for (const [graphKey, graph] of graphEntries) {
    if (!isRecord(graph) || typeof graph.subjectId !== 'string' || !graph.subjectId.trim()) {
      errors.push('academy_graph_subject_id_required:' + graphKey);
      continue;
    }
    if (graphSubjects.has(graph.subjectId)) {
      errors.push('duplicate_academy_graph_subject:' + graph.subjectId);
    } else {
      graphSubjects.set(graph.subjectId, graphKey);
      graphByAcademy.set(graph.subjectId, graph);
    }
    if (academyIds.has(graphKey) && graphKey !== graph.subjectId) {
      errors.push('academy_graph_key_subject_mismatch:' + graphKey + ':' + graph.subjectId);
    }
    if (!academyIds.has(graph.subjectId)) {
      errors.push('unknown_academy_graph:' + graphKey);
    }
  }

  let validGraphs = 0;
  for (const academyId of academyIds) {
    const graph = graphByAcademy.get(academyId);
    if (!graph) {
      errors.push('missing_academy_graph:' + academyId);
      continue;
    }
    const validation = validateKnowledgeGraph(graph);
    if (validation.valid) {
      validGraphs += 1;
    } else {
      for (const issue of validation.errors) {
        const code = typeof issue === 'string' ? issue : issue?.code ?? 'unknown_graph_error';
        errors.push('invalid_academy_graph:' + academyId + ':' + code);
      }
    }
  }

  if (!Array.isArray(domains)) errors.push('human_mastery_domains_must_be_array');
  const taxonomyValidation = validateHumanKnowledgeTaxonomy(domains);
  const linkValidation = validateHumanMasteryAcademyLinks({
    academies: safeAcademies,
    domains: Array.isArray(domains) ? domains : [],
    ...(links === undefined ? {} : { links })
  });
  errors.push(...taxonomyValidation.errors.map((error) => 'invalid_human_mastery_taxonomy:' + error));
  errors.push(...linkValidation.errors.map((error) => 'invalid_human_mastery_link:' + error));


  const gameDesignValidation = validateGameDesignRegistry(gameDesigns, safeAcademies);
  const gameDesignErrors = gameDesignValidation.errors.map((error) => 'invalid_game_design_registry:' + error);
  errors.push(...gameDesignErrors);

  const gameDesignEntries = Array.isArray(gameDesigns) ? gameDesigns : [];
  const gameDesignCounts = new Map();
  for (const entry of gameDesignEntries) {
    if (typeof entry?.academyId !== 'string') continue;
    gameDesignCounts.set(entry.academyId, (gameDesignCounts.get(entry.academyId) ?? 0) + 1);
  }
  const academyGameErrors = new Set(
    gameDesignValidation.errors
      .map((error) => error.match(/:(.+)$/)?.[1])
      .filter(Boolean)
  );
  const validGameAcademies = safeAcademies.filter((academy) =>
    typeof academy?.id === 'string' &&
    gameDesignCounts.get(academy.id) === 1 &&
    !academyGameErrors.has(academy.id)
  ).length;
  const definedGames = gameDesignEntries.reduce(
    (count, entry) => count + (Array.isArray(entry?.games) ? entry.games.length : 0),
    0
  );
  const validGames = gameDesignEntries.reduce((count, entry) => {
    if (!Array.isArray(entry?.games) || gameDesignCounts.get(entry.academyId) !== 1 || academyGameErrors.has(entry.academyId)) return count;
    return count + entry.games.length;
  }, 0);
  const expectedGames = safeAcademies.length * 3;
  const gameDesign = {
    status: gameDesignValidation.errors.length === 0 ? 'valid' : 'invalid',
    expectedAcademies: safeAcademies.length,
    registeredAcademies: gameDesignCounts.size,
    validAcademies: validGameAcademies,
    expectedGames,
    definedGames,
    validGames,
    entryCount: gameDesignEntries.length,
    blueprintStatus: 'design_blueprint_only',
    runtimeStatus: 'not_verified',
    errors: gameDesignValidation.errors
  };
  coverageGaps.push('game_runtime_not_verified');

  const curriculum = getCurriculumImportStatus('SN');
  if (!curriculum) {
    errors.push('senegal_curriculum_framework_unavailable');
  } else {
    if (curriculum.subjectSyllabi !== 'verified') coverageGaps.push('senegal_subject_syllabi_not_yet_imported');
    if (curriculum.examSpecifications !== 'verified') coverageGaps.push('senegal_exam_specifications_not_yet_imported');
    if (curriculum.teacherResources !== 'verified') coverageGaps.push('senegal_teacher_resources_not_yet_imported');
    if (curriculum.alternativePathways !== 'verified') coverageGaps.push('senegal_alternative_pathways_not_yet_verified');
  }

  coverageGaps.push('learning_content_catalogs_not_assessed');
  coverageGaps.push('activity_coverage_not_assessed');

  const uniqueErrors = unique(errors);
  const structuralStatus = uniqueErrors.length === 0 ? 'valid' : 'invalid';
  const overallStatus = structuralStatus === 'invalid'
    ? 'invalid'
    : coverageGaps.length > 0
      ? 'structurally_valid_with_coverage_gaps'
      : 'structurally_valid';

  return {
    overallStatus,
    structuralStatus,
    errors: uniqueErrors,
    academyCoverage: {
      expected: academyIds.size,
      registered: academyIds.size,
      suppliedGraphs: graphEntries.length,
      validGraphs
    },
    humanMastery: {
      status: taxonomyValidation.errors.length === 0 && linkValidation.errors.length === 0 ? 'valid' : 'invalid',
      domainCount: Array.isArray(domains) ? domains.length : 0,
      linkedAcademyCount: linkValidation.coverage?.linkedAcademyCount ?? 0,
      fieldLinkCount: linkValidation.coverage?.fieldLinkCount ?? 0
    },
    curriculum: {
      countryCode: curriculum?.countryCode ?? 'SN',
      status: curriculum?.complete ? 'complete' : 'incomplete',
      subjectSyllabi: curriculum?.subjectSyllabi ?? 'unavailable',
      examSpecifications: curriculum?.examSpecifications ?? 'unavailable',
      teacherResources: curriculum?.teacherResources ?? 'unavailable',
      alternativePathways: curriculum?.alternativePathways ?? 'unavailable'
    },
    gameDesign,
    learningContent: {
      status: 'not_assessed',
      lessonCatalogs: 'not_assessed',
      activityCoverage: 'not_assessed'
    },
    coverageGaps: unique(coverageGaps),
    limitations: [
      'structural_validation_does_not_prove_complete_learning_experiences',
      'structural_validation_does_not_prove_authored_lessons_or_assessments',
      'structural_validation_does_not_prove_simulation_or_game_runtime_coverage',
      'game_design_blueprints_do_not_prove_executable_game_runtime',
      'structural_validation_does_not_prove_learner_progress_or_mastery'
    ]
  };
}