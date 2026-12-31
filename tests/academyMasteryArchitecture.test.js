import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { knowledgeGraphs } from '../src/data/knowledgeGraphs.js';
import { lessons } from '../src/data/lessonCatalog.js';
import { humanKnowledgeDomains } from '../src/data/humanKnowledgeTaxonomy.js';
import {
  buildAcademyMasteryArchitecture,
  buildTransversalMasteryMap
} from '../src/engines/academyMasteryArchitecture.js';

test('builds 16 distinct discipline trees without merging academy identities', () => {
  const result = buildAcademyMasteryArchitecture({ academies, knowledgeGraphs, lessons, domains: humanKnowledgeDomains });
  assert.equal(result.status, 'available');
  assert.equal(result.academies.length, 16);
  assert.equal(new Set(result.academies.map((academy) => academy.academyId)).size, 16);
  for (const academy of result.academies) {
    assert.ok(academy.concepts.length > 0, academy.academyId + ': missing concepts');
    assert.ok(academy.pathway.every((step) => Array.isArray(step.prerequisites)));
    assert.ok(academy.masteryStages.includes('independent-capability'));
    assert.ok(academy.masteryStages.includes('frontier'));
  }
});

test('preserves each academy concept prerequisites and reports authored lesson gaps explicitly', () => {
  const result = buildAcademyMasteryArchitecture({ academies, knowledgeGraphs, lessons, domains: humanKnowledgeDomains });
  const math = result.academies.find((academy) => academy.academyId === 'mathematiques');
  const equations = math.concepts.find((concept) => concept.conceptId === 'equations');
  assert.deepEqual(equations.prerequisites, ['algebraic-expressions']);
  assert.equal(equations.lessonStatus, 'not_authored');
  assert.equal(math.concepts.find((concept) => concept.conceptId === 'numbers').lessonStatus, 'authored');
  assert.equal(result.coverage.totalConcepts, 117);
  assert.equal(result.coverage.authoredLessons, 50);
  assert.equal(result.coverage.uncoveredConcepts, 67);
});

test('keeps academy-exclusive paths separate from transversal skill connections', () => {
  const result = buildTransversalMasteryMap({ academies, knowledgeGraphs });
  assert.equal(result.status, 'available');
  assert.ok(result.skills.length >= 8);
  for (const skill of result.skills) {
    assert.ok(skill.academyApplications.length >= 3, skill.id + ': should transfer across disciplines');
    assert.ok(skill.evidenceTypes.length >= 2);
    assert.equal(skill.masteryAuthority, 'independent_evidence_only');
  }
  assert.ok(result.skills.some((skill) => skill.id === 'systems-thinking'));
  assert.ok(result.skills.some((skill) => skill.id === 'evidence-literacy'));
});

test('rejects incomplete inputs instead of inventing curriculum coverage', () => {
  const result = buildAcademyMasteryArchitecture({ academies: [], knowledgeGraphs: {}, lessons: [], domains: [] });
  assert.equal(result.status, 'invalid_input');
  assert.equal(result.academies.length, 0);
});
