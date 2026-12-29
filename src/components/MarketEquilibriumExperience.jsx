import { useEffect, useMemo, useState } from 'react';
import { orchestrateAiTutorMission } from '../engines/aiTutorMissionOrchestrator.js';
import { getMarketEquilibriumScenario, evaluateMarketPrediction } from '../games/marketEquilibrium.js';
import { restoreMarketEquilibriumSnapshot, createMarketEquilibriumSnapshot, saveMarketEquilibriumSnapshot, clearMarketEquilibriumSnapshot } from '../games/marketEquilibriumPersistence.js';

const context = Object.freeze({
  academyId: 'economie',
  conceptId: 'supply-demand-equilibrium',
  learningObjective: 'Predict how demand and supply shifts change equilibrium price and quantity.',
  activityType: 'practice'
});

const SCENARIOS = ['demand-surge', 'supply-disruption', 'demand-contraction'];

export default function MarketEquilibriumExperience({ onClose = () => {}, learnerState = {} }) {
  const mission = useMemo(() => orchestrateAiTutorMission({
    context,
    learnerState,
    assessmentMode: 'supported',
    request: 'help'
  }), [learnerState]);
  const [initialSnapshot] = useState(() => restoreMarketEquilibriumSnapshot());
  const [scenarioId, setScenarioId] = useState(initialSnapshot.scenarioId);
  const [price, setPrice] = useState(initialSnapshot.predictedPrice);
  const [quantity, setQuantity] = useState(initialSnapshot.predictedQuantity);
  const [result, setResult] = useState(null);
  useEffect(() => {
    saveMarketEquilibriumSnapshot(createMarketEquilibriumSnapshot({ scenarioId, predictedPrice: price, predictedQuantity: quantity }));
  }, [scenarioId, price, quantity]);
  const scenario = getMarketEquilibriumScenario(scenarioId);

  if (mission.status !== 'ready' || mission.mission?.gameId !== 'economie-market-equilibrium') {
    return <section className="market-equilibrium" role="status"><h2>Market Equilibrium indisponible</h2><p>Le tuteur n’a pas trouvé de mission compatible. Aucun jeu de remplacement n’a été lancé.</p><button type="button" onClick={onClose}>Fermer</button></section>;
  }

  const selectScenario = id => {
    setScenarioId(id);
    setPrice('');
    setQuantity('');
    setResult(null);
  };
  const resetSession = () => {
    clearMarketEquilibriumSnapshot();
    setScenarioId(SCENARIOS[0]);
    setPrice('');
    setQuantity('');
    setResult(null);
  };
  const evaluate = () => {
    setResult(evaluateMarketPrediction({ scenarioId, predictedPrice: price, predictedQuantity: quantity }));
  };

  return <section className="market-equilibrium" aria-labelledby="market-equilibrium-title">
    <div className="market-equilibrium-heading">
      <div><div className="eyebrow">ÉCONOMIE · AI TUTOR MARKET SIMULATOR</div><h2 id="market-equilibrium-title">Market Equilibrium</h2><p>Lis le choc économique, prédis les déplacements de l’équilibre, puis confronte ton raisonnement au modèle.</p></div>
      <div><button type="button" className="close-experience" onClick={resetSession}>Réinitialiser</button> <button type="button" className="close-experience" onClick={onClose}>Fermer</button></div>
    </div>
    <div className="composition-lab-tutor"><b>Mission choisie par le tuteur :</b> {mission.intervention.mode} · {mission.intervention.nextAction}. Pratique guidée : aucune maîtrise ni preuve indépendante attribuée.</div>
    <div className="market-equilibrium-scenarios" aria-label="Choisir un choc économique">
      {SCENARIOS.map(id => {
        const item = getMarketEquilibriumScenario(id);
        return <button type="button" key={id} aria-pressed={scenarioId === id} onClick={() => selectScenario(id)}>{item.title}</button>;
      })}
    </div>
    <div className="market-equilibrium-board">
      <article className="market-equilibrium-brief"><span className="academy-index">SITUATION ÉCONOMIQUE</span><h3>{scenario.title}</h3><p>{scenario.context}</p><p className="market-equilibrium-hint">Avant de lancer le modèle : qu’arrive-t-il au prix et à la quantité d’équilibre ?</p></article>
      <article className="market-equilibrium-model"><span className="academy-index">MODÈLE LINÉAIRE · CETERIS PARIBUS</span>
        <div className="market-equilibrium-values"><div><span>Équilibre initial</span><b>P {scenario.baseline.price.toFixed(1)}</b><small>Q {scenario.baseline.quantity.toFixed(1)}</small></div><div><span>Nouvel équilibre</span><b>P {scenario.outcome.price.toFixed(1)}</b><small>Q {scenario.outcome.quantity.toFixed(1)}</small></div></div>
        <p>{scenario.assumptions.join(' ')}</p>
      </article>
    </div>
    <div className="market-equilibrium-prediction"><h3>Ta prédiction</h3><p>Par rapport à l’équilibre initial, le prix et la quantité vont-ils monter, baisser ou rester stables ?</p>
      <div className="market-equilibrium-fields">
        <label>Prix<select value={price} onChange={e => {setPrice(e.target.value);setResult(null);}}><option value="">Choisir…</option><option value="up">Augmente</option><option value="down">Diminue</option><option value="unchanged">Stable</option></select></label>
        <label>Quantité<select value={quantity} onChange={e => {setQuantity(e.target.value);setResult(null);}}><option value="">Choisir…</option><option value="up">Augmente</option><option value="down">Diminue</option><option value="unchanged">Stable</option></select></label>
      </div>
      <button type="button" className="listening-detective-primary" disabled={!price || !quantity} onClick={evaluate}>Comparer au modèle</button>
    </div>
    {result && <div className="market-equilibrium-feedback" role="status" aria-live="polite"><strong>{result.score}/100 · {result.score === 100 ? 'Prévision cohérente' : 'Raisonnement à revoir'}</strong><p>{result.explanation}</p>{result.feedback.map(item => <p key={item.dimension}>• {item.explanation}</p>)}<small>Score de prédiction sur ce scénario uniquement · maîtrise non évaluée.</small></div>}
    <p className="listening-detective-disclosure">Modèle pédagogique stylisé à courbes linéaires. Il n’est pas une prévision de marché réel. Les résultats ne certifient pas une maîtrise durable.</p>
  </section>;
}
