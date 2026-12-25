import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getMapNarratorScenario,
  createMapNarratorSession,
  setMapNarratorLayer,
  selectMapNarratorCell,
  setMapNarratorRelation,
  recordMapNarratorHint,
  evaluateMapNarratorAttempt,
  getMapNarratorScaffold
} from '../src/games/mapNarrator.js';

const start = () => createMapNarratorSession({ scenarioId: 'northport-heat-island' }).session;

test('Map Narrator provides a fictional, evidence-bearing map with two readable layers', () => {
  const scenario = getMapNarratorScenario('northport-heat-island');
  assert.equal(scenario.status, 'ready');
  assert.equal(scenario.cells.length, 16);
  assert.deepEqual(scenario.layers, ['heat', 'canopy']);
  assert.ok(scenario.cells.every(cell =>
    Number.isInteger(cell.row) &&
    Number.isInteger(cell.column) &&
    Number.isInteger(cell.heatIndex) &&
    Number.isInteger(cell.canopyPercent)
  ));
});

test('Map Narrator creates a clean practice session and changes map layers immutably', () => {
  const created = createMapNarratorSession({ scenarioId: 'northport-heat-island' });
  assert.equal(created.status, 'ready');
  const session = created.session;
  assert.equal(session.activeLayer, 'heat');
  assert.deepEqual(session.selectedCells, []);
  const next = setMapNarratorLayer(session, 'canopy');
  assert.equal(next.status, 'ready');
  assert.equal(next.session.activeLayer, 'canopy');
  assert.equal(session.activeLayer, 'heat');
});

test('Map Narrator lets learners select two map cells but prevents a third selection', () => {
  const first = selectMapNarratorCell(start(), 'A1');
  const second = selectMapNarratorCell(first.session, 'B1');
  const third = selectMapNarratorCell(second.session, 'C1');
  assert.equal(first.status, 'ready');
  assert.equal(second.status, 'ready');
  assert.deepEqual(second.session.selectedCells, ['A1', 'B1']);
  assert.equal(third.status, 'selection_limit');
  assert.deepEqual(third.session.selectedCells, ['A1', 'B1']);
  const deselected = selectMapNarratorCell(second.session, 'A1');
  assert.deepEqual(deselected.session.selectedCells, ['B1']);
});

test('Map Narrator rejects unknown cells, layers and spatial relations', () => {
  assert.equal(selectMapNarratorCell(start(), 'Z9').status, 'invalid_input');
  assert.equal(setMapNarratorLayer(start(), 'population').status, 'invalid_input');
  assert.equal(setMapNarratorRelation(start(), 'somewhere').status, 'invalid_input');
  assert.equal(getMapNarratorScenario('missing').status, 'unavailable');
});

test('Map Narrator evaluates a map-based claim using spatial relation and both layers as evidence', () => {
  let session = selectMapNarratorCell(start(), 'A1').session;
  session = selectMapNarratorCell(session, 'B1').session;
  session = setMapNarratorRelation(session, 'east_of').session;
  const result = evaluateMapNarratorAttempt({
    session,
    explanation: 'Cell B1 is east of cell A1. Both areas have a heat index of 5; tree cover is 6% in B1 and 8% in A1.'
  });
  assert.equal(result.status, 'complete');
  assert.equal(result.criteria.hotspotSelection, 'met');
  assert.equal(result.criteria.spatialRelation, 'met');
  assert.equal(result.criteria.mapEvidence, 'met');
  assert.equal(result.criteria.spatialLanguage, 'met');
  assert.equal(result.masteryDecision, 'not_assessed');
  assert.equal(result.learningEvidence, 'practice_only');
});

test('Map Narrator explains which reasoning step needs revision', () => {
  let session = selectMapNarratorCell(start(), 'A1').session;
  session = selectMapNarratorCell(session, 'D4').session;
  session = setMapNarratorRelation(session, 'east_of').session;
  const result = evaluateMapNarratorAttempt({
    session,
    explanation: 'These places are different.'
  });
  assert.equal(result.status, 'needs_revision');
  assert.equal(result.criteria.hotspotSelection, 'not_met');
  assert.equal(result.criteria.spatialLanguage, 'not_met');
  assert.ok(result.feedback.length >= 2);
  assert.equal(result.masteryDecision, 'not_assessed');
});

