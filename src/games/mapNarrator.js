const SCENARIOS = Object.freeze([Object.freeze({
  id: 'northport-heat-island',
  title: 'Northport: reading an urban heat map',
  framing: 'Fictional city and fictional dataset. No real neighbourhood or resident data is used.',
  question: 'Compare two urban cells and explain how heat exposure and tree cover vary across space.',
  layers: Object.freeze(['heat', 'canopy']),
  cells: Object.freeze([
    Object.freeze({ id:'A1', row:0, column:0, heatIndex:5, canopyPercent:8, evidenceRef:'northport-grid-a1' }),
    Object.freeze({ id:'B1', row:0, column:1, heatIndex:5, canopyPercent:6, evidenceRef:'northport-grid-b1' }),
    Object.freeze({ id:'C1', row:0, column:2, heatIndex:3, canopyPercent:24, evidenceRef:'northport-grid-c1' }),
    Object.freeze({ id:'D1', row:0, column:3, heatIndex:2, canopyPercent:38, evidenceRef:'northport-grid-d1' }),
    Object.freeze({ id:'A2', row:1, column:0, heatIndex:4, canopyPercent:10, evidenceRef:'northport-grid-a2' }),
    Object.freeze({ id:'B2', row:1, column:1, heatIndex:4, canopyPercent:14, evidenceRef:'northport-grid-b2' }),
    Object.freeze({ id:'C2', row:1, column:2, heatIndex:3, canopyPercent:22, evidenceRef:'northport-grid-c2' }),
    Object.freeze({ id:'D2', row:1, column:3, heatIndex:2, canopyPercent:35, evidenceRef:'northport-grid-d2' }),
    Object.freeze({ id:'A3', row:2, column:0, heatIndex:4, canopyPercent:12, evidenceRef:'northport-grid-a3' }),
    Object.freeze({ id:'B3', row:2, column:1, heatIndex:3, canopyPercent:18, evidenceRef:'northport-grid-b3' }),
    Object.freeze({ id:'C3', row:2, column:2, heatIndex:2, canopyPercent:30, evidenceRef:'northport-grid-c3' }),
    Object.freeze({ id:'D3', row:2, column:3, heatIndex:2, canopyPercent:34, evidenceRef:'northport-grid-d3' }),
    Object.freeze({ id:'A4', row:3, column:0, heatIndex:3, canopyPercent:20, evidenceRef:'northport-grid-a4' }),
    Object.freeze({ id:'B4', row:3, column:1, heatIndex:3, canopyPercent:21, evidenceRef:'northport-grid-b4' }),
    Object.freeze({ id:'C4', row:3, column:2, heatIndex:2, canopyPercent:32, evidenceRef:'northport-grid-c4' }),
    Object.freeze({ id:'D4', row:3, column:3, heatIndex:1, canopyPercent:42, evidenceRef:'northport-grid-d4' })
  ])
})]);

const freezeDeep = value => {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  Object.values(value).forEach(freezeDeep);
  return value;
};
const clone = value => structuredClone(value);
const result = (status, session, errors = []) => freezeDeep({ status, session:session ? clone(session) : null, errors });

export function getMapNarratorScenario(scenarioId) {
  const scenario = SCENARIOS.find(item => item.id === scenarioId);
  return scenario ? freezeDeep({ status:'ready', ...clone(scenario) }) : freezeDeep({ status:'unavailable' });
}

export function createMapNarratorSession({ scenarioId } = {}) {
  const scenario = SCENARIOS.find(item => item.id === scenarioId);
  if (!scenario) return result('unavailable', null, ['map_narrator_scenario_unavailable']);
  return freezeDeep({
    status:'ready',
    scenarioId,
    activeLayer:'heat',
    selectedCells:[],
    relation:null,
    hintCount:0,
    independentSuccesses:0,
    attempts:0
  });
}

export function setMapNarratorLayer(session, layer) {
  if (!session || !SCENARIOS.some(item => item.id === session.scenarioId) ||
      !SCENARIOS.find(item => item.id === session.scenarioId).layers.includes(layer)) {
    return result('invalid_input', session, ['valid_map_layer_required']);
  }
  return result('ready', { ...session, activeLayer:layer });
}

export function selectMapNarratorCell(session, cellId) {
  const scenario = SCENARIOS.find(item => item.id === session?.scenarioId);
  if (!scenario || !scenario.cells.some(cell => cell.id === cellId)) {
    return result('invalid_input', session, ['known_map_cell_required']);
  }
  const selected = Array.isArray(session.selectedCells) ? [...session.selectedCells] : [];
  const existing = selected.indexOf(cellId);
  if (existing >= 0) selected.splice(existing, 1);
  else if (selected.length >= 2) return result('selection_limit', session, ['only_two_cells_can_be_compared']);
  else selected.push(cellId);
  return result('ready', { ...session, selectedCells:selected });
}

