import { useMemo, useState } from 'react';
import { evaluateLampPrototype, getLampMission, getLampParts } from '../games/prototypeForge.js';

const mission = getLampMission();
const parts = getLampParts();
const groups = [
  { id: 'battery', title: 'Energy system', hint: 'Choose a power source.' },
  { id: 'housing', title: 'Housing', hint: 'Balance protection and mass.' },
  { id: 'light', title: 'Light source', hint: 'Balance brightness and energy demand.' },
  { id: 'switch', title: 'Control', hint: 'Select a clear protected control.' }
];

export default function PrototypeForgeExperience({ onClose = () => {} }) {
  const [selection, setSelection] = useState({});
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  const complete = groups.every(group => selection[group.id]);
  const update = (group, id) => { setSelection(old => ({ ...old, [group]: id })); setResult(null); };
  const run = () => setResult(evaluateLampPrototype(selection));
  const restart = () => { setSelection({}); setResult(null); setRevision(value => value + 1); };
  const selectedLabels = useMemo(() => Object.fromEntries(groups.map(group => [
    group.id, parts[group.id].find(item => item.id === selection[group.id])?.label ?? 'Not selected'
  ])), [selection]);
  return <section className="prototype-forge" aria-labelledby="prototype-forge-title">
    <header className="prototype-forge-heading">
      <div><span className="eyebrow">TECHNOLOGIE · ENGINEERING STUDIO</span><h2 id="prototype-forge-title">Prototype Forge</h2><p>{mission.brief}</p></div>
      <button type="button" className="close-experience" onClick={onClose}>Fermer</button>
    </header>
    <div className="prototype-forge-objective"><b>DESIGN BRIEF · {mission.title}</b><p>Build a virtual assembly, check every requirement and iterate from the test evidence. This is a fictional educational model, not a real engineering certification.</p></div>
    <div className="prototype-forge-progress" aria-label={groups.filter(group => selection[group.id]).length + ' of 4 component groups selected'}>
      <span>ASSEMBLY</span><b>{groups.filter(group => selection[group.id]).length} / 4 categories selected</b>
    </div>
    <div className="prototype-forge-groups">
      {groups.map((group,index) => <fieldset className="prototype-forge-group" key={group.id}>
        <legend><span>0{index+1}</span> {group.title}</legend><p>{group.hint}</p>
        <div className="prototype-forge-options">
          {parts[group.id].map(part => <button type="button" key={part.id} aria-pressed={selection[group.id]===part.id} className={selection[group.id]===part.id?'selected':''} onClick={()=>update(group.id,part.id)}>
            <strong>{part.label}</strong><small>{part.feedback}</small>
          </button>)}
        </div>
      </fieldset>)}
    </div>
    <section className="prototype-forge-testbench" aria-labelledby="prototype-forge-test-title">
      <div><span className="academy-index">TEST BENCH</span><h3 id="prototype-forge-test-title">Requirement verification</h3><p>Every design choice is checked against the same brief.</p></div>
      <div className="prototype-forge-summary">{groups.map(group=><div key={group.id}><span>{group.title}</span><b>{selectedLabels[group.id]}</b></div>)}</div>
      <button type="button" className="listening-detective-primary" disabled={!complete} onClick={run}>Run test bench</button>
      {result&&<div className="prototype-forge-results" aria-live="polite">
        <div className="prototype-forge-score"><span>{result.outcome==='meets_brief'?'BRIEF MET':'REVISION REQUIRED'}</span><strong>{result.score}%</strong><small>{result.passedCount} / {result.requirements.length} requirements passed</small></div>
        {result.requirements.map(item=><div className="prototype-forge-check" key={item.id}><b>{item.passed?'✓':'↻'} {item.label}</b><p>{item.explanation}</p></div>)}
        <div className="prototype-forge-next"><b>Next engineering step</b><p>{result.nextStep}</p></div>
        <button type="button" className="close-experience" onClick={()=>setResult(null)}>Revise assembly</button>
        <button type="button" className="close-experience" onClick={restart}>New attempt</button>
      </div>}
    </section>
    <footer className="prototype-forge-disclosure">Practice simulation only · no mastery credit · progress is not saved · model assumptions are simplified.</footer>
  </section>;
}
