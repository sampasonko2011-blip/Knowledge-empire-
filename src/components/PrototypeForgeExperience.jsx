import { useMemo, useState } from 'react';
import { createAssembly, inspectAssembly, placeComponent, removeComponent, runAssemblyTest } from '../games/prototypeForgeAssembly.js';
import { getLampMission, getLampParts } from '../games/prototypeForge.js';

const mission = getLampMission();
const parts = getLampParts();
const stations = [
  { id: 'battery', title: 'Power core', subtitle: 'Energy source', symbol: '◈' },
  { id: 'housing', title: 'Chassis', subtitle: 'Protective shell', symbol: '⬡' },
  { id: 'light', title: 'Photon array', subtitle: 'Light output', symbol: '✦' },
  { id: 'switch', title: 'Control node', subtitle: 'User interface', symbol: '⏻' }
];

export default function PrototypeForgeExperience({ onClose = () => {} }) {
  const [assembly, setAssembly] = useState(() => createAssembly());
  const [activePart, setActivePart] = useState(null);
  const [result, setResult] = useState(null);
  const inspection = useMemo(() => inspectAssembly(assembly), [assembly]);
  const placedCount = 4 - inspection.missingSlots.length;
  const complete = inspection.ready;
  const activePartStation = activePart
    ? stations.find(station => parts[station.id].some(part => part.id === activePart))?.id ?? null
    : null;

  const place = (slot, componentId) => {
    const next = placeComponent(assembly, slot, componentId);
    if (next.status === 'invalid_action') return;
    setAssembly(next);
    setActivePart(null);
    setResult(null);
  };

  const handleDrop = (event, slot) => {
    event.preventDefault();
    const componentId = event.dataTransfer.getData('text/plain');
    if (componentId) place(slot, componentId);
  };

  const run = () => setResult(runAssemblyTest(assembly));
  const restart = () => {
    setAssembly(createAssembly());
    setActivePart(null);
    setResult(null);
  };

  const selectedLabels = useMemo(() => Object.fromEntries(stations.map(station => [
    station.id,
    parts[station.id].find(part => part.id === assembly.slots[station.id])?.label ?? 'Awaiting module'
  ])), [assembly]);

  return <section className="prototype-forge game-world" aria-labelledby="prototype-forge-title">
    <div className="game-world-backdrop" aria-hidden="true"><span/><span/><span/></div>
    <header className="game-world-header prototype-forge-heading">
      <div>
        <span className="game-world-kicker">TECHNOLOGIE · ENGINEERING STUDIO / SECTOR 01</span>
        <h2 id="prototype-forge-title">PROTOTYPE FORGE</h2>
        <p>{mission.brief}</p>
      </div>
      <button type="button" className="game-world-exit" onClick={onClose}>Exit studio</button>
    </header>

    <div className="game-world-hud" aria-label="Mission status">
      <span>MISSION <b>FIELD LAMP / 01</b></span>
      <span>ASSEMBLY <b>{placedCount} / 4</b></span>
      <span>TEST STATUS <b>{result ? 'ANALYZED' : 'NOT RUN'}</b></span>
    </div>

    <section className="prototype-forge-brief">
      <div><span className="prototype-forge-kicker">DESIGN BRIEF · CLIENT REQUEST</span><h3>Light that travels.</h3></div>
      <p>Build a portable study lamp. Your design must balance runtime, durability, illumination, portability and protected controls. Every component creates a trade-off.</p>
      <div className="prototype-forge-criteria">{mission.requirements.map((item, index) =>
        <span key={item.id}><b>0{index + 1}</b>{item.label}</span>
      )}</div>
    </section>

    <div className="prototype-forge-workbench">
      <section className="prototype-forge-board" aria-label="Interactive assembly board">
        <div className="prototype-forge-board-head">
          <div><span className="prototype-forge-kicker">ASSEMBLY BAY / A</span><h3>Build your prototype</h3></div>
          <span className="prototype-forge-board-state">{complete ? 'READY FOR TEST' : 'AWAITING MODULES'}</span>
        </div>
        <div className="prototype-forge-lamp" aria-label="Schematic preview of the lamp assembly">
          <svg viewBox="0 0 520 260" role="img" aria-labelledby="forge-svg-title forge-svg-desc">
            <title id="forge-svg-title">Portable lamp schematic</title>
            <desc id="forge-svg-desc">A schematic preview lights up as the power, chassis, light and control modules are installed.</desc>
            <defs>
              <linearGradient id="forgeBeam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4d88c" stopOpacity=".5"/><stop offset="1" stopColor="#f4d88c" stopOpacity="0"/></linearGradient>
              <filter id="forgeGlow"><feGaussianBlur stdDeviation="7" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            <path d="M260 30 L355 105 L165 105 Z" fill={assembly.slots.light ? 'url(#forgeBeam)' : 'none'} stroke={assembly.slots.light ? '#f4d88c' : '#56647e'} strokeDasharray="5 7"/>
            <path d="M214 110 Q260 62 306 110 L293 135 L227 135 Z" fill={assembly.slots.housing ? '#52647f' : '#1c2940'} stroke={assembly.slots.housing ? '#a8c6e8' : '#60718d'} strokeWidth="2"/>
            <path d="M260 135 L260 213" stroke={assembly.slots.housing ? '#a8c6e8' : '#60718d'} strokeWidth="13" strokeLinecap="round"/>
            <path d="M220 216 Q260 194 300 216 L315 231 L205 231 Z" fill={assembly.slots.housing ? '#34465f' : '#1c2940'} stroke="#71839f" strokeWidth="2"/>
            <rect x="235" y="222" width="50" height="18" rx="5" fill={assembly.slots.battery ? '#7ed8c0' : '#26354c'} stroke={assembly.slots.battery ? '#a9f6df' : '#60718d'}/>
            <circle cx="260" cy="121" r="12" fill={assembly.slots.light ? '#f4d88c' : '#26354c'} stroke="#e5c77d" filter={assembly.slots.light ? 'url(#forgeGlow)' : undefined}/>
            <rect x="285" y="164" width="15" height="27" rx="5" fill={assembly.slots.switch ? '#7ed8c0' : '#26354c'} stroke={assembly.slots.switch ? '#a9f6df' : '#60718d'}/>
            <path d="M235 230 L125 245 M285 230 L395 245" stroke="#536580" strokeDasharray="3 5"/>
            <text x="92" y="249" fill="#9eb0cc" fontSize="10">POWER</text><text x="400" y="249" fill="#9eb0cc" fontSize="10" textAnchor="end">CONTROL</text>
          </svg>
          <div className="prototype-forge-lamp-status">{stations.map(station =>
            <span className={assembly.slots[station.id] ? 'installed' : ''} key={station.id}>{station.symbol} {station.subtitle}</span>
          )}</div>
        </div>

        <div className="prototype-forge-stations">
          {stations.map((station, index) => <div className="prototype-forge-station-wrap" key={station.id}>
            <button
              type="button"
              className={`prototype-forge-station ${assembly.slots[station.id] ? 'installed' : ''} ${activePart ? 'targetable' : ''} ${activePart && activePartStation !== station.id ? 'incompatible' : ''}`}
              disabled={Boolean(activePart && activePartStation !== station.id)}
              onClick={() => activePart && activePartStation === station.id && place(station.id, activePart)}
              onDragOver={event => event.preventDefault()}
              onDrop={event => handleDrop(event, station.id)}
              aria-label={`${station.title}: ${selectedLabels[station.id]}. ${activePart ? 'Select to install chosen module.' : 'Select a module first.'}`}
            >
              <span className="prototype-forge-station-index">0{index + 1} / {station.symbol}</span>
              <strong>{station.title}</strong>
              <small>{selectedLabels[station.id]}</small>
              <em>{assembly.slots[station.id] ? 'MODULE INSTALLED' : activePart ? 'TAP TO INSTALL' : 'EMPTY SLOT'}</em>
            </button>
            {assembly.slots[station.id] && <button type="button" className="prototype-forge-remove" onClick={() => { setAssembly(removeComponent(assembly, station.id)); setResult(null); }}>Remove</button>}
          </div>)}
        </div>
        {activePart && <p className="prototype-forge-selection-hint" role="status">{activePartStation ? `Module selected for ${stations.find(station => station.id === activePartStation)?.title}. Incompatible stations are disabled; tap the matching station or drag the module onto it.` : 'This module is unavailable. Choose another component.'}</p>}
      </section>

      <aside className="prototype-forge-parts" aria-label="Component library">
        <div className="prototype-forge-board-head"><div><span className="prototype-forge-kicker">COMPONENT LIBRARY</span><h3>Choose modules</h3></div></div>
        {stations.map(station => <section className="prototype-forge-parts-group" key={station.id}>
          <h4>{station.title}</h4>
          {parts[station.id].map(part => <button
            type="button"
            key={part.id}
            draggable
            onDragStart={event => event.dataTransfer.setData('text/plain', part.id)}
            onClick={() => setActivePart(part.id)}
            className={activePart === part.id ? 'active' : assembly.slots[station.id] === part.id ? 'equipped' : ''}
            aria-pressed={activePart === part.id}
          >
            <span>{part.label}</span><small>{part.feedback}</small>
            <em>{assembly.slots[station.id] === part.id ? 'INSTALLED' : activePart === part.id ? 'SELECTED' : 'SELECT / DRAG'}</em>
          </button>)}
        </section>)}
      </aside>
    </div>

    <section className="prototype-forge-testbench" aria-labelledby="prototype-forge-test-title">
      <div className="prototype-forge-board-head"><div><span className="prototype-forge-kicker">SIMULATION CHAMBER / B</span><h3 id="prototype-forge-test-title">Run the test bench</h3></div><span className="prototype-forge-board-state">{complete ? 'SYSTEM READY' : 'LOCKED · INCOMPLETE'}</span></div>
      <p>Run a virtual verification against all five mission requirements. Analyze the evidence, redesign, and test again.</p>
      <div className="prototype-forge-summary">{stations.map(station => <div key={station.id}><span>{station.title}</span><b>{selectedLabels[station.id]}</b></div>)}</div>
      <div className="prototype-forge-test-actions">
        <button type="button" className="game-primary" disabled={!complete} onClick={run}>▶ Run simulation</button>
        <button type="button" className="game-secondary" onClick={restart}>Reset prototype</button>
      </div>
      {result && <div className="prototype-forge-results" aria-live="polite">
        <div className="prototype-forge-score"><span>{result.outcome === 'meets_brief' ? 'MISSION BRIEF MET' : 'REDESIGN REQUIRED'}</span><strong>{result.score}%</strong><small>{result.passedCount} / {result.totalCount} requirements passed</small></div>
        <div className="prototype-forge-evidence">{result.evidence.map(item => <article className={item.passed ? 'passed' : 'failed'} key={item.id}><b>{item.passed ? '✓' : '↻'} {item.label}</b><p>{item.explanation}</p></article>)}</div>
        {result.diagnosis?.length > 0 && <section className="prototype-forge-diagnosis" aria-labelledby="forge-diagnosis-title">
          <span className="prototype-forge-kicker">FAILURE LAB / REPAIR MAP</span>
          <h4 id="forge-diagnosis-title">Where to redesign</h4>
          {result.diagnosis.map(item => <article className="prototype-forge-diagnosis-item" key={item.requirementId}>
            <div><b>{item.title}</b><span>Station: {stations.find(station => station.id === item.station)?.title ?? item.station}</span></div>
            <p>{item.explanation}</p>
            <small>REPAIR HINT · {item.repairHint}</small>
            <button type="button" className="game-secondary" onClick={() => {
              setActivePart(null);
              setAssembly(removeComponent(assembly, item.station));
              setResult(null);
            }}>Rework station</button>
          </article>)}
        </section>}
        <div className="prototype-forge-next"><b>ENGINEERING LOG · NEXT ACTION</b><p>{result.nextStep}</p></div>
      </div>}
    </section>
    <footer className="game-world-footer">Educational virtual model only · simplified assumptions · no mastery credit · no real-world build instructions.</footer>
  </section>;
}
