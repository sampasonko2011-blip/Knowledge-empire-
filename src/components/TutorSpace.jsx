import React, { useMemo, useState } from 'react';
import { academies } from '../data/academies.js';
import { lessons } from '../data/lessonCatalog.js';
import { buildAiTutorIntervention } from '../engines/aiTutorPolicyEngine.js';
import { buildTutorTeachingPlan } from '../engines/tutorTeachingEngine.js';

const firstLesson = lessons[0];
const firstAcademyId = firstLesson?.subjectId ?? academies[0]?.id;
const objectiveText = (objective) => typeof objective === 'string' ? objective : objective?.description ?? '';

function makePrompt(intervention, attemptCount) {
  if (intervention.status === 'grounding_required') {
    return 'Cette question demande une source vérifiée. Appuyons-nous sur le contenu de la leçon et identifions ce qui doit être confirmé.';
  }
  if (attemptCount === 0) return 'Avant de recevoir de l’aide, essaie de répondre avec tes propres mots. Quelle est ta première idée ?';
  if (intervention.nextAction === 'offer_orientation_hint') return 'Indice d’orientation : relis l’objectif et identifie la relation ou l’information demandée.';
  if (intervention.nextAction === 'offer_method_hint') return 'Indice de méthode : décompose le problème. Quelles informations connais-tu et comment les relier ?';
  if (intervention.nextAction === 'offer_one_partial_step') return 'Étape partielle : écris la première relation utile, puis termine le raisonnement toi-même.';
  if (intervention.nextAction === 'ask_learner_to_explain_reasoning') return 'Explique tes étapes, tes hypothèses et comment tu vérifierais ton résultat.';
  return 'Explique ton raisonnement, puis compare-le avec l’exemple et les objectifs.';
}

