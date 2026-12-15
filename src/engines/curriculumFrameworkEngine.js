const LEVELS = [
  ['PS', 'Petite section', 'preschool'], ['MS', 'Moyenne section', 'preschool'], ['GS', 'Grande section', 'preschool'],
  ['CI', 'Cours d’initiation', 'elementary'], ['CP', 'Cours préparatoire', 'elementary'],
  ['CE1', 'Cours élémentaire première année', 'elementary'], ['CE2', 'Cours élémentaire deuxième année', 'elementary'],
  ['CM1', 'Cours moyen première année', 'elementary'], ['CM2', 'Cours moyen deuxième année', 'elementary'],
  ['6E', 'Sixième', 'middle'], ['5E', 'Cinquième', 'middle'], ['4E', 'Quatrième', 'middle'], ['3E', 'Troisième', 'middle'],
  ['2NDE', 'Seconde', 'upper-secondary'], ['1ERE', 'Première', 'upper-secondary'], ['TERMINALE', 'Terminale', 'upper-secondary']
];

const FRAMEWORKS = {
  SN: {
    countryCode: 'SN',
    countryName: 'Sénégal',
    systemName: 'Système éducatif sénégalais',
    version: { label: 'Structure de référence initiale', status: 'structure_verified_subject_syllabi_pending' },
    stages: [
      { id: 'preschool', name: 'Préscolaire', years: 3 },
      { id: 'elementary', name: 'Enseignement élémentaire', years: 6 },
      { id: 'middle', name: 'Enseignement moyen', years: 4 },
      { id: 'upper-secondary', name: 'Enseignement secondaire général', years: 3 }
    ],
    levels: LEVELS.map(([code, name, stageId], index) => ({
      id: code.toLowerCase(),
      code,
      name,
      stageId,
      sequence: index + 1,
      subjectSyllabi: [],
      syllabusStatus: 'not_yet_imported'
    })),
    milestones: [
      { id: 'CFEE', name: 'Certificat de fin d’études élémentaires', afterLevelId: 'CM2', status: 'structure_reference' },
      { id: 'BFEM', name: 'Brevet de fin d’études moyennes', afterLevelId: '3E', status: 'structure_reference' },
      { id: 'BACCALAUREAT', name: 'Baccalauréat', afterLevelId: 'TERMINALE', status: 'structure_reference' }
    ],
    sources: [
      {
        publisher: 'Ministère de l’Éducation nationale du Sénégal',
        title: 'Portail institutionnel du ministère',
        url: 'https://www.education.sn/',
        scope: 'Institutional publisher and education-system reference',
        verificationStatus: 'official_portal_reference'
      },
      {
        publisher: 'Ministère de l’Éducation nationale du Sénégal',
        title: 'Direction de la Planification et de la Réforme de l’Éducation',
        url: 'https://www.education.sn/',
        scope: 'Curriculum and education-sector institutional reference',
        verificationStatus: 'official_portal_reference'
      }
    ],
    coverage: {
      structure: 'verified',
      subjectSyllabi: 'not_yet_imported',
      examSpecifications: 'not_yet_imported',
      teacherResources: 'not_yet_imported'
    }
  }
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function getCurriculumFramework(countryCode) {
  const framework = FRAMEWORKS[String(countryCode ?? '').toUpperCase()];
  return framework ? clone(framework) : null;
}

export function getCurriculumLevels(countryCode, { stageId } = {}) {
  const framework = FRAMEWORKS[String(countryCode ?? '').toUpperCase()];
  if (!framework) return [];
  const levels = stageId
    ? framework.levels.filter((level) => level.stageId === stageId)
    : framework.levels;
  return clone(levels);
}

export function getCurriculumImportStatus(countryCode) {
  const framework = FRAMEWORKS[String(countryCode ?? '').toUpperCase()];
  if (!framework) return null;
  const coverage = clone(framework.coverage);
  return {
    countryCode: framework.countryCode,
    ...coverage,
    complete: Object.values(coverage).every((status) => status === 'verified')
  };
}

export function validateCurriculumFramework(framework) {
  const errors = [];
  if (!framework || typeof framework !== 'object') return { errors: ['framework_required'] };
  if (!/^[A-Z]{2}$/.test(framework.countryCode ?? '')) errors.push('valid_country_code_required');
  if (!framework.systemName || !framework.version?.status) errors.push('framework_version_required');
  if (!Array.isArray(framework.stages) || framework.stages.length === 0) errors.push('stages_required');
  if (!Array.isArray(framework.levels) || framework.levels.length === 0) errors.push('levels_required');
  const stageIds = new Set((framework.stages ?? []).map((stage) => stage.id));
  const levelIds = new Set();
  for (const level of framework.levels ?? []) {
    if (!level?.id || levelIds.has(level.id)) errors.push('duplicate_or_missing_level_id');
    if (level?.id) levelIds.add(level.id);
    if (!level?.code || !level?.name || !stageIds.has(level.stageId)) errors.push('invalid_level_definition');
    if (!Array.isArray(level.subjectSyllabi)) errors.push('subject_syllabi_must_be_array');
  }
  if (!Array.isArray(framework.sources) || framework.sources.length === 0 ||
      framework.sources.some((source) => !source.publisher || !source.title ||
        !source.url?.startsWith('https://') || !source.verificationStatus)) {
    errors.push('official_source_provenance_required');
  }
  const milestoneIds = new Set();
  for (const milestone of framework.milestones ?? []) {
    if (!milestone?.id || milestoneIds.has(milestone.id) ||
        !levelIds.has(String(milestone.afterLevelId ?? '').toLowerCase())) {
      errors.push('invalid_milestone_reference');
    }
    if (milestone?.id) milestoneIds.add(milestone.id);
  }
  return { errors };
}