export function setMapNarratorRelation(session, relation) {
  if (!session || !['north_of','south_of','east_of','west_of','same_location'].includes(relation)) {
    return result('invalid_input', session, ['valid_spatial_relation_required']);
  }
  return result('ready', { ...session, relation });
}

export function recordMapNarratorHint(session) {
  if (!session || !SCENARIOS.some(item => item.id === session.scenarioId)) {
    return result('invalid_input', session, ['valid_session_required']);
  }
  return result('ready', { ...session, hintCount:(session.hintCount ?? 0) + 1 });
}

export function getMapNarratorScaffold({ independentSuccesses = 0 } = {}) {
  if (!Number.isInteger(independentSuccesses) || independentSuccesses < 0) {
    return freezeDeep({ status:'invalid_input', level:'orientation', hintVisible:true, masteryDecision:'not_assessed' });
  }
  if (independentSuccesses >= 3) return freezeDeep({ status:'ready', level:'none', hintVisible:false, masteryDecision:'not_assessed' });
  if (independentSuccesses >= 2) return freezeDeep({ status:'ready', level:'vocabulary', hintVisible:true, masteryDecision:'not_assessed' });
  if (independentSuccesses >= 1) return freezeDeep({ status:'ready', level:'sentence_frame', hintVisible:true, masteryDecision:'not_assessed' });
  return freezeDeep({ status:'ready', level:'orientation', hintVisible:true, masteryDecision:'not_assessed' });
}

export function evaluateMapNarratorAttempt({ session, explanation = '' } = {}) {
  const scenario = SCENARIOS.find(item => item.id === session?.scenarioId);
  if (!scenario || !Array.isArray(session.selectedCells) || session.selectedCells.length !== 2 ||
      typeof explanation !== 'string' || !session.relation) {
    return freezeDeep({ status:'invalid_input', masteryDecision:'not_assessed', errors:['two_cells_relation_and_explanation_required'] });
  }
  const [firstId, secondId] = session.selectedCells;
  const first = scenario.cells.find(cell => cell.id === firstId);
  const second = scenario.cells.find(cell => cell.id === secondId);
  const dx = second.column - first.column;
  const dy = second.row - first.row;
  const expectedRelation = dx > 0 && dy === 0 ? 'east_of' :
    dx < 0 && dy === 0 ? 'west_of' :
    dy < 0 && dx === 0 ? 'north_of' :
    dy > 0 && dx === 0 ? 'south_of' :
    dx === 0 && dy === 0 ? 'same_location' : 'diagonal_from';
  const relationCorrect = expectedRelation === session.relation;
  const hotspotSelection = [first, second].every(cell => cell.heatIndex >= 4 && cell.canopyPercent <= 12);
  const values = [first.heatIndex, second.heatIndex, first.canopyPercent, second.canopyPercent];
  const hasEvidence = values.every(value => new RegExp('\\b' + value + '\\b').test(explanation));
  const hasSpatialLanguage = /\b(north|south|east|west) of\b/i.test(explanation);
  const criteria = {
    hotspotSelection:hotspotSelection ? 'met' : 'not_met',
    spatialRelation:relationCorrect ? 'met' : 'not_met',
    mapEvidence:hasEvidence ? 'met' : 'not_met',
    spatialLanguage:hasSpatialLanguage && relationCorrect ? 'met' : 'not_met'
  };
  const met = Object.values(criteria).filter(value => value === 'met').length;
  const feedback = [];
  if (!hotspotSelection) feedback.push('Choose two cells that match the map question: high heat values and limited canopy cover.');
  if (!relationCorrect) feedback.push('Check row and column positions before naming the spatial relationship.');
  if (!hasEvidence) feedback.push('Cite the heat-index and canopy values from both selected cells.');
  if (!hasSpatialLanguage || !relationCorrect) feedback.push('Use a precise spatial phrase such as “east of” and make sure it matches the map.');
  if (feedback.length === 0) feedback.push('Your spatial claim is supported by both map layers. Next, explain one limitation of this fictional dataset.');
  const assisted = (session.hintCount ?? 0) > 0;
  const nextSession = { ...session, attempts:(session.attempts ?? 0) + 1 };
  if (!assisted && met === 4) nextSession.independentSuccesses = (session.independentSuccesses ?? 0) + 1;
  return freezeDeep({
    status:met === 4 ? 'complete' : 'needs_revision',
    criteria,
    score:{ met, total:4 },
    feedback,
    attemptMode:assisted ? 'assisted_practice' : 'unassisted_practice',
    nextSession,
    masteryDecision:'not_assessed',
    learningEvidence:'practice_only'
  });
}
