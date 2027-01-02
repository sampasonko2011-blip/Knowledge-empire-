import { useEffect, useMemo, useState } from 'react';
import { academies } from '../data/academies.js';
import { createDailyQuestPlan, createDailyQuestEvidenceSubmission, getDailyQuestProgress } from '../engines/dailyQuestEngine.js';

const localDateKey = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
};

export default function DailyQuestPanel() {
  const date = useMemo(localDateKey, []);
  const plan = useMemo(() => createDailyQuestPlan({
    date,
    academyIds: academies.map((academy) => academy.id)
  }), [date]);
  const [submissions, setSubmissions] = useState({});
  const [responses, setResponses] = useState({});
  const [submissionErrors, setSubmissionErrors] = useState({});
  const completedIds = Object.keys(submissions);

  const progress = getDailyQuestProgress(plan, completedIds);
  // masteryDecision is not_assessed until an independent assessment validates evidence.
  const academyNames = new Map(academies.map((academy) => [academy.id, academy.name]));
  const formattedDate = new Date(date + 'T12:00:00').toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long'
  });

  const submitEvidence = (questId) => {
    const result = createDailyQuestEvidenceSubmission({
      plan,
      questId,
      response: responses[questId],
      submittedAt: new Date().toISOString()
    });
    if (result.status === 'recorded') {
      setSubmissions((current) => ({ ...current, [questId]: result }));
      setSubmissionErrors((current) => ({ ...current, [questId]: '' }));
    } else {
      setSubmissionErrors((current) => ({ ...current, [questId]: result.status }));
    }
  };

  if (plan.status !== 'ready') {
    return <section className="daily-quests" aria-labelledby="daily-quests-title" data-mastery-decision={progress.masteryDecision} data-learning-evidence={progress.learningEvidence}>
      <div className="daily-quests-heading">
        <div><span className="eyebrow">HUMAN MASTERY · DAILY</span><h2 id="daily-quests-title">Quêtes du jour</h2></div>
      </div>
      <p role="status">Les quêtes du jour ne sont pas disponibles avec les données actuelles.</p>
    </section>;
  }

  return <section className="daily-quests" aria-labelledby="daily-quests-title" data-mastery-decision={progress.masteryDecision} data-learning-evidence={progress.learningEvidence}>
    <div className="daily-quests-heading">
      <div>
        <span className="eyebrow">HUMAN MASTERY · DAILY QUESTS</span>
        <h2 id="daily-quests-title">Les quêtes du jour</h2>
        <p>{formattedDate} · Quatre défis, quatre étapes de maîtrise.</p>
      </div>
      <div className="daily-quests-progress" aria-label={progress.completed + ' quêtes terminées sur ' + progress.total}>
        <strong>{progress.completed}/{progress.total}</strong>
        <span>terminées</span>
      </div>
    </div>
    <div className="daily-quests-track" aria-hidden="true">
      <span style={{ width: (progress.completionRate * 100) + '%' }} />
    </div>
    <div className="daily-quests-grid">
      {plan.quests.map((quest, index) => {
        const completed = completedIds.includes(quest.id);
        return <article className={'daily-quest-card' + (completed ? ' is-complete' : '')} key={quest.id}>
          <div className="daily-quest-card-top">
            <span>0{index + 1} · {quest.humanMasteryGate.toUpperCase()}</span>
            <span>{quest.estimatedMinutes} min</span>
          </div>
          <h3>{quest.title}</h3>
          <p className="daily-quest-academy">{academyNames.get(quest.academyId) ?? quest.academyId}</p>
          <p>{quest.action}</p>
          <div className="daily-quest-evidence"><b>Preuve attendue</b><span>{quest.evidence}</span></div>
          {completed ? <div className="daily-quest-submission" data-verification={submissions[quest.id].verification}>
            <b>Preuve soumise · non vérifiée</b>
            <p>{submissions[quest.id].response}</p>
            <small>Enregistrée dans cette session · {submissions[quest.id].submittedAt}</small>
          </div> : <div className="daily-quest-response">
            <label htmlFor={'daily-quest-response-' + quest.id}>Ta réponse / démarche</label>
            <textarea id={'daily-quest-response-' + quest.id} value={responses[quest.id] ?? ''} onChange={(event) => setResponses((current) => ({ ...current, [quest.id]: event.target.value }))} rows={3} minLength={40} placeholder="Décris ce que tu as fait, ton raisonnement et comment tu as vérifié ton résultat (40 caractères minimum)." />
            {submissionErrors[quest.id] && <small role="alert">Preuve insuffisante ou invalide : {submissionErrors[quest.id]}</small>}
            <button type="button" onClick={() => submitEvidence(quest.id)} disabled={(responses[quest.id] ?? '').trim().length < 40}>Soumettre la preuve</button>
          </div>}
        </article>;
      })}
    </div>
    <p className="daily-quests-integrity">
      La progression suit les activités déclarées sur cet appareil. Elle ne valide pas automatiquement une maîtrise :
      Execution → Generalization → Transfer → Stress doivent être démontrés par des évaluations indépendantes.
    </p>
    <p className="daily-quests-storage" data-mastery-decision={progress.masteryDecision}>
      Décision de maîtrise : {progress.masteryDecision}. Indice d’activité :
      {progress.learningEvidence === 'daily_activity_only' ? 'daily_activity_only' : 'none'}.
    </p>
    <p className="daily-quests-storage">Les réponses sont conservées uniquement dans la session actuelle. Une preuve soumise n’est pas encore vérifiée par un évaluateur indépendant.</p>
  </section>;
}
