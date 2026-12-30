import React, { useMemo, useState } from 'react';
import { academies } from '../data/academies.js';
import { lessons } from '../data/lessonCatalog.js';

const academyById = new Map(academies.map((academy) => [academy.id, academy]));

export default function LessonsSpace() {
  const [query, setQuery] = useState('');
  const [activeAcademy, setActiveAcademy] = useState('all');
  const [responses, setResponses] = useState({});
  const visibleLessons = useMemo(() => lessons.filter((lesson) => {
    const academy = academyById.get(lesson.subjectId);
    const matchesAcademy = activeAcademy === 'all' || lesson.subjectId === activeAcademy;
    const searchable = [academy?.name, lesson.title, lesson.explanation, ...lesson.objectives].join(' ').toLowerCase();
    return matchesAcademy && searchable.includes(query.trim().toLowerCase());
  }), [query, activeAcademy]);

  return <section className="lessons-space" aria-labelledby="lessons-space-title">
    <div className="lessons-space-header">
      <div>
        <div className="eyebrow">LEARNING SPACE · 16 ACADÉMIES</div>
        <h2 id="lessons-space-title">Lessons Library</h2>
        <p>Des leçons structurées, reliées aux concepts des académies : objectifs, explications, exemples, vérifications et erreurs fréquentes.</p>
      </div>
      <span className="lessons-space-count">{visibleLessons.length} / {lessons.length} leçons</span>
    </div>

    <div className="lessons-space-integrity" data-mastery-decision="not_assessed" data-learning-evidence="lesson_checks_are_formative_only">
      <strong>not_assessed · Vérification formative</strong>
      <p>Lire une leçon ou répondre à une vérification aide à apprendre, mais ne valide pas une maîtrise. Les preuves indépendantes, le transfert et la rétention sont évalués séparément.</p>
    </div>

    <div className="lessons-space-controls">
      <label className="lessons-space-search">Rechercher une notion
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ex. fractions, sources, énergie…" />
      </label>
      <label className="lessons-space-filter">Académie
        <select value={activeAcademy} onChange={(event) => setActiveAcademy(event.target.value)}>
          <option value="all">Toutes les académies</option>
          {academies.map((academy) => <option key={academy.id} value={academy.id}>{academy.name}</option>)}
        </select>
      </label>
    </div>

    {visibleLessons.length === 0 && <p className="lessons-space-empty">Aucune leçon ne correspond à cette recherche.</p>}

    <div className="lessons-space-list">
      {visibleLessons.map((lesson) => {
        const academy = academyById.get(lesson.subjectId);
        return <details className="lesson-card" key={lesson.id}>
          <summary>
            <span className="lesson-card-heading">
              <small>{academy?.name ?? lesson.subjectId} · {lesson.conceptId}</small>
              <strong>{lesson.title}</strong>
            </span>
            <span className="lesson-card-state">Leçon disponible</span>
          </summary>
          <div className="lesson-card-content">
            <section>
              <h3>Objectifs d’apprentissage</h3>
              <ul>{lesson.objectives.map((objective) => <li key={objective}>{objective}</li>)}</ul>
            </section>
            <section>
              <h3>Comprendre</h3>
              <p>{lesson.explanation}</p>
            </section>
            <section>
              <h3>Exemple travaillé</h3>
              {lesson.workedExamples.map((example, index) => <article className="lesson-example" key={index}>
                <b>{example.prompt}</b>
                <p>{example.solution}</p>
                <small>Raisonnement : {example.reasoning}</small>
              </article>)}
            </section>
            <section>
              <h3>Vérifier sa compréhension</h3>
              {lesson.checksForUnderstanding.map((check, index) => <article className="lesson-check" key={index}>
                <label>{check.prompt}
                  <textarea rows="3" value={responses[lesson.id + ':' + index] ?? ''} onChange={(event) => setResponses((current) => ({ ...current, [lesson.id + ':' + index]: event.target.value }))} placeholder="Écris ton raisonnement ici…" />
                </label>
                <details className="lesson-self-check">
                  <summary>Voir un élément de réponse</summary>
                  <p>{check.expectedResponse}</p>
                  <small>Auto-vérification formative uniquement ; aucune maîtrise n’est attribuée.</small>
                </details>
              </article>)}
            </section>
            <section>
              <h3>Erreurs fréquentes à surveiller</h3>
              <ul>{lesson.commonMistakes.map((mistake) => <li key={mistake}>{mistake}</li>)}</ul>
            </section>
            <footer className="lesson-card-footer">
              <span>Décision de maîtrise : <b>not_assessed</b></span>
              <span>Preuve : <b>lesson_checks_are_formative_only</b></span>
            </footer>
          </div>
        </details>;
      })}
    </div>
    <p className="lessons-space-note">Couverture actuelle : une première leçon par académie. Les autres concepts du graphe restent à développer en leçons complètes ; une carte conceptuelle n’est pas comptée comme une leçon rédigée.</p>
  </section>;
}
