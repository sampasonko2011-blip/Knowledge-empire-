import { useEffect, useMemo, useState } from 'react';
import { orchestrateAiTutorMission } from '../engines/aiTutorMissionOrchestrator.js';
import { getHardwareDiagnosticCase, evaluateHardwareDiagnosis } from '../games/hardwareDiagnosticLab.js';
import { createHardwareDiagnosticSnapshot, restoreHardwareDiagnosticSnapshot, saveHardwareDiagnosticSnapshot, clearHardwareDiagnosticSnapshot } from '../games/hardwareDiagnosticPersistence.js';

const context = Object.freeze({
  academyId: 'informatique',
  conceptId: 'pc-hardware-diagnostics',
  learningObjective: 'Diagnose a fictional PC hardware symptom from safe telemetry and documented observations.',
  activityType: 'practice'
});
const CASE_IDS = ['no-display-after-build', 'memory-training-loop', 'thermal-throttling'];

export default function HardwareDiagnosticExperience({ onClose = () => {}, learnerState = {} }) {
  const mission = useMemo(() => orchestrateAiTutorMission({
    context, learnerState, assessmentMode: 'supported', request: 'help'
  }), [learnerState]);
  const [restored] = useState(() => restoreHardwareDiagnosticSnapshot());
  const [caseId, setCaseId] = useState(restored.caseId);
  const [selectedEvidence, setSelectedEvidence] = useState(restored.selectedEvidenceIds);
  const [diagnosisId, setDiagnosisId] = useState(restored.diagnosisId);
  const [result, setResult] = useState(() => restored.diagnosisId ? evaluateHardwareDiagnosis({ caseId: restored.caseId, selectedEvidenceIds: restored.selectedEvidenceIds, diagnosisId: restored.diagnosisId }) : null);
  const currentCase = getHardwareDiagnosticCase(caseId);

  useEffect(() => {
    saveHardwareDiagnosticSnapshot(createHardwareDiagnosticSnapshot({ caseId, selectedEvidenceIds: selectedEvidence, diagnosisId }));
  }, [caseId, selectedEvidence, diagnosisId]);

  if (mission.status !== 'ready' || mission.mission?.gameId !== 'informatique-hardware-diagnostic-lab') {
    return <section className="hardware-diagnostic" role="status"><h2>Hardware Diagnostic Lab indisponible</h2><p>Le tuteur n’a pas trouvé de mission compatible. Aucun autre jeu n’a été substitué.</p><button type="button" onClick={onClose}>Fermer</button></section>;
  }
  const chooseCase = id => {
    setCaseId(id); setSelectedEvidence([]); setDiagnosisId(''); setResult(null);
  };
  const resetSession = () => {
    clearHardwareDiagnosticSnapshot();
    setCaseId(CASE_IDS[0]); setSelectedEvidence([]); setDiagnosisId(''); setResult(null);
  };
  const toggleEvidence = id => {
    setSelectedEvidence(previous => previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id]);
    setResult(null);
  };
  const evaluate = () => setResult(evaluateHardwareDiagnosis({ caseId, selectedEvidenceIds: selectedEvidence, diagnosisId }));

  return <section className="hardware-diagnostic" aria-labelledby="hardware-diagnostic-title">
    <div className="hardware-diagnostic-heading">
      <div><div className="eyebrow">INFORMATIQUE · AI TUTOR HARDWARE INVESTIGATION</div><h2 id="hardware-diagnostic-title">Hardware Diagnostic Lab</h2><p>Enquête sur des incidents PC fictifs : collecte les indices, identifie les signaux pertinents et défends un diagnostic.</p></div>
      <button type="button" className="close-experience" onClick={onClose}>Fermer</button>
    </div>
    <div className="composition-lab-tutor"><b>Mission choisie par le tuteur :</b> {mission.intervention.mode} · {mission.intervention.nextAction}. Enquête guidée : aucun matériel réel à manipuler, aucune maîtrise ni preuve indépendante attribuée.</div>
    <div className="hardware-diagnostic-cases" aria-label="Choisir une enquête">
      {CASE_IDS.map(id => <button type="button" key={id} aria-pressed={caseId === id} onClick={() => chooseCase(id)}>{getHardwareDiagnosticCase(id).title}</button>)}
    </div>
    <div className="hardware-diagnostic-brief"><span className="academy-index">RAPPORT D'INCIDENT</span><h3>{currentCase.title}</h3><p>{currentCase.context}</p></div>
    <div className="hardware-diagnostic-columns">
      <div className="hardware-diagnostic-evidence"><h3>1. Examiner les indices</h3><p>Sélectionne les observations qui t'aident à isoler la cause.</p>
        {currentCase.evidence.map(item => <label className="hardware-evidence-item" key={item.id}><input type="checkbox" checked={selectedEvidence.includes(item.id)} onChange={() => toggleEvidence(item.id)} /><span><b>{item.label}</b><small>{item.observation}</small></span></label>)}
      </div>
      <div className="hardware-diagnostic-decision"><h3>2. Défendre un diagnostic</h3><p>Choisis l'explication qui correspond le mieux aux indices collectés.</p>
        <label className="hardware-diagnosis-select">Diagnostic proposé<select value={diagnosisId} onChange={event => {setDiagnosisId(event.target.value);setResult(null);}}><option value="">Choisir une hypothèse…</option>{currentCase.diagnoses.map(item => <option value={item.id} key={item.id}>{item.label}</option>)}</select></label>
        <button type="button" className="listening-detective-primary" disabled={!selectedEvidence.length || !diagnosisId} onClick={evaluate}>Vérifier mon diagnostic</button>
      </div>
    </div>
    {result && <div className="hardware-diagnostic-feedback" role="status" aria-live="polite"><strong>{result.correct ? 'Diagnostic soutenu par les indices' : 'Diagnostic non suffisamment étayé'}</strong><p>{result.feedback}</p><small>Résultat de cette enquête uniquement · maîtrise non évaluée · aucune preuve indépendante créée.</small></div>}
    <div className="hardware-diagnostic-safety"><b>Limite de sécurité</b><p>{currentCase.safeBoundary}</p><p>Ce laboratoire est une simulation de raisonnement, pas un guide d'intervention matérielle.</p></div>
    <p className="listening-detective-disclosure">Aucun démontage, manipulation électrique, réglage firmware ou test sur un appareil réel n'est demandé. Les enquêtes sont fictives et à visée pédagogique.</p>
  </section>;
}
