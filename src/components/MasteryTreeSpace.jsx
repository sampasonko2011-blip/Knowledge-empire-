import React from 'react';
import { academies } from '../data/academies.js';
import { knowledgeGraphs } from '../data/knowledgeGraphs.js';
import { lessons } from '../data/lessonCatalog.js';
import { humanKnowledgeDomains } from '../data/humanKnowledgeTaxonomy.js';
import { buildUniversalMasteryTree, getMasteryLadder } from '../engines/masteryTreeEngine.js';
import { buildAcademyMasteryArchitecture, buildTransversalMasteryMap } from '../engines/academyMasteryArchitecture.js';

function AcademyLabels({ academyIds }) {
  if (!academyIds.length) return <span className="mastery-tree-muted">Aucune académie directement reliée dans le registre actuel.</span>;
  return <ul className="mastery-tree-academies">{academyIds.map((id) => <li key={id}><code>{id}</code></li>)}</ul>;
}

function DomainFields({ fields }) {
  return <div className="mastery-tree-fields">
    {fields.map((field) => <article className="mastery-tree-field" key={field.id}>
      <h4>{field.name}</h4>
      {field.subfields?.length > 0
        ? <ul>{field.subfields.map((subfield, index) => {
          const item = typeof subfield === 'string' ? { id: field.id + '-' + index, name: subfield } : subfield;
          return <li key={item.id ?? field.id + '-' + index}>{item.name}</li>;
        })}</ul>
        : <p className="mastery-tree-muted">Sous-champs à documenter.</p>}
    </article>)}
  </div>;
}

