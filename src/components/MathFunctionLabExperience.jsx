import React, { useEffect, useMemo, useState } from 'react';
import {
  createFunctionLabState,
  deriveFunctionRepresentations,
  evaluateFunctionPrediction,
  mapFunctionGraphPoints,
  mapFunctionGraph
} from '../games/mathFunctionLab.js';
import {
  restoreMathFunctionLabSnapshot,
  saveMathFunctionLabSnapshot
} from '../games/mathFunctionLabPersistence.js';

export default function MathFunctionLabExperience({ onClose = () => {} }) {
  const [savedSession] = useState(() => restoreMathFunctionLabSnapshot());
  const [slope, setSlope] = useState(savedSession.slope);
  const [intercept, setIntercept] = useState(savedSession.intercept);
  const [targetX, setTargetX] = useState(savedSession.targetX);
  const [prediction, setPrediction] = useState(savedSession.prediction);
  const [hintUsed, setHintUsed] = useState(savedSession.hintUsed);
  const [result, setResult] = useState(null);
  const state = useMemo(() => createFunctionLabState({ slope, intercept, targetX }), [slope, intercept, targetX]);
  const view = useMemo(() => deriveFunctionRepresentations(state), [state]);
  const graph = mapFunctionGraph(view.graphPoints);
  const graphCoordinates = graph.points;
  const points = graphCoordinates.map(point => `${point.x},${point.y}`).join(' ');
  const targetPoint = graphCoordinates[view.graphPoints.findIndex(point => point.x === targetX)];
  const zeroPoint = graph.origin;

  useEffect(() => {
    saveMathFunctionLabSnapshot({ slope, intercept, targetX, prediction, hintUsed });
  }, [slope, intercept, targetX, prediction, hintUsed]);

  const resetAttempt = () => { setPrediction(''); setHintUsed(false); setResult(null); };
  const submit = event => {
    event.preventDefault();
    if (prediction.trim() === '') return;
    setResult(evaluateFunctionPrediction({ state, prediction: Number(prediction), hintUsed }));
  };

  return (
    <section className="math-function-lab" aria-labelledby="math-function-lab-title">
      <header className="math-function-lab-heading">
        <div><span className="eyebrow">MATHEMATIQUES · FUNCTION LAB</span><h2 id="math-function-lab-title">Function Lab — Le laboratoire des fonctions</h2><p>Manipule les paramètres, relie les représentations et prédis avant de vérifier.</p></div>
        <button type="button" className="close-experience" onClick={onClose}>Fermer</button>
      </header>
      <div className="math-function-lab-mission"><b>MISSION 01 · Décrypter une droite</b><span>Construis le modèle, prédis la valeur cible et justifie le rôle de chaque paramètre.</span></div>
      <div className="math-function-lab-controls">
        <label>Coefficient directeur a <strong>{slope}</strong><input aria-label="Coefficient directeur a" type="range" min="-5" max="5" step="1" value={slope} onChange={event => { setSlope(Number(event.target.value)); resetAttempt(); }}/></label>
        <label>Ordonnée à l’origine b <strong>{intercept}</strong><input aria-label="Ordonnée à l’origine b" type="range" min="-8" max="8" step="1" value={intercept} onChange={event => { setIntercept(Number(event.target.value)); resetAttempt(); }}/></label>
        <label>Valeur cible x <strong>{targetX}</strong><input aria-label="Valeur cible x" type="range" min="-4" max="4" step="1" value={targetX} onChange={event => { setTargetX(Number(event.target.value)); resetAttempt(); }}/></label>
      </div>
      <div className="math-function-lab-representations">
        <article className="math-function-lab-card"><span className="family">ÉQUATION</span><strong className="math-function-equation">{view.equation}</strong><p>Une même règle relie chaque valeur de x à sa valeur de y.</p></article>
        <article className="math-function-lab-card"><span className="family">GRAPHIQUE</span><svg viewBox="0 0 390 150" role="img" aria-label="Graphique de la fonction affine avec axes et droite"><line x1={zeroPoint.x} y1="8" x2={zeroPoint.x} y2="140" stroke="#8994a4"/><line x1="10" y1={zeroPoint.y} x2="380" y2={zeroPoint.y} stroke="#8994a4"/><polyline points={points} fill="none" stroke="#e0bd78" strokeWidth="3" strokeLinejoin="round"/><circle cx={targetPoint.x} cy={targetPoint.y} r="5" fill="#a8c5db"/><text x="370" y="142" fill="#aeb8c4" fontSize="10">x</text><text x="25" y="14" fill="#aeb8c4" fontSize="10">y</text></svg><p>Le point marqué correspond à x = {targetX}.</p></article>
        <article className="math-function-lab-card"><span className="family">TABLE DE VALEURS</span><table><thead><tr><th>x</th><th>y</th></tr></thead><tbody>{view.table.map(row=><tr key={row.x}><td>{row.x}</td><td>{row.y}</td></tr>)}</tbody></table></article>
      </div>
      <form className="math-function-lab-challenge" onSubmit={submit}>
        <div><span className="family">DÉFI · PRÉDICTION</span><h3>Quelle est la valeur de y lorsque x = {targetX} ?</h3><p>Écris ton résultat avant de consulter le retour.</p></div>
        <label>Ta prédiction<input aria-label="Ta prédiction" type="number" step="any" value={prediction} onChange={event => setPrediction(event.target.value)} required placeholder="Valeur de y"/></label>
        <button type="button" className="source-intelligence-reset" onClick={()=>setHintUsed(true)} disabled={hintUsed}>{hintUsed ? 'Indice consulté' : 'Obtenir un indice'}</button>
        {hintUsed && <p className="math-function-hint" role="status">Indice : calcule d’abord a × x, puis ajoute b. Le coefficient directeur n’est pas le résultat final.</p>}
        <button type="submit" className="source-intelligence-submit">Vérifier ma prédiction</button>
      </form>
      {result && <section className="math-function-result" aria-live="polite"><span className="family">{result.status === 'correct' ? 'PRÉDICTION CORRECTE' : 'À REVOIR'}</span><h3>{result.status === 'correct' ? 'Bien raisonné !' : 'Reprenons le raisonnement.'}</h3><p>{result.feedback.message}</p><small>{result.evidence.independent ? 'Tentative sans aide déclarée.' : 'Tentative assistée ou non correcte : elle ne compte pas comme preuve indépendante.'}</small><button type="button" className="source-intelligence-reset" onClick={resetAttempt}>Nouveau défi</button></section>}
      <footer className="math-function-lab-footer"><span>PROGRESSION · 01 / 04 — Fonctions affines</span><span>La réussite d’un défi ne suffit pas à certifier une maîtrise durable.</span></footer>
    </section>
  );
}