export default function TutorSpace({ observations = [] } = {}) {
  const [academyId, setAcademyId] = useState(firstAcademyId);
  const academyLessons = useMemo(() => lessons.filter((lesson) => lesson.subjectId === academyId), [academyId]);
  const [lessonId, setLessonId] = useState(firstLesson?.id ?? '');
  const [attempt, setAttempt] = useState('');
  const [attemptCount, setAttemptCount] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [conversation, setConversation] = useState([]);
  const lesson = lessons.find((item) => item.id === lessonId && item.subjectId === academyId) ?? academyLessons[0] ?? lessons[0];
  const academy = academies.find((item) => item.id === academyId) ?? academies[0];

  const teachingPlan = useMemo(() => buildTutorTeachingPlan({ lesson, observations }), [lesson, observations]);
  const context = useMemo(() => ({
    academyId: lesson.subjectId,
    conceptId: lesson.conceptId,
    learningObjective: objectiveText(lesson.objectives[0]),
    activityType: 'practice',
    sourceRefs: []
  }), [lesson]);
  const intervention = buildAiTutorIntervention({
    context,
    learnerState: { attemptCount, hintLevel },
    assessmentMode: 'supported',
    request: 'help'
  });
  const prompt = makePrompt(intervention, attemptCount);

  const resetSession = () => {
    setAttempt('');
    setAttemptCount(0);
    setHintLevel(0);
    setConversation([]);
  };
  const switchAcademy = (nextId) => {
    setAcademyId(nextId);
    const nextLesson = lessons.find((item) => item.subjectId === nextId);
    setLessonId(nextLesson?.id ?? '');
    resetSession();
  };
  const switchLesson = (nextId) => {
    setLessonId(nextId);
    resetSession();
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

  return <section className="tutor-space" aria-labelledby="tutor-space-title" data-mastery-decision="not_assessed">
    <header className="tutor-space-header">
      <div>
        <div className="eyebrow">AI TUTOR SPACE · ADAPTIVE TEACHING</div>
        <h2 id="tutor-space-title">Ton espace de compréhension</h2>
        <p>Choisis une leçon, explore plusieurs explications et avance avec des indices progressifs.</p>
      </div>
      <span className="tutor-space-state">ADAPTIVE TEACHING</span>
    </header>

    <div className="tutor-space-boundary" data-mastery-decision="not_assessed">
      <strong>Tutor pédagogique fondé sur le contenu vérifié</strong>
      <p>Cette version combine le catalogue de leçons, une politique d’accompagnement et un moteur d’explications visuelles. Elle n’affirme pas disposer d’un modèle génératif actif. Les recommandations cognitives nécessitent des observations répétées ; aucune maîtrise n’est attribuée par le Tutor.</p>
    </div>

    <div className="tutor-space-academy">
      <label>Académie
        <select value={academyId} onChange={(event) => switchAcademy(event.target.value)}>
          {academies.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <label>Choisir une leçon
        <select value={lesson.id} onChange={(event) => switchLesson(event.target.value)}>
          {academyLessons.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
      </label>
      <div><small>LEÇON ACTIVE</small><strong>{lesson.title}</strong><span>{academy.name} · {lesson.conceptId}</span></div>
    </div>

    <div className="tutor-teaching-plan" data-mastery-decision={teachingPlan.masteryDecision}>
      <section className="tutor-teaching-card">
        <span>EXPLICATION INTUITIVE</span>
        <h3>Comprendre l’idée</h3>
        <p>{teachingPlan.explanations.intuitive}</p>
      </section>
      <section className="tutor-teaching-card">
        <span>EXPLICATION ÉTAPE PAR ÉTAPE</span>
        <h3>Construire le raisonnement</h3>
        <pre>{teachingPlan.explanations.stepByStep}</pre>
      </section>
      <section className="tutor-teaching-card tutor-visual-storyboard">
        <span>PARCOURS VISUEL</span>
        <h3>Voir comment le concept fonctionne</h3>
        <ol>
          {teachingPlan.storyboard.frames.map((frame, index) => <li key={frame.id}>
            <strong>{index + 1}. {frame.title}</strong>
            <p>{frame.narration}</p>
          </li>)}
        </ol>
        <small>Storyboard pédagogique séquencé ; aucun fichier vidéo externe n’est prétendu disponible.</small>
      </section>
      <section className="tutor-teaching-card">
        <span>MODÈLE INTERACTIF</span>
        <h3>Simulation liée à la leçon</h3>
        {teachingPlan.simulation.status === 'available'
          ? <><p>Un modèle de simulation est associé à cette leçon : {teachingPlan.simulation.kind}.</p><ul>{teachingPlan.simulation.variables.map((variable) => <li key={variable}>{variable}</li>)}</ul><small>Le branchement de ce modèle à une expérience manipulable reste à intégrer.</small></>
          : <p>Aucun modèle exécutable n’est encore associé à cette leçon. Le Tutor ne fabrique pas de simulation fictive.</p>}
      </section>
      <section className="tutor-teaching-card" data-personalization={teachingPlan.personalization.status}>
        <span>ADAPTATION COGNITIVE</span>
        <h3>Méthode proposée</h3>
        <p>{teachingPlan.adaptations.join(' · ')}</p>
        <strong>{teachingPlan.personalization.status}</strong>
        <small>{teachingPlan.personalization.status === 'personalized'
          ? 'Adaptation issue des observations indépendantes disponibles.'
          : 'Données répétées insuffisantes : méthode standard conservée, sans supposer de faiblesse.'}</small>
      </section>
    </div>

    <div className="tutor-space-chat" aria-live="polite">
      <article className="tutor-message tutor-message-guide">
        <span>COACH · {intervention.mode ?? 'source_aware_coach'}</span>
        <p>{objectiveText(lesson.objectives[0])}</p>
        <p>{lesson.explanation}</p>
        <small>Exemple : {lesson.workedExamples[0].prompt} — {lesson.workedExamples[0].solution}</small>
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
    <footer className="tutor-space-footer">Décision de maîtrise : not_assessed · Les tentatives, indices et auto-vérifications ne sont pas des preuves indépendantes.</footer>
  </section>;
}
