const CASES = Object.freeze([
  Object.freeze({
    id: 'no-display-after-build',
    title: 'Écran noir après assemblage',
    context: 'Un ordinateur vient d’être assemblé. Les ventilateurs tournent, mais aucun affichage n’apparaît.',
    mechanic: 'evidence-led-fault-isolation',
    evidence: Object.freeze([
      { id: 'monitor-input', label: 'Entrée écran', observation: 'L’écran est allumé et réglé sur la bonne entrée vidéo.', pointsTo: ['display-path'] },
      { id: 'display-cable', label: 'Câble vidéo', observation: 'Le câble est correctement raccordé à la sortie vidéo choisie.', pointsTo: ['display-path'] },
      { id: 'gpu-power-status', label: 'État graphique', observation: 'Le témoin de diagnostic indique que la carte graphique ne termine pas son initialisation.', pointsTo: ['gpu-power-connection'] },
      { id: 'memory-status', label: 'Diagnostic mémoire', observation: 'Le témoin mémoire s’éteint normalement après l’initialisation.', pointsTo: ['display-path'] }
    ]),
    diagnoses: Object.freeze([
      { id: 'gpu-power-connection', label: 'Initialisation / alimentation graphique', evidence: ['gpu-power-status'], explanation: 'Le diagnostic pointe vers l’initialisation graphique. Il faut faire vérifier la compatibilité et les connexions prévues par le fabricant, ordinateur éteint et débranché, par un adulte compétent ou un technicien.' },
      { id: 'memory-training', label: 'Entraînement mémoire', evidence: ['memory-status'], explanation: 'Le témoin mémoire termine normalement son cycle ; les indices disponibles ne soutiennent pas cette piste.' },
      { id: 'display-selection', label: 'Mauvaise entrée écran', evidence: ['monitor-input'], explanation: 'L’entrée écran est déjà correctement sélectionnée ; cette hypothèse n’explique pas le témoin graphique.' }
    ]),
    safeBoundary: 'Diagnostic pédagogique uniquement. Ne jamais ouvrir un bloc d’alimentation, manipuler un circuit sous tension ou toucher des composants lorsque l’appareil est alimenté. En cas de doute, demander l’aide d’un adulte compétent ou d’un technicien.'
  }),
  Object.freeze({
    id: 'memory-training-loop',
    title: 'Boucle d’entraînement mémoire',
    context: 'Le PC redémarre plusieurs fois pendant le démarrage et le témoin mémoire reste actif.',
    mechanic: 'signal-correlation',
    evidence: Object.freeze([
      { id: 'memory-led', label: 'Témoin mémoire', observation: 'Le témoin mémoire reste actif pendant les redémarrages.', pointsTo: ['memory-compatibility'] },
      { id: 'memory-profile', label: 'Profil mémoire', observation: 'Le profil de fréquence avancé vient d’être activé.', pointsTo: ['memory-compatibility'] },
      { id: 'cpu-temperature', label: 'Température processeur', observation: 'La température observée reste dans la plage habituelle.', pointsTo: ['memory-compatibility'] }
    ]),
    diagnoses: [
      { id: 'memory-compatibility', label: 'Entraînement / compatibilité mémoire', evidence: ['memory-led', 'memory-profile'], explanation: 'La chronologie relie le changement de profil au problème de démarrage. La compatibilité mémoire et les paramètres recommandés par le fabricant sont les premiers éléments à faire vérifier.' },
      { id: 'thermal-throttling', label: 'Limitation thermique', evidence: ['cpu-temperature'], explanation: 'Les relevés thermiques ne soutiennent pas cette piste.' }
    ],
    safeBoundary: 'Ne pas modifier des paramètres firmware sans accompagnement. Toute vérification physique se fait appareil éteint et débranché, avec un adulte compétent ou un technicien.'
  }),
  Object.freeze({
    id: 'thermal-throttling',
    title: 'Performances qui chutent',
    context: 'Une charge de travail devient lente après plusieurs minutes, alors que les performances étaient normales au départ.',
    mechanic: 'telemetry-pattern-analysis',
    evidence: Object.freeze([
      { id: 'cpu-temperature', label: 'Température CPU', observation: 'La température augmente progressivement avant la baisse de fréquence.', pointsTo: ['cooling-airflow'] },
      { id: 'clock-speed', label: 'Fréquence CPU', observation: 'La fréquence diminue quand la température atteint le seuil de protection.', pointsTo: ['cooling-airflow'] },
      { id: 'workload', label: 'Charge de travail', observation: 'La charge reste stable pendant toute la mesure.', pointsTo: ['cooling-airflow'] }
    ]),
    diagnoses: [
      { id: 'cooling-airflow', label: 'Refroidissement / circulation d’air', evidence: ['cpu-temperature', 'clock-speed', 'workload'], explanation: 'La baisse de fréquence suit l’élévation thermique sous charge stable. Le système semble réduire ses performances pour se protéger ; un contrôle sûr de la ventilation et un entretien adapté par une personne compétente sont indiqués.' }
    ],
    safeBoundary: 'Ne pas toucher les ventilateurs ou dissipateurs lorsque l’appareil fonctionne. Ne pas démonter un système sous tension. En cas de doute, faire vérifier l’appareil.'
  })
]);

export function listHardwareDiagnosticCases() {
  return CASES.map(({ id, title, context, mechanic }) => ({ id, title, context, mechanic }));
}

export function getHardwareDiagnosticCase(caseId) {
  const item = CASES.find(entry => entry.id === caseId);
  if (!item) return { status: 'unavailable', errors: ['unknown_hardware_case'] };
  return {
    status: 'ready',
    id: item.id,
    title: item.title,
    context: item.context,
    mechanic: item.mechanic,
    evidence: item.evidence.map(({ id, label, observation }) => ({ id, label, observation })),
    diagnoses: item.diagnoses.map(({ id, label }) => ({ id, label })),
    safeBoundary: item.safeBoundary
  };
}

export function evaluateHardwareDiagnosis({ caseId, selectedEvidenceIds, diagnosisId } = {}) {
  const item = CASES.find(entry => entry.id === caseId);
  if (!item || !Array.isArray(selectedEvidenceIds) || selectedEvidenceIds.length === 0
    || selectedEvidenceIds.some(id => !item.evidence.some(evidence => evidence.id === id))
    || new Set(selectedEvidenceIds).size !== selectedEvidenceIds.length
    || !item.diagnoses.some(diagnosis => diagnosis.id === diagnosisId)) {
    return { status: 'invalid_input', errors: ['known_case_evidence_and_diagnosis_required'], masteryDecision: 'not_assessed', learningEvidence: 'none' };
  }
  const diagnosis = item.diagnoses.find(entry => entry.id === diagnosisId);
  const relevant = diagnosis.evidence.every(id => selectedEvidenceIds.includes(id));
  const correct = relevant && diagnosis.evidence.length === selectedEvidenceIds.length &&
    diagnosis.evidence.every(id => item.evidence.find(e => e.id === id)?.pointsTo.includes(diagnosisId));
  return {
    status: 'evaluated',
    caseId,
    diagnosisId,
    correct,
    feedback: correct
      ? diagnosis.explanation
      : 'Les indices sélectionnés ne suffisent pas à soutenir ce diagnostic. Compare chaque observation avec les symptômes, puis vérifie que tous les indices déterminants sont présents. ' + diagnosis.explanation,
    selectedEvidenceIds: [...selectedEvidenceIds],
    masteryDecision: 'not_assessed',
    learningEvidence: 'none'
  };
}
