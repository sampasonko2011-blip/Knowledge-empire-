const DOSSIERS = Object.freeze([
  Object.freeze({
    id: 'delta-water-compact',
    title: 'Le pacte des eaux du delta',
    region: 'Delta d’Aster · scénario fictif',
    briefing: 'Deux États riverains négocient un protocole de partage de données hydrologiques après une saison sèche. Plusieurs sources décrivent la coopération, mais leurs intérêts et leurs limites diffèrent.',
    claims: Object.freeze([
      Object.freeze({ id: 'monitoring-data-shared', statement: 'Les deux États ont accepté de partager les relevés mensuels des stations hydrologiques.', expected: 'supported', explanation: 'Le communiqué conjoint et le relevé de l’observateur indépendant confirment le même engagement précis.' }),
      Object.freeze({ id: 'intentional-data-withholding', statement: 'L’État du Nord a volontairement dissimulé des relevés pour obtenir un avantage de négociation.', expected: 'unverified', explanation: 'Une accusation isolée ne démontre ni l’intention ni la dissimulation. Les documents disponibles ne permettent pas de conclure.' }),
      Object.freeze({ id: 'joint-review-window', statement: 'Une commission technique doit examiner les données dans les trente jours.', expected: 'supported', explanation: 'Le protocole signé fixe le délai et le mandat de la commission.' })
    ]),
    sources: Object.freeze([
      Object.freeze({ id: 'joint-communique', title: 'Communiqué conjoint', origin: 'Secrétariat des négociations', sourceType: 'official_statement', publishedAt: '2026-05-12', supports: ['monitoring-data-shared'], limitations: 'Décrit l’engagement politique, mais ne prouve pas à lui seul sa mise en œuvre.' }),
      Object.freeze({ id: 'independent-monitor', title: 'Note de l’observateur technique', origin: 'Mission hydrologique indépendante', sourceType: 'independent_observation', publishedAt: '2026-05-14', supports: ['monitoring-data-shared'], limitations: 'Confirme la présence d’un protocole, pas la qualité future de toutes les données.' }),
      Object.freeze({ id: 'frontier-watch', title: 'Bulletin Frontier Watch', origin: 'Collectif militant proche d’un groupe de pression régional', sourceType: 'advocacy_commentary', publishedAt: '2026-05-15', supports: ['intentional-data-withholding'], limitations: 'Ne publie ni documents primaires ni méthode de vérification de l’intention alléguée.' }),
      Object.freeze({ id: 'signed-protocol', title: 'Extrait du protocole signé', origin: 'Commission bilatérale', sourceType: 'primary_document', publishedAt: '2026-05-12', supports: ['joint-review-window'], limitations: 'Établit le calendrier prévu, sans démontrer que la commission a déjà commencé ses travaux.' })
    ])
  }),
  Object.freeze({
    id: 'north-arc-ferry',
    title: 'La liaison maritime de l’Arc Nord',
    region: 'Mer d’Opale · scénario fictif',
    briefing: 'Un nouveau service de ferry relie trois ports. Les autorités évoquent la connectivité, tandis que des associations et opérateurs publient des estimations contradictoires.',
    claims: Object.freeze([
      Object.freeze({ id: 'route-authorized', statement: 'L’autorité maritime a délivré une autorisation temporaire pour la liaison.', expected: 'supported', explanation: 'La décision administrative et le registre portuaire concordent sur l’autorisation.' }),
      Object.freeze({ id: 'traffic-doubled', statement: 'Le trafic maritime a déjà doublé depuis l’ouverture.', expected: 'unverified', explanation: 'Les sources utilisent des périodes et des unités différentes : la comparaison n’est pas établie.' }),
      Object.freeze({ id: 'environmental-review', statement: 'Une évaluation environnementale complémentaire est prévue avant le renouvellement.', expected: 'supported', explanation: 'La condition figure dans l’autorisation et dans le calendrier de l’agence.' })
    ]),
    sources: Object.freeze([
      Object.freeze({ id: 'maritime-decision', title: 'Décision maritime temporaire', origin: 'Autorité maritime de l’Arc Nord', sourceType: 'primary_document', publishedAt: '2026-04-02', supports: ['route-authorized', 'environmental-review'], limitations: 'Décrit les conditions juridiques, pas le trafic réel.' }),
      Object.freeze({ id: 'port-register', title: 'Registre des mouvements portuaires', origin: 'Consortium des ports', sourceType: 'administrative_dataset', publishedAt: '2026-04-18', supports: ['route-authorized'], limitations: 'Période d’observation courte et données provisoires.' }),
      Object.freeze({ id: 'ferry-operator', title: 'Bilan de l’opérateur', origin: 'Compagnie exploitant la liaison', sourceType: 'interested_party_report', publishedAt: '2026-04-20', supports: ['traffic-doubled'], limitations: 'L’opérateur a un intérêt commercial et ne détaille pas le dénominateur utilisé.' }),
      Object.freeze({ id: 'environment-agency', title: 'Calendrier de suivi écologique', origin: 'Agence régionale de l’environnement', sourceType: 'official_record', publishedAt: '2026-04-21', supports: ['environmental-review'], limitations: 'Décrit une procédure future, pas son résultat.' })
    ])
  }),
  Object.freeze({
    id: 'meridian-grid',
    title: 'Le réseau électrique Méridien',
    region: 'Corridor de Méridie · scénario fictif',
    briefing: 'Trois territoires envisagent une interconnexion électrique. Les annonces politiques, les données de capacité et les commentaires des entreprises ne répondent pas aux mêmes questions.',
    claims: Object.freeze([
      Object.freeze({ id: 'capacity-agreed', statement: 'Les trois gestionnaires ont signé un accord technique sur la capacité initiale.', expected: 'supported', explanation: 'L’accord signé et le registre des gestionnaires confirment la capacité de départ.' }),
      Object.freeze({ id: 'full-independence', statement: 'L’interconnexion rendra immédiatement les trois territoires énergétiquement indépendants.', expected: 'unsupported', explanation: 'La capacité initiale est limitée et ne supprime pas les dépendances aux ressources, aux pointes de demande ou aux importations.' }),
      Object.freeze({ id: 'review-quarterly', statement: 'Les capacités doivent être réexaminées chaque trimestre.', expected: 'supported', explanation: 'La clause de révision trimestrielle figure dans l’accord technique.' })
    ]),
    sources: Object.freeze([
      Object.freeze({ id: 'grid-agreement', title: 'Accord technique interréseaux', origin: 'Trois gestionnaires nationaux', sourceType: 'primary_document', publishedAt: '2026-03-08', supports: ['capacity-agreed', 'review-quarterly'], limitations: 'Définit une capacité planifiée, pas une garantie de disponibilité permanente.' }),
      Object.freeze({ id: 'grid-register', title: 'Registre des capacités', origin: 'Observatoire régional de l’énergie', sourceType: 'administrative_dataset', publishedAt: '2026-03-12', supports: ['capacity-agreed'], limitations: 'Les valeurs sont des capacités nominales et non des flux effectivement livrés.' }),
      Object.freeze({ id: 'industry-forum', title: 'Tribune du Forum industriel', origin: 'Association d’entreprises énergétiques', sourceType: 'advocacy_commentary', publishedAt: '2026-03-14', supports: ['full-independence'], limitations: 'Argumentaire prospectif sans scénario de demande ni analyse des contraintes réseau.' }),
      Object.freeze({ id: 'technical-annex', title: 'Annexe de planification', origin: 'Groupe technique conjoint', sourceType: 'technical_record', publishedAt: '2026-03-08', supports: ['review-quarterly'], limitations: 'Le calendrier de révision ne préjuge pas des décisions prises ensuite.' })
    ])
  })
]);

