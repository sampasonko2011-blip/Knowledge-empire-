import { useEffect, useMemo, useState } from 'react';
import { orchestrateAiTutorMission } from '../engines/aiTutorMissionOrchestrator.js';
import { listInstitutionMapperCases, evaluateInstitutionRoute } from '../games/institutionMapper.js';
import { createInstitutionMapperSnapshot, restoreInstitutionMapperSnapshot, saveInstitutionMapperSnapshot, clearInstitutionMapperSnapshot } from '../games/institutionMapperPersistence.js';

const context = Object.freeze({
  academyId: 'civics',
  conceptId: 'institutions',
  learningObjective: 'Relier une décision publique à une institution compétente et expliquer les limites de son rôle.',
  activityType: 'practice'
});

export default function InstitutionMapperExperience({ onClose = () => {}, learnerState = {} }) {
  const mission = useMemo(() => orchestrateAiTutorMission({
    context,
    learnerState,
    assessmentMode: 'supported',
    request: 'help'
  }), [learnerState]);
  const cases = useMemo(() => listInstitutionMapperCases(), []);
  const [restored] = useState(() => restoreInstitutionMapperSnapshot());
  const restoredIndex = Math.max(0, cases.findIndex(item => item.id === restored.caseId));
  const [caseIndex, setCaseIndex] = useState(restoredIndex);
  const [institutionId, setInstitutionId] = useState(restored.selectedInstitutionId);
  const [levelId, setLevelId] = useState(restored.selectedLevelId);
  const [result, setResult] = useState(null);
  const current = cases[caseIndex];
  useEffect(() => {
    saveInstitutionMapperSnapshot(createInstitutionMapperSnapshot({ caseId: current.id, selectedInstitutionId: institutionId, selectedLevelId: levelId }));
  }, [current.id, institutionId, levelId]);

  if (mission.status !== 'ready' || mission.mission?.gameId !== 'civics-institution-mapper') {
    return <section className="institution-mapper" role="status">
      <h2>Institution Mapper indisponible</h2>
      <p>Le tuteur n'a pas trouvé de mission Civics compatible. Aucun jeu de remplacement n'a été lancé.</p>
      <button type="button" onClick={onClose}>Fermer</button>
    </section>;
  }

  const resetAttempt = () => { setInstitutionId(''); setLevelId(''); setResult(null); };
  const resetSession = () => { clearInstitutionMapperSnapshot(); setCaseIndex(0); resetAttempt(); };
  const submit = () => setResult(evaluateInstitutionRoute({
    caseId: current.id,
    selectedInstitutionId: institutionId,
    selectedLevelId: levelId
  }));
  const next = () => { setCaseIndex(index => (index + 1) % cases.length); resetAttempt(); };

  return <section className="institution-mapper" aria-labelledby="institution-mapper-title">
    <header className="institution-mapper-heading">
      <div><div className="eyebrow">CIVICS · AI TUTOR INSTITUTION SIMULATOR</div>
        <h2 id="institution-mapper-title">Institution Mapper</h2>
        <p>Enquête sur les responsabilités publiques. Choisis l'institution pertinente, puis le niveau auquel elle intervient.</p></div>
      <div><button type="button" className="close-experience" onClick={resetSession}>Réinitialiser</button> <button type="button" className="close-experience" onClick={onClose}>Fermer</button></div>
    </header>
    <div className="institution-mapper-tutor"><b>Mission du tuteur :</b> {mission.intervention.mode} · {mission.intervention.nextAction}. Pratique guidée ; aucune maîtrise ni preuve indépendante attribuée.</div>
    <div className="institution-mapper-progress" aria-label={`Scénario ${caseIndex + 1} sur ${cases.length}`}>
      <span>SCÉNARIO {String(caseIndex + 1).padStart(2, '0')} / {String(cases.length).padStart(2, '0')}</span>
      <div>{cases.map((item, index) => <button key={item.id} type="button" aria-label={`Aller au scénario ${index + 1}`} aria-pressed={caseIndex === index} onClick={() => {setCaseIndex(index);resetAttempt();}} />)}</div>
    </div>
    <article className="institution-mapper-brief">
      <span className="academy-index">DOSSIER CIVIQUE</span><h3>{current.title}</h3>
      <p>{current.context}</p><p className="institution-mapper-mechanic">{current.mechanic}</p>
    </article>
    <div className="institution-mapper-options">
      <label>1. Quelle institution est la plus pertinente dans ce scénario ?
        <select value={institutionId} onChange={event => {setInstitutionId(event.target.value);setResult(null);}}>
          <option value="">Choisir une institution…</option>
          {current.institutions.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </label>
      <label>2. À quel niveau intervient-elle ?
        <select value={levelId} onChange={event => {setLevelId(event.target.value);setResult(null);}}>
          <option value="">Choisir un niveau…</option>
          {[...new Map(current.institutions.map(item => [item.level, item.level])).values()].map(level => <option key={level} value={level}>{level === 'local' ? 'Local' : level === 'national' ? 'National' : level === 'constitutional' ? 'Constitutionnel' : 'Exécutif'}</option>)}
        </select>
      </label>
    </div>
    <div className="institution-mapper-actions">
      <button type="button" className="listening-detective-primary" disabled={!institutionId || !levelId} onClick={submit}>Vérifier mon raisonnement</button>
      <button type="button" className="close-experience" onClick={next}>Scénario suivant</button>
    </div>
    {result && <div className={`institution-mapper-feedback ${result.correct ? 'is-correct' : 'needs-review'}`} role="status" aria-live="polite">
      <strong>{result.correct ? 'Route institutionnelle cohérente' : 'Revois la répartition des rôles'}</strong>
      <p>{result.feedback}</p>
      <small>Retour formatif sur ce scénario uniquement. Aucune maîtrise n'est attribuée.</small>
    </div>}
    <footer className="institution-mapper-disclosure">Les institutions sont fictives et servent à raisonner sur les fonctions publiques. Les compétences exactes varient selon la constitution et les lois de chaque pays. Aucune maîtrise ni preuve d’apprentissage indépendante n’est attribuée.</footer>
  </section>;
}
