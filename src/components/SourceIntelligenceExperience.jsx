import { useEffect, useMemo, useState } from 'react';
import { orchestrateAiTutorMission } from '../engines/aiTutorMissionOrchestrator.js';
import { listSourceIntelligenceDossiers, evaluateSourceIntelligenceSubmission } from '../games/sourceIntelligenceLab.js';
import { restoreSourceIntelligenceSnapshot, saveSourceIntelligenceSnapshot, clearSourceIntelligenceSnapshot } from '../games/sourceIntelligencePersistence.js';

const context = Object.freeze({
  academyId: 'geopolitics-ir',
  conceptId: 'source-evaluation',
  learningObjective: 'Evaluate source provenance, corroboration and uncertainty before judging an international-relations claim.',
  activityType: 'practice'
});

export default function SourceIntelligenceExperience({ onClose = () => {}, learnerState = {} }) {
  const mission = useMemo(() => orchestrateAiTutorMission({
    context, learnerState, assessmentMode: 'supported', request: 'help'
  }), [learnerState]);
  const dossiers = useMemo(() => listSourceIntelligenceDossiers(), []);
  const [savedSession] = useState(() => restoreSourceIntelligenceSnapshot());
  const [dossierId, setDossierId] = useState(savedSession.dossierId);
  const [claimId, setClaimId] = useState(savedSession.claimId);
  const [selectedSourceIds, setSelectedSourceIds] = useState(savedSession.selectedSourceIds);
  const [confidence, setConfidence] = useState(savedSession.confidence);
  const [result, setResult] = useState(null);
  useEffect(() => {
    saveSourceIntelligenceSnapshot({ dossierId, claimId, selectedSourceIds, confidence });
  }, [dossierId, claimId, selectedSourceIds, confidence]);

  const dossier = dossiers.find(item => item.id === dossierId) ?? dossiers[0];
  const claim = dossier.claims.find(item => item.id === claimId) ?? dossier.claims[0];

  const changeDossier = id => {
    const next = dossiers.find(item => item.id === id);
    setDossierId(id);
    setClaimId(next.claims[0].id);
    setSelectedSourceIds([]);
    setConfidence('medium');
    setResult(null);
  };
  const changeClaim = id => {
    setClaimId(id);
    setSelectedSourceIds([]);
    setConfidence('medium');
    setResult(null);
  };
  const toggleSource = id => {
    setSelectedSourceIds(current => current.includes(id)
      ? current.filter(item => item !== id)
      : [...current, id]);
    setResult(null);
  };
  const submit = () => setResult(evaluateSourceIntelligenceSubmission({
    dossierId, claimId, selectedSourceIds, confidence
  }));

  if (mission.status !== 'ready' || mission.mission?.gameId !== 'geopolitics-source-intelligence') {
    return <section className="source-intelligence" role="status">
      <h2>Source Intelligence indisponible</h2>
      <p>Le tuteur n'a pas trouvé de mission compatible. Aucun jeu de remplacement n'a été lancé.</p>
      <button type="button" onClick={onClose}>Fermer</button>
    </section>;
  }

  return <section className="source-intelligence" aria-labelledby="source-intelligence-title">
    <header className="source-intelligence-heading">
      <div><span className="eyebrow">GEOPOLITICS & IR · EVIDENCE INVESTIGATION</span>
        <h2 id="source-intelligence-title">Source Intelligence</h2>
        <p>Une affirmation n'est pas un fait parce qu'elle paraît convaincante. Enquête sur l'origine, la corroboration et les limites des documents.</p></div>
      <button type="button" className="close-experience" onClick={onClose}>Fermer</button>
    </header>
    <div className="source-intelligence-tutor"><b>Mission du tuteur :</b> {mission.intervention.mode} · {mission.intervention.nextAction}. Pratique guidée ; aucune maîtrise ni preuve indépendante attribuée.</div>
    <div className="source-intelligence-dossiers" role="group" aria-label="Choisir un dossier">
      {dossiers.map(item => <button key={item.id} type="button" aria-pressed={item.id === dossierId} onClick={() => changeDossier(item.id)}>{item.title}</button>)}
    </div>
    <article className="source-intelligence-brief">
      <span className="academy-index">{dossier.region}</span><h3>{dossier.title}</h3><p>{dossier.briefing}</p>
    </article>
    <div className="source-intelligence-workspace">
      <section className="source-intelligence-claims">
        <h3>1 · Affirmation à examiner</h3>
        <label htmlFor="source-intelligence-claim">Choisir une affirmation</label>
        <select id="source-intelligence-claim" value={claimId} onChange={event => changeClaim(event.target.value)}>
          {dossier.claims.map(item => <option key={item.id} value={item.id}>{item.statement}</option>)}
        </select>
        <p className="source-intelligence-claim">{claim.statement}</p>
        <h3>2 · Examiner les sources</h3>
        <p className="source-intelligence-instruction">Sélectionne les documents qui soutiennent réellement cette affirmation. Lis aussi leur origine et leurs limites.</p>
        <div className="source-intelligence-sources">
          {dossier.sources.map(source => <label key={source.id} className={selectedSourceIds.includes(source.id) ? 'is-selected' : ''}>
            <input type="checkbox" checked={selectedSourceIds.includes(source.id)} onChange={() => toggleSource(source.id)} />
            <span><b>{source.title}</b><small>{source.origin} · {source.sourceType} · {source.publishedAt}</small><em>Limite : {source.limitations}</em></span>
          </label>)}
        </div>
      </section>
      <aside className="source-intelligence-confidence">
        <h3>3 · Calibrer ta confiance</h3>
        <p>À quel point les éléments choisis te permettent-ils de défendre cette conclusion ?</p>
        <div role="radiogroup" aria-label="Niveau de confiance">
          {[['low','Faible'],['medium','Moyenne'],['high','Élevée']].map(([value,label]) => <label key={value}><input type="radio" name="source-confidence" value={value} checked={confidence===value} onChange={() => {setConfidence(value);setResult(null);}}/>{label}</label>)}
        </div>
        <button type="button" className="source-intelligence-submit" disabled={selectedSourceIds.length===0} onClick={submit}>Évaluer mon dossier</button>
        <button type="button" className="source-intelligence-reset" onClick={() => {clearSourceIntelligenceSnapshot();setSelectedSourceIds([]);setConfidence('medium');setResult(null);}}>Réinitialiser l'enquête</button>
      </aside>
    </div>
    {result && <div className="source-intelligence-feedback" role="status" aria-live="polite">
      <div><span className="academy-index">CONCLUSION PÉDAGOGIQUE</span><h3>{result.verdict === 'supported' ? 'Étayée par les éléments' : result.verdict === 'provisional' ? 'Conclusion provisoire' : result.verdict === 'unverified' ? 'Non vérifiée' : 'Non étayée'}</h3></div>
      <div className="source-intelligence-dimensions">
        <span>Corroboration <b>{result.dimensions.corroboration}</b></span>
        <span>Provenance <b>{result.dimensions.provenance}</b></span>
        <span>Confiance <b>{result.dimensions.calibration}</b></span>
      </div>
      <p>{result.feedback}</p>
      <p><b>Étape suivante :</b> {result.nextAction.replaceAll('_',' ')}.</p>
      <small>Entraînement uniquement · verdict du dossier pédagogique · aucune maîtrise certifiée.</small>
    </div>}
    <footer className="source-intelligence-footer"><span>3 dossiers fictifs</span><span>{selectedSourceIds.length} sources sélectionnées</span><span>Preuve : pratique uniquement</span></footer>
  </section>;
}
