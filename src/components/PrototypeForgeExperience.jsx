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
      const nextStats = { ...challengeStats, attempts: challengeStats.attempts + 1 };
      setChallengeStats(nextStats);
      saveChallengeStats(nextStats);
    } else if (evaluated.outcome !== 'meets_brief') {
      const attempt = advanceForgeProgress(progress, { missionId: mission.id, selection });
      if (attempt.status === 'mission_not_passed') setProgress(attempt.progress);
    }
    setResult(evaluated);
  };
  const continueCampaign = () => {
    if (!result) return;
    if (challengeMode && result.outcome === 'challenge_met') {
      const nextStats = { ...challengeStats, cleared: challengeStats.cleared + 1, bestScore: Math.max(challengeStats.bestScore, result.score) };
      setChallengeStats(nextStats);
      saveChallengeStats(nextStats);
      setChallengeSeed(createChallengeSeed());
      setSelection({});
      setResult(null);
      return;
    }
    if (result.outcome !== 'meets_brief') return;
    const next = advanceForgeProgress(progress, { missionId: mission.id, selection });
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
    <section className="prototype-forge-scene" aria-label="Prototype visual assembly">
      <div className="prototype-forge-scene-heading">
        <div><span className="academy-index">LIVE ENGINEERING VIEW · 3D-INSPIRED SCHEMATIC</span><h3>Assembly visualiser</h3><p>Build the system from its functional layers. Each selected component updates the assembly preview.</p></div>
        <span className="prototype-forge-scene-status" aria-live="polite">{complete ? 'ASSEMBLY CONFIGURED' : 'AWAITING COMPONENTS'}</span>
      </div>
      <div className="prototype-forge-scene-layout">
        <div className="prototype-forge-render" role="img" aria-label="Prototype Forge live assembly preview" data-selected-battery={selection.battery ?? 'none'} data-selected-housing={selection.housing ?? 'none'} data-selected-light={selection.light ?? 'none'} data-selected-switch={selection.switch ?? 'none'}>
          <div className="prototype-forge-render-grid" />
          <svg viewBox="0 0 640 360" className="prototype-forge-blueprint" aria-hidden="true">
            <defs>
              <linearGradient id="forge-shell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#52677d"/><stop offset=".48" stopColor="#25384c"/><stop offset="1" stopColor="#111d2a"/></linearGradient>
              <linearGradient id="forge-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff1c2" stopOpacity=".95"/><stop offset="1" stopColor="#e2ae56" stopOpacity=".04"/></linearGradient>
              <filter id="forge-glow"><feGaussianBlur stdDeviation="9"/></filter>
            </defs>
            <path d="M70 290H570M110 65V310M530 65V310" stroke="#91a8bd" strokeOpacity=".18" strokeDasharray="4 8" fill="none"/>
            <path d="M320 26V332M90 180H550" stroke="#91a8bd" strokeOpacity=".12" strokeDasharray="3 8"/>
            <path className="prototype-forge-scene-beam" d="M174 270L466 92M174 92L466 270" stroke="#d8bc83" strokeOpacity=".12" strokeWidth="1.5" strokeDasharray="5 9"/>
            <g className="prototype-forge-scene-part prototype-forge-scene-housing" data-active={selection.housing ? 'true' : 'false'}>
              <path d="M190 154Q190 137 208 132L425 132Q446 136 450 157L468 234Q471 250 454 259L208 259Q188 253 188 236Z" fill="url(#forge-shell)" stroke="#8ca3b9" strokeWidth="3"/>
              <path d="M207 151L431 151L444 235L203 235Z" fill="#142435" stroke="#526b82" strokeWidth="2"/>
              <path d="M198 166L179 158L166 177L183 199L198 197M451 166L470 158L483 177L466 199L451 197" fill="#263b50" stroke="#7890a6" strokeWidth="2"/>
              <path d="M205 246L445 246" stroke="#d8bc83" strokeOpacity=".5" strokeWidth="3"/>
            </g>
            <g className="prototype-forge-scene-part prototype-forge-scene-battery" data-active={selection.battery ? 'true' : 'false'}>
              <rect x="250" y="177" width="140" height="54" rx="8" fill="#1b2937" stroke="#9bb1c3" strokeWidth="2"/>
              <rect x="263" y="188" width="114" height="31" rx="4" fill="#344b5f"/>
              <path d="M390 194H401V214H390" fill="none" stroke="#d8bc83" strokeWidth="4"/>
              <path d="M275 203H292M284 194V212" stroke="#e4d1a4" strokeWidth="2"/>
            </g>
            <g className="prototype-forge-scene-part prototype-forge-scene-light" data-active={selection.light ? 'true' : 'false'}>
              <path d="M265 132L278 91Q320 68 362 91L375 132Z" fill="#354b60" stroke="#9bb1c3" strokeWidth="2"/>
              <path d="M281 103Q320 83 359 103L350 127H290Z" fill="#e4c17b" stroke="#fff0c7" strokeWidth="2"/>
              <path d="M284 119Q320 140 356 119L394 279Q320 306 246 279Z" fill="url(#forge-light)" opacity={selection.light ? '.62' : '.08'} filter="url(#forge-glow)"/>
              <path d="M290 126Q320 139 350 126" stroke="#fff0c7" strokeWidth="3" fill="none"/>
            </g>
            <g className="prototype-forge-scene-part prototype-forge-scene-switch" data-active={selection.switch ? 'true' : 'false'}>
              <rect x="409" y="177" width="23" height="40" rx="7" fill="#111b27" stroke="#9bb1c3" strokeWidth="2"/>
              <circle cx="420.5" cy="197" r="7" fill="#d8bc83"/>
              <path d="M421 190V184" stroke="#fff0c7" strokeWidth="2"/>
            </g>
            <g fill="#c7d4df" fontFamily="monospace" fontSize="10" opacity=".8">
              <text x="88" y="105">OPTICAL MODULE</text><path d="M160 108L274 106" stroke="#91a8bd" strokeOpacity=".5"/>
              <text x="455" y="105">SEALED CONTROL</text><path d="M453 110L427 181" stroke="#91a8bd" strokeOpacity=".5"/>
              <text x="78" y="288">POWER CORE</text><path d="M158 284L260 219" stroke="#91a8bd" strokeOpacity=".5"/>
              <text x="455" y="288">PROTECTIVE SHELL</text><path d="M455 278L440 250" stroke="#91a8bd" strokeOpacity=".5"/>
            </g>
          </svg>
          <div className="prototype-forge-render-caption"><span>SCHEMATIC / 01</span><b>{complete ? 'ASSEMBLY READY FOR TEST' : 'SELECT COMPONENTS TO BUILD'}</b></div>
        </div>
        <aside className="prototype-forge-scene-readout">
          <div><span>POWER SYSTEM</span><b>{selectedLabels.battery}</b><small>{selection.battery ? 'Component selected' : 'Awaiting selection'}</small></div>
          <div><span>ENCLOSURE</span><b>{selectedLabels.housing}</b><small>{selection.housing ? 'Component selected' : 'Awaiting selection'}</small></div>
          <div><span>LIGHT ENGINE</span><b>{selectedLabels.light}</b><small>{selection.light ? 'Component selected' : 'Awaiting selection'}</small></div>
          <div><span>CONTROL INTERFACE</span><b>{selectedLabels.switch}</b><small>{selection.switch ? 'Component selected' : 'Awaiting selection'}</small></div>
          <p>Visual preview is a schematic representation. The test bench remains the source of truth for engineering constraints.</p>
        </aside>
      </div>
    </section>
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
