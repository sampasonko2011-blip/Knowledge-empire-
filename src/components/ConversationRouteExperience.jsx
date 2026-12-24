import { useMemo, useState } from 'react';
import { evaluateConversationTurn, getConversationScaffold, listConversationRouteScenarios } from '../games/conversationRoute.js';

export default function ConversationRouteExperience({ onClose = () => {} }) {
  const scenarios = useMemo(() => listConversationRouteScenarios(), []);
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState('');
  const [result, setResult] = useState(null);
  const [successes, setSuccesses] = useState(0);
  const scenario = scenarios[scenarioIndex];
  const scaffold = getConversationScaffold({ consecutiveSuccesses: successes, lastOutcome: result?.communicativeOutcome ?? 'none' });

  const chooseScenario = (index) => {
    setScenarioIndex(index);
    setSelectedOption('');
    setResult(null);
  };
  const submit = () => {
    if (!selectedOption) return;
    const evaluated = evaluateConversationTurn({ scenarioId: scenario.id, optionId: selectedOption });
    setResult(evaluated);
    setSuccesses(current => evaluated.communicativeOutcome === 'success' ? current + 1 : 0);
  };
  const reset = () => {
    setScenarioIndex(0);
    setSelectedOption('');
    setResult(null);
    setSuccesses(0);
  };

  return <section className="conversation-route" aria-labelledby="conversation-route-title">
    <div className="conversation-route-heading">
      <div><span className="eyebrow">ESPAGNOL · MISSION DE COMMUNICATION</span><h2 id="conversation-route-title">Conversation Route</h2><p>Chaque réponse influence la suite de l’échange. Comprends, choisis ton registre et fais avancer la conversation.</p></div>
      <button className="close-experience" onClick={onClose}>Fermer</button>
    </div>
    <div className="conversation-route-progress" aria-label={`Scénario ${scenarioIndex+1} sur ${scenarios.length}`}>
      <span>SCÉNARIO {String(scenarioIndex+1).padStart(2,'0')} / {scenarios.length}</span>
      <div>{scenarios.map((item,index)=><button key={item.id} aria-label={`Ouvrir le scénario ${index+1}: ${item.title}`} aria-pressed={index===scenarioIndex} onClick={()=>chooseScenario(index)} />)}</div>
    </div>
    <div className="conversation-route-scene">
      <span className="family">{scenario.communicativeGoal}</span>
      <h3>{scenario.title}</h3>
      <p>{scenario.setting}</p>
      {scaffold.hintVisible && <aside className="conversation-route-hint"><b>Aide progressive</b><br/>{scenario.hint}</aside>}
    </div>
    <div className="conversation-route-options" role="group" aria-label="Choisir une réponse en espagnol">
      {scenario.options.map(option=><label key={option.id} className={selectedOption===option.id?'is-selected':''}>
        <input type="radio" name="conversation-route-answer" value={option.id} checked={selectedOption===option.id} onChange={()=>{setSelectedOption(option.id);setResult(null);}} />
        <span><b>{option.text}</b><small>Réponse possible</small></span>
      </label>)}
    </div>
    <div className="conversation-route-actions">
      <button onClick={submit} disabled={!selectedOption}>Envoyer ma réponse</button>
      <button className="secondary" onClick={reset}>Recommencer</button>
    </div>
    {result && <div className="conversation-route-feedback" aria-live="polite">
      <strong>{result.communicativeOutcome==='success'?'Échange réussi':result.communicativeOutcome==='partial'?'Échange partiel':'Réponse non reconnue'}</strong>
      <p>{result.feedback}</p>
      <div className="conversation-route-dimensions"><span>Sens : <b>{result.dimensions.meaning}</b></span><span>Grammaire : <b>{result.dimensions.grammar}</b></span><span>Registre : <b>{result.dimensions.register}</b></span></div>
      <p className="conversation-route-next"><b>Suite de la conversation :</b> {result.nextTurn}</p>
      <small>Entraînement uniquement · aucune maîtrise certifiée par cette activité.</small>
    </div>}
    <div className="conversation-route-footer"><span>Aides : {scaffold.level}</span><span>Réussites consécutives : {successes}</span><span>Preuve : pratique uniquement</span></div>
  </section>;
}
