import React from 'react';
import { buildUniversalMasteryTree, getMasteryLadder } from '../engines/masteryTreeEngine.js';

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
        <p>Une carte structurée des domaines, champs, sous-champs, secteurs et parcours d'apprentissage.</p>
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
