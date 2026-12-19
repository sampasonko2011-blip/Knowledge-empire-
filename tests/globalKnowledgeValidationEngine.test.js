import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGlobalKnowledgeValidationReport } from '../src/engines/globalKnowledgeValidationEngine.js';
import { academies } from '../src/data/academies.js';
import { knowledgeGraphs } from '../src/data/knowledgeGraphs.js';
import { humanKnowledgeDomains } from '../src/data/humanKnowledgeTaxonomy.js';

test('validates all sixteen academy graphs and Human Mastery links without claiming full product completion', () => {
  const report = buildGlobalKnowledgeValidationReport();

  assert.equal(report.structuralStatus, 'valid');
  assert.equal(report.academyCoverage.expected, 16);
  assert.equal(report.academyCoverage.registered, 16);
  assert.equal(report.academyCoverage.validGraphs, 16);
  assert.equal(report.humanMastery.status, 'valid');
  assert.equal(report.overallStatus, 'structurally_valid_with_coverage_gaps');
  assert.equal(report.learningContent.status, 'not_assessed');
  assert.equal(report.learningContent.lessonCatalogs, 'not_assessed');
  assert.equal(report.learningContent.activityCoverage, 'not_assessed');
  assert.equal(report.curriculum.countryCode, 'SN');
  assert.equal(report.curriculum.status, 'incomplete');
  assert.ok(report.coverageGaps.includes('senegal_subject_syllabi_not_yet_imported'));
  assert.ok(report.limitations.includes('structural_validation_does_not_prove_complete_learning_experiences'));
});

test('reports missing academy graphs explicitly instead of treating them as zero mastery', () => {
  const graphs = { ...knowledgeGraphs };
  delete graphs.informatique;

  const report = buildGlobalKnowledgeValidationReport({ academyGraphs: graphs });

  assert.equal(report.structuralStatus, 'invalid');
  assert.ok(report.errors.includes('missing_academy_graph:informatique'));
  assert.equal(report.academyCoverage.validGraphs, 15);
});

test('rejects extra graphs that do not belong to a registered academy', () => {
  const report = buildGlobalKnowledgeValidationReport({
    academyGraphs: {
      ...knowledgeGraphs,
      invented: { subjectId: 'invented', concepts: [] }
    }
  });

  assert.equal(report.structuralStatus, 'invalid');
  assert.ok(report.errors.includes('unknown_academy_graph:invented'));
});

test('detects graph key and subject identity mismatches', () => {
  const graphs = {
    ...knowledgeGraphs,
    informatique: { ...knowledgeGraphs.informatique, subjectId: 'mathematiques' }
  };

  const report = buildGlobalKnowledgeValidationReport({ academyGraphs: graphs });

  assert.equal(report.structuralStatus, 'invalid');
  assert.ok(report.errors.includes('academy_graph_key_subject_mismatch:informatique:mathematiques'));
  assert.ok(report.errors.includes('duplicate_academy_graph_subject:mathematiques'));
});

test('propagates invalid prerequisite graphs into the global validation report', () => {
  const graphs = {
    ...knowledgeGraphs,
    mathematiques: {
      ...knowledgeGraphs.mathematiques,
      concepts: [
        ...knowledgeGraphs.mathematiques.concepts,
        { id: 'invalid-cycle-a', title: 'Cycle A', level: 'foundation', prerequisites: ['invalid-cycle-b'] },
        { id: 'invalid-cycle-b', title: 'Cycle B', level: 'foundation', prerequisites: ['invalid-cycle-a'] }
      ]
    }
  };

  const report = buildGlobalKnowledgeValidationReport({ academyGraphs: graphs });

  assert.equal(report.structuralStatus, 'invalid');
  assert.ok(report.errors.some((error) => error.startsWith('invalid_academy_graph:mathematiques:')));
});

test('rejects duplicate academy identities and reports the registry error', () => {
  const report = buildGlobalKnowledgeValidationReport({
    academyList: [...academies, { ...academies[0] }]
  });

  assert.equal(report.structuralStatus, 'invalid');
  assert.ok(report.errors.includes('duplicate_academy_id:anglais-a'));
});

test('validates Human Mastery links against the supplied domain fields', () => {
  const domains = structuredClone(humanKnowledgeDomains);
  const report = buildGlobalKnowledgeValidationReport({
    domains,
    links: [{
      academyId: 'mathematiques',
      domainId: 'quantitative-intelligence',
      fieldIds: ['field-that-does-not-exist']
    }]
  });

  assert.equal(report.humanMastery.status, 'invalid');
  assert.ok(report.errors.includes('invalid_human_mastery_link:unknown_field:quantitative-intelligence:field-that-does-not-exist'));
  assert.equal(report.structuralStatus, 'invalid');
});

test('keeps curriculum and authored-experience gaps separate from structural errors', () => {
  const report = buildGlobalKnowledgeValidationReport();

  assert.deepEqual(report.errors, []);
  assert.equal(report.structuralStatus, 'valid');
  assert.equal(report.curriculum.subjectSyllabi, 'not_yet_imported');
  assert.equal(report.learningContent.status, 'not_assessed');
  assert.ok(report.coverageGaps.includes('learning_content_catalogs_not_assessed'));
  assert.ok(report.coverageGaps.includes('activity_coverage_not_assessed'));
});


test('does not count an academy as simulation-covered when its runtime smoke test fails', () => {
  const report = buildGlobalKnowledgeValidationReport({
    simulationRunner: () => ({ status: 'simulation_failed', errors: ['injected_failure'] })
  });

  assert.equal(report.simulationCoverage.runtimeSmokeTestStatus, 'failed');
  assert.equal(report.simulationCoverage.runnableModels, 0);
  assert.deepEqual(report.simulationCoverage.coveredAcademies, []);
  assert.deepEqual(report.simulationCoverage.uncoveredAcademies, academies.map((academy) => academy.id));
  assert.deepEqual(report.simulationCoverage.runtimeFailedAcademies, ['physique-chimie']);
});

test('keeps per-academy simulation coverage independent when one academy succeeds and another fails', () => {
  const models = [
    {
      id: 'physics-model',
      academyId: 'physique-chimie',
      concepts: ['constant-acceleration'],
      requiredPrerequisites: ['vectors', 'speed']
    },
    {
      id: 'physics-model-second',
      academyId: 'physique-chimie',
      concepts: ['projectile-motion'],
      requiredPrerequisites: ['vectors', 'speed']
    }
  ];
  let calls = 0;
  const report = buildGlobalKnowledgeValidationReport({
    simulationModels: models,
    simulationRunner: () => {
      calls += 1;
      return calls === 1
        ? { status: 'completed' }
        : { status: 'simulation_failed', errors: ['injected_failure'] };
    }
  });

  assert.equal(report.simulationCoverage.runnableModels, 1);
  assert.deepEqual(report.simulationCoverage.coveredAcademies, []);
  assert.deepEqual(report.simulationCoverage.uncoveredAcademies, academies.map((academy) => academy.id));
  assert.deepEqual(report.simulationCoverage.runtimeFailedAcademies, ['physique-chimie']);
});
