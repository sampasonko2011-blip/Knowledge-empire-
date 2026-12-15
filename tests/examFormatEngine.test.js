import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAssessmentConfig,
  getAssessmentFormat,
  validateDifficulty
} from '../src/engines/examFormatEngine.js';

test('difficulty is an explicit five-level scale from 1 to 5', () => {
  assert.equal(validateDifficulty(1).valid, true);
  assert.equal(validateDifficulty(5).valid, true);
  assert.equal(validateDifficulty(0).valid, false);
  assert.equal(validateDifficulty(6).valid, false);
  assert.equal(validateDifficulty(2.5).valid, false);
});

test('school mode supports a one-to-five-day multi-subject plan', () => {
  const result = buildAssessmentConfig({
    mode: 'school',
    difficulty: 3,
    planningDays: 5,
    subjects: ['mathematiques', 'physique-chimie'],
    conceptIds: ['fractions', 'proportionality']
  });
  assert.equal(result.status, 'ready');
  assert.equal(result.config.mode, 'school');
  assert.equal(result.config.planningDays, 5);
  assert.deepEqual(result.config.subjects, ['mathematiques', 'physique-chimie']);
});

test('school mode rejects planning outside the one-to-five-day range', () => {
  const result = buildAssessmentConfig({ mode: 'school', difficulty: 2, planningDays: 6 });
  assert.equal(result.status, 'invalid_config');
  assert.ok(result.errors.includes('planning_days_out_of_range'));
});

test('challenge mode supports ten to ninety minutes and keeps its difficulty', () => {
  const result = buildAssessmentConfig({
    mode: 'challenge',
    difficulty: 5,
    durationMinutes: 45,
    subjects: ['informatique']
  });
  assert.equal(result.status, 'ready');
  assert.equal(result.config.durationMinutes, 45);
  assert.equal(result.config.difficulty, 5);
});

test('challenge mode rejects durations outside ten to ninety minutes', () => {
  const result = buildAssessmentConfig({ mode: 'challenge', difficulty: 3, durationMinutes: 5 });
  assert.equal(result.status, 'invalid_config');
  assert.ok(result.errors.includes('challenge_duration_out_of_range'));
});

test('the four notion practice formats remain distinct and return their learning purpose', () => {
  assert.equal(getAssessmentFormat('flash_recall').purpose, 'active_recall');
  assert.equal(getAssessmentFormat('link_master').purpose, 'connection_and_transfer');
  assert.equal(getAssessmentFormat('explain_it').purpose, 'explanation_and_teaching');
  assert.equal(getAssessmentFormat('eclair').purpose, 'rapid_retrieval');
});

test('unknown modes and formats are never silently converted to another assessment', () => {
  assert.equal(buildAssessmentConfig({ mode: 'unknown', difficulty: 2 }).status, 'invalid_config');
  assert.equal(getAssessmentFormat('guess').status, 'unknown_format');
});
