import React, { useMemo, useState } from 'react';
import { academies } from '../data/academies.js';
import { humanKnowledgeDomains } from '../data/humanKnowledgeTaxonomy.js';
import { getHumanMasteryLinksForAcademy } from '../engines/humanMasteryAcademyLinks.js';
import { createDynamicSkillRegistry } from '../engines/dynamicSkillRegistry.js';

const links = academies.flatMap((academy) => getHumanMasteryLinksForAcademy(academy.id));
const now = () => new Date().toISOString();
const defaultDomain = humanKnowledgeDomains[0];

export default function DynamicSkillRegistrySpace() {
  const registry = useMemo(() => createDynamicSkillRegistry({
    domains: humanKnowledgeDomains,
    academies,
    links,
    now: now()
  }), []);
  const [domainId, setDomainId] = useState(defaultDomain.id);
  const [fieldId, setFieldId] = useState(defaultDomain.fields[0].id);
  const [academyIds, setAcademyIds] = useState(['mathematiques']);
  const [skillId, setSkillId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sourceId, setSourceId] = useState('');
  const [sourceVersion, setSourceVersion] = useState('');
  const [claimId, setClaimId] = useState('');
  const [version, setVersion] = useState('1.0.0');
  const [reviewDueAt, setReviewDueAt] = useState('2027-06-30T00:00:00.000Z');
  const [prerequisites, setPrerequisites] = useState('');
  const [skills, setSkills] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const selectedDomain = humanKnowledgeDomains.find((domain) => domain.id === domainId) ?? defaultDomain;
  const allowedAcademies = useMemo(() => new Set(links
    .filter((link) => link.domainId === domainId && link.fieldIds.includes(fieldId))
    .map((link) => link.academyId)), [domainId, fieldId]);
  const availableAcademies = academies.filter((academy) => allowedAcademies.has(academy.id));

  const changeDomain = (nextId) => {
    const nextDomain = humanKnowledgeDomains.find((domain) => domain.id === nextId) ?? defaultDomain;
    setDomainId(nextDomain.id);
    setFieldId(nextDomain.fields[0]?.id ?? '');
    setAcademyIds([]);
  };
  const toggleAcademy = (id) => setAcademyIds((current) =>
    current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
  );

  const register = (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    try {
      const result = registry.register({
        id: skillId.trim(),
        domainId,
        fieldId,
        academyIds,
        title: title.trim(),
        description: description.trim(),
        prerequisites: prerequisites.split(',').map((item) => item.trim()).filter(Boolean),
        sourceRefs: [{ sourceId: sourceId.trim(), versionId: sourceVersion.trim(), claimId: claimId.trim() }],
        version: version.trim(),
        reviewedAt: null,
        reviewDueAt,
        status: 'candidate'
      });
      setSkills(registry.list());
      setNotice(result.status === 'already_registered' ? 'Cette version était déjà enregistrée.' : 'Compétence candidate enregistrée sur cette session.');
      setSkillId('');
      setTitle('');
      setDescription('');
      setSourceId('');
      setSourceVersion('');
      setClaimId('');
      setPrerequisites('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'registration_failed');
    }
  };

  return <section className="dynamic-skills" aria-labelledby="dynamic-skills-title">
    <header className="dynamic-skills-header">
      <div>
        <div className="eyebrow">HUMAN MASTERY · CURRICULUM INTELLIGENCE</div>
        <h2 id="dynamic-skills-title">Dynamic Skill Registry</h2>
        <p>Un registre évolutif de compétences, reliées à la taxonomie Human Mastery et aux académies, avec provenance et versions explicites.</p>
      </div>
      <div className="dynamic-skills-stats"><strong>21 domaines</strong><strong>16 académies</strong></div>
    </header>

    <div className="dynamic-skills-boundary" data-mastery-decision="not_assessed">
      <strong>candidate · unverified · not_assessed</strong>
      <p>Une inscription crée une proposition versionnée. Elle ne vérifie pas la source, ne certifie pas la compétence et ne valide aucune maîtrise. La validation exige une revue indépendante et des preuves adaptées au domaine.</p>
    </div>

    <form className="dynamic-skills-form" onSubmit={register}>
      <h3>Proposer une compétence</h3>
      <label>Identifiant stable
        <input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={skillId} onChange={(event) => setSkillId(event.target.value)} placeholder="ex. quantitative-intelligence-ratio-reasoning" />
      </label>
      <label>Titre de la compétence
        <input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Nom précis et observable" />
      </label>
      <label>Description opérationnelle
        <textarea required rows="3" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Décris ce que l'apprenant doit pouvoir faire et dans quel contexte." />
      </label>
      <div className="dynamic-skills-two">
        <label>Domaine
          <select value={domainId} onChange={(event) => changeDomain(event.target.value)}>
            {humanKnowledgeDomains.map((domain) => <option key={domain.id} value={domain.id}>{domain.name}</option>)}
          </select>
        </label>
        <label>Champ
          <select value={fieldId} onChange={(event) => { setFieldId(event.target.value); setAcademyIds([]); }}>
            {selectedDomain.fields.map((field) => <option key={field.id} value={field.id}>{field.name}</option>)}
          </select>
        </label>
      </div>
      <fieldset className="dynamic-skills-academies">
        <legend>Académies reliées à ce champ</legend>
        <div>{availableAcademies.map((academy) => <label key={academy.id}><input type="checkbox" checked={academyIds.includes(academy.id)} onChange={() => toggleAcademy(academy.id)} />{academy.name}</label>)}</div>
        {availableAcademies.length === 0 && <small>Aucune académie reliée à ce champ dans le registre actuel.</small>}
      </fieldset>
      <div className="dynamic-skills-two">
        <label>Source (identifiant)
          <input required value={sourceId} onChange={(event) => setSourceId(event.target.value)} placeholder="ID de source" />
        </label>
        <label>Version de source
          <input required value={sourceVersion} onChange={(event) => setSourceVersion(event.target.value)} placeholder="ex. 2026-v1" />
        </label>
      </div>
      <label>Claim / élément étayé
        <input required value={claimId} onChange={(event) => setClaimId(event.target.value)} placeholder="Identifiant de l'affirmation soutenue" />
      </label>
      <div className="dynamic-skills-two">
        <label>Version de compétence
          <input required value={version} onChange={(event) => setVersion(event.target.value)} pattern="\d+\.\d+\.\d+" />
        </label>
        <label>Révision prévue
          <input required type="date" value={reviewDueAt.slice(0, 10)} onChange={(event) => setReviewDueAt(event.target.value + 'T00:00:00.000Z')} />
        </label>
      </div>
      <label>Prérequis (identifiants déjà enregistrés, séparés par des virgules)
        <input value={prerequisites} onChange={(event) => setPrerequisites(event.target.value)} placeholder="optionnel" />
      </label>
      {error && <p className="dynamic-skills-error" role="alert">{error}</p>}
      {notice && <p className="dynamic-skills-notice" role="status">{notice}</p>}
      <button type="submit" disabled={academyIds.length === 0}>Enregistrer comme candidate</button>
    </form>

    <div className="dynamic-skills-list">
      <div className="dynamic-skills-list-heading"><h3>Compétences de cette session</h3><span>{skills.length} version(s)</span></div>
      {skills.length === 0 && <p className="dynamic-skills-empty">Aucune compétence proposée dans cette session. Les candidats ne sont pas persistés dans un compte ou dans Supabase.</p>}
      {skills.map((skill) => <article className="dynamic-skill-card" key={skill.id + ':' + skill.version}>
        <div><small>{skill.domainId} / {skill.fieldId}</small><h4>{skill.title}</h4><p>{skill.description}</p></div>
        <div className="dynamic-skill-meta"><span>candidate</span><span>unverified</span><span>v{skill.version}</span><span>{skill.reviewStatus}</span></div>
        <small>Source : {skill.sourceRefs[0].sourceId} · {skill.sourceRefs[0].versionId} · {skill.sourceRefs[0].claimId}</small>
      </article>)}
    </div>
    <p className="dynamic-skills-footer">Registre expérimental local à la session · aucune validation automatique · aucune donnée personnelle requise.</p>
  </section>;
}
