import { useEffect, useMemo, useRef, useState } from 'react';
import { orchestrateAiTutorMission } from '../engines/aiTutorMissionOrchestrator.js';
import { generateSimulationMission } from '../engines/simulationMissionEngine.js';
import { simulateMotion, evaluateMotionPrediction } from '../engines/motionPilotEngine.js';
import { createSimulationTimeline, playSimulationTimeline, advanceSimulationTimeline, pauseSimulationTimeline, seekSimulationTimeline, resetSimulationTimeline } from '../engines/simulationTimeline.js';
import { getMotionPlaybackFrame } from '../engines/motionPilotPlayback.js';
import { buildGraphPolyline } from '../engines/motionGraphGeometry.js';
import { restoreMotionPilotSnapshot, saveMotionPilotSnapshot, clearMotionPilotSnapshot } from '../engines/motionPilotPersistence.js';

const context = Object.freeze({
  academyId: 'physique-chimie',
  conceptId: 'kinematics',
  learningObjective: 'Predict and explain two-dimensional motion under constant acceleration.',
  activityType: 'simulation'
});

const DEFAULT_MOTION = Object.freeze({ vx: 4, vy: 6, ax: 2, ay: -2, duration: 3, samples: 61 });

export default function MotionPilotExperience({ onClose = () => {}, learnerState = {} }) {
  const mission = useMemo(() => orchestrateAiTutorMission({
    context,
    learnerState: {
      ...learnerState,
      masteredPrerequisites: Array.isArray(learnerState.masteredPrerequisites) ? learnerState.masteredPrerequisites : [],
      hintLevel: Number.isInteger(learnerState.hintLevel) ? learnerState.hintLevel : 0
    },
    assessmentMode: 'supported',
    request: 'help'
  }), [learnerState]);
  const [savedSession] = useState(() => restoreMotionPilotSnapshot());
  const [motion, setMotion] = useState(() => ({ ...DEFAULT_MOTION, ...savedSession.motion }));
  const [prediction, setPrediction] = useState(() => ({ ...savedSession.prediction }));
  const [resultVisible, setResultVisible] = useState(false);
  const [playTime, setPlayTime] = useState(savedSession.playTime);
  const [isPlaying, setIsPlaying] = useState(false);
  const [preparationCompleted, setPreparationCompleted] = useState(savedSession.preparationCompleted);
  const timeline = useRef(createSimulationTimeline({ duration: savedSession.motion.duration, initialTime: savedSession.playTime }));
  const generatedMission = useMemo(() => generateSimulationMission({
    academyId: 'physique-chimie',
    conceptId: 'kinematics',
    missionType: 'guided_exploration',
    learnerProfile: {
      masteredPrerequisites: Array.isArray(learnerState.masteredPrerequisites)
        ? learnerState.masteredPrerequisites : [],
      hintLevel: Number.isInteger(learnerState.hintLevel) ? learnerState.hintLevel : 0
    }
  }), [learnerState.masteredPrerequisites, learnerState.hintLevel]);

  useEffect(() => {
    if (!isPlaying) {
      saveMotionPilotSnapshot({
        motion: { vx: motion.vx, vy: motion.vy, ax: motion.ax, ay: motion.ay, duration: motion.duration },
        prediction,
        playTime,
        preparationCompleted
      });
    }
  }, [motion, prediction, playTime, preparationCompleted, isPlaying]);

  const motionInput = {
    position: { x: 0, y: 0 },
    velocity: { x: motion.vx, y: motion.vy },
    acceleration: { x: motion.ax, y: motion.ay },
    duration: motion.duration,
    samples: motion.samples
  };
  const simulation = simulateMotion(motionInput);
  const evaluation = simulation.status === 'success' && resultVisible
    ? evaluateMotionPrediction({
      predictedPosition: { x: Number(prediction.x), y: Number(prediction.y) },
      actualPosition: simulation.final.position,
      tolerance: 1
    })
    : null;
  const graphs = simulation.status === 'success' ? [
    { title: 'Position · x(t) / y(t)', first: simulation.graphs.position.map(p => ({ time: p.time, value: p.x })), second: simulation.graphs.position.map(p => ({ time: p.time, value: p.y })), firstLabel: 'x (m)', secondLabel: 'y (m)' },
    { title: 'Vitesse · vx(t) / vy(t)', first: simulation.graphs.velocity.map(p => ({ time: p.time, value: p.x })), second: simulation.graphs.velocity.map(p => ({ time: p.time, value: p.y })), firstLabel: 'vx (m/s)', secondLabel: 'vy (m/s)' }
  ] : [];
  const maxAbs = Math.max(10, ...simulation.trajectory.flatMap(p => [Math.abs(p.position.x), Math.abs(p.position.y)]));
  const plotPoint = p => ({ x: 24 + ((p.position.x + maxAbs) / (2 * maxAbs)) * 252, y: 176 - ((p.position.y + maxAbs) / (2 * maxAbs)) * 152 });
  const currentFrame = simulation.status === 'success'
    ? getMotionPlaybackFrame({ motionInput, timeline: { ...timeline.current, time: playTime, duration: motion.duration } })
    : null;
  const graphCursorX = 12 + (playTime / motion.duration) * 296;

  const resetTimeline = (duration = motion.duration) => {
    timeline.current = createSimulationTimeline({ duration });
    setPlayTime(0);
    setIsPlaying(false);
  };
  const startPlayback = () => {
    let current = timeline.current;
    if (current.status === 'completed') current = resetSimulationTimeline({ timeline: current }).timeline;
    const result = playSimulationTimeline({ timeline: current, timestamp: performance.now() });
    if (result.timeline) {
      timeline.current = result.timeline;
      setPlayTime(result.timeline.time);
      setIsPlaying(true);
    }
  };
  const pausePlayback = () => {
    const result = pauseSimulationTimeline({ timeline: timeline.current, timestamp: performance.now() });
    if (result.timeline) {
      timeline.current = result.timeline;
      setPlayTime(result.timeline.time);
    }
    setIsPlaying(false);
  };
  const seekPlayback = time => {
    let current = timeline.current;
    if (current.status === 'playing') {
      const paused = pauseSimulationTimeline({ timeline: current, timestamp: performance.now() });
      if (!paused.timeline) return;
      current = paused.timeline;
    }
    const result = seekSimulationTimeline({ timeline: current, time });
    if (result.timeline) {
      timeline.current = result.timeline;
      setPlayTime(result.timeline.time);
    }
    setIsPlaying(false);
  };

  useEffect(() => {
    if (!isPlaying) return undefined;
    let frameId;
    const tick = timestamp => {
      const result = advanceSimulationTimeline({ timeline: timeline.current, timestamp });
      if (!result.timeline || !['playing', 'completed'].includes(result.status)) {
        setIsPlaying(false);
        return;
      }
      timeline.current = result.timeline;
      const frame = getMotionPlaybackFrame({ motionInput, timeline: result.timeline });
      if (frame.status === 'success') setPlayTime(frame.time);
      if (result.status === 'completed') {
        setIsPlaying(false);
        return;
      }
      frameId = window.requestAnimationFrame(tick);
    };
    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying, motion.duration, motion.vx, motion.vy, motion.ax, motion.ay]);

  if (mission.status !== 'ready' || mission.mission?.gameId !== 'physique-chimie-motion-pilot') {
    return <section className="motion-pilot" role="status"><h2>Motion Pilot indisponible</h2><p>Le tuteur n’a pas confirmé de mission compatible. Aucun autre jeu n’a été substitué.</p><button type="button" onClick={onClose}>Fermer</button></section>;
  }
  if (mission.mission.preparationOnly && !preparationCompleted) {
    const tasks = mission.mission.activity.tasks ?? [];
    return <section className="motion-pilot motion-preparation" aria-labelledby="motion-prep-title">
      <div className="motion-heading"><div><div className="eyebrow">PHYSIQUE-CHIMIE · MISSION DE PRÉPARATION</div><h2 id="motion-prep-title">Avant le décollage</h2><p>Le tuteur n'a pas reçu de preuve que les prérequis vecteurs et vitesse sont acquis. Cette étape prépare la simulation sans les déclarer maîtrisés.</p></div><button type="button" className="close-experience" onClick={onClose}>Fermer</button></div>
      <div className="motion-preparation-list">{tasks.map((task,index)=><article key={index}><span>0{index+1}</span><p>{task}</p></article>)}</div>
      <div className="motion-preparation-note"><b>Frontière pédagogique</b><p>Terminer cette préparation autorise uniquement une exploration accompagnée. Cela ne valide ni la maîtrise des vecteurs, ni celle de la vitesse, et ne produit aucune preuve indépendante.</p></div>
      <button type="button" className="motion-run" onClick={()=>setPreparationCompleted(true)}>Commencer l'exploration accompagnée</button>
    </section>;
  }

  const updateMotion = (key, value) => {
    const next = { ...motion, [key]: value };
    setMotion(next);
    setResultVisible(false);
    resetTimeline(next.duration);
  };

  return <section className="motion-pilot" aria-labelledby="motion-pilot-title">
    <div className="motion-heading"><div><div className="eyebrow">PHYSIQUE-CHIMIE · AI TUTOR SIMULATION</div><h2 id="motion-pilot-title">Motion Pilot</h2><p>Prédire, simuler, mesurer et expliquer un mouvement 2D à accélération constante.</p></div><div><span className="motion-model-tag">MODÈLE CINÉMATIQUE</span><button type="button" className="close-experience" onClick={onClose}>Fermer</button></div></div>
    <div className="composition-lab-tutor"><b>Mission sélectionnée par le tuteur :</b> {mission.intervention.mode} · {mission.intervention.nextAction}. {generatedMission.status === 'prerequisites_missing' ? 'Prérequis à vérifier avant une mission avancée : ' + generatedMission.missingPrerequisites.join(', ') + '.' : generatedMission.status === 'generated' ? 'Mission guidée générée par le moteur de simulation.' : 'Le moteur de mission ne confirme pas encore les prérequis.'}</div>
    <div className="motion-layout">
      <div className="motion-controls"><h3>Conditions initiales</h3>
        {[
          ['vx','Vitesse initiale X','m/s',-10,10,0.5],
          ['vy','Vitesse initiale Y','m/s',-10,10,0.5],
          ['ax','Accélération X','m/s²',-5,5,0.5],
          ['ay','Accélération Y','m/s²',-5,5,0.5],
          ['duration','Durée','s',0.5,10,0.5]
        ].map(([key,label,unit,min,max,step])=><label className="motion-slider" key={key}><span>{label}<b>{motion[key]} {unit}</b></span><input type="range" min={min} max={max} step={step} value={motion[key]} onChange={e=>updateMotion(key,Number(e.target.value))}/></label>)}
        <button className="motion-reset" type="button" onClick={()=>{clearMotionPilotSnapshot();setMotion({ ...DEFAULT_MOTION });setPrediction({x:'21',y:'9'});setPreparationCompleted(false);setResultVisible(false);resetTimeline(DEFAULT_MOTION.duration);}}>Réinitialiser le modèle</button>
      </div>
      <div className="motion-visual">
        <div className="motion-visual-head"><h3>Trajectoire simulée</h3><span>Position (m)</span></div>
        <svg className="motion-svg" viewBox="0 0 300 200" role="img" aria-label="Trajectoire calculée du mouvement en deux dimensions">
          <line x1="24" y1="100" x2="276" y2="100" className="motion-axis"/><line x1="150" y1="12" x2="150" y2="188" className="motion-axis"/>
          <polyline points={simulation.trajectory.map(p=>{const q=plotPoint(p);return q.x+','+q.y;}).join(' ')} className="motion-path"/>
          {simulation.status==='success'&&<circle cx={plotPoint(simulation.final).x} cy={plotPoint(simulation.final).y} r="5" className="motion-endpoint"/>}
          {currentFrame?.status==='success'&&<><line x1={plotPoint(currentFrame.state).x} y1={plotPoint(currentFrame.state).y} x2={plotPoint(currentFrame.state).x+currentFrame.state.velocity.x*2} y2={plotPoint(currentFrame.state).y-currentFrame.state.velocity.y*2} className="motion-velocity-vector"/><circle cx={plotPoint(currentFrame.state).x} cy={plotPoint(currentFrame.state).y} r="5" className="motion-playhead"/></>}
          <text x="280" y="94" className="motion-axis-label">x</text><text x="157" y="12" className="motion-axis-label">y</text>
        </svg>
        <div className="motion-graphs">{graphs.map(graph=>{const first=buildGraphPolyline(graph.first,{width:320,height:112,padding:12});const second=buildGraphPolyline(graph.second,{width:320,height:112,padding:12});return <article className="motion-graph" key={graph.title}><div className="motion-graph-heading"><h4>{graph.title}</h4><span>{graph.firstLabel} · {graph.secondLabel}</span></div><svg viewBox="0 0 320 112" role="img" aria-label={graph.title+' en fonction du temps'}><line x1="12" y1="56" x2="308" y2="56" className="motion-graph-zero"/><polyline points={first.map(p=>p.x+','+p.y).join(' ')} className="motion-graph-line-a"/><polyline points={second.map(p=>p.x+','+p.y).join(' ')} className="motion-graph-line-b"/><line x1={graphCursorX} y1="8" x2={graphCursorX} y2="104" className="motion-graph-cursor"/></svg><div className="motion-graph-time"><span>0 s</span><b>{playTime.toFixed(2)} s</b><span>{motion.duration.toFixed(2)} s</span></div></article>})}</div>
        <div className="motion-readouts"><div><span>Position finale</span><b>({simulation.final.position.x.toFixed(2)}, {simulation.final.position.y.toFixed(2)}) m</b></div><div><span>Vitesse finale</span><b>({simulation.final.velocity.x.toFixed(2)}, {simulation.final.velocity.y.toFixed(2)}) m/s</b></div></div>
        <div className="motion-playback"><div><span>Temps simulé</span><b>{playTime.toFixed(2)} / {motion.duration.toFixed(2)} s</b></div><input aria-label="Position temporelle de la simulation" type="range" min="0" max={motion.duration} step="0.01" value={playTime} onChange={e=>seekPlayback(Number(e.target.value))}/><div className="motion-playback-actions"><button type="button" onClick={()=>{const result=resetSimulationTimeline({timeline:timeline.current});if(result.timeline){timeline.current=result.timeline;setPlayTime(0)}setIsPlaying(false)}}>Retour au début</button><button type="button" className="motion-run" onClick={()=>isPlaying?pausePlayback():startPlayback()}>{isPlaying?'Pause':'Lecture'}</button></div></div>
        <div className="motion-prediction"><h3>1 · Ta prédiction</h3><p>Où sera l’objet à la fin de la simulation ?</p><div className="prediction-inputs"><label>X final (m)<input type="number" value={prediction.x} onChange={e=>{setPrediction(p=>({...p,x:e.target.value}));setResultVisible(false)}}/></label><label>Y final (m)<input type="number" value={prediction.y} onChange={e=>{setPrediction(p=>({...p,y:e.target.value}));setResultVisible(false)}}/></label></div><button type="button" className="motion-run" disabled={prediction.x.trim()===''||prediction.y.trim()===''||!Number.isFinite(Number(prediction.x))||!Number.isFinite(Number(prediction.y))} onClick={()=>setResultVisible(true)}>2 · Lancer et comparer</button>
          {evaluation&&<div className="motion-feedback" aria-live="polite"><b>{evaluation.withinTolerance?'Prédiction dans la tolérance':'Écart à analyser'}</b><span>Erreur : {evaluation.errorDistance.toFixed(3)} m · Tolérance : 1 m</span><small>Cette comparaison évalue une prédiction, pas une maîtrise durable.</small></div>}
        </div>
      </div>
    </div>
    <p className="motion-assumption">Hypothèse : accélération constante, translation 2D. Résistance de l’air, rotation et collisions ne sont pas modélisées. La simulation n'est pas une qualification professionnelle ni une preuve de maîtrise durable.</p>
  </section>;
}
