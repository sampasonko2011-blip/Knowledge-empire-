import { useEffect, useMemo, useState } from 'react';
import {
  createMapNarratorSession,
  setMapNarratorLayer,
  selectMapNarratorCell,
  setMapNarratorRelation,
  recordMapNarratorHint,
  evaluateMapNarratorAttempt,
  getMapNarratorScaffold
} from '../games/mapNarrator.js';
import { restoreMapNarratorSession, saveMapNarratorSession, resetMapNarratorSession } from '../games/mapNarratorPersistence.js';

const COLORS = Object.freeze({ heat:['#d9f0e7','#f2d68e','#eaa06d','#cf6458','#923d45'], canopy:['#f3dfb4','#c9d98c','#8bbd82','#4d9878','#286b5b'] });
const LAYER_LABELS = Object.freeze({ heat:'Surface heat index', canopy:'Tree canopy cover' });

export default function MapNarratorExperience({ onClose = () => {} }) {
  const scenario = useMemo(() => ({ id:'northport-heat-island', rows:4, columns:4, cells:[
    {id:'A1',row:0,column:0,heatIndex:5,canopyPercent:8},{id:'B1',row:0,column:1,heatIndex:5,canopyPercent:6},{id:'C1',row:0,column:2,heatIndex:3,canopyPercent:24},{id:'D1',row:0,column:3,heatIndex:2,canopyPercent:38},
    {id:'A2',row:1,column:0,heatIndex:4,canopyPercent:10},{id:'B2',row:1,column:1,heatIndex:4,canopyPercent:14},{id:'C2',row:1,column:2,heatIndex:3,canopyPercent:22},{id:'D2',row:1,column:3,heatIndex:2,canopyPercent:35},
    {id:'A3',row:2,column:0,heatIndex:4,canopyPercent:12},{id:'B3',row:2,column:1,heatIndex:3,canopyPercent:18},{id:'C3',row:2,column:2,heatIndex:2,canopyPercent:30},{id:'D3',row:2,column:3,heatIndex:2,canopyPercent:34},
    {id:'A4',row:3,column:0,heatIndex:3,canopyPercent:20},{id:'B4',row:3,column:1,heatIndex:3,canopyPercent:21},{id:'C4',row:3,column:2,heatIndex:2,canopyPercent:32},{id:'D4',row:3,column:3,heatIndex:1,canopyPercent:42}
  ]}),[]);
  const [restored] = useState(() => restoreMapNarratorSession());
  const [session,setSession]=useState(()=>restored.session.scenarioId===scenario.id?restored.session:createMapNarratorSession({scenarioId:scenario.id}).session);
  const [explanation,setExplanation]=useState(()=>restored.session.scenarioId===scenario.id?restored.explanation:'');
  const [result,setResult]=useState(null);
  const scaffold=getMapNarratorScaffold({independentSuccesses:session.independentSuccesses});
  useEffect(()=>{saveMapNarratorSession({session,explanation});},[session,explanation]);
  const chooseCell=id=>{const next=selectMapNarratorCell(session,id);if(next.status==='ready'){setSession(next.session);setResult(null)}};
  const setLayer=layer=>{const next=setMapNarratorLayer(session,layer);if(next.status==='ready')setSession(next.session)};
  const relationFor=(first,second)=>{
    const dx=second.column-first.column,dy=second.row-first.row;
    if(dx>0&&dy===0)return 'east_of';if(dx<0&&dy===0)return 'west_of';if(dy<0&&dx===0)return 'north_of';if(dy>0&&dx===0)return 'south_of';return 'diagonal_from';
  };
  const updateRelation=relation=>{const next=setMapNarratorRelation(session,relation);if(next.status==='ready'){setSession(next.session);setResult(null)}};
  const submit=()=>{const evaluated=evaluateMapNarratorAttempt({session,explanation});if(evaluated.nextSession)setSession(evaluated.nextSession);setResult(evaluated)};
  const reset=()=>{resetMapNarratorSession();setSession(createMapNarratorSession({scenarioId:scenario.id}).session);setExplanation('');setResult(null)};
  const first=scenario.cells.find(cell=>cell.id===session.selectedCells[0]);
  const second=scenario.cells.find(cell=>cell.id===session.selectedCells[1]);
  const expected=first&&second?relationFor(first,second):null;
  const hint=()=>{const next=recordMapNarratorHint(session);setSession(next.session);setResult(null)};
  const displayValue=cell=>session.activeLayer==='heat'?cell.heatIndex:cell.canopyPercent+'%';
  const colorFor=cell=>session.activeLayer==='heat'?COLORS.heat[Math.max(0,cell.heatIndex-1)]:COLORS.canopy[Math.min(4,Math.floor(cell.canopyPercent/10))];
  return <section className="map-narrator" aria-labelledby="map-narrator-title">
    <header className="map-narrator-heading"><div><span className="eyebrow">HG ANGLAIS · CARTOGRAPHY & SPATIAL REASONING</span><h2 id="map-narrator-title">Map Narrator</h2><p>Read a map, compare spatial patterns and explain your findings in precise geographical English.</p></div><button type="button" className="close-experience" onClick={onClose}>Close</button></header>
    <div className="map-narrator-brief"><b>FIELD MISSION · NORTHPORT</b><p>Fictional city and fictional data. Investigate the relationship between surface heat and tree canopy. This is a practice dataset, not a real neighbourhood or a climate forecast.</p><strong>Which two areas show the strongest combination of high heat and low tree cover?</strong></div>
    <div className="map-narrator-grid">
      <div className="map-narrator-panel">
        <div className="map-narrator-panel-title"><div><b>01 · Layer explorer</b><small>Switch map layers and select two cells to compare.</small></div><span>{session.selectedCells.length}/2 SELECTED</span></div>
        <div className="map-narrator-layer-tabs" role="group" aria-label="Map layer">{Object.entries(LAYER_LABELS).map(([id,label])=><button key={id} type="button" className={session.activeLayer===id?'active':''} aria-pressed={session.activeLayer===id} onClick={()=>setLayer(id)}>{label}</button>)}</div>
        <div className="map-narrator-map" role="group" aria-label={LAYER_LABELS[session.activeLayer]+' map of Northport'}>
          {scenario.cells.map(cell=><button type="button" key={cell.id} className={'map-narrator-cell '+(session.selectedCells.includes(cell.id)?'selected':'')} style={{background:colorFor(cell)}} aria-pressed={session.selectedCells.includes(cell.id)} aria-label={'Cell '+cell.id+', '+LAYER_LABELS[session.activeLayer]+' '+displayValue(cell)} onClick={()=>chooseCell(cell.id)}><b>{cell.id}</b><span>{displayValue(cell)}</span></button>)}
        </div>
        <div className="map-narrator-legend"><span>LOW</span><div className="map-narrator-legend-bar" style={{background:'linear-gradient(90deg,'+COLORS[session.activeLayer].join(',')+')'}}/><span>HIGH</span></div>
        <p className="map-narrator-footnote">Rows run north to south. Columns run west to east. The heat index is an invented 1–5 scale; canopy is shown as a percentage.</p>
      </div>
      <div className="map-narrator-panel">
        <div className="map-narrator-panel-title"><div><b>02 · Compare and explain</b><small>Use map evidence and accurate spatial language.</small></div></div>
        <div className="map-narrator-selection"><b>Selected cells</b><span>{session.selectedCells.length?session.selectedCells.join(' & '):'Choose two cells on the map'}</span></div>
        <label className="map-narrator-label">Spatial relationship<select value={session.relation||''} onChange={e=>updateRelation(e.target.value)}><option value="" disabled>Choose a relationship</option><option value="north_of">Second cell is north of first</option><option value="south_of">Second cell is south of first</option><option value="east_of">Second cell is east of first</option><option value="west_of">Second cell is west of first</option><option value="same_location">Same location</option></select></label>
        {first&&second&&<div className="map-narrator-data"><div><small>{first.id} · heat / canopy</small><b>{first.heatIndex}/5 · {first.canopyPercent}%</b></div><div><small>{second.id} · heat / canopy</small><b>{second.heatIndex}/5 · {second.canopyPercent}%</b></div></div>}
        <label className="map-narrator-label">Your geographical explanation in English<textarea value={explanation} onChange={e=>{setExplanation(e.target.value);setResult(null)}} maxLength={600} placeholder="Cell B1 is east of cell A1. Both cells have a heat index of 5. Tree canopy is 6% in B1 and 8% in A1. This suggests..." /></label>
        {scaffold.hintVisible&&<div className="map-narrator-hint"><b>Scaffold · {scaffold.level.replace('_',' ')}</b><p>{scaffold.level==='orientation'?'Read the legend first. Find cells with high heat values and low canopy percentages.':scaffold.level==='sentence_frame'?'Try: “Cell ___ is ___ of cell ___. The map shows ___, while…”':'Use exact values, a spatial connector and one comparison across both map layers.'}</p></div>}
        <div className="map-narrator-actions"><button type="button" className="primary" disabled={session.selectedCells.length!==2||!session.relation||!explanation.trim()} onClick={submit}>Evaluate explanation</button><button type="button" onClick={hint}>Show hint</button><button type="button" onClick={reset}>Reset</button></div>
        {result&&<div className="map-narrator-result" role="status" aria-live="polite"><b>{result.status==='complete'?'Evidence linked — good work':'Revise your map explanation'}</b><span>{result.score.met}/4 reasoning criteria observed · {result.attemptMode==='assisted_practice'?'Assisted practice':'Unassisted practice'} · mastery not assessed</span>{result.feedback.map((item,index)=><p key={index}>{item}</p>)}</div>}
      </div>
    </div>
    <footer className="map-narrator-footer"><span>FICTIONAL PRACTICE DATA · NO REAL RESIDENT DATA</span><span>Map reading · spatial language · evidence-based explanation</span></footer>
  </section>;
}