test('Map Narrator distinguishes hint-supported practice from practice without hints', () => {
  let validSession = selectMapNarratorCell(start(), 'A1').session;
  validSession = selectMapNarratorCell(validSession, 'B1').session;
  validSession = setMapNarratorRelation(validSession, 'east_of').session;
  const assisted = recordMapNarratorHint(validSession);
  const assistedResult = evaluateMapNarratorAttempt({
    session: assisted.session,
    explanation: 'Cell B1 is east of cell A1. Both areas have a heat index of 5; tree cover is 6% in B1 and 8% in A1.'
  });
  const independentResult = evaluateMapNarratorAttempt({
    session: validSession,
    explanation: 'Cell B1 is east of cell A1. Both areas have a heat index of 5; tree cover is 6% in B1 and 8% in A1.'
  });
  assert.equal(assistedResult.attemptMode, 'assisted_practice');
  assert.equal(independentResult.attemptMode, 'unassisted_practice');
  assert.equal(assistedResult.masteryDecision, 'not_assessed');
  assert.equal(independentResult.masteryDecision, 'not_assessed');
});

test('Map Narrator fades scaffolding after observed unassisted successes', () => {
  assert.equal(getMapNarratorScaffold({ independentSuccesses: 0 }).level, 'orientation');
  assert.equal(getMapNarratorScaffold({ independentSuccesses: 1 }).level, 'sentence_frame');
  assert.equal(getMapNarratorScaffold({ independentSuccesses: 2 }).level, 'vocabulary');
  assert.equal(getMapNarratorScaffold({ independentSuccesses: 3 }).level, 'none');
  assert.equal(getMapNarratorScaffold({ independentSuccesses: 3 }).hintVisible, false);
  assert.equal(getMapNarratorScaffold({ independentSuccesses: 3 }).masteryDecision, 'not_assessed');
});

test('Map Narrator only advances its scaffold after an unassisted complete response', () => {
  const selected = selectMapNarratorCell(selectMapNarratorCell(start(), 'A1').session, 'B1').session;
  const related = setMapNarratorRelation(selected, 'east_of').session;
  const explanation = 'Cell B1 is east of cell A1. Both areas have a heat index of 5; tree cover is 6% in B1 and 8% in A1.';
  const independent = evaluateMapNarratorAttempt({ session:related, explanation });
  assert.equal(independent.status, 'complete');
  assert.equal(independent.nextSession.independentSuccesses, 1);
  const assistedSession = recordMapNarratorHint(related).session;
  const assisted = evaluateMapNarratorAttempt({ session:assistedSession, explanation });
  assert.equal(assisted.status, 'complete');
  assert.equal(assisted.attemptMode, 'assisted_practice');
  assert.equal(assisted.nextSession.independentSuccesses, 0);
});

test('Map Narrator lets a later unassisted success count after an earlier hint-supported attempt', () => {
  let session = selectMapNarratorCell(start(), 'A1').session;
  session = selectMapNarratorCell(session, 'B1').session;
  session = setMapNarratorRelation(session, 'east_of').session;
  const explanation = 'Cell B1 is east of cell A1. Both areas have a heat index of 5; tree cover is 6% in B1 and 8% in A1.';
  const assistedSession = recordMapNarratorHint(session).session;
  const assisted = evaluateMapNarratorAttempt({ session:assistedSession, explanation });
  assert.equal(assisted.attemptMode, 'assisted_practice');
  assert.equal(assisted.nextSession.independentSuccesses, 0);
  const independent = evaluateMapNarratorAttempt({ session:assisted.nextSession, explanation });
  assert.equal(independent.attemptMode, 'unassisted_practice');
  assert.equal(independent.nextSession.independentSuccesses, 1);
});
