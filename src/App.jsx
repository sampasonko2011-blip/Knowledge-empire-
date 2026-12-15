import { useMemo, useState } from 'react';
import { BookOpen, BrainCircuit, FlaskConical, Gamepad2, GraduationCap, Search, ShieldCheck, Sparkles, Target } from 'lucide-react';
import { academies } from './data/academies.js';
import { getAcademyExperience } from './engines/gameDesignRegistry.js';

const engines = [
  ['Curriculum Intelligence', 'Cartographier les notions, domaines et prérequis.'],
  ['Learning Intelligence', 'Adapter les explications, exercices et révisions.'],
  ['Assessment Intelligence', 'Évaluer connaissances, raisonnement et transfert.'],
  ['Real-World Simulation', 'Mettre les acquis à l’épreuve de situations concrètes.'],
  ['Cognitive & Reasoning', 'Suivre des indicateurs de performance observables.'],
  ['Mastery Infinity', 'Valider la maîtrise avec des preuves cumulatives.']
];

const modules = [
  [BookOpen, 'Learn', 'Cours approfondis et notions reliées.'],
  [Target, 'Practice', 'Exercices guidés puis autonomes.'],
  [ShieldCheck, 'Prove', 'Évaluations inédites et adaptatives.'],
  [FlaskConical, 'Apply', 'Missions et laboratoires disciplinaires.'],
  [BrainCircuit, 'Analyze', 'Diagnostic des erreurs et progression.'],
  [Gamepad2, 'Mini-Games', 'Jeux interactifs entraînant des compétences ciblées.']
];

export default function App() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('all');
  const [activeAcademyId, setActiveAcademyId] = useState(null);
  const visible = useMemo(() => academies.filter((a) =>
    (selected === 'all' || a.family === selected) &&
    (a.name + ' ' + a.description).toLowerCase().includes(query.toLowerCase())
  ), [query, selected]);
  const families = ['all', ...new Set(academies.map((a) => a.family))];
  const activeExperience = activeAcademyId ? getAcademyExperience(activeAcademyId) : null;

  return <main className="shell">
    <header className="topbar"><div className="brand"><span className="brand-mark"><Sparkles size={19}/></span><span>KNOWLEDGE <b>EMPIRE</b></span></div><span className="status"><i/> FOUNDATION BUILD</span></header>
    <section className="hero">
      <div className="eyebrow">ONE LEARNING ECOSYSTEM · 16 ACADEMIES</div>
      <h1>Learn without<br/><em>boundaries.</em></h1>
      <p>Un système d’apprentissage unifié : comprendre, pratiquer, prouver, appliquer et maîtriser.</p>
      <div className="hero-stats"><div><strong>16</strong><span>Académies</span></div><div><strong>6</strong><span>Moteurs coordonnés</span></div><div><strong>5</strong><span>Piliers de maîtrise</span></div></div>
    </section>
    <section className="section"><div className="section-head"><div><div className="eyebrow">THE KNOWLEDGE MAP</div><h2>Explore your academies</h2></div><label className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher une académie…"/></label></div>
      <div className="filters">{families.map(f=><button key={f} className={selected===f?'active':''} onClick={()=>setSelected(f)}>{f==='all'?'Toutes':f}</button>)}</div>
      <div className="academy-grid">{visible.map((a,i)=><article className="academy" key={a.id}><div className="academy-top"><span className="academy-index">{String(i+1).padStart(2,'0')}</span><span className="family">{a.family}</span></div><h3>{a.name}</h3><p>{a.description}</p><button className="explore-button" onClick={() => setActiveAcademyId(a.id)} aria-label="Explorer cette académie">EXPLORER <span>↗</span></button></article>)}</div>
      {visible.length===0&&<p className="empty">Aucune académie ne correspond à cette recherche.</p>}
      {activeExperience&&<section className="academy-experience" aria-live="polite">
        <div className="experience-heading"><div><div className="eyebrow">ACADEMY EXPERIENCE</div><h2>{activeExperience.academy.name}</h2></div><button className="close-experience" onClick={()=>setActiveAcademyId(null)}>Fermer</button></div>
        <div className="simulation-brief"><span className="family">SIMULATION LAB</span><h3>{activeExperience.simulation.environment}</h3><p>{activeExperience.simulation.mission}</p><p><b>Observation :</b> {activeExperience.simulation.observationMechanic}</p><p><b>Preuve attendue :</b> {activeExperience.simulation.solutionEvidence}</p></div>
        <div className="game-experience-grid">{activeExperience.games.map((game,index)=><article className="game-experience" key={game.id}><span className="academy-index">MINI-JEU 0{index+1}</span><h3>{game.title}</h3><p className="game-skill">{game.coreSkill}</p><p>{game.mechanic}</p><p><b>Objectif :</b> {game.winCondition}</p><p><b>Retour :</b> {game.feedback}</p><p><b>Progression :</b> {game.progression}</p><span className="design-status">CONCEPTION — PAS ENCORE JOUABLE</span></article>)}</div>
      </section>}
    </section>
    <section className="section dark"><div className="eyebrow">THE LEARNING LOOP</div><h2>From discovery to mastery.</h2><div className="module-grid">{modules.map(([Icon,title,desc],i)=><article className="module" key={title}><span className="module-icon"><Icon size={20}/></span><span className="module-number">0{i+1}</span><h3>{title}</h3><p>{desc}</p></article>)}</div></section>
    <section className="section"><div className="eyebrow">THE INTELLIGENCE CORE</div><h2>Six engines. One system.</h2><div className="engine-list">{engines.map(([name,desc],i)=><div className="engine" key={name}><span>0{i+1}</span><div><h3>{name}</h3><p>{desc}</p></div><span className="engine-state">FOUNDATION</span></div>)}</div></section>
    <footer><div className="brand"><span className="brand-mark"><GraduationCap size={18}/></span> KNOWLEDGE <b>EMPIRE</b></div><p>Build knowledge. Demonstrate mastery. Create beyond.</p><small>Foundation prototype · No account or personal data collected.</small></footer>
  </main>;
}