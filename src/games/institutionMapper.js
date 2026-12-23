const CASES = Object.freeze([
  Object.freeze({
    id: 'local-waste-service',
    title: 'Service local de collecte',
    mechanic: 'Relier un besoin public à la compétence locale puis distinguer exécution et contrôle.',
    context: 'Une commune fictive doit organiser la collecte des déchets ménagers et expliquer comment les habitants peuvent signaler un problème.',
    institutions: [
      { id: 'local-government', label: 'Autorité locale', level: 'local', role: 'Organise le service de proximité et suit son fonctionnement.' },
      { id: 'national-parliament', label: 'Parlement national', level: 'national', role: 'Vote les lois et contrôle l’action gouvernementale.' },
      { id: 'constitutional-court', label: 'Juridiction constitutionnelle', level: 'constitutional', role: 'Examine la conformité des normes dans le cadre de ses compétences.' }
    ],
    correctInstitutionId: 'local-government',
    correctLevelId: 'local',
    explanation: 'Le scénario porte sur un service public de proximité. L’autorité locale est le niveau pertinent dans ce cas fictif ; cela ne signifie pas qu’elle détient toutes les compétences liées à l’environnement.'
  }),
  Object.freeze({
    id: 'national-budget-law',
    title: 'Débat sur le budget national',
    mechanic: 'Distinguer proposition budgétaire, adoption de la loi et mise en œuvre administrative.',
    context: 'Dans un pays fictif, le gouvernement présente un projet de budget national. Quelle institution exerce le rôle d’adoption législative prévu par le scénario ?',
    institutions: [
      { id: 'national-parliament', label: 'Parlement national', level: 'national', role: 'Délibère et vote le budget selon les règles du scénario.' },
      { id: 'local-government', label: 'Autorité locale', level: 'local', role: 'Gère les responsabilités et services de son territoire.' },
      { id: 'public-administration', label: 'Administration publique', level: 'executive', role: 'Met en œuvre les décisions et gère les services publics.' }
    ],
    correctInstitutionId: 'national-parliament',
    correctLevelId: 'national',
    explanation: 'Le scénario distingue la fonction législative d’adoption du budget et sa mise en œuvre par l’administration.'
  }),
  Object.freeze({
    id: 'rights-review',
    title: 'Examen d’une règle contestée',
    mechanic: 'Associer un contrôle de conformité à une institution de contrôle sans confondre débat politique et décision juridictionnelle.',
    context: 'Une règle fictive est contestée au motif qu’elle pourrait porter atteinte à un droit protégé. Le scénario demande quelle institution spécialisée examine sa conformité.',
    institutions: [
      { id: 'constitutional-court', label: 'Juridiction constitutionnelle', level: 'constitutional', role: 'Examine la conformité des normes selon les procédures prévues.' },
      { id: 'local-government', label: 'Autorité locale', level: 'local', role: 'Administre les services de proximité.' },
      { id: 'public-administration', label: 'Administration publique', level: 'executive', role: 'Applique les règles en vigueur dans le cadre de ses compétences.' }
    ],
    correctInstitutionId: 'constitutional-court',
    correctLevelId: 'constitutional',
    explanation: 'Le scénario vise un contrôle de conformité. Le rôle exact et les voies de recours dépendent toujours de la constitution et des lois du pays concerné.'
  })
]);

function publicCase(item) {
  return Object.freeze({
    id: item.id,
    title: item.title,
    mechanic: item.mechanic,
    context: item.context,
    institutions: Object.freeze(item.institutions.map(entry => Object.freeze({ ...entry })))
  });
}

export function listInstitutionMapperCases() {
  return Object.freeze(CASES.map(publicCase));
}

export function getInstitutionMapperCase(caseId) {
  const item = CASES.find(entry => entry.id === caseId);
  return item ? Object.freeze({ status: 'ready', ...publicCase(item) }) : Object.freeze({ status: 'unavailable' });
}

export function evaluateInstitutionRoute({ caseId, selectedInstitutionId, selectedLevelId } = {}) {
  const item = CASES.find(entry => entry.id === caseId);
  if (!item || typeof selectedInstitutionId !== 'string' || typeof selectedLevelId !== 'string') {
    return Object.freeze({ status: 'invalid_input', correct: false, feedback: 'Choisis un scénario, une institution et un niveau de responsabilité valides.', masteryDecision: 'not_assessed', learningEvidence: 'none' });
  }
  const validOption = item.institutions.find(entry => entry.id === selectedInstitutionId);
  if (!validOption || !item.institutions.some(entry => entry.level === selectedLevelId)) {
    return Object.freeze({ status: 'invalid_input', correct: false, feedback: 'Cette option ne figure pas parmi les choix du scénario.', masteryDecision: 'not_assessed', learningEvidence: 'none' });
  }
  const correct = selectedInstitutionId === item.correctInstitutionId && selectedLevelId === item.correctLevelId;
  const selectedRole = validOption.role;
  const feedback = correct
    ? item.explanation
    : 'Ton choix désigne : ' + selectedRole + ' Vérifie la différence entre la fonction demandée dans le scénario, le niveau de responsabilité et le rôle de chaque institution. ' + item.explanation;
  return Object.freeze({
    status: 'evaluated',
    correct,
    feedback,
    selectedInstitutionId,
    selectedLevelId,
    masteryDecision: 'not_assessed',
    learningEvidence: 'none'
  });
}
