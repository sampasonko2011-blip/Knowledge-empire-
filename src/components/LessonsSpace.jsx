import React, { useMemo, useState } from 'react';
import { academies } from '../data/academies.js';
import { lessons } from '../data/lessonCatalog.js';
import { knowledgeGraphs } from '../data/knowledgeGraphs.js';
import { getCurriculumCoverage } from '../engines/curriculumCoverageEngine.js';
import { buildCognitiveLearningPlan } from '../engines/cognitiveLearningAdapter.js';
import { auditCurriculumQuality, auditLessonQuality } from '../engines/lessonQualityAuditEngine.js';

const academyById = new Map(academies.map((academy) => [academy.id, academy]));
const curriculumCoverage = getCurriculumCoverage({ academies, knowledgeGraphs, lessons });
const curriculumQuality = auditCurriculumQuality({ academies, lessons });
const qualityLabel = (id) => ({ identity: 'Identité du concept', learning_objectives: 'Objectifs mesurables', explanation: 'Explication approfondie', prerequisites: 'Prérequis', level_pathways: 'Parcours multi-niveaux', worked_examples: 'Exemples raisonnés', formative_checks: 'Vérifications et feedback', misconception_guidance: 'Erreurs et corrections', retrieval_practice: 'Récupération active', spaced_review: 'Révision espacée', transfer_tasks: 'Transfert et métacognition', sources: 'Sources traçables', review: 'Relecture pédagogique' }[id] ?? id);
const academyCoverageById = new Map(curriculumCoverage.academies.map((row) => [row.academyId, row]));

