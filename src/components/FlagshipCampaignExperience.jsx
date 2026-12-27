import { useMemo, useState } from 'react';
import { getFlagshipExperience, evaluateMathsEnglishMission, evaluateVoltaireMission } from '../games/flagshipAcademyGames.js';

const normalize=value=>typeof value==='string'?value.normalize('NFKC').trim().toLocaleLowerCase('fr'):'';
export function createFlagshipCampaignState(academyId){
 const game=getFlagshipExperience(academyId);
 return game?{academyId,gameId:game.id,missionIndex:0,completedMissionIds:[],stars:0,attempts:0}:null;
}
export function submitFlagshipMission(state,attempt){
 if(!state||!getFlagshipExperience(state.academyId))return {status:'invalid_state',state};
 const game=getFlagshipExperience(state.academyId),mission=game.missions[state.missionIndex];
 if(!mission)return {status:'campaign_complete',state};
 const result=state.academyId==='maths-anglais'
  ?evaluateMathsEnglishMission({missionId:mission.id,...attempt})
  :evaluateVoltaireMission({missionId:mission.id,...attempt});
 if(result.status!=='evaluated')return {status:'invalid_attempt',state,result};
 const completed=result.correct;
 const already=state.completedMissionIds.includes(mission.id);
 const nextState={
  ...state,
  attempts:state.attempts+1,
  stars:state.stars+(completed&&!already?(result.stars??Math.round(result.score/100*3)):0),
  completedMissionIds:completed&&!already?[...state.completedMissionIds,mission.id]:state.completedMissionIds,
  missionIndex:completed?Math.min(state.missionIndex+1,game.missions.length):state.missionIndex
 };
 return {status:completed?'mission_complete':'retry',state:nextState,result,campaignComplete:nextState.completedMissionIds.length===game.missions.length};
}

