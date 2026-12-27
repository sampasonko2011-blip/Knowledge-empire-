import { useMemo, useState } from 'react';
import { listAcademyChallengeGames, getAcademyChallenge, evaluateAcademyChallenge } from '../games/academyChallengeGames.js';

export default function AcademyChallengeExperience({ academyId, academyName, onClose = () => {} }) {
  const games = useMemo(() => listAcademyChallengeGames(academyId), [academyId]);
  const [gameIndex, setGameIndex] = useState(0);
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null);
  const game = games[gameIndex] ?? null;
  const challenge = game ? getAcademyChallenge(academyId, game.id, challengeIndex) : null;
  const chooseGame = index => { setGameIndex(index); setChallengeIndex(0); setAnswer(''); setResult(null); };
  const next = () => { setChallengeIndex(index => (index + 1) % game.challenges.length); setAnswer(''); setResult(null); };
  if (!game || !challenge) return <section className="academy-challenge" role="status"><h2>Expérience indisponible</h2><p>Aucun défi jouable n'est enregistré pour cette académie.</p><button type="button" onClick={onClose}>Fermer</button></section>;
  return <section className="academy-challenge" aria-labelledby="academy-challenge-title">
    <header className="academy-challenge-heading">
      <div><div className="eyebrow">{academyName} · ATELIER INTERACTIF</div><h2 id="academy-challenge-title">{game.title}</h2><p>{game.mechanic}</p></div>
      <button type="button" className="close-experience" onClick={onClose}>Fermer</button>
    </header>
    <nav className="academy-challenge-games" aria-label="Choisir un mini-jeu">
      {games.map((item,index)=><button type="button" key={item.id} aria-pressed={gameIndex===index} className={gameIndex===index?'active':''} onClick={()=>chooseGame(index)}>{item.title}</button>)}
    </nav>
    <div className="academy-challenge-card">
      <div className="academy-challenge-meta">DÉFI {challengeIndex+1} / {game.challenges.length} · {game.skill}</div>
      <h3>{challenge.prompt}</h3>
      <div className="academy-challenge-options" role="group" aria-label="Réponses possibles">
        {challenge.options.map(option=><button type="button" key={option} aria-pressed={answer===option} className={answer===option?'selected':''} onClick={()=>{setAnswer(option);setResult(null);}}>{option}</button>)}
      </div>
      <div className="academy-challenge-actions">
        <button type="button" className="listening-detective-primary" disabled={!answer} onClick={()=>setResult(evaluateAcademyChallenge(challenge,answer))}>Vérifier</button>
        <button type="button" className="close-experience" disabled={!result} onClick={next}>Défi suivant</button>
      </div>
      {result&&<div className={`academy-challenge-feedback ${result.correct?'is-correct':'needs-review'}`} role="status" aria-live="polite">
        <strong>{result.correct?'Bonne réponse':'À retravailler'}</strong><p>{result.feedback}</p>
        {!result.correct&&<p><b>Explication :</b> {result.explanation}</p>}
      </div>}
    </div>
    <p className="academy-challenge-disclosure">Entraînement formatif local · aucun score de maîtrise n'est attribué · la progression n'est pas sauvegardée.</p>
  </section>;
}
