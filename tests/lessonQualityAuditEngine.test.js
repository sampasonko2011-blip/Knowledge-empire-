import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { lessons } from '../src/data/lessonCatalog.js';
import { auditLessonQuality, auditCurriculumQuality } from '../src/engines/lessonQualityAuditEngine.js';

const completeLesson = {
  id: 'complete-v1',
  subjectId: 'mathematiques',
  conceptId: 'fractions',
  title: 'Fractions: meaning, equivalence and operations',
  explanation: 'A fraction represents a quantity relative to a unit. The numerator counts equal parts and the denominator defines the size of each part. Equivalent fractions represent the same quantity. Before operating, identify the unit and whether the quantities share a denominator.',
  objectives: [{ id: 'o1', description: 'Represent a fraction on a number line.', successCriteria: ['Place the fraction between the correct integers.', 'Explain the unit interval.'] }],
  prerequisites: ['numbers'],
  levelPathways: {
    foundation: 'Build equal partitions with a visual model.',
    core: 'Compare and operate on fractions with justification.',
    advanced: 'Prove equivalence and compare alternative methods.',
    challenge: 'Solve an unfamiliar multi-step problem and justify assumptions.'
  },
  workedExamples: [{ prompt: 'Compare 3/4 and 5/8.', solution: '3/4 = 6/8, so 3/4 > 5/8.', reasoning: 'Use a common denominator so the numerators compare equal-sized parts.', representation: 'number-line' }],
  checksForUnderstanding: [{ prompt: 'Explain why 2/3 = 4/6.', expectedResponse: 'Both numerator and denominator are multiplied by two, preserving the ratio.', feedback: 'Check whether the same factor was applied to both terms.' }],
  commonMistakes: [{ misconception: 'Adding denominators when adding fractions.', correction: 'Explain that the unit parts must be made equal first.' }],
  retrievalPractice: [{ prompt: 'Without notes, define numerator and denominator.', expectedResponse: 'The numerator counts parts; the denominator defines equal part size.' }],
  spacedReview: [{ delay: 'next_day', prompt: 'Reconstruct an equivalent fraction and explain why.' }, { delay: 'one_week', prompt: 'Solve a new comparison problem.' }],
  transferTasks: [{ context: 'Recipe scaling', prompt: 'Adapt a recipe quantity using a fraction.', evidence: 'Correct model and explanation in a new context.' }],
  metacognitivePrompts: ['Which step was least certain, and how did you check it?'],
  sources: [{ title: 'OpenStax Prealgebra 2e', url: 'https://openstax.org/details/books/prealgebra-2e', accessedAt: '2026-12-30' }],
  review: { status: 'reviewed', reviewerRole: 'subject_expert', reviewedAt: '2026-12-30' }
};

test('a lesson audit distinguishes a complete instructional design from a merely structured record', () => {
  const audit = auditLessonQuality(completeLesson);
  assert.equal(audit.status, 'review_ready');
  assert.equal(audit.missing.length, 0);
  assert.equal(audit.checks.length, 13);
});

test('existing catalog lessons are never labelled review-ready when advanced pedagogy fields are absent', () => {
  const enrichedBatchIds = new Set(['maths-numbers-and-operations-v1', 'maths-signed-numbers-v1', 'math-fractions-v1', 'math-powers-v1', 'math-algebraic-expressions-v1', 'physics-measurement-v1', 'maths-equations-v1', 'math-functions-v1', 'maths-affine-functions-v1', 'english-verb-systems-v1', 'computer-motherboard-chipset-v1', 'physics-forces-interactions-v1', 'history-geography-map-scales-v1', 'spanish-present-tense-v1', 'civics-democracy-v1', 'economics-supply-demand-v1', 'music-harmony-v1', 'svt-ecosystems-v1', 'technology-prototyping-v1', 'voltaire-semantics-v1', 'music-harmony-v1', 'svt-ecosystems-v1', 'technology-prototyping-v1', 'voltaire-semantics-v1', 'music-harmony-v1', 'svt-ecosystems-v1', 'technology-prototyping-v1', 'voltaire-semantics-v1']);
  for (const lesson of lessons.filter((item) => !enrichedBatchIds.has(item.id))) {
    const audit = auditLessonQuality(lesson);
    assert.equal(audit.status, 'needs_enrichment', lesson.id);
    assert.ok(audit.missing.includes('level_pathways'), lesson.id + ': level pathways missing');
    assert.ok(audit.missing.includes('retrieval_practice'), lesson.id + ': retrieval practice missing');
    assert.ok(audit.missing.includes('transfer_tasks'), lesson.id + ': transfer tasks missing');
    assert.ok(audit.missing.includes('sources'), lesson.id + ': source provenance missing');
  }
  for (const lessonId of enrichedBatchIds) {
    const lesson = lessons.find((item) => item.id === lessonId);
    assert.ok(lesson, lessonId + ': enriched lesson exists');
    const audit = auditLessonQuality(lesson);
    assert.equal(audit.status, 'needs_enrichment', lessonId);
    assert.deepEqual(audit.missing, ['review'], lessonId + ': expert review remains the only missing dimension');
  }
});

test('curriculum quality report preserves all academies and reports gaps without inventing lessons', () => {
  const report = auditCurriculumQuality({ academies, lessons });
  assert.equal(report.academyCount, 16);
  assert.equal(report.lessonCount, lessons.length);
  assert.equal(report.reviewReady, 0);
  assert.equal(report.needsEnrichment, lessons.length);
  assert.equal(report.uncoveredConceptCount, 54);
  assert.equal(report.status, 'needs_enrichment');
});

test('invalid lesson records are rejected and cannot be promoted by a high score', () => {
  const audit = auditLessonQuality({ ...completeLesson, id: '', sources: [] });
  assert.equal(audit.status, 'invalid');
  assert.ok(audit.missing.includes('identity'));
  assert.ok(audit.missing.includes('sources'));
});
