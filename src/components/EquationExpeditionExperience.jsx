import { useMemo, useState } from 'react';
import { getFlagshipExperience, evaluateMathsEnglishMission } from '../games/flagshipAcademyGames.js';

const game=getFlagshipExperience('maths-anglais');

export default function EquationExpeditionExperience({onClose=()=>{}}){
 const [missionIndex,setMissionIndex]=useState(0);
 const [modelId,setModelId]=useState('');
 const [answer,setAnswer]=useState('');
 const [explanationId,setExplanationId]=useState('');
 const [result,setResult]=useState(null);
 const [hint,setHint]=useState(false);
 const mission=game.missions[missionIndex];
 const completed=Boolean(result?.correct);
 const reset=()=>{setModelId('');setAnswer('');setExplanationId('');setResult(null);setHint(false);};
 const submit=()=>setResult(evaluateMathsEnglishMission({missionId:mission.id,modelId,answer,explanationId}));
 const totalStars=useMemo(()=>result?.correct?result.stars:0,[result]);
 return <section className="equation-expedition game-world" aria-labelledby="equation-expedition-title">
  <div className="game-world-backdrop" aria-hidden="true"><span/><span/><span/></div>
  <header className="game-world-header">
   <div><span className="game-world-kicker">KNOWLEDGE EMPIRE · MATHS ENGLISH</span><h2 id="equation-expedition-title">{game.title}</h2><p>{game.subtitle}</p></div>
   <button type="button" className="game-world-exit" onClick={onClose}>Exit mission</button>
  </header>
  <div className="game-world-hud"><span>CAMPAIGN <b>01 / 03</b></span><span>MISSION <b>{String(missionIndex+1).padStart(2,'0')} / 03</b></span><span>STARS <b>{totalStars} / 3</b></span></div>
  <div className="game-world-map">{game.missions.map((item,index)=><button key={item.id} type="button" className={index===missionIndex?'current':index<missionIndex?'visited':''} aria-current={index===missionIndex?'step':undefined} onClick={()=>{setMissionIndex(index);reset();}}><span>{String(index+1).padStart(2,'0')}</span><b>{item.zone}</b><small>{item.title}</small></button>)}</div>
  <article className="game-mission-panel">
   <div className="game-mission-top"><span>{mission.zone}</span><span>FIELD BRIEF · {missionIndex+1}/3</span></div>
   <h3>{mission.title}</h3><p className="game-story">{mission.story}</p>
   <div className="game-objective"><span>YOUR OBJECTIVE</span><p>{mission.prompt}</p></div>
   <section className="game-stage">
    <div className="game-stage-heading"><span>01 · BUILD THE MODEL</span><small>Choose the relationship that fits the brief</small></div>
    <div className="game-choice-grid">{mission.modelOptions.map(option=><button type="button" key={option.id} className={modelId===option.id?'chosen':''} aria-pressed={modelId===option.id} onClick={()=>{setModelId(option.id);setResult(null);}}><strong>{option.label}</strong></button>)}</div>
   </section>
   <section className="game-stage">
    <div className="game-stage-heading"><span>02 · CALCULATE</span><small>Enter your numerical result</small></div>
    <label className="game-answer-label">Your answer<input inputMode="decimal" value={answer} onChange={event=>{setAnswer(event.target.value);setResult(null);}} placeholder="Enter the value"/></label>
   </section>
   <section className="game-stage">
    <div className="game-stage-heading"><span>03 · EXPLAIN IN ENGLISH</span><small>Show the reasoning behind your model</small></div>
    <div className="game-choice-grid">{mission.explanationOptions.map(option=><button type="button" key={option.id} className={explanationId===option.id?'chosen':''} aria-pressed={explanationId===option.id} onClick={()=>{setExplanationId(option.id);setResult(null);}}>{option.label}</button>)}</div>
   </section>
   <div className="game-mission-actions"><button type="button" className="game-primary" disabled={!modelId||!answer.trim()||!explanationId} onClick={submit}>Run mission analysis <span>↗</span></button><button type="button" className="game-secondary" onClick={()=>setHint(value=>!value)}>{hint?'Hide clue':'Request a clue'}</button></div>
   {hint&&<div className="game-clue" role="status"><b>FIELD CLUE</b><p>{mission.hint}</p></div>}
   {result&&<div className={`game-result ${result.correct?'success':'retry'}`} role="status" aria-live="polite">
    <div className="game-result-score"><span>{result.correct?'MISSION COMPLETE':'MISSION NEEDS REVISION'}</span><strong>{result.stars} / 3 stars</strong></div>
    {result.feedback.map((line,index)=><p key={index}>{line}</p>)}
    {completed&&<div className="game-unlock"><b>UNLOCKED · {mission.reward}</b><p>{mission.success}</p></div>}
    {!completed&&<button type="button" className="game-secondary" onClick={reset}>Revise your solution</button>}
    {completed&&missionIndex<game.missions.length-1&&<button type="button" className="game-primary" onClick={()=>{setMissionIndex(value=>value+1);reset();}}>Next mission →</button>}
    {completed&&missionIndex===game.missions.length-1&&<p className="game-campaign-finish">CAMPAIGN CLEARED · All three investigation zones completed.</p>}
   </div>}
  </article>
  <footer className="game-world-footer">Formative campaign · no academic mastery credit · progress is local to this session.</footer>
 </section>;
}
