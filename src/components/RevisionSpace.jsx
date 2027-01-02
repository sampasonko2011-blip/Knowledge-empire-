import React, { useMemo, useState } from 'react';
import { academies } from '../data/academies.js';
import { knowledgeGraphs } from '../data/knowledgeGraphs.js';
import { lessons } from '../data/lessonCatalog.js';
import { buildSchoolPreparationPlan } from '../engines/schoolPreparationEngine.js';
import { buildAssessmentConfig, getAssessmentFormat } from '../engines/examFormatEngine.js';

const graphList = Object.values(knowledgeGraphs);
const lessonBySubject = new Map(lessons.map((lesson) => [lesson.subjectId, lesson]));
const formatIds = ['flash_recall', 'link_master', 'explain_it', 'eclair'];

export default function RevisionSpace() {
  const [mode, setMode] = useState('school');
  const [subjects, setSubjects] = useState(['mathematiques']);
  const [planningDays, setPlanningDays] = useState(5);
  const [durationMinutes, setDurationMinutes] = useState(10);
  const [formatId, setFormatId] = useState('flash_recall');
  const [showAnswer, setShowAnswer] = useState(false);
  const [response, setResponse] = useState('');
  const [generated, setGenerated] = useState(false);

  const selectedLessons = useMemo(
    () => lessons.filter((lesson) => subjects.includes(lesson.subjectId)),
    [subjects]
  );
  const schoolResult = mode === 'school' ? buildSchoolPreparationPlan({
    planningDays,
    subjects,
    graphs: graphList.filter((graph) => subjects.includes(graph.subjectId))
  }) : null;
  const challengeResult = mode === 'challenge' ? buildAssessmentConfig({
    mode: 'challenge',
    durationMinutes,
    subjects
  }) : null;
  const activeLesson = selectedLessons[0] ?? lessons[0];
  const activeCheck = activeLesson?.checksForUnderstanding[0];
  const activeFormat = getAssessmentFormat(formatId);
  const toggleSubject = (subjectId) => {
    setSubjects((current) => current.includes(subjectId)
      ? current.filter((id) => id !== subjectId)
      : [...current, subjectId]);
    setGenerated(false);
    setShowAnswer(false);
    setResponse('');
  };

  return <section className="revision-space" aria-labelledby="revision-space-title">
    <header className="revision-header">
      <div>
        <div className="eyebrow">REVISION & EXAM SPACE · HUMAN MASTERY</div>
        <h2 id="revision-space-title">Revision Space</h2>
        <p>Prépare tes évaluations avec un parcours scolaire structuré ou une session de défi autonome.</p>
      </div>
      <span className="revision-count">{subjects.length} académie{subjects.length > 1 ? 's' : ''}</span>
    </header>

    <div className="revision-mode-switch" role="group" aria-label="Mode de révision">
      <button type="button" className={mode === 'school' ? 'active' : ''} aria-pressed={mode === 'school'} onClick={() => { setMode('school'); setGenerated(false); }}>School Mode</button>
      <button type="button" className={mode === 'challenge' ? 'active' : ''} aria-pressed={mode === 'challenge'} onClick={() => { setMode('challenge'); setGenerated(false); }}>Challenge Mode</button>
    </div>

    <div className="revision-config">
      <fieldset className="revision-subjects">
        <legend>Académies à réviser</legend>
        <div className="revision-subject-grid">
          {academies.map((academy) => <label key={academy.id} className={subjects.includes(academy.id) ? 'selected' : ''}>
            <input type="checkbox" checked={subjects.includes(academy.id)} onChange={() => toggleSubject(academy.id)} />
            <span>{academy.name}</span>
          </label>)}
        </div>
      </fieldset>

      {mode === 'school' ? <div className="revision-duration">
        <span className="revision-label">Fenêtre de préparation</span>
        <div className="revision-choice-row">
          {[5, 3, 1].map((days) => <button key={days} type="button" className={planningDays === days ? 'active' : ''} aria-pressed={planningDays === days} onClick={() => { setPlanningDays(days); setGenerated(false); }}>{days} jour{days > 1 ? 's' : ''}</button>)}
        </div>
        <p>Diagnostic initial, apprentissage des prérequis, récupération espacée et évaluation intégrée finale.</p>
      </div> : <div className="revision-duration">
        <span className="revision-label">Durée de la session</span>
        <div className="revision-choice-row">
          {[10, 30, 45].map((minutes) => <button key={minutes} type="button" className={durationMinutes === minutes ? 'active' : ''} aria-pressed={durationMinutes === minutes} onClick={() => { setDurationMinutes(minutes); setGenerated(false); }}>{minutes} min</button>)}
        </div>
        <span className="revision-label">Format de pratique</span>
        <div className="revision-format-grid">
          {formatIds.map((id) => {
            const format = getAssessmentFormat(id);
            return <button key={id} type="button" className={formatId === id ? 'active' : ''} aria-pressed={formatId === id} onClick={() => { setFormatId(id); setShowAnswer(false); setResponse(''); }}>
              <strong>{format.title}</strong><small>{format.purpose.replaceAll('_', ' ')}</small>
            </button>;
          })}
        </div>
      </div>}
    </div>

    <button type="button" className="revision-generate" disabled={subjects.length === 0} onClick={() => { setGenerated(true); setShowAnswer(false); setResponse(''); }}>
      {mode === 'school' ? 'Générer mon plan de révision' : 'Préparer ma session Challenge'} ↗
    </button>

    {generated && mode === 'school' && <div className="revision-output" aria-live="polite">
      {schoolResult?.status === 'ready' ? <>
        <div className="revision-output-heading"><div><span className="eyebrow">SCHOOL MODE · PLAN PRÊT</span><h3>Ton parcours de {planningDays} jour{planningDays > 1 ? 's' : ''}</h3></div><span className="revision-status">Plan généré</span></div>
        <div className="revision-integrity" data-mastery-decision="not_assessed"><strong>not_assessed · Diagnostic non effectué</strong><p>Le plan prépare les activités ; il ne suppose aucun acquis et ne valide aucune maîtrise. Les priorités personnalisées attendent les résultats d'un diagnostic réel.</p></div>
        {schoolResult.plan.days.map((day) => <article className="revision-day" key={day.day}>
          <div className="revision-day-heading"><strong>Jour {day.day}</strong><span>{day.focus.replaceAll('_', ' ')}</span></div>
          {day.activities.map((activity, index) => <div className="revision-activity" key={day.day + ':' + index}>
            <b>{activity.title ?? activity.type.replaceAll('_', ' ')}</b>
            <p>{activity.subjectId ? academies.find((academy) => academy.id === activity.subjectId)?.name + ' · ' : ''}{activity.conceptId ?? (activity.conceptIds?.join(', ') ?? activity.purpose ?? '')}</p>
            {activity.proofRequired && <small>Preuves attendues : {activity.proofRequired.join(' · ')}</small>}
          </div>)}
        </article>)}
        <p className="revision-note">Les journées sont un calendrier de préparation, pas une promesse de réussite à l'examen.</p>
      </> : <p role="alert">Impossible de générer le plan : {schoolResult?.errors?.join(', ') ?? 'configuration indisponible'}.</p>}
    </div>}

    {generated && mode === 'challenge' && <div className="revision-output" aria-live="polite">
      {challengeResult?.status === 'ready' ? <>
        <div className="revision-output-heading"><div><span className="eyebrow">CHALLENGE MODE · SESSION PRÉPARÉE</span><h3>{activeFormat.title}</h3></div><span className="revision-status">{durationMinutes} min · {subjects.length} académie(s)</span></div>
        <div className="revision-integrity" data-mastery-decision="not_assessed"><strong>not_assessed · Entraînement formatif</strong><p>Cette session de pratique n'est pas un examen certifiant. Les réponses et l'auto-correction ne suffisent pas à valider la maîtrise.</p></div>
        {activeCheck && <div className="revision-practice">
          <span className="revision-label">{activeFormat.title} · {activeFormat.purpose.replaceAll('_', ' ')}</span>
          <h4>{formatId === 'link_master' ? 'Relie les idées' : formatId === 'explain_it' ? 'Explique avec tes mots' : formatId === 'eclair' ? 'Rappel rapide' : 'Rappel actif'}</h4>
          <p>{formatId === 'link_master' ? 'Explique le lien entre cette notion et un autre concept que tu connais :' : activeCheck.prompt}</p>
          <textarea rows="4" value={response} onChange={(event) => setResponse(event.target.value)} placeholder="Écris ton raisonnement avant de consulter la correction…" />
          <button type="button" className="revision-reveal" disabled={!response.trim()} onClick={() => setShowAnswer(true)}>Comparer avec un élément de réponse</button>
          {showAnswer && <div className="revision-answer"><b>Élément de réponse de la leçon</b><p>{activeCheck.expectedResponse}</p><small>Auto-vérification formative uniquement.</small></div>}
        </div>}
      </> : <p role="alert">Configuration impossible : {challengeResult?.errors?.join(', ') ?? 'données manquantes'}.</p>}
    </div>}
    <p className="revision-boundary">Les résultats d'entraînement restent distincts des preuves indépendantes, de la généralisation, du transfert et de la rétention différée.</p>
  </section>;
}
