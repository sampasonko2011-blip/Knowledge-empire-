import { useMemo, useState } from 'react';
import { orchestrateAiTutorMission } from '../engines/aiTutorMissionOrchestrator.js';
import {
  createCompositionBoard,
  selectCompositionItem,
  moveCompositionItem,
  resizeCompositionItem,
  evaluateCompositionBoard,
  resetCompositionBoard
} from '../games/compositionLab.js';
import { restoreCompositionBoard, saveCompositionBoard, resetCompositionBoardSave } from '../games/compositionLabPersistence.js';

const context = Object.freeze({
  academyId: 'arts-plastiques',
  conceptId: 'visual-hierarchy',
  learningObjective: 'Compose a visual hierarchy using focal scale, spatial balance and caption placement.',
  activityType: 'practice'
});

export default function CompositionLabExperience({ onClose = () => {}, learnerState = {} }) {
  const mission = useMemo(() => orchestrateAiTutorMission({
    context,
    learnerState: {
      attemptCount: Number.isInteger(learnerState.attemptCount) ? learnerState.attemptCount : 0,
      errorHistory: Array.isArray(learnerState.errorHistory) ? learnerState.errorHistory : [],
      cognitiveProfile: learnerState.cognitiveProfile ?? {}
    },
    assessmentMode: 'supported',
    request: 'help'
  }), [learnerState]);
  const [board, setBoard] = useState(() => restoreCompositionBoard());
  const [evaluation, setEvaluation] = useState(null);

  if (mission.status !== 'ready' || mission.mission?.gameId !== 'arts-plastiques-composition-lab') {
    return <section className="composition-lab" role="status">
      <h2>Composition Lab</h2>
      <p>Le tuteur n'a pas trouvé de mission compatible. Aucun autre jeu n'a été substitué.</p>
      <button type="button" onClick={onClose}>Fermer</button>
    </section>;
  }

  const selected = board.items.find(item => item.id === board.selectedId);
  const change = updater => {
    setBoard(current => {
      const next = updater(current);
      saveCompositionBoard(next);
      return next;
    });
    setEvaluation(null);
  };
  const result = evaluation ?? null;

  return <section className="composition-lab" aria-labelledby="composition-lab-title">
    <div className="composition-lab-heading">
      <div><div className="eyebrow">ARTS PLASTIQUES · AI TUTOR MISSION</div><h2 id="composition-lab-title">Composition Lab</h2><p>Construis une hiérarchie visuelle lisible. Fais du visuel principal le point d'entrée, puis guide le regard.</p></div>
      <button className="close-experience" type="button" onClick={onClose}>Fermer</button>
    </div>
    <div className="composition-lab-tutor" aria-live="polite"><b>Mission sélectionnée par le tuteur :</b> {mission.intervention.mode} · {mission.intervention.nextAction}. Données d'apprentissage : {learnerState.errorHistory?.length ? 'historique fourni' : 'insuffisantes pour diagnostiquer des difficultés'}.</div>
    <div className="composition-lab-layout">
      <div className="composition-lab-canvas" aria-label="Plateau de composition">
        <div className="composition-lab-grid" aria-hidden="true"/>
        {board.items.map(item => <button key={item.id} type="button"
          className={`composition-item composition-${item.role}${board.selectedId === item.id ? ' is-selected' : ''}`}
          style={{ left: `${item.x * 20 + 4}%`, top: `${item.y * 23 + 4}%`, width: `${item.scale * 17}%`, height: `${item.scale * 15}%` }}
          onClick={() => change(current => selectCompositionItem(current, item.id))}
          aria-pressed={board.selectedId === item.id}
          aria-label={`Sélectionner ${item.label}`}>
          {item.role === 'focal' ? <span className="composition-art-mark">◈</span> : item.role === 'support' ? <span className="composition-support-mark">✳</span> : <span className="composition-caption-mark">LUMIÈRE / FORME / ESPACE</span>}
          <small>{item.label}</small>
        </button>)}
      </div>
      <aside className="composition-lab-controls">
        <span className="academy-index">ÉLÉMENT SÉLECTIONNÉ</span>
        <h3>{selected?.label}</h3>
        <p>Position : colonne {selected.x + 1}, rangée {selected.y + 1} · Échelle {selected.scale}/3</p>
        <div className="composition-control-group"><b>Déplacer</b><div className="composition-arrows">
          <button type="button" onClick={() => change(current => moveCompositionItem(current, 'up'))} aria-label="Déplacer vers le haut">↑</button>
          <button type="button" onClick={() => change(current => moveCompositionItem(current, 'left'))} aria-label="Déplacer vers la gauche">←</button>
          <button type="button" onClick={() => change(current => moveCompositionItem(current, 'down'))} aria-label="Déplacer vers le bas">↓</button>
          <button type="button" onClick={() => change(current => moveCompositionItem(current, 'right'))} aria-label="Déplacer vers la droite">→</button>
        </div></div>
        <div className="composition-control-group"><b>Échelle</b><div className="composition-scale">
          <button type="button" onClick={() => change(current => resizeCompositionItem(current, -1))} aria-label="Réduire">−</button>
          <span>{selected.scale}/3</span>
          <button type="button" onClick={() => change(current => resizeCompositionItem(current, 1))} aria-label="Agrandir">+</button>
        </div></div>
        <div className="composition-control-actions">
          <button type="button" className="listening-detective-primary" onClick={() => setEvaluation(evaluateCompositionBoard(board))}>Évaluer la composition</button>
          <button type="button" className="listening-detective-secondary" onClick={() => {resetCompositionBoardSave();setBoard(resetCompositionBoard());setEvaluation(null);}}>Réinitialiser</button>
        </div>
      </aside>
    </div>
    {result && <div className="composition-lab-feedback" role="status">
      <div className="composition-result-score">{result.score}<small>/100</small></div>
      <div><h3>{result.complete ? 'Hiérarchie réussie' : 'Une nouvelle itération'}</h3><p>{result.summary}</p>
        {result.feedback.map(item => <p key={item.code}>• {item.message}</p>)}
      </div>
    </div>}
    <p className="listening-detective-disclosure">Atelier de pratique guidée · Score de composition uniquement · Aucune preuve de maîtrise ni évaluation indépendante.</p>
  </section>;
}