export default function FlagshipCampaignExperience({academyId,onClose=()=>{}}){
 const game=useMemo(()=>getFlagshipExperience(academyId),[academyId]);
 const [state,setState]=useState(()=>createFlagshipCampaignState(academyId));
 const [answers,setAnswers]=useState({});
 const [result,setResult]=useState(null);
 const [hint,setHint]=useState(false);
 if(!game||!state)return <section role="status">Experience unavailable.</section>;
 const mission=game.missions[state.missionIndex];
 if(!mission)return <section className="game-world"><h2>Campaign complete</h2><p>All missions have been completed.</p><button type="button" onClick={onClose}>Close</button></section>;
 const isFrench=academyId==='voltaire';
 const ready=isFrench?mission.edits.every(edit=>answers[edit.id]):Boolean(answers.modelId&&answers.answer?.trim()&&answers.explanationId);
 const submit=()=>{
  const outcome=submitFlagshipMission(state,answers);
  setState(outcome.state);
  setResult(outcome);
 };
 const choose=(key,value)=>{setAnswers(old=>({...old,[key]:value}));setResult(null);};
 const reset=()=>{setAnswers({});setResult(null);setHint(false);};
 const next=()=>{reset();};
 return <section className={`game-world flagship-campaign ${isFrench?'atelier-des-mots':'equation-expedition'}`} aria-labelledby="flagship-title">
  <div className="game-world-backdrop" aria-hidden="true"><span/><span/><span/></div>
  <header className="game-world-header"><div><span className="game-world-kicker">KNOWLEDGE EMPIRE · {isFrench?'VOLTAIRE':'MATHS ENGLISH'}</span><h2 id="flagship-title">{game.title}</h2><p>{game.subtitle}</p></div><button type="button" className="game-world-exit" onClick={onClose}>Quitter</button></header>
  <div className="game-world-hud"><span>MISSION <b>{state.missionIndex+1} / {game.missions.length}</b></span><span>ÉTOILES <b>{state.stars} / {game.missions.length*3}</b></span><span>ESSAIS <b>{state.attempts}</b></span></div>
  <div className="game-world-map">{game.missions.map((item,index)=><div key={item.id} className={index===state.missionIndex?'current':state.completedMissionIds.includes(item.id)?'visited':'locked'}><span>0{index+1}</span><b>{item.zone}</b><small>{item.title}</small></div>)}</div>
  <article className="game-mission-panel">
   <div className="game-mission-top"><span>{mission.zone}</span><span>CHAPTER {state.missionIndex+1}</span></div><h3>{mission.title}</h3><p className="game-story">{mission.story}</p><div className="game-objective"><span>{isFrench?'MISSION ÉDITORIALE':'MISSION BRIEF'}</span><p>{mission.prompt}</p></div>
   {isFrench?<section className="editorial-manuscript"><div className="editorial-manuscript-bar"><span>MANUSCRIT À CORRIGER</span><span>ÉDITION EN COURS</span></div>{mission.edits.map((edit,index)=><fieldset className="editorial-edit" key={edit.id}><legend><span>0{index+1}</span> {edit.label}</legend><div className="game-choice-grid">{edit.options.map(option=><button type="button" key={option} className={answers[edit.id]===option?'chosen':''} aria-pressed={answers[edit.id]===option} onClick={()=>choose(edit.id,option)}>{option}</button>)}</div></fieldset>)}</section>
   :<><section className="game-stage"><div className="game-stage-heading"><span>01 · BUILD THE MODEL</span><small>Choose the relationship that fits</small></div><div className="game-choice-grid">{mission.modelOptions.map(option=><button type="button" key={option.id} className={answers.modelId===option.id?'chosen':''} aria-pressed={answers.modelId===option.id} onClick={()=>choose('modelId',option.id)}><strong>{option.label}</strong></button>)}</div></section><section className="game-stage"><div className="game-stage-heading"><span>02 · CALCULATE</span></div><label className="game-answer-label">Your result<input inputMode="decimal" value={answers.answer??''} onChange={event=>choose('answer',event.target.value)} placeholder="Enter your result"/></label></section><section className="game-stage"><div className="game-stage-heading"><span>03 · EXPLAIN IN ENGLISH</span></div><div className="game-choice-grid">{mission.explanationOptions.map(option=><button type="button" key={option.id} className={answers.explanationId===option.id?'chosen':''} aria-pressed={answers.explanationId===option.id} onClick={()=>choose('explanationId',option.id)}>{option.label}</button>)}</div></section></>}
   <div className="game-mission-actions"><button type="button" className="game-primary" disabled={!ready} onClick={submit}>{isFrench?'Évaluer le manuscrit':'Analyser la mission'} ↗</button><button type="button" className="game-secondary" onClick={()=>setHint(v=>!v)}>{hint?'Masquer l’indice':'Indice'}</button></div>
   {hint&&<div className="game-clue" role="status"><b>{isFrench?'INDICE':'FIELD CLUE'}</b><p>{mission.hint}</p></div>}
   {result&&<div className={`game-result ${result.status==='mission_complete'?'success':'retry'}`} role="status" aria-live="polite"><div className="game-result-score"><span>{result.status==='mission_complete'?'MISSION VALIDÉE':'À REVOIR'}</span><strong>{isFrench?result.result.score+'%':result.result.stars+'/3 étoiles'}</strong></div>{result.result.feedback.map((item,index)=><p key={index}>{typeof item==='string'?item:item.explanation}</p>)}{result.status==='mission_complete'&&<div className="game-unlock"><b>{mission.reward}</b><p>{mission.success}</p></div>}{result.status==='retry'&&<button type="button" className="game-secondary" onClick={reset}>Revoir mes choix</button>}{result.status==='mission_complete'&&result.campaignComplete&&<p className="game-campaign-finish">CAMPAGNE TERMINÉE · Tous les chapitres sont validés.</p>}</div>}
   {result?.status==='mission_complete'&&!result.campaignComplete&&<button type="button" className="game-primary" onClick={()=>{reset();}}>Chapitre suivant →</button>}
  </article>
  <footer className="game-world-footer">Campagne formative · aucun crédit de maîtrise académique · progression locale à cette session.</footer>
 </section>;
}