export default function MasteryTreeSpace() {
  const tree = buildUniversalMasteryTree();
  const ladder = getMasteryLadder();
  const exclusive = buildAcademyMasteryArchitecture({ academies, knowledgeGraphs, lessons, domains: humanKnowledgeDomains });
  const transversal = buildTransversalMasteryMap({ academies, knowledgeGraphs });

  if (tree.status !== 'available') {
    return <section className="mastery-tree" aria-labelledby="mastery-tree-title" role="alert">
      <div className="eyebrow">HUMAN MASTERY · CURRICULUM MAP</div>
      <h2 id="mastery-tree-title">Mastery Tree</h2>
      <p>La taxonomie ne peut pas être affichée : {tree.status}. Aucune progression n'a été modifiée.</p>
    </section>;
  }

  return <section className="mastery-tree" aria-labelledby="mastery-tree-title">
    <div className="mastery-tree-header">
      <div>
        <div className="eyebrow">HUMAN MASTERY · 21 DOMAINES · 16 ACADÉMIES</div>
        <h2 id="mastery-tree-title">The Mastery Tree</h2>
        <p>Deux niveaux complémentaires : profondeur disciplinaire et transfert transversal.</p>
      </div>
      <span className="mastery-tree-version">{tree.version}</span>
    </div>

    <div className="mastery-tree-integrity" role="note">
      <strong>État de maîtrise : Non évalué</strong>
      <p>Explorer cette carte ou terminer une activité ne valide pas automatiquement une compétence. La maîtrise exige des preuves indépendantes, conservées et évaluées selon le Human Mastery Protocol.</p>
    </div>

    <div className="mastery-tree-ladder" aria-label="Référentiel des neuf étapes de maîtrise">
      {ladder.map((stage, index) => <div className="mastery-tree-stage" key={stage.id}>
        <span>{String(index + 1).padStart(2, '0')}</span>
        <strong>{stage.label}</strong>
      </div>)}
    </div>

    <section className="academy-exclusive-trees" aria-labelledby="academy-exclusive-title">
      <div className="eyebrow">DISCIPLINE-SPECIFIC MASTERY</div>
      <h3 id="academy-exclusive-title">16 arbres de maîtrise exclusifs</h3>
      <p>Chaque académie conserve son identité, son graphe de concepts, ses prérequis et sa progression complète.</p>
      {exclusive.status === 'available' ? <div className="academy-exclusive-grid">
        {exclusive.academies.map((academy) => <details className="academy-exclusive-card" key={academy.academyId}>
          <summary><strong>{academy.academyName}</strong><span>{academy.concepts.filter((item) => item.lessonStatus === 'authored').length}/{academy.concepts.length} leçons</span></summary>
          <p>{academy.description}</p>
          <ol className="academy-exclusive-pathway">{academy.pathway.map((stage) => <li key={stage.id}><strong>{stage.title}</strong><small>{stage.prerequisites.length ? 'Prérequis : ' + stage.prerequisites.join(', ') : 'Point de départ'}</small></li>)}</ol>
          <div className="academy-exclusive-concepts">{academy.concepts.map((concept) => <article key={concept.conceptId} data-lesson-status={concept.lessonStatus}>
            <strong>{concept.sequence}. {concept.title}</strong>
            <small>{concept.level} · {concept.lessonStatus === 'authored' ? 'Leçon structurée disponible' : 'Leçon à construire'}</small>
            {concept.prerequisites.length > 0 && <small>Prérequis : {concept.prerequisites.join(', ')}</small>}
          </article>)}</div>
          <small className="academy-exclusive-boundary">Parcours éducatif — les qualifications professionnelles réglementées nécessitent des formations accréditées distinctes.</small>
        </details>)}
      </div> : <p role="alert">Les arbres disciplinaires sont indisponibles : {exclusive.status}.</p>}
    </section>

    <section className="transversal-mastery" aria-labelledby="transversal-mastery-title">
      <div className="eyebrow">CROSS-DISCIPLINARY INTELLIGENCE</div>
      <h3 id="transversal-mastery-title">Maîtrise transversale</h3>
      <p>Ces compétences se travaillent dans plusieurs académies et doivent être démontrées dans des contextes nouveaux.</p>
      {transversal.status === 'available' ? <div className="transversal-skill-grid">
        {transversal.skills.map((skill) => <article className="transversal-skill" key={skill.id}>
          <h4>{skill.name}</h4><p>{skill.description}</p>
          <strong>Applications disciplinaires</strong>
          <ul>{skill.academyApplications.map((application) => <li key={application.academyId}><b>{academies.find((academy) => academy.id === application.academyId)?.name ?? application.academyId}</b> — {application.task}</li>)}</ul>
          <small>Preuves : {skill.evidenceTypes.join(' · ')}</small>
        </article>)}
      </div> : <p role="alert">La carte transversale est incomplète : {transversal.status}.</p>}
    </section>

    <div className="mastery-tree-domains">
      {tree.domains.map((domain) => {
        const academyIds = tree.academyLinks
          .filter((link) => link.domainIds.includes(domain.id))
          .map((link) => link.academyId);
        return <details className="mastery-tree-domain" key={domain.id} data-domain-id={domain.id}>
          <summary>
            <span className="mastery-tree-domain-name">{domain.name}</span>
            <span className="mastery-tree-domain-meta">{domain.fields.length} champs · {domain.sectors.length} secteurs</span>
          </summary>
          <div className="mastery-tree-domain-content">
            <p>{domain.description}</p>
            <h3>Champs et sous-champs</h3>
            <DomainFields fields={domain.fields} />
            <h3>Secteurs d'application</h3>
            <ul className="mastery-tree-sector-list">{domain.sectors.map((sector) => <li key={sector}>{sector}</li>)}</ul>
            <h3>Parcours et prérequis</h3>
            <ol className="mastery-tree-pathway">{domain.pathway.map((step) => <li key={step.id}>
              <strong>{step.title}</strong>
              {step.prerequisites.length > 0
                ? <small>Prérequis : {step.prerequisites.join(', ')}</small>
                : <small>Point de départ</small>}
            </li>)}</ol>
            <h3>Académies reliées</h3>
            <AcademyLabels academyIds={academyIds} />
            {domain.qualificationBoundary === 'formal_accredited_training_and_licensure_required' && <p className="mastery-tree-qualification"><strong>Limite de qualification professionnelle :</strong> ce parcours est éducatif. Il ne remplace ni une formation accréditée, ni une licence, ni une pratique supervisée.</p>}
          </div>
        </details>;
      })}
    </div>
    <p className="mastery-tree-coverage">{tree.coverageBoundary}</p>
  </section>;
}
