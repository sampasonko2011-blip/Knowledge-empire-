import { useEffect, useMemo, useState } from 'react';
import {
  getForgeCampaign,
  evaluateForgeMission,
  createForgeProgress,
  advanceForgeProgress,
  restoreForgeProgress
} from '../games/prototypeForgeCampaign.js';

const campaign = getForgeCampaign();
const storageKey = 'knowledge-empire:prototype-forge:v1';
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
  const [revision, setRevision] = useState(0);
  const mission = campaign.missions.find(item => item.id === progress.activeMissionId);
  const parts = campaign.componentGroups;
  const complete = groups.every(group => selection[group.id]);
  const update = (group, id) => {
    setSelection(old => ({ ...old, [group]: id }));
    setResult(null);
  };
  const run = () => {
    if (!mission || !complete) return;
    const evaluated = evaluateForgeMission(mission.id, selection);
    if (evaluated.outcome !== 'meets_brief') {
      const attempt = advanceForgeProgress(progress, { ...evaluated, missionId: mission.id });
      if (attempt.status === 'mission_not_passed') setProgress(attempt.progress);
    }
    setResult(evaluated);
  };
  const continueCampaign = () => {
    if (!result || result.outcome !== 'meets_brief') return;
    const next = advanceForgeProgress(progress, { ...result, missionId: mission.id });
    if (next.status === 'advanced') {
      setProgress(next.progress);
      setSelection({});
      setResult(null);
      setRevision(value => value + 1);
    }
  };
  const restart = () => {
    setProgress(createForgeProgress());
    setSelection({});
    setResult(null);
    setRevision(value => value + 1);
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
      <button type="button" className="listening-detective-primary" disabled={!complete || result?.outcome === 'meets_brief'} onClick={run}>Run test bench</button>
      {result && <div className="prototype-forge-results" aria-live="polite">
        <div className="prototype-forge-score"><span>{result.outcome === 'meets_brief' ? 'BRIEF MET' : 'REVISION REQUIRED'}</span><strong>{result.score}%</strong><small>{result.passedCount} / {result.requirements.length} requirements passed</small></div>
        {result.requirements.map(item => <div className="prototype-forge-check" key={item.id}><b>{item.passed ? '✓' : '↻'} {item.label}</b><p>{item.explanation}</p></div>)}
        <div className="prototype-forge-next"><b>Engineering review</b><p>{result.nextStep}</p></div>
        {result.outcome === 'meets_brief'
          ? <button type="button" className="listening-detective-primary" onClick={continueCampaign}>{progress.completedMissionIds.length === 3 ? 'Complete campaign' : 'Validate brief & continue →'}</button>
          : <button type="button" className="close-experience" onClick={() => setResult(null)}>Revise assembly</button>}
      </div>}
    </section>
    <footer className="prototype-forge-disclosure">Practice simulation only · no mastery credit · progress is stored locally on this device · engineering model assumptions are simplified.</footer>
  </section>;
}
