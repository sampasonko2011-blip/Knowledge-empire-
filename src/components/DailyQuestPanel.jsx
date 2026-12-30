import { useEffect, useMemo, useState } from 'react';
import { academies } from '../data/academies.js';
import { createDailyQuestPlan, getDailyQuestProgress } from '../engines/dailyQuestEngine.js';

const localDateKey = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
};

const storageKeyFor = (date) => 'knowledge-empire.daily-quests.local-learner.' + date;

const readCompleted = (date) => {
  try {
    const raw = globalThis.localStorage?.getItem(storageKeyFor(date));
    const value = raw ? JSON.parse(raw) : [];
    return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
};

export default function DailyQuestPanel() {
  const date = useMemo(localDateKey, []);
  const plan = useMemo(() => createDailyQuestPlan({
    date,
    academyIds: academies.map((academy) => academy.id)
  }), [date]);
  const [completedIds, setCompletedIds] = useState(() => readCompleted(date));

  useEffect(() => {
    try {
      globalThis.localStorage?.setItem(storageKeyFor(date), JSON.stringify(completedIds));
    } catch {
      // The panel remains usable for this session when browser storage is unavailable.
    }
  }, [completedIds, date]);

  const progress = getDailyQuestProgress(plan, completedIds);
  // masteryDecision is not_assessed until an independent assessment validates evidence.
  const academyNames = new Map(academies.map((academy) => [academy.id, academy.name]));
  const formattedDate = new Date(date + 'T12:00:00').toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long'
  });

  const markComplete = (questId) => {
    setCompletedIds((current) => current.includes(questId) ? current : [...current, questId]);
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
          <button type="button" onClick={() => markComplete(quest.id)} disabled={completed}>
            {completed ? 'Activité terminée' : 'Terminer la quête'}
          </button>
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
    <p className="daily-quests-storage">Progression locale · enregistrée sur cet appareil lorsque le stockage du navigateur est disponible.</p>
  </section>;
}
