import { useEffect, useMemo, useState } from 'react';
import {
  getForgeCampaign,
  evaluateForgeMission,
  createForgeProgress,
  advanceForgeProgress,
  restoreForgeProgress
} from '../games/prototypeForgeCampaign.js';
import { getForgeChallenge, evaluateForgeChallenge } from '../games/prototypeForgeChallenges.js';

const campaign = getForgeCampaign();
const storageKey = 'knowledge-empire:prototype-forge:v1';
const challengeStatsKey = 'knowledge-empire:prototype-forge:challenge-stats:v1';
function createChallengeSeed() { return 'forge-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
function saveChallengeStats(value) { try { window.localStorage.setItem(challengeStatsKey, JSON.stringify(value)); } catch {} }
function loadChallengeStats() {
  try {
    const value = JSON.parse(window.localStorage.getItem(challengeStatsKey) || '{}');
    return { cleared: Number.isSafeInteger(value.cleared) && value.cleared >= 0 ? value.cleared : 0, attempts: Number.isSafeInteger(value.attempts) && value.attempts >= 0 ? value.attempts : 0, bestScore: Number.isSafeInteger(value.bestScore) && value.bestScore >= 0 && value.bestScore <= 100 ? value.bestScore : 0 };
  } catch { return { cleared: 0, bestScore: 0 }; }
}
const groups = [
  { id: 'battery', title: 'Energy system', hint: 'Choose a power source and consider runtime.' },
  { id: 'housing', title: 'Housing', hint: 'Balance protection against transport mass.' },
  { id: 'light', title: 'Light source', hint: 'Balance visibility and energy demand.' },
  { id: 'switch', title: 'Control', hint: 'Choose a clear, protected control.' }
];

function loadProgress() {
  if (typeof window === 'undefined') return createForgeProgress();
  try {
    const raw = window.localStorage.getItem(storageKey);
    return raw ? restoreForgeProgress(JSON.parse(raw)) : createForgeProgress();
  } catch {
    return createForgeProgress();
  }
}

export default function PrototypeForgeExperience({ onClose = () => {} }) {
  const [progress, setProgress] = useState(loadProgress);
  const [selection, setSelection] = useState({});
  const [result, setResult] = useState(null);
  const [challengeMode, setChallengeMode] = useState(false);
  const [challengeMissionId, setChallengeMissionId] = useState(campaign.missions[0].id);
  const [challengeSeed, setChallengeSeed] = useState(createChallengeSeed);
  const [challengeStats, setChallengeStats] = useState(loadChallengeStats);
  const mission = challengeMode
    ? campaign.missions.find(item => item.id === challengeMissionId)
    : campaign.missions.find(item => item.id === progress.activeMissionId);
  const activeChallenge = mission ? getForgeChallenge(mission.id, challengeSeed) : null;
  const parts = campaign.componentGroups;
  const complete = groups.every(group => selection[group.id]);
  const update = (group, id) => {
    setSelection(old => ({ ...old, [group]: id }));
    setResult(null);
  };
  const run = () => {
    if (!mission || !complete) return;
    const evaluated = challengeMode
      ? evaluateForgeChallenge(mission.id, selection, challengeSeed)
      : evaluateForgeMission(mission.id, selection);
    if (challengeMode) {
      setChallengeStats(previous => {
        const next = { ...previous, attempts: previous.attempts + 1 };
        saveChallengeStats(next);
        return next;
      });
    } else if (evaluated.outcome !== 'meets_brief') {
      const attempt = advanceForgeProgress(progress, { ...evaluated, missionId: mission.id });
      if (attempt.status === 'mission_not_passed') setProgress(attempt.progress);
    }
    setResult(evaluated);
  };
  const continueCampaign = () => {
    if (!result) return;
    if (challengeMode && result.outcome === 'challenge_met') {
      setChallengeStats(previous => {
        const next = { ...previous, cleared: previous.cleared + 1, bestScore: Math.max(previous.bestScore, result.score) };
        saveChallengeStats(next);
        return next;
      });
      setChallengeSeed(createChallengeSeed());
      setSelection({});
      setResult(null);
      return;
    }
    if (result.outcome !== 'meets_brief') return;
    const next = advanceForgeProgress(progress, { ...result, missionId: mission.id });
    if (next.status === 'advanced') {
      setProgress(next.progress);
      setSelection({});
      setResult(null);
    }
  };
  const restart = () => {
    setProgress(createForgeProgress());
    setChallengeMode(false);
    setSelection({});
    setResult(null);
  };
  const selectedLabels = useMemo(() => Object.fromEntries(groups.map(group => [
    group.id, parts[group.id].find(item => item.id === selection[group.id])?.label ?? 'Not selected'
  ])), [selection, parts]);
  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      // The campaign remains playable when browser storage is unavailable.
    }
  }, [progress]);

  if (!mission) {
    return <section className="prototype-forge" aria-labelledby="prototype-forge-title">
      <header className="prototype-forge-heading">
        <div><span className="eyebrow">TECHNOLOGIE · ENGINEERING STUDIO</span><h2 id="prototype-forge-title">Prototype Forge</h2></div>
        <button type="button" className="close-experience" onClick={onClose}>Fermer</button>
      </header>
      <div className="prototype-forge-finale">
        <span className="academy-index">CAMPAIGN COMPLETE · 04 / 04</span>
        <h3>Engineering review passed.</h3>
        <p>You have completed four distinct design briefs, tested trade-offs and revised your assemblies against evidence.</p>
        <button type="button" className="listening-detective-primary" onClick={restart}>Replay campaign</button>
        <button type="button" className="close-experience" onClick={() => { setChallengeMissionId(campaign.missions[0].id); setChallengeMode(true); }}>Enter replay challenges</button>
      </div>
      <footer className="prototype-forge-disclosure">Practice simulation only · no mastery credit · campaign progress is stored locally on this device.</footer>
    </section>;
  }

  return <section className="prototype-forge" aria-labelledby="prototype-forge-title">
    <header className="prototype-forge-heading">
      <div><span className="eyebrow">TECHNOLOGIE · ENGINEERING STUDIO</span><h2 id="prototype-forge-title">Prototype Forge</h2><p>A four-brief engineering campaign: interpret, build, test, iterate and defend your design.</p></div>
      <button type="button" className="close-experience" onClick={onClose}>Fermer</button>
    </header>
    <nav className="prototype-forge-campaign-map" aria-label="Campaign missions">
      {campaign.missions.map((item, index) => {
        const done = progress.completedMissionIds.includes(item.id);
        const active = item.id === mission.id;
        return <div key={item.id} className={active ? 'active' : done ? 'completed' : 'locked'} aria-current={active ? 'step' : undefined}>
          <span>{done ? '✓' : String(index + 1).padStart(2, '0')}</span><b>{item.title}</b><small>{done ? 'Validated' : active ? 'Current brief' : 'Locked'}</small>
        </div>;
      })}
    </nav>
    <div className="prototype-forge-mode-switch">
      <button type="button" className={!challengeMode ? 'selected' : ''} aria-pressed={!challengeMode} onClick={() => { setChallengeMode(false); setSelection({}); setResult(null); }}>Campaign</button>
      <button type="button" className={challengeMode ? 'selected' : ''} aria-pressed={challengeMode} onClick={() => { setChallengeMode(true); setSelection({}); setResult(null); }}>Replay challenges</button>
      <span>Attempts {challengeStats.attempts} · Cleared {challengeStats.cleared} · Best {challengeStats.bestScore}%</span>
    </div>
    {challengeMode && activeChallenge && <div className="prototype-forge-challenge-card"><label>Mission <select value={challengeMissionId} onChange={event => { setChallengeMissionId(event.target.value); setChallengeSeed(createChallengeSeed()); setSelection({}); setResult(null); }}>{campaign.missions.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label><span>REPLAYABLE CONTRACT · {activeChallenge.id}</span><h3>{activeChallenge.title}</h3><p>{activeChallenge.brief}</p><label>Challenge seed <input aria-label="Challenge seed" value={challengeSeed} onChange={event => { setChallengeSeed(event.target.value.slice(0, 48)); setSelection({}); setResult(null); }} /></label><small>Keep this seed to replay the exact same contract.</small><button type="button" className="close-experience" onClick={() => { setChallengeSeed(createChallengeSeed()); setSelection({}); setResult(null); }}>Generate new challenge</button></div>}
    <div className="prototype-forge-objective">
      <b>{mission.zone} · DESIGN BRIEF</b>
      <h3>{mission.title}</h3>
      <p>{mission.story}</p>
      <p><strong>Engineering objective:</strong> {mission.learningGoal}</p>
      <p>{mission.brief}</p>
    </div>
    <div className="prototype-forge-progress" aria-label={groups.filter(group => selection[group.id]).length + ' of 4 component groups selected'}>
      <span>ASSEMBLY</span><b>{groups.filter(group => selection[group.id]).length} / 4 categories selected</b>
      <span>ATTEMPTS <b>{progress.attempts}</b></span>
    </div>
    <div className="prototype-forge-groups">
      {groups.map((group, index) => <fieldset className="prototype-forge-group" key={group.id}>
        <legend><span>0{index + 1}</span> {group.title}</legend><p>{group.hint}</p>
        <div className="prototype-forge-options">
          {parts[group.id].map(part => <button type="button" key={part.id} aria-pressed={selection[group.id] === part.id} className={selection[group.id] === part.id ? 'selected' : ''} onClick={() => update(group.id, part.id)}>
            <strong>{part.label}</strong><small>{part.feedback}</small>
          </button>)}
        </div>
      </fieldset>)}
    </div>
    <section className="prototype-forge-testbench" aria-labelledby="prototype-forge-test-title">
      <div><span className="academy-index">TEST BENCH · BRIEF-SPECIFIC CHECKS</span><h3 id="prototype-forge-test-title">Requirement verification</h3><p>Each mission has its own constraints. A design that passed the previous brief may not pass this one.</p></div>
      <div className="prototype-forge-summary">{groups.map(group => <div key={group.id}><span>{group.title}</span><b>{selectedLabels[group.id]}</b></div>)}</div>
      <button type="button" className="listening-detective-primary" disabled={!complete || result?.outcome === 'meets_brief' || result?.outcome === 'challenge_met'} onClick={run}>Run test bench</button>
      {result && <div className="prototype-forge-results" aria-live="polite">
        <div className="prototype-forge-score"><span>{result.outcome === 'meets_brief' ? 'BRIEF MET' : result.outcome === 'challenge_met' ? 'CHALLENGE CLEARED' : 'REVISION REQUIRED'}</span><strong>{result.score}%</strong><small>{result.passedCount} / {result.requirements.length} requirements passed</small></div>
        {result.requirements.map(item => <div className="prototype-forge-check" key={item.id}><b>{item.passed ? '✓' : '↻'} {item.label}</b><p>{item.explanation}</p></div>)}
        <div className="prototype-forge-next"><b>Engineering review</b><p>{result.nextStep}</p></div>
        {result.outcome === 'meets_brief' || result.outcome === 'challenge_met'
          ? <button type="button" className="listening-detective-primary" onClick={continueCampaign}>{challengeMode ? 'Clear challenge & generate next →' : progress.completedMissionIds.length === 3 ? 'Complete campaign' : 'Validate brief & continue →'}</button>
          : <button type="button" className="close-experience" onClick={() => setResult(null)}>Revise assembly</button>}
      </div>}
    </section>
    <footer className="prototype-forge-disclosure">Practice simulation only · no mastery credit · progress is stored locally on this device · engineering model assumptions are simplified.</footer>
  </section>;
}