const CONFIDENCE_LEVELS = new Set(['low', 'medium', 'high']);
const isNonEmptyString = value => typeof value === 'string' && value.trim().length > 0;

export function listSourceIntelligenceDossiers() {
  return DOSSIERS.map(dossier => ({
    ...dossier,
    claims: dossier.claims.map(claim => ({ ...claim })),
    sources: dossier.sources.map(source => ({ ...source }))
  }));
}

export function evaluateSourceIntelligenceSubmission({
  dossierId,
  claimId,
  selectedSourceIds,
  confidence
} = {}) {
  const dossier = DOSSIERS.find(item => item.id === dossierId);
  const claim = dossier?.claims.find(item => item.id === claimId);
  if (!dossier || !claim || !Array.isArray(selectedSourceIds) ||
      selectedSourceIds.length === 0 || !selectedSourceIds.every(isNonEmptyString) ||
      new Set(selectedSourceIds).size !== selectedSourceIds.length ||
      !selectedSourceIds.every(id => dossier.sources.some(source => source.id === id)) ||
      !CONFIDENCE_LEVELS.has(confidence)) {
    return Object.freeze({ status: 'invalid_submission', errors: Object.freeze(['invalid_dossier_claim_sources_or_confidence']) });
  }

  const selected = selectedSourceIds.map(id => dossier.sources.find(source => source.id === id));
  const relevant = selected.filter(source => source.supports.includes(claimId));
  const independent = new Set(relevant.map(source => source.origin)).size;
  const corroboration = independent >= 2 ? 'strong' : independent === 1 ? 'limited' : 'insufficient';
  const provenance = selected.every(source =>
    isNonEmptyString(source.origin) &&
    isNonEmptyString(source.publishedAt) &&
    isNonEmptyString(source.sourceType) &&
    isNonEmptyString(source.limitations)
  ) ? 'strong' : 'weak';
  // The learner-facing verdict is derived from the selected evidence, never copied from the answer key.
  const verdict = corroboration === 'strong'
    ? 'supported'
    : corroboration === 'limited'
      ? 'provisional'
      : 'unverified';
  const answerAlignment = verdict === claim.expected ? 'aligned' : 'needs_review';
  const expectedConfidence = verdict === 'supported' ? 'high' : verdict === 'unverified' ? 'low' : 'medium';
  const calibration = confidence === expectedConfidence
    ? 'well_calibrated'
    : confidence === 'high' && verdict !== 'supported'
      ? 'overconfident'
      : confidence === 'low' && verdict === 'supported'
        ? 'underconfident'
        : 'partially_calibrated';
  const feedback = [
    claim.explanation,
    corroboration === 'strong'
      ? 'Plusieurs sources d’origines distinctes corroborent l’affirmation.'
      : corroboration === 'limited'
        ? 'Une source sélectionnée soutient l’affirmation, mais la corroboration reste limitée.'
        : 'Les sources sélectionnées ne corroborent pas suffisamment cette affirmation.',
    calibration === 'overconfident'
      ? 'Ta confiance dépasse ce que les éléments disponibles permettent d’affirmer.'
      : calibration === 'underconfident'
        ? 'Les éléments convergents autorisent une confiance plus élevée.'
        : 'Le niveau de confiance est cohérent avec le verdict pédagogique du dossier.',
    verdict === 'unverified'
      ? 'Les documents choisis ne suffisent pas à établir cette affirmation : le bon réflexe est de suspendre ton jugement.'
      : verdict === 'provisional'
        ? 'Une source pertinente constitue un indice, pas une corroboration indépendante.'
        : 'Conserve les limites de chaque document lorsque tu formules ta conclusion.'
  ].join(' ');

  return Object.freeze({
    status: 'evaluated',
    dossierId,
    claimId,
    verdict,
    dimensions: Object.freeze({
      corroboration,
      provenance,
      answerAlignment,
      calibration,
      selectedSources: selected.length,
      relevantSources: relevant.length
    }),
    feedback,
    nextAction: 'compare_an_independent_source_and_revise_confidence',
    masteryDecision: 'not_assessed',
    learningEvidence: 'practice_only'
  });
}
