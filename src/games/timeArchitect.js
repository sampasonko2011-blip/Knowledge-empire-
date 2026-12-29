const CHALLENGES = Object.freeze([
  Object.freeze({
    id: 'harbor-transformation',
    title: 'Les archives du port de Valoria',
    framing: 'Étude fictive : Valoria, une ville portuaire imaginaire. Les documents ci-dessous sont des pièces d’archives créées pour cet exercice.',
    question: 'Comment les changements du port et du chemin de fer ont-ils transformé les échanges de Valoria ?',
    events: Object.freeze([
      Object.freeze({ id:'port-opened', title:'Le port entre en activité', startYear:1780, endYear:1840, dateLabel:'1780–1840', description:'Le port fonctionne et accueille des navires marchands pendant plusieurs décennies.', sourceRefs:Object.freeze(['harbor-register-1']), kind:'development' }),
      Object.freeze({ id:'railway-planned', title:'Le projet ferroviaire est étudié', startYear:1810, endYear:1820, dateLabel:'1810–1820', description:'Une commission étudie une liaison ferroviaire entre le port et les villes de l’intérieur.', sourceRefs:Object.freeze(['planning-minutes-2']), kind:'decision' }),
      Object.freeze({ id:'railway-opened', title:'La ligne ferroviaire ouvre', startYear:1820, endYear:1820, dateLabel:'1820', description:'La nouvelle ligne commence à transporter des marchandises.', sourceRefs:Object.freeze(['opening-report-3']), kind:'event' }),
      Object.freeze({ id:'traffic-increased', title:'Le trafic de marchandises augmente', startYear:1830, endYear:1830, dateLabel:'1830', description:'Les registres indiquent une hausse des marchandises transportées.', sourceRefs:Object.freeze(['archive-ledger-4']), kind:'outcome' })
    ]),
    causalEvidence: Object.freeze([
      Object.freeze({ causeId:'railway-opened', effectId:'traffic-increased', sourceRef:'archive-ledger-4', explanation:'Le registre compare les volumes transportés avant et après l’ouverture de la ligne et attribue une partie de la hausse à la nouvelle liaison.' })
    ])
  })
]);

const freeze = value => {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  Object.values(value).forEach(freeze);
  return value;
};

export function getTimeArchitectChallenge(challengeId) {
  const challenge = CHALLENGES.find(item => item.id === challengeId);
  return challenge ? freeze(structuredClone({ status:'ready', ...challenge })) : freeze({ status:'unavailable' });
}

function compareIntervals(first, second) {
  if (first.endYear < second.startYear) return 'before';
  if (first.startYear > second.endYear) return 'after';
  if (first.startYear === second.startYear && first.endYear === second.endYear) return 'same_period';
  return 'overlaps';
}

export function evaluateTimeArchitectTimeline({
  challengeId,
  orderedEventIds,
  causalClaims = [],
  temporalComparisons = []
} = {}) {
  const challenge = CHALLENGES.find(item => item.id === challengeId);
  if (!challenge) return freeze({ status:'unavailable', masteryDecision:'not_assessed' });
  if (!Array.isArray(orderedEventIds) ||
      orderedEventIds.length !== challenge.events.length ||
      new Set(orderedEventIds).size !== challenge.events.length ||
      orderedEventIds.some(id => !challenge.events.some(event => event.id === id)) ||
      !Array.isArray(causalClaims) || !Array.isArray(temporalComparisons)) {
    return freeze({ status:'invalid_input', masteryDecision:'not_assessed' });
  }
  const chronological = [...challenge.events].sort((a,b) =>
    a.startYear - b.startYear || a.endYear - b.endYear || a.id.localeCompare(b.id)
  ).map(item => item.id);
  const orderingCorrect = chronological.every((id,index) => orderedEventIds[index] === id);
  const causalResults = causalClaims.map(claim => {
    const supported = challenge.causalEvidence.some(evidence =>
      evidence.causeId === claim?.causeId &&
      evidence.effectId === claim?.effectId &&
      evidence.sourceRef === claim?.sourceRef
    );
    return {
      causeId: claim?.causeId ?? null,
      effectId: claim?.effectId ?? null,
      status: supported ? 'supported' : 'unsupported',
      feedback: supported
        ? challenge.causalEvidence.find(evidence => evidence.causeId === claim.causeId && evidence.effectId === claim.effectId && evidence.sourceRef === claim.sourceRef).explanation
        : 'La chronologie seule ne prouve pas un lien de causalité. Il faut une source qui relie explicitement ces deux éléments.'
    };
  });
  const temporalRelations = temporalComparisons.map(comparison => {
    const first = challenge.events.find(event => event.id === comparison?.firstId);
    const second = challenge.events.find(event => event.id === comparison?.secondId);
    if (!first || !second) return { status:'invalid', relation:'unknown' };
    const relation = compareIntervals(first, second);
    return { firstId:first.id, secondId:second.id, relation, status:relation === comparison.relation ? 'correct' : 'incorrect' };
  });
  return freeze({
    status:'evaluated',
    ordering:{ status:orderingCorrect ? 'correct' : 'incorrect', expectedOrder:chronological, submittedOrder:[...orderedEventIds] },
    causation:{
      status:causalResults.length === 0 ? 'not_assessed' : causalResults.every(item => item.status === 'supported') ? 'supported' : 'unsupported',
      claims:causalResults,
      feedback:causalResults.find(item => item.status === 'unsupported')?.feedback ?? 'Les liens proposés sont appuyés par les pièces d’archives sélectionnées.'
    },
    temporalRelations,
    masteryDecision:'not_assessed',
    learningEvidence:'practice_only'
  });
}

export function getTimeArchitectScaffold({ attemptCount = 0 } = {}) {
  if (!Number.isInteger(attemptCount) || attemptCount < 0) {
    return freeze({ status:'invalid_input', level:'orientation', hintVisible:true, masteryDecision:'not_assessed' });
  }
  if (attemptCount >= 4) return freeze({ status:'ready', level:'partial_step', hintVisible:true, prompt:'Commence par comparer les dates de début, puis vérifie les dates de fin.', masteryDecision:'not_assessed' });
  if (attemptCount >= 2) return freeze({ status:'ready', level:'method', hintVisible:true, prompt:'Place d’abord les événements ponctuels, puis examine les périodes qui se chevauchent.', masteryDecision:'not_assessed' });
  return freeze({ status:'ready', level:'orientation', hintVisible:false, prompt:'Observe les dates et distingue un événement d’une période.', masteryDecision:'not_assessed' });
}
