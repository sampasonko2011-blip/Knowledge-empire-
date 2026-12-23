import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, BrainCircuit, FlaskConical, Gamepad2, GraduationCap, Search, ShieldCheck, Sparkles, Target } from 'lucide-react';
import { academies } from './data/academies.js';
import { getAcademyExperience } from './engines/gameDesignRegistry.js';
import { simulateMotion, evaluateMotionPrediction } from './engines/motionPilotEngine.js';
import { createSimulationTimeline, playSimulationTimeline, advanceSimulationTimeline, pauseSimulationTimeline, seekSimulationTimeline, resetSimulationTimeline } from './engines/simulationTimeline.js';
import { getMotionPlaybackFrame } from './engines/motionPilotPlayback.js';
import { buildGraphPolyline } from './engines/motionGraphGeometry.js';
import LearnerExperience from './components/LearnerExperience.js';
import ListeningDetectiveExperience from './components/ListeningDetectiveExperience.jsx';
import CompositionLabExperience from './components/CompositionLabExperience.jsx';

const engines = [
  ['Curriculum Intelligence', 'Cartographier les notions, domaines et prérequis.'],
  ['Learning Intelligence', 'Adapter les explications, exercices et révisions.'],
  ['Assessment Intelligence', 'Évaluer connaissances, raisonnement et transfert.'],
  ['Real-World Simulation', 'Mettre les acquis à l’épreuve de situations concrètes.'],
  ['Cognitive & Reasoning', 'Suivre des indicateurs de performance observables.'],
  ['Mastery Infinity', 'Valider la maîtrise avec des preuves cumulatives.']
];

const modules = [
  [BookOpen, 'Learn', 'Cours approfondis et notions reliées.'],
  [Target, 'Practice', 'Exercices guidés puis autonomes.'],
  [ShieldCheck, 'Prove', 'Évaluations inédites et adaptatives.'],
  [FlaskConical, 'Apply', 'Missions et laboratoires disciplinaires.'],
  [BrainCircuit, 'Analyze', 'Diagnostic des erreurs et progression.'],
  [Gamepad2, 'Mini-Games', 'Jeux interactifs entraînant des compétences ciblées.']
];

