import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAssessmentConfig,
  getAssessmentFormat
} from '../src/engines/examFormatEngine.js';

test('school preparation uses one to five days, independently of difficulty', () => {
  for (const planningDays of [1, 2, 3, 4, 5]) {
    const result = buildAssessmentConfig({
      mode: 'school',
      planningDays,
      subjects: ['mathematiques', 'physique-chimie'],
      conceptIds: ['fractions', 'proportionality']
    });
    assert.equal(result.status, 'ready');
    assert.equal(result.config.planningDays, planningDays);
    assert.equal(result.config.difficultyPolicy, 'adaptive');
    assert.equal('difficulty' in result.config, false);
  }
});

test('school preparation rejects durations outside one to five days', () => {
  for (const planningDays of [0, 6, 10]) {
    const result = buildAssessmentConfig({
      mode: 'school',
      planningDays,
      subjects: ['mathematiques']
    });
    assert.equal(result.status, 'invalid_config');
    assert.ok(result.errors.includes('planning_days_out_of_range'));
  }
});

test('school preparation requires at least one subject', () => {
  const result = buildAssessmentConfig({ mode: 'school', planningDays: 2, subjects: [] });
  assert.equal(result.status, 'invalid_config');
  assert.ok(result.errors.includes('school_mode_requires_subjects'));
});

test('challenge mode has its own duration and adaptive difficulty policy', () => {
  const result = buildAssessmentConfig({
    mode: 'challenge',
    durationMinutes: 45,
    subjects: ['informatique']
  });
  assert.equal(result.status, 'ready');
  assert.equal(result.config.durationMinutes, 45);
  assert.equal(result.config.difficultyPolicy, 'adaptive');
  assert.equal('planningDays' in result.config, false);
});

test('challenge mode rejects durations outside ten to ninety minutes', () => {
  const result = buildAssessmentConfig({
    mode: 'challenge',
    durationMinutes: 5,
    subjects: ['informatique']
  });
  assert.equal(result.status, 'invalid_config');
  assert.ok(result.errors.includes('challenge_duration_out_of_range'));
});

test('the four practice formats remain distinct and return their learning purpose', () => {
  assert.equal(getAssessmentFormat('flash_recall').purpose, 'active_recall');
  assert.equal(getAssessmentFormat('link_master').purpose, 'connection_and_transfer');
  assert.equal(getAssessmentFormat('explain_it').purpose, 'explanation_and_teaching');
  assert.equal(getAssessmentFormat('eclair').purpose, 'rapid_retrieval');
});

test('unknown modes and formats are never silently converted to another assessment', () => {
  assert.equal(buildAssessmentConfig({ mode: 'unknown' }).status, 'invalid_config');
  assert.equal(getAssessmentFormat('guess').status, 'unknown_format');
});
