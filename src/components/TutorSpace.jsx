import React, { useMemo, useState } from 'react';
import { academies } from '../data/academies.js';
import { lessons } from '../data/lessonCatalog.js';
import { buildAiTutorIntervention } from '../engines/aiTutorPolicyEngine.js';

const firstLessonByAcademy = new Map(lessons.map((lesson) => [lesson.subjectId, lesson]));
const firstAcademyId = academies.find((academy) => firstLessonByAcademy.has(academy.id))?.id ?? academies[0].id;

function makePrompt(intervention, lesson, attemptCount) {
  if (intervention.status === 'grounding_required') {
    return 'Cette question demande une explication factuelle qui nécessite une source vérifiée. Utilise le contenu de la leçon déjà fourni, ou demande à ton enseignant une référence fiable.';
  }
  if (attemptCount === 0) return 'Avant de recevoir de l’aide, essaie de répondre avec tes propres mots. Quelle est ta première idée ?';
  if (intervention.nextAction === 'offer_orientation_hint') return 'Indice d’orientation : relis l’objectif et identifie la quantité, le concept ou la relation qui est directement demandé.';
  if (intervention.nextAction === 'offer_method_hint') return 'Indice de méthode : décompose le problème en deux étapes. Quelle information connais-tu déjà, et quelle relation permet de la relier à la question ?';
  if (intervention.nextAction === 'offer_one_partial_step') return 'Étape partielle : commence par reformuler le problème et écrire la première relation utile. Termine ensuite le raisonnement sans recopier la solution.';
  if (intervention.nextAction === 'ask_learner_to_explain_reasoning') return 'Sans indice de solution : explique les étapes que tu choisirais, les hypothèses que tu fais et comment tu vérifierais ton résultat.';
  return 'Explique ton raisonnement, puis vérifie-le avec l’exemple et les objectifs de la leçon.';
}

export default function TutorSpace() {
  const [academyId, setAcademyId] = useState(firstAcademyId);
  const [attempt, setAttempt] = useState('');
  const [attemptCount, setAttemptCount] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [conversation, setConversation] = useState([]);
  const academy = academies.find((item) => item.id === academyId) ?? academies[0];
  const lesson = firstLessonByAcademy.get(academyId) ?? lessons[0];
  const context = useMemo(() => ({
    academyId: lesson.subjectId,
    conceptId: lesson.conceptId,
    learningObjective: lesson.objectives[0],
    activityType: 'practice',
    sourceRefs: []
  }), [lesson]);
  const intervention = buildAiTutorIntervention({
    context,
    learnerState: { attemptCount, hintLevel },
    assessmentMode: 'supported',
    request: 'help'
  });
  const prompt = makePrompt(intervention, lesson, attemptCount);

  const switchAcademy = (nextId) => {
    setAcademyId(nextId);
    setAttempt('');
    setAttemptCount(0);
    setHintLevel(0);
    setConversation([]);
  };
  const submitAttempt = (event) => {
    event.preventDefault();
    if (!attempt.trim()) return;
    const nextCount = attemptCount + 1;
    const nextIntervention = buildAiTutorIntervention({
      context,
      learnerState: { attemptCount: nextCount, hintLevel },
      assessmentMode: 'supported',
      request: 'help'
    });
    setConversation((current) => [...current, {
      id: current.length + 1,
      response: attempt.trim(),
      supportLevel: nextIntervention.supportLevel,
      nextAction: nextIntervention.nextAction
    }]);
    setAttemptCount(nextCount);
    setAttempt('');
  };
  const requestHint = () => {
    setHintLevel((level) => Math.min(level + 1, 3));
    setConversation((current) => [...current, {
      id: current.length + 1,
      tutorPrompt: prompt,
      supportLevel: intervention.supportLevel,
      nextAction: intervention.nextAction
    }]);
  };

  return <section className="tutor-space" aria-labelledby="tutor-space-title" data-mastery-decision={intervention.masteryDecision ?? 'not_assessed'}>
    <header className="tutor-space-header">
      <div>
        <div className="eyebrow">AI TUTOR SPACE · GUIDED LEARNING</div>
        <h2 id="tutor-space-title">Your learning coach</h2>
        <p>Un parcours guidé qui commence par ton raisonnement et augmente l’aide progressivement.</p>
      </div>
      <span className="tutor-space-state">GUIDED COACH</span>
    </header>

    <div className="tutor-space-boundary" data-mastery-decision="not_assessed">
      <strong>Prototype de tutorat guidé · Pas de modèle IA actif</strong>
      <p>Cette version utilise une politique pédagogique déterministe et les leçons du catalogue. Elle ne génère pas de réponses libres, ne vérifie pas automatiquement les faits et ne valide aucune maîtrise.</p>
    </div>

    <div className="tutor-space-academy">
      <label>Académie
        <select value={academyId} onChange={(event) => switchAcademy(event.target.value)}>
          {academies.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <div><small>LEÇON ACTIVE</small><strong>{lesson.title}</strong><span>{academy.name} · {lesson.conceptId}</span></div>
    </div>

    <div className="tutor-space-chat" aria-live="polite">
      <article className="tutor-message tutor-message-guide">
        <span>COACH · {intervention.mode ?? 'source_aware_coach'}</span>
        <p>{lesson.objectives[0]}</p>
        <p>{lesson.explanation}</p>
        <small>Exemple de la leçon : {lesson.workedExamples[0].prompt} — {lesson.workedExamples[0].solution}</small>
      </article>
      <article className="tutor-message tutor-message-prompt">
        <span>PROCHAINE ÉTAPE · {intervention.supportLevel ?? 'reflection_only'}</span>
        <p>{prompt}</p>
      </article>
      {conversation.map((item) => <React.Fragment key={item.id}>
        {item.response && <article className="tutor-message tutor-message-learner"><span>TA TENTATIVE</span><p>{item.response}</p></article>}
        {item.tutorPrompt && <article className="tutor-message tutor-message-prompt"><span>COACH · {item.supportLevel}</span><p>{item.tutorPrompt}</p></article>}
      </React.Fragment>)}
    </div>

    <form className="tutor-space-input" onSubmit={submitAttempt}>
      <label>Ta tentative
        <textarea rows="3" value={attempt} onChange={(event) => setAttempt(event.target.value)} placeholder="Explique ce que tu comprends, même si tu n'es pas sûr…" />
      </label>
      <div className="tutor-space-actions">
        <button type="submit" disabled={!attempt.trim()}>Envoyer ma tentative</button>
        <button type="button" className="tutor-space-hint" onClick={requestHint} disabled={hintLevel >= 3}>Demander un indice ({hintLevel}/3)</button>
      </div>
    </form>

    <div className="tutor-space-self-check">
      <strong>Auto-vérification formative</strong>
      <p>{lesson.checksForUnderstanding[0].prompt}</p>
      <details><summary>Voir un élément de réponse</summary><p>{lesson.checksForUnderstanding[0].expectedResponse}</p></details>
    </div>
    <footer className="tutor-space-footer">Décision de maîtrise : {intervention.masteryDecision ?? 'not_assessed'} · Les tentatives, indices et auto-vérifications ne sont pas des preuves indépendantes.</footer>
  </section>;
}