export default function App() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('all');
  const [activeAcademyId, setActiveAcademyId] = useState(null);
  const [motion, setMotion] = useState({ vx: 4, vy: 6, ax: 2, ay: -2, duration: 3, samples: 61 });
  const [prediction, setPrediction] = useState({ x: '21', y: '9' });
  const [motionResultVisible, setMotionResultVisible] = useState(false);
  const [motionPlayTime, setMotionPlayTime] = useState(0);
  const [motionIsPlaying, setMotionIsPlaying] = useState(false);
  const motionTimeline = useRef(createSimulationTimeline({ duration: 3 }));
  const motionInput = { position: { x: 0, y: 0 }, velocity: { x: motion.vx, y: motion.vy }, acceleration: { x: motion.ax, y: motion.ay }, duration: motion.duration, samples: motion.samples };
  const resetMotionPlayback = (duration = motion.duration) => {
    motionTimeline.current = createSimulationTimeline({ duration });
    setMotionPlayTime(0);
    setMotionIsPlaying(false);
  };
  const startMotionPlayback = () => {
    let timeline = motionTimeline.current;
    if (timeline.status === 'completed') timeline = resetSimulationTimeline({ timeline }).timeline;
    const result = playSimulationTimeline({ timeline, timestamp: performance.now() });
    if (result.timeline) {
      motionTimeline.current = result.timeline;
      setMotionPlayTime(result.timeline.time);
      setMotionIsPlaying(true);
    }
  };
  const pauseMotionPlayback = () => {
    const result = pauseSimulationTimeline({ timeline: motionTimeline.current, timestamp: performance.now() });
    if (result.timeline) {
      motionTimeline.current = result.timeline;
      setMotionPlayTime(result.timeline.time);
    }
    setMotionIsPlaying(false);
  };
  const seekMotionPlayback = (time) => {
    let timeline = motionTimeline.current;
    if (timeline.status === 'playing') {
      const paused = pauseSimulationTimeline({ timeline, timestamp: performance.now() });
      if (!paused.timeline) return;
      timeline = paused.timeline;
    }
    const result = seekSimulationTimeline({ timeline, time });
    if (result.timeline) {
      motionTimeline.current = result.timeline;
      setMotionPlayTime(result.timeline.time);
    }
    setMotionIsPlaying(false);
  };
  const motionResult = simulateMotion(motionInput);
  const motionEvaluation = motionResult.status === 'success' && motionResultVisible
    ? evaluateMotionPrediction({ predictedPosition: { x: Number(prediction.x), y: Number(prediction.y) }, actualPosition: motionResult.final.position, tolerance: 1 })
    : null;
  const trajectoryPoints = motionResult.status === 'success' ? motionResult.trajectory : [];
  const graphSeries = motionResult.status === 'success' ? [
    { title: 'Position · x(t) / y(t)', first: motionResult.graphs.position.map(p => ({ time: p.time, value: p.x })), second: motionResult.graphs.position.map(p => ({ time: p.time, value: p.y })), firstLabel: 'x (m)', secondLabel: 'y (m)' },
    { title: 'Vitesse · vx(t) / vy(t)', first: motionResult.graphs.velocity.map(p => ({ time: p.time, value: p.x })), second: motionResult.graphs.velocity.map(p => ({ time: p.time, value: p.y })), firstLabel: 'vx (m/s)', secondLabel: 'vy (m/s)' }
  ] : [];
  const graphCursorX = 12 + (motionPlayTime / motion.duration) * 296;

  const motionCurrent = motionResult.status === 'success'
    ? getMotionPlaybackFrame({ motionInput, timeline: { ...motionTimeline.current, time: motionPlayTime, duration: motion.duration } })
    : null;
  useEffect(() => {
    if (!motionIsPlaying) return undefined;
    let frameId;
    const tick = (timestamp) => {
      const result = advanceSimulationTimeline({ timeline: motionTimeline.current, timestamp });
      if (!result.timeline || !['playing', 'completed'].includes(result.status)) {
        setMotionIsPlaying(false);
        return;
      }
      motionTimeline.current = result.timeline;
      const frame = getMotionPlaybackFrame({ motionInput, timeline: result.timeline });
      if (frame.status === 'success') setMotionPlayTime(frame.time);
      if (result.status === 'completed') {
        setMotionIsPlaying(false);
        return;
      }
      frameId = window.requestAnimationFrame(tick);
    };
    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [motionIsPlaying, motion.duration, motion.vx, motion.vy, motion.ax, motion.ay, motion.samples]);

  const maxAbs = Math.max(10, ...trajectoryPoints.flatMap(p => [Math.abs(p.position.x), Math.abs(p.position.y)]));
  const plotPoint = p => ({ x: 24 + ((p.position.x + maxAbs) / (2 * maxAbs)) * 252, y: 176 - ((p.position.y + maxAbs) / (2 * maxAbs)) * 152 });
  const visible = useMemo(() => academies.filter((a) =>
    (selected === 'all' || a.family === selected) &&
    (a.name + ' ' + a.description).toLowerCase().includes(query.toLowerCase())
  ), [query, selected]);
  const families = ['all', ...new Set(academies.map((a) => a.family))];
  const activeExperience = activeAcademyId ? getAcademyExperience(activeAcademyId) : null;

  return <main className="shell">
    <header className="topbar"><div className="brand"><span className="brand-mark"><Sparkles size={19}/></span><span>KNOWLEDGE <b>EMPIRE</b></span></div><span className="status"><i/> FOUNDATION BUILD</span></header>
    <section className="hero">
      <div className="eyebrow">ONE LEARNING ECOSYSTEM · 16 ACADEMIES</div>
      <h1>Learn without<br/><em>boundaries.</em></h1>
      <p>Un système d’apprentissage unifié : comprendre, pratiquer, prouver, appliquer et maîtriser.</p>
      <div className="hero-stats"><div><strong>16</strong><span>Académies</span></div><div><strong>6</strong><span>Moteurs coordonnés</span></div><div><strong>5</strong><span>Piliers de maîtrise</span></div></div>
    </section>
    <section className="section"><div className="section-head"><div><div className="eyebrow">THE KNOWLEDGE MAP</div><h2>Explore your academies</h2></div><label className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher une académie…"/></label></div>
      <div className="filters">{families.map(f=><button key={f} className={selected===f?'active':''} onClick={()=>setSelected(f)}>{f==='all'?'Toutes':f}</button>)}</div>
      <div className="academy-grid">{visible.map((a,i)=><article className="academy" key={a.id}><div className="academy-top"><span className="academy-index">{String(i+1).padStart(2,'0')}</span><span className="family">{a.family}</span></div><h3>{a.name}</h3><p>{a.description}</p><button className="explore-button" onClick={() => setActiveAcademyId(a.id)} aria-label="Explorer cette académie">EXPLORER <span>↗</span></button></article>)}</div>
      {visible.length===0&&<p className="empty">Aucune académie ne correspond à cette recherche.</p>}
      {activeAcademyId === 'physique-chimie' && <section className="motion-pilot" aria-labelledby="motion-pilot-title">
        <div className="motion-heading"><div><div className="eyebrow">INTERACTIVE PHYSICS LAB · V1</div><h2 id="motion-pilot-title">Motion Pilot</h2><p>Prédire, simuler, mesurer et expliquer un mouvement 2D à accélération constante.</p></div><span className="motion-model-tag">MODÈLE CINÉMATIQUE</span></div>
        <div className="motion-layout">
          <div className="motion-controls">
            <h3>Conditions initiales</h3>
            {[
              ['vx','Vitesse initiale X','m/s',-10,10,0.5],
              ['vy','Vitesse initiale Y','m/s',-10,10,0.5],
              ['ax','Accélération X','m/s²',-5,5,0.5],
              ['ay','Accélération Y','m/s²',-5,5,0.5],
              ['duration','Durée','s',0.5,10,0.5]
            ].map(([key,label,unit,min,max,step])=><label className="motion-slider" key={key}><span>{label}<b>{motion[key]} {unit}</b></span><input type="range" min={min} max={max} step={step} value={motion[key]} onChange={e=>{const nextMotion={...motion,[key]:Number(e.target.value)};setMotion(nextMotion);setMotionResultVisible(false);resetMotionPlayback(nextMotion.duration);}} /></label>)}
            <button className="motion-reset" onClick={()=>{setMotion({vx:4,vy:6,ax:2,ay:-2,duration:3,samples:61});setPrediction({x:'21',y:'9'});setMotionResultVisible(false);resetMotionPlayback(3);}}>Réinitialiser le modèle</button>
          </div>
          <div className="motion-visual">
            <div className="motion-visual-head"><h3>Trajectoire simulée</h3><span>Position (m)</span></div>
            <svg className="motion-svg" viewBox="0 0 300 200" role="img" aria-label="Trajectoire calculée du mouvement en deux dimensions">
              <line x1="24" y1="100" x2="276" y2="100" className="motion-axis"/><line x1="150" y1="12" x2="150" y2="188" className="motion-axis"/>
              <polyline points={trajectoryPoints.map(p=>{const q=plotPoint(p);return q.x+','+q.y;}).join(' ')} className="motion-path"/>
              {motionResult.status==='success'&&<circle cx={plotPoint(motionResult.final).x} cy={plotPoint(motionResult.final).y} r="5" className="motion-endpoint"/>}
              {motionCurrent?.status==='success'&&<><line x1={plotPoint(motionCurrent.state).x} y1={plotPoint(motionCurrent.state).y} x2={plotPoint(motionCurrent.state).x+motionCurrent.state.velocity.x*2} y2={plotPoint(motionCurrent.state).y-motionCurrent.state.velocity.y*2} className="motion-velocity-vector"/><circle cx={plotPoint(motionCurrent.state).x} cy={plotPoint(motionCurrent.state).y} r="5" className="motion-playhead"/></>}
              <text x="280" y="94" className="motion-axis-label">x</text><text x="157" y="12" className="motion-axis-label">y</text>
            </svg>
            <div className="motion-graphs">
              {graphSeries.map((graph) => {
                const first = buildGraphPolyline(graph.first, { width: 320, height: 112, padding: 12 });
                const second = buildGraphPolyline(graph.second, { width: 320, height: 112, padding: 12 });
                return <article className="motion-graph" key={graph.title}>
                  <div className="motion-graph-heading"><h4>{graph.title}</h4><span><i className="graph-key graph-key-a"/> {graph.firstLabel} <i className="graph-key graph-key-b"/> {graph.secondLabel}</span></div>
                  <svg viewBox="0 0 320 112" role="img" aria-label={graph.title + ' en fonction du temps'}>
                    <line x1="12" y1="56" x2="308" y2="56" className="motion-graph-zero"/>
                    <polyline points={first.map(p => p.x + ',' + p.y).join(' ')} className="motion-graph-line-a"/>
                    <polyline points={second.map(p => p.x + ',' + p.y).join(' ')} className="motion-graph-line-b"/>
                    <line x1={graphCursorX} y1="8" x2={graphCursorX} y2="104" className="motion-graph-cursor"/>
                  </svg>
                  <div className="motion-graph-time"><span>0 s</span><b>{motionPlayTime.toFixed(2)} s</b><span>{motion.duration.toFixed(2)} s</span></div>
                </article>;
              })}
            </div>
            <div className="motion-readouts">{motionResult.status==='success'&&<><div><span>Position finale</span><b>({motionResult.final.position.x.toFixed(2)}, {motionResult.final.position.y.toFixed(2)}) m</b></div><div><span>Vitesse finale</span><b>({motionResult.final.velocity.x.toFixed(2)}, {motionResult.final.velocity.y.toFixed(2)}) m/s</b></div></>}</div>
            <div className="motion-playback"><div><span>Temps simulé</span><b>{motionPlayTime.toFixed(2)} / {motion.duration.toFixed(2)} s</b></div><input aria-label="Position temporelle de la simulation" type="range" min="0" max={motion.duration} step="0.01" value={motionPlayTime} onChange={e=>seekMotionPlayback(Number(e.target.value))}/><div className="motion-playback-actions"><button onClick={()=>{const result=resetSimulationTimeline({timeline:motionTimeline.current});if(result.timeline){motionTimeline.current=result.timeline;setMotionPlayTime(0);}setMotionIsPlaying(false);}}>Retour au début</button><button className="motion-run" onClick={()=>motionIsPlaying?pauseMotionPlayback():startMotionPlayback()}>{motionIsPlaying?'Pause':'Lecture'}</button></div></div>
            <div className="motion-prediction"><h3>1 · Ta prédiction</h3><p>Où sera l’objet à la fin de la simulation ?</p><div className="prediction-inputs"><label>X final (m)<input type="number" value={prediction.x} onChange={e=>{setPrediction(p=>({...p,x:e.target.value}));setMotionResultVisible(false);}} /></label><label>Y final (m)<input type="number" value={prediction.y} onChange={e=>{setPrediction(p=>({...p,y:e.target.value}));setMotionResultVisible(false);}} /></label></div><button className="motion-run" disabled={prediction.x.trim()===''||prediction.y.trim()===''||!Number.isFinite(Number(prediction.x))||!Number.isFinite(Number(prediction.y))} onClick={()=>setMotionResultVisible(true)}>2 · Lancer et comparer</button>
              {motionEvaluation&&<div className="motion-feedback" aria-live="polite"><b>{motionEvaluation.withinTolerance?'Prédiction dans la tolérance':'Écart à analyser'}</b><span>Erreur : {motionEvaluation.errorDistance.toFixed(3)} m · Tolérance : 1 m</span><small>Cette comparaison évalue une prédiction, pas une maîtrise durable.</small></div>}
            </div>
          </div>
        </div>
        <p className="motion-assumption">Hypothèse scientifique : accélération constante, mouvement de translation en 2D. La résistance de l’air, la rotation et les collisions ne sont pas modélisées dans cette version.</p>
      </section>}
      {activeAcademyId === 'mathematiques' && <LearnerExperience onClose={() => setActiveAcademyId(null)} />}
      {activeAcademyId === 'anglais-a' && <ListeningDetectiveExperience onClose={() => setActiveAcademyId(null)} />}
      {activeAcademyId === 'arts-plastiques' && <CompositionLabExperience onClose={() => setActiveAcademyId(null)} />}
      {activeExperience&&<section className="academy-experience" aria-live="polite">
        <div className="experience-heading"><div><div className="eyebrow">ACADEMY EXPERIENCE</div><h2>{activeExperience.academy.name}</h2></div><button className="close-experience" onClick={()=>setActiveAcademyId(null)}>Fermer</button></div>
        <div className="simulation-brief"><span className="family">SIMULATION LAB</span><h3>{activeExperience.simulation.environment}</h3><p>{activeExperience.simulation.mission}</p><p><b>Observation :</b> {activeExperience.simulation.observationMechanic}</p><p><b>Preuve attendue :</b> {activeExperience.simulation.solutionEvidence}</p></div>
        <div className="game-experience-grid">{activeExperience.games.map((game,index)=><article className="game-experience" key={game.id}><span className="academy-index">MINI-JEU 0{index+1}</span><h3>{game.title}</h3><p className="game-skill">{game.coreSkill}</p><p>{game.mechanic}</p><p><b>Objectif :</b> {game.winCondition}</p><p><b>Retour :</b> {game.feedback}</p><p><b>Progression :</b> {game.progression}</p><span className="design-status">CONCEPTION — PAS ENCORE JOUABLE</span></article>)}</div>
      </section>}
    </section>
    <section className="section dark"><div className="eyebrow">THE LEARNING LOOP</div><h2>From discovery to mastery.</h2><div className="module-grid">{modules.map(([Icon,title,desc],i)=><article className="module" key={title}><span className="module-icon"><Icon size={20}/></span><span className="module-number">0{i+1}</span><h3>{title}</h3><p>{desc}</p></article>)}</div></section>
    <section className="section"><div className="eyebrow">THE INTELLIGENCE CORE</div><h2>Six engines. One system.</h2><div className="engine-list">{engines.map(([name,desc],i)=><div className="engine" key={name}><span>0{i+1}</span><div><h3>{name}</h3><p>{desc}</p></div><span className="engine-state">FOUNDATION</span></div>)}</div></section>
    <footer><div className="brand"><span className="brand-mark"><GraduationCap size={18}/></span> KNOWLEDGE <b>EMPIRE</b></div><p>Build knowledge. Demonstrate mastery. Create beyond.</p><small>Foundation prototype · No account or personal data collected.</small></footer>
  </main>;
}