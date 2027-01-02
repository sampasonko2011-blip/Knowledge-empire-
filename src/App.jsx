import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, BrainCircuit, FlaskConical, Gamepad2, GraduationCap, Search, ShieldCheck, Sparkles, Target } from 'lucide-react';
import { academies } from './data/academies.js';
import { getAcademyExperience, hasPlayableAcademyExperience } from './engines/gameDesignRegistry.js';
import { simulateMotion, evaluateMotionPrediction } from './engines/motionPilotEngine.js';
import { createSimulationTimeline, playSimulationTimeline, advanceSimulationTimeline, pauseSimulationTimeline, seekSimulationTimeline, resetSimulationTimeline } from './engines/simulationTimeline.js';
import { getMotionPlaybackFrame } from './engines/motionPilotPlayback.js';
import { buildGraphPolyline } from './engines/motionGraphGeometry.js';
const MathFunctionLabExperience = lazy(() => import('./components/MathFunctionLabExperience.jsx'));
const ListeningDetectiveExperience = lazy(() => import('./components/ListeningDetectiveExperience.jsx'));
const CompositionLabExperience = lazy(() => import('./components/CompositionLabExperience.jsx'));
const MotionPilotExperience = lazy(() => import('./components/MotionPilotExperience.jsx'));
const MarketEquilibriumExperience = lazy(() => import('./components/MarketEquilibriumExperience.jsx'));
const HardwareDiagnosticExperience = lazy(() => import('./components/HardwareDiagnosticExperience.jsx'));
const InstitutionMapperExperience = lazy(() => import('./components/InstitutionMapperExperience.jsx'));
const ConversationRouteExperience = lazy(() => import('./components/ConversationRouteExperience.jsx'));
const SourceIntelligenceExperience = lazy(() => import('./components/SourceIntelligenceExperience.jsx'));
const TimeArchitectExperience = lazy(() => import('./components/TimeArchitectExperience.jsx'));
const MapNarratorExperience = lazy(() => import('./components/MapNarratorExperience.jsx'));
const EcosystemBalanceExperience = lazy(() => import('./components/EcosystemBalanceExperience.jsx'));
const RhythmEngineExperience = lazy(() => import('./components/RhythmEngineExperience.jsx'));
const FlagshipCampaignExperience = lazy(() => import('./components/FlagshipCampaignExperience.jsx'));
const PrototypeForgeExperience = lazy(() => import('./components/PrototypeForgeExperience.jsx'));
const DailyQuestPanel = lazy(() => import('./components/DailyQuestPanel.jsx'));
const MasteryTreeSpace = lazy(() => import('./components/MasteryTreeSpace.jsx'));
const LessonsSpace = lazy(() => import('./components/LessonsSpace.jsx'));
const RevisionSpace = lazy(() => import('./components/RevisionSpace.jsx'));
const DynamicSkillRegistrySpace = lazy(() => import('./components/DynamicSkillRegistrySpace.jsx'));
const TutorSpace = lazy(() => import('./components/TutorSpace.jsx'));
const CognitiveSpace = lazy(() => import('./components/CognitiveSpace.jsx'));
import { buildCognitiveProfile } from './engines/cognitiveProfileEngine.js';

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
  const [cognitiveObservations, setCognitiveObservations] = useState([]);
  const [learningEvidence] = useState([]);
  const cognitiveProfile = useMemo(() => buildCognitiveProfile(cognitiveObservations), [cognitiveObservations]);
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
  const activeAcademyHasPlayableExperience = activeAcademyId ? hasPlayableAcademyExperience(activeAcademyId) : false;

  return <main className="shell">
    <header className="topbar"><div className="brand"><span className="brand-mark"><Sparkles size={19}/></span><span>KNOWLEDGE <b>EMPIRE</b></span></div><span className="status"><i/> FOUNDATION BUILD</span></header>
    <section className="hero">
      <div className="eyebrow">ONE LEARNING ECOSYSTEM · 16 ACADEMIES</div>
      <h1>Learn without<br/><em>boundaries.</em></h1>
      <p>Un système d’apprentissage unifié : comprendre, pratiquer, prouver, appliquer et maîtriser.</p>
      <div className="hero-stats"><div><strong>16</strong><span>Académies</span></div><div><strong>6</strong><span>Moteurs coordonnés</span></div><div><strong>5</strong><span>Piliers de maîtrise</span></div></div>
    </section>
    <Suspense fallback={<div className="learner-space-loading" role="status" aria-live="polite">Loading learning space…</div>}>
      <section className="section"><DailyQuestPanel /></section>
      <section className="section"><MasteryTreeSpace /></section>
      <section className="section"><LessonsSpace cognitiveProfile={cognitiveProfile} learningEvidence={learningEvidence} /></section>
      <section className="section"><RevisionSpace /></section>
      <section className="section"><DynamicSkillRegistrySpace /></section>
      <section className="section"><TutorSpace observations={cognitiveObservations} /></section>
      <section className="section"><CognitiveSpace observations={cognitiveObservations} onObservationsChange={setCognitiveObservations} /></section>
    </Suspense>
    <section className="section"><div className="section-head"><div><div className="eyebrow">THE KNOWLEDGE MAP</div><h2>Explore your academies</h2></div><label className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher une académie…"/></label></div>
      <div className="filters">{families.map(f=><button key={f} className={selected===f?'active':''} onClick={()=>setSelected(f)}>{f==='all'?'Toutes':f}</button>)}</div>
      <div className="academy-grid">{visible.map((a,i)=><article className="academy" key={a.id}><div className="academy-top"><span className="academy-index">{String(i+1).padStart(2,'0')}</span><span className="family">{a.family}</span></div><h3>{a.name}</h3><p>{a.description}</p><button className="explore-button" onClick={() => setActiveAcademyId(a.id)} aria-label="Explorer cette académie">EXPLORER <span>↗</span></button></article>)}</div>
      {visible.length===0&&<p className="empty">Aucune académie ne correspond à cette recherche.</p>}
      <Suspense fallback={<div className="academy-experience-loading" role="status" aria-live="polite">Loading academy experience…</div>}>
        {activeAcademyId === 'physique-chimie' && <MotionPilotExperience onClose={() => setActiveAcademyId(null)} />}
        {activeAcademyId === 'mathematiques' && <MathFunctionLabExperience onClose={() => setActiveAcademyId(null)} />}
        {activeAcademyId === 'anglais-a' && <ListeningDetectiveExperience onClose={() => setActiveAcademyId(null)} />}
        {activeAcademyId === 'arts-plastiques' && <CompositionLabExperience onClose={() => setActiveAcademyId(null)} />}
        {activeAcademyId === 'economie' && <MarketEquilibriumExperience onClose={() => setActiveAcademyId(null)} />}
        {activeAcademyId === 'informatique' && <HardwareDiagnosticExperience onClose={() => setActiveAcademyId(null)} />}
        {activeAcademyId === 'civics' && <InstitutionMapperExperience onClose={() => setActiveAcademyId(null)} />}
        {activeAcademyId === 'espagnol' && <ConversationRouteExperience onClose={() => setActiveAcademyId(null)} />}
        {activeAcademyId === 'geopolitics-ir' && <SourceIntelligenceExperience onClose={() => setActiveAcademyId(null)} />}
        {activeAcademyId === 'histoire-geographie' && <TimeArchitectExperience onClose={() => setActiveAcademyId(null)} />}
        {activeAcademyId === 'hg-anglais' && <MapNarratorExperience onClose={() => setActiveAcademyId(null)} />}
        {activeAcademyId === 'svt' && <EcosystemBalanceExperience onClose={() => setActiveAcademyId(null)} />}
        {activeAcademyId === 'musique' && <RhythmEngineExperience onClose={() => setActiveAcademyId(null)} />}
        {activeAcademyId === 'technologie' && <PrototypeForgeExperience onClose={() => setActiveAcademyId(null)} />}
        {['maths-anglais', 'voltaire'].includes(activeAcademyId) && <FlagshipCampaignExperience academyId={activeAcademyId} onClose={() => setActiveAcademyId(null)} />}
      </Suspense>
      {activeExperience&&!activeAcademyHasPlayableExperience&&<section className="academy-experience" aria-live="polite">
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