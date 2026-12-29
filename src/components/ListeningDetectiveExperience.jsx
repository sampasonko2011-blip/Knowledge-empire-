import { useEffect, useMemo, useState } from 'react';
import { orchestrateAiTutorMission } from '../engines/aiTutorMissionOrchestrator.js';
import { diagnoseLearningGaps } from '../engines/adaptiveLearning.js';
import { createListeningDetectivePracticeController } from '../games/listeningDetectivePracticeController.js';
import { restoreListeningDetectiveProgress, saveListeningDetectiveProgress, clearListeningDetectiveProgress } from '../games/listeningDetectivePersistence.js';

const EMPTY_LEARNER_STATE = Object.freeze({ attemptCount: 0, errorHistory: Object.freeze([]), cognitiveProfile: Object.freeze({}) });

const MISSION_CONTEXT = Object.freeze({
  academyId: 'anglais-a',
  conceptId: 'listening-comprehension',
  learningObjective: 'Identify details and distinguish stated facts from assumptions in spoken English.',
  activityType: 'practice'
});

export default function ListeningDetectiveExperience({ onClose = () => {}, learnerState = EMPTY_LEARNER_STATE }) {
  const missionResult = useMemo(() => orchestrateAiTutorMission({
    context: MISSION_CONTEXT,
    learnerState: {
      attemptCount: Number.isInteger(learnerState.attemptCount) ? learnerState.attemptCount : 0,
      errorHistory: Array.isArray(learnerState.errorHistory) ? learnerState.errorHistory : [],
      cognitiveProfile: learnerState.cognitiveProfile ?? {}
    },
    assessmentMode: 'supported',
    request: 'help'
  }), [learnerState]);

  const controller = useMemo(() => missionResult.status === 'ready'
    ? createListeningDetectivePracticeController({ mission: missionResult.mission })
    : { status: 'unavailable', getState: () => ({ status: 'unavailable' }) }, [missionResult]);
  const [restoredProgress] = useState(() => restoreListeningDetectiveProgress());
  const [state, setState] = useState(() => {
    if (controller.status !== 'ready') return null;
    controller.restoreProgress(restoredProgress);
    return controller.getState();
  });
  const [selectedChoice, setSelectedChoice] = useState(() => restoredProgress.selectedChoice ?? '');
  const [feedback, setFeedback] = useState(() => restoredProgress.feedback);
  const [transcriptVisible, setTranscriptVisible] = useState(false);
  const [audioMessage, setAudioMessage] = useState('');

  const diagnosis = useMemo(() => diagnoseLearningGaps(
    Array.isArray(learnerState.errorHistory) ? learnerState.errorHistory : []
  ), [learnerState.errorHistory]);
  const cognitiveBottlenecks = Array.isArray(learnerState.cognitiveProfile?.bottlenecks)
    ? learnerState.cognitiveProfile.bottlenecks
        .filter(item => item && typeof item.skill === 'string' && Number.isFinite(item.priority))
        .sort((a, b) => b.priority - a.priority)
    : [];
  const prioritySkill = cognitiveBottlenecks[0]?.skill ?? diagnosis.priorities[0]?.type ?? null;

  useEffect(() => {
    if (!state) return;
    const snapshot = {
      currentIndex: state.currentIndex,
      status: state.status === 'completed' ? 'completed' : (state.currentIndex === 0 && !selectedChoice && !feedback ? 'not_started' : 'in_progress'),
      selectedChoice: selectedChoice || null,
      feedback
    };
    saveListeningDetectiveProgress(snapshot);
  }, [state, selectedChoice, feedback]);

  useEffect(() => () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  }, []);

  if (missionResult.status !== 'ready' || controller.status !== 'ready') {
    return <section className="listening-detective" aria-labelledby="listening-detective-title">
      <div className="listening-detective-heading">
        <div><div className="eyebrow">ENGLISH A · PRACTICE MISSION</div><h2 id="listening-detective-title">Listening Detective</h2></div>
        <button className="listening-detective-close" type="button" onClick={onClose}>Fermer</button>
      </div>
      <p role="status">Cette mission est momentanément indisponible. Le tuteur ne remplace pas silencieusement cette activité par un autre jeu.</p>
    </section>;
  }

  const currentCase = state.case;
  const completed = state.status === 'completed';
  const intervention = missionResult.intervention;

  function playAudio() {
    if (!currentCase?.audioText) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      setAudioMessage('La lecture audio n’est pas disponible sur cet appareil. Tu peux utiliser la transcription.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(currentCase.audioText);
    utterance.lang = 'en-GB';
    utterance.rate = intervention.supportLevel === 'orientation' ? 0.86 : 0.92;
    utterance.onerror = () => setAudioMessage('La lecture audio a échoué. Utilise la transcription pour continuer.');
    utterance.onend = () => setAudioMessage('Lecture terminée.');
    setAudioMessage('Lecture en cours…');
    window.speechSynthesis.speak(utterance);
  }

  function submit() {
    if (!selectedChoice || feedback) return;
    const result = controller.submitAnswer(selectedChoice);
    if (result.status === 'answered') {
      setFeedback(result.feedback);
      setState(controller.getState());
    } else {
      setAudioMessage('Cette réponse n’a pas pu être enregistrée. Réessaie.');
    }
  }

  function advance() {
    const result = controller.next();
    setState(controller.getState());
    setSelectedChoice('');
    setFeedback(null);
    setTranscriptVisible(false);
    setAudioMessage(result.status === 'completed' ? 'Mission terminée.' : '');
  }

  function restart() {
    clearListeningDetectiveProgress();
    controller.reset();
    setState(controller.getState());
    setSelectedChoice('');
    setFeedback(null);
    setTranscriptVisible(false);
    setAudioMessage('');
  }

  return <section className="listening-detective" aria-labelledby="listening-detective-title">
    <div className="listening-detective-heading">
      <div><div className="eyebrow">ENGLISH A · MISSION 01 · AI TUTOR ROUTED</div><h2 id="listening-detective-title">Listening Detective</h2><p>Écoute les indices, distingue les faits des suppositions et résous l’enquête.</p></div>
      <button className="listening-detective-close" type="button" onClick={onClose}>Fermer</button>
    </div>
    <div className="listening-detective-tutor-context" aria-live="polite">
      <strong>Choix pédagogique du tuteur :</strong> {intervention.mode} · aide {intervention.supportLevel}.
      {prioritySkill && <span> Axe de travail prioritaire : {prioritySkill}.</span>}
      {diagnosis.status === 'insufficient_evidence' && <span> Diagnostic cognitif : données insuffisantes ; aucune faiblesse n’est supposée.</span>}
    </div>
    <div className="listening-detective-progress" aria-label={`Enquête ${Math.min(state.currentIndex + 1, state.totalCases)} sur ${state.totalCases}`}>
      <span>ENQUÊTE {Math.min(state.currentIndex + 1, state.totalCases)} / {state.totalCases}</span>
      <span>{state.answeredCount} réponse(s) enregistrée(s)</span>
    </div>
    {completed ? <div className="listening-detective-complete" role="status">
      <span className="listening-detective-kicker">CASE FILE CLOSED</span>
      <h3>Enquête terminée !</h3>
      <p>Tu as parcouru les trois situations. Recommence pour consolider ton écoute et ton raisonnement.</p>
      <button className="listening-detective-primary" type="button" onClick={restart}>Rejouer la mission</button>
    </div> : <>
      <article className="listening-detective-case">
        <div className="listening-detective-case-meta"><span>DOSSIER {String(state.currentIndex + 1).padStart(2, '0')}</span><span>{currentCase.skill}</span></div>
        <h3>{currentCase.title}</h3>
        <p>Ton objectif : identifier uniquement ce que l’enregistrement permet d’affirmer.</p>
        <div className="listening-detective-audio">
          <button className="listening-detective-primary" type="button" onClick={playAudio}>▶ Écouter l'indice</button>
          <button className="listening-detective-secondary" type="button" onClick={() => setTranscriptVisible(value => !value)} aria-expanded={transcriptVisible}>{transcriptVisible ? 'Masquer la transcription' : 'Afficher la transcription'}</button>
        </div>
        {audioMessage && <p className="listening-detective-status" role="status">{audioMessage}</p>}
        {transcriptVisible && <blockquote className="listening-detective-transcript">{currentCase.transcript}</blockquote>}
      </article>
      <fieldset className="listening-detective-choices" disabled={Boolean(feedback)}>
        <legend>Quelle conclusion est soutenue par l’indice ?</legend>
        {currentCase.choices.map((choice, index) => <label className={`listening-detective-choice${selectedChoice === choice.id ? ' selected' : ''}`} key={choice.id}>
          <input type="radio" name="listening-detective-answer" value={choice.id} checked={selectedChoice === choice.id} onChange={() => setSelectedChoice(choice.id)} />
          <span className="listening-detective-choice-letter">{String.fromCharCode(65 + index)}</span>
          <span>{choice.text}</span>
        </label>)}
      </fieldset>
      {feedback ? <div className="listening-detective-feedback" aria-live="polite">
        <h4>{feedback.isCorrect ? 'Bien repéré !' : 'Indice à réexaminer'}</h4>
        <p>{feedback.evidenceExplanation}</p>
        <button className="listening-detective-primary" type="button" onClick={advance}>{state.currentIndex === state.totalCases - 1 ? 'Terminer la mission' : 'Dossier suivant'}</button>
      </div> : <button className="listening-detective-primary listening-detective-submit" type="button" disabled={!selectedChoice} onClick={submit}>Valider ma réponse</button>}
    </>}
    <p className="listening-detective-disclosure">Entraînement guidé · Aucune preuve de maîtrise · Les réponses sont utilisées pour le feedback de pratique uniquement.</p>
  </section>;
}