export default function LessonsSpace({ cognitiveProfile = null, learningEvidence = [] }) {
  const [query, setQuery] = useState('');
  const [activeAcademy, setActiveAcademy] = useState('all');
  const [responses, setResponses] = useState({});
  const cognitivePlan = useMemo(() => buildCognitiveLearningPlan({ lessons, cognitiveProfile: cognitiveProfile ?? {}, learningEvidence }), [cognitiveProfile, learningEvidence]);
  const recommendationByLesson = new Map(cognitivePlan.recommendations.map((item) => [item.lessonId, item]));
  const orderedLessons = useMemo(() => [...lessons].sort((a, b) => (recommendationByLesson.get(b.id)?.priority ?? 0) - (recommendationByLesson.get(a.id)?.priority ?? 0)), [cognitivePlan]);
  const visibleLessons = useMemo(() => orderedLessons.filter((lesson) => {
    const academy = academyById.get(lesson.subjectId);
    const matchesAcademy = activeAcademy === 'all' || lesson.subjectId === activeAcademy;
    const searchable = [academy?.name, lesson.title, lesson.explanation, ...lesson.objectives].join(' ').toLowerCase();
    return matchesAcademy && searchable.includes(query.trim().toLowerCase());
  }), [query, activeAcademy, orderedLessons]);

  return <section className="lessons-space" aria-labelledby="lessons-space-title">
    <div className="lessons-space-header">
      <div>
        <div className="eyebrow">LEARNING SPACE · 16 ACADÉMIES</div>
        <h2 id="lessons-space-title">Lessons Library</h2>
        <p>Des leçons structurées, reliées aux concepts des académies : objectifs, explications, exemples, vérifications et erreurs fréquentes.</p>
      </div>
      <span className="lessons-space-count">{visibleLessons.length} / {lessons.length} leçons · {curriculumCoverage.authoredLessons} / {curriculumCoverage.totalConcepts} concepts</span>
    </div>

    <section className="cognitive-learning-plan" aria-label="Parcours adapté aux observations d’apprentissage" data-adaptation-status={cognitivePlan.status}>
      <div><span className="eyebrow">COGNITIVE LEARNING ADAPTATION</span><h3>Ordre des leçons recommandé</h3><p>{cognitivePlan.status === 'insufficient_evidence' ? 'Pas encore assez de résultats fiables : le parcours standard reste actif. Les recommandations évolueront avec les observations réelles.' : 'Le parcours utilise les tendances observées pour adapter les priorités et les méthodes, sans modifier les prérequis ni attribuer de maîtrise.'}</p></div>
      <ol>{cognitivePlan.recommendations.filter((item) => item.priority > 0).slice(0, 4).map((item) => <li key={item.lessonId}><b>{lessons.find((lesson) => lesson.id === item.lessonId)?.title ?? item.lessonId}</b><small>{item.adaptations.join(' · ')}</small></li>)}</ol>
    </section>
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
        const cognitiveRecommendation = recommendationByLesson.get(lesson.id);
        const quality = auditLessonQuality(lesson);
        return <details className="lesson-card" key={lesson.id}>
          <summary>
            <span className="lesson-card-heading">
              <small>{academy?.name ?? lesson.subjectId} · {lesson.conceptId}</small>
              <strong>{lesson.title}</strong>
            </span>
            <span className="lesson-card-state">{cognitiveRecommendation?.priority > 0 ? "Priorité adaptée" : "Leçon disponible"}</span>
          </summary>
          <div className="lesson-card-content">
            <aside className="lesson-quality-status" data-quality-status={quality.status}>
              <b>Audit pédagogique : {quality.status}</b>
              <span>{quality.passed}/{quality.total} dimensions documentées</span>
              {quality.missing.length > 0 && <small>À compléter : {quality.missing.map(qualityLabel).join(' · ')}</small>}
            </aside>
            {cognitiveRecommendation && cognitiveRecommendation.priority > 0 && <aside className="lesson-cognitive-adaptation"><b>Adaptation pédagogique suggérée</b><p>{cognitiveRecommendation.adaptations.join(" · ")}</p><small>Motif : {cognitiveRecommendation.reasons.join(", ")}</small></aside>}
            <section>
              <h3>Objectifs d’apprentissage</h3>
              <ul>{lesson.objectives.map((objective, index) => <li key={typeof objective === 'string' ? objective : objective.id ?? index}><b>{typeof objective === 'string' ? objective : objective.description}</b>{typeof objective === 'object' && objective.successCriteria?.length > 0 && <ul>{objective.successCriteria.map((criterion) => <li key={criterion}>{criterion}</li>)}</ul>}</li>)}</ul>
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
              <ul>{lesson.commonMistakes.map((mistake, index) => <li key={index}>{typeof mistake === 'string' ? mistake : `${mistake.misconception} — ${mistake.correction}`}</li>)}</ul>
            </section>
            <footer className="lesson-card-footer">
              <span>Décision de maîtrise : <b>not_assessed</b></span>
              <span>Preuve : <b>lesson_checks_are_formative_only</b></span>
            </footer>
          </div>
        </details>;
      })}
    </div>
    <section className="lesson-quality-audit" aria-label="Audit de qualité pédagogique" data-quality-status={curriculumQuality.status}>
      <div className="curriculum-coverage-heading"><div><span className="eyebrow">LESSON QUALITY · 13 DIMENSIONS</span><h3>Audit de qualité pédagogique</h3></div><strong>{curriculumQuality.status}</strong></div>
      <p>{curriculumQuality.reviewReady} leçon(s) prêtes pour revue finale, {curriculumQuality.needsEnrichment} à enrichir, {curriculumQuality.invalid} invalide(s). La qualité du contenu est mesurée séparément du nombre de concepts couverts. Révision pédagogique et sources traçables restent obligatoires avant toute revue finale.</p>
      <div className="lesson-quality-academies">{curriculumQuality.academyReports.map((row) => <details key={row.academyId}><summary><b>{row.academyName}</b><span>{row.reviewReady} prêtes · {row.needsEnrichment} à enrichir · {row.invalid} invalides</span></summary><ul>{row.missingByLesson.map((item) => <li key={item.lessonId}><b>{item.lessonId}</b><small>{item.missing.map(qualityLabel).join(' · ') || 'Toutes les dimensions présentes'}</small></li>)}</ul></details>)}</div>
      <p className="lessons-space-note">« Prête pour revue » ne signifie pas maîtrise acquise. La validation reste indépendante et fondée sur des preuves.</p>
    </section>
    <section className="curriculum-coverage" aria-label="Couverture pédagogique par académie">
      <div className="curriculum-coverage-heading">
        <div><span className="eyebrow">CURRICULUM COVERAGE · 16 ACADEMIES</span><h3>Carte des leçons et des notions à développer</h3></div>
        <strong>{Math.round(curriculumCoverage.coverage * 100)}% rédigé</strong>
      </div>
      <p>{curriculumCoverage.authoredLessons} leçons structurées sur {curriculumCoverage.totalConcepts} concepts recensés. Les notions non couvertes restent explicitement identifiées comme à développer.</p>
      <div className="curriculum-coverage-list">
        {curriculumCoverage.academies.map((row) => (
          <details className="curriculum-academy" key={row.academyId}>
            <summary>
              <span><b>{row.academyName}</b><small>{row.authoredLessons} / {row.totalConcepts} leçons conceptuelles</small></span>
              <span className="curriculum-progress" aria-label={Math.round(row.coverage * 100) + '% rédigé'}><i style={{ width: (row.coverage * 100) + '%' }} /></span>
            </summary>
            <div className="curriculum-concepts">
              {row.authoredConceptIds.map((conceptId) => (
                <span className="curriculum-concept authored" key={conceptId}>✓ {conceptId} · leçon rédigée</span>
              ))}
              {row.uncoveredConcepts.map((concept) => (
                <span className="curriculum-concept pending" key={concept.conceptId}>
                  <b>{concept.title}</b><small>{concept.level.replaceAll('_', ' ')} · À développer</small>
                  {concept.prerequisites.length > 0 && <small>Prérequis : {concept.prerequisites.join(', ')}</small>}
                </span>
              ))}
            </div>
          </details>
        ))}
      </div>
      <p className="lessons-space-note">Un concept cartographié n’est pas une leçon. Les barres mesurent uniquement les leçons réellement présentes dans le catalogue.</p>
    </section>
  </section>;
}
