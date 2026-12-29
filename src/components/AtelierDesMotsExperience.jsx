import { useMemo, useState } from 'react';
import { getFlagshipExperience, evaluateVoltaireMission } from '../games/flagshipAcademyGames.js';

const game=getFlagshipExperience('voltaire');

export default function AtelierDesMotsExperience({onClose=()=>{}}){
 const [missionIndex,setMissionIndex]=useState(0);
 const [edits,setEdits]=useState({});
 const [result,setResult]=useState(null);
 const [hint,setHint]=useState(false);
 const mission=game.missions[missionIndex];
 const complete=mission.edits.every(edit=>edits[edit.id]);
 const reset=()=>{setEdits({});setResult(null);setHint(false);};
 const submit=()=>setResult(evaluateVoltaireMission({missionId:mission.id,edits}));
 const percentage=useMemo(()=>result?.score??0,[result]);
 return <section className="atelier-des-mots game-world" aria-labelledby="atelier-des-mots-title">
  <div className="game-world-backdrop" aria-hidden="true"><span/><span/><span/></div>
  <header className="game-world-header">
   <div><span className="game-world-kicker">KNOWLEDGE EMPIRE · VOLTAIRE</span><h2 id="atelier-des-mots-title">{game.title}</h2><p>{game.subtitle}</p></div>
   <button type="button" className="game-world-exit" onClick={onClose}>Quitter l’atelier</button>
  </header>
  <div className="game-world-hud"><span>CAMPAGNE <b>01 / 03</b></span><span>ÉPREUVE <b>{missionIndex+1} / 03</b></span><span>ÉDITION <b>{result?.correct?'VALIDÉE':'EN COURS'}</b></span></div>
  <div className="game-world-map">{game.missions.map((item,index)=><button key={item.id} type="button" className={index===missionIndex?'current':index<missionIndex?'visited':''} aria-current={index===missionIndex?'step':undefined} onClick={()=>{setMissionIndex(index);reset();}}><span>0{index+1}</span><b>{item.zone}</b><small>{item.title}</small></button>)}</div>
  <article className="game-mission-panel editorial-panel">
   <div className="game-mission-top"><span>{mission.zone}</span><span>MANUSCRIT · {missionIndex+1}/3</span></div>
   <h3>{mission.title}</h3><p className="game-story">{mission.story}</p>
   <div className="game-objective"><span>CONSIGNE ÉDITORIALE</span><p>{mission.prompt}</p></div>
   <section className="editorial-manuscript">
    <div className="editorial-manuscript-bar"><span>MANUSCRIT ORIGINAL</span><span>MODE RÉVISION</span></div>
    {mission.edits.map((edit,index)=><fieldset className="editorial-edit" key={edit.id}>
      <legend><span>0{index+1}</span> {edit.label}</legend>
      <div className="game-choice-grid">{edit.options.map(option=><button type="button" key={option} className={edits[edit.id]===option?'chosen':''} aria-pressed={edits[edit.id]===option} onClick={()=>{setEdits(old=>({...old,[edit.id]:option}));setResult(null);}}>{option}</button>)}</div>
    </fieldset>)}
   </section>
   <div className="game-mission-actions"><button type="button" className="game-primary" disabled={!complete} onClick={submit}>Soumettre la révision <span>↗</span></button><button type="button" className="game-secondary" onClick={()=>setHint(value=>!value)}>{hint?'Masquer l’indice':'Demander un indice'}</button></div>
   {hint&&<div className="game-clue" role="status"><b>INDICE DU RÉDACTEUR</b><p>{mission.hint}</p></div>}
   {result&&<div className={`game-result ${result.correct?'success':'retry'}`} role="status" aria-live="polite">
    <div className="game-result-score"><span>{result.correct?'MANUSCRIT VALIDÉ':'CORRECTIONS NÉCESSAIRES'}</span><strong>{percentage}%</strong></div>
    {result.feedback.map(item=><div className="editorial-feedback" key={item.id}><b>{item.passed?'✓':'↻'} {mission.edits.find(edit=>edit.id===item.id).label}</b><p>{item.explanation}</p></div>)}
    {result.correct&&<div className="game-unlock"><b>DISTINCTION · {mission.reward}</b><p>{mission.success}</p></div>}
    {!result.correct&&<button type="button" className="game-secondary" onClick={reset}>Reprendre les corrections</button>}
    {result.correct&&missionIndex<game.missions.length-1&&<button type="button" className="game-primary" onClick={()=>{setMissionIndex(value=>value+1);reset();}}>Manuscrit suivant →</button>}
    {result.correct&&missionIndex===game.missions.length-1&&<p className="game-campaign-finish">ATELIER ACHEVÉ · Les trois manuscrits sont prêts à être publiés.</p>}
   </div>}
  </article>
  <footer className="game-world-footer">Atelier formatif · aucun crédit de maîtrise académique · progression locale à cette session.</footer>
 </section>;
}
