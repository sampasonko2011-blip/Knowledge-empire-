import React, { useMemo, useState } from 'react';
import { COGNITIVE_DIMENSIONS, buildCognitiveProfile, createCognitiveObservation } from '../engines/cognitiveProfileEngine.js';

const LABELS = {
  reasoning: 'Raisonnement',
  working_memory: 'Mémoire de travail',
  attention: 'Attention',
  executive_control: 'Contrôle exécutif',
  problem_solving: 'Résolution de problèmes',
  metacognition: 'Métacognition',
  strategy_flexibility: 'Flexibilité stratégique',
  transfer: 'Transfert',
  learning_dynamics: 'Dynamique d’apprentissage',
  creative_thinking: 'Pensée créative'
};

export default function CognitiveSpace({ observations: sharedObservations, onObservationsChange }) {
  const [localObservations, setLocalObservations] = useState([]);
  const observations = Array.isArray(sharedObservations) ? sharedObservations : localObservations;
  const setObservations = onObservationsChange ?? setLocalObservations;
  const [dimension, setDimension] = useState('reasoning');
  const [score, setScore] = useState('3');
  const [taskId, setTaskId] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [support, setSupport] = useState('independent');
  const [source, setSource] = useState('learner_task');
  const [error, setError] = useState('');
  const profile = useMemo(() => buildCognitiveProfile(observations), [observations]);

  const addObservation = (event) => {
    event.preventDefault();
    try {
      const next = createCognitiveObservation({
        dimension, score: Number(score), taskId, sessionId,
        observedAt: new Date().toISOString(), support, source
      });
      setObservations((current) => [...current, next]);
      setTaskId('');
      setError('');
    } catch (problem) {
      setError(problem.message);
    }
  };

  return <section className="cognitive-space" aria-labelledby="cognitive-space-title">
    <header className="cognitive-space-heading">
      <div>
        <div className="eyebrow">COGNITIVE SPACE · EVIDENCE-BASED LEARNING INTELLIGENCE</div>
        <h2 id="cognitive-space-title">Cognitive profile</h2>
        <p>Analyse éducative des stratégies et performances observées, sans diagnostic ni étiquette fixe.</p>
      </div>
      <span className="cognitive-space-state">OBSERVATIONS · {profile.observationCount}</span>
    </header>

    <div className="cognitive-space-notice">
      <strong>Ce que les données signifient</strong>
      <p>Un score décrit une tâche précise, dans un contexte précis. Une dimension reste « preuves insuffisantes » tant que plusieurs observations et sessions ne sont pas disponibles. Une absence de données ne signifie jamais une faible capacité.</p>
    </div>

    <div className="cognitive-space-grid">
      {COGNITIVE_DIMENSIONS.map((key) => {
        const item = profile.dimensions[key];
        return <article className="cognitive-dimension" key={key}>
          <div className="cognitive-dimension-title"><h3>{LABELS[key]}</h3><span>{item.confidence}</span></div>
          <strong>{item.averageScore === null ? '—' : item.averageScore.toFixed(2) + ' / 5'}</strong>
          <p>{item.status === 'observed_pattern' ? 'Tendance observée' : 'Preuves insuffisantes'}</p>
          <small>{item.observationCount} observations · {item.sessionCount} sessions · {item.independentCount} autonomes · {item.assistedCount} assistées</small>
        </article>;
      })}
    </div>

    <form className="cognitive-observation-form" onSubmit={addObservation}>
      <h3>Ajouter une observation pédagogique</h3>
      <p>Enregistre un résultat issu d’une activité réelle, pas une impression générale.</p>
      <label>Dimension
        <select value={dimension} onChange={(event) => setDimension(event.target.value)}>
          {COGNITIVE_DIMENSIONS.map((key) => <option key={key} value={key}>{LABELS[key]}</option>)}
        </select>
      </label>
      <label>Résultat observé (0–5)
        <select value={score} onChange={(event) => setScore(event.target.value)}>
          {[0,1,2,3,4,5].map((value) => <option key={value} value={String(value)}>{value}</option>)}
        </select>
      </label>
      <label>Identifiant de la tâche
        <input value={taskId} onChange={(event) => setTaskId(event.target.value)} placeholder="ex. reasoning-task-01" required />
      </label>
      <label>Identifiant de session
        <input value={sessionId} onChange={(event) => setSessionId(event.target.value)} placeholder="ex. session-2026-12-30" required />
      </label>
      <label>Conditions
        <select value={support} onChange={(event) => setSupport(event.target.value)}>
          <option value="independent">Sans aide</option>
          <option value="assisted">Avec aide</option>
        </select>
      </label>
      <label>Source de l’observation
        <input value={source} onChange={(event) => setSource(event.target.value)} required />
      </label>
      {error && <p className="cognitive-error" role="alert">{error}</p>}
      <button type="submit">Ajouter l’observation</button>
    </form>

    <div className="cognitive-space-limitations">
      <strong>Limites et confidentialité</strong>
      <ul>{profile.limitations.map((item) => <li key={item}>{item}</li>)}</ul>
      <p>Les observations restent dans la session actuelle du navigateur. Aucune sauvegarde serveur ni historique durable n’est activé dans cette première tranche.</p>
    </div>
  </section>;
}
