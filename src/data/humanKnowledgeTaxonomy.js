export const createStableSubfieldId = (fieldId, name) => {
  if (typeof fieldId !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fieldId)) {
    throw new TypeError('field_id_must_be_a_stable_slug');
  }
  if (typeof name !== 'string' || !name.trim()) {
    throw new TypeError('subfield_name_must_be_non_empty');
  }
  const normalizedName = name.normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  const readableSlug = normalizedName
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const fallbackSlug = [...name.trim()]
    .map((character) => character.codePointAt(0).toString(16))
    .join('-');
  const slug = readableSlug || `unicode-${fallbackSlug}`;
  return `${fieldId}-${slug}`;
};

const toStableSubfieldId = createStableSubfieldId;

const field = (id, name, subfields = []) => ({
  id,
  name,
  subfields: subfields.map((subfield) => typeof subfield === 'string'
    ? { id: toStableSubfieldId(id, subfield), name: subfield }
    : subfield)
});
const step = (id, title, prerequisites = []) => ({ id, title, prerequisites });
const domain = (id, name, description, fields, sectors, pathway) => ({
  id, name, description, fields, sectors, pathway,
  qualification: 'educational_pathway_only'
});

export const humanKnowledgeDomains = [
  domain('quantitative-intelligence','Quantitative Intelligence','Reasoning with quantities, uncertainty and formal models.',[
    field('mathematics','Mathematics',['Arithmetic','Algebra','Geometry','Trigonometry','Calculus','Linear algebra','Discrete mathematics','Number theory','Topology','Optimization']),
    field('statistics','Statistics and data science',['Descriptive statistics','Statistical inference','Regression','Bayesian statistics','Experimental design','Causal inference']),
    field('probability','Probability and uncertainty',['Probability theory','Stochastic processes','Risk analysis','Decision theory']),
    field('operations-research','Operations research',['Linear programming','Combinatorial optimization','Simulation','Queueing theory'])
  ],['Research and analytics','Quantitative finance education','Engineering analysis','Public policy analysis'],[
    step('quant-foundations','Numeracy, logic and mathematical language'),
    step('quant-models','Algebra, geometry, probability and statistics',['quant-foundations']),
    step('quant-advanced','Calculus, inference and optimization',['quant-models']),
    step('quant-research','Model criticism and independent quantitative research',['quant-advanced'])
  ]),
  domain('finance-economics','Finance and Economics','Economic systems, financial literacy and resource decisions.',[
    field('personal-finance','Personal finance',['Budgeting','Saving','Banking','Credit literacy','Consumer protection']),
    field('accounting','Accounting',['Bookkeeping','Financial statements','Cost accounting','Auditing']),
    field('economics','Economics',['Microeconomics','Macroeconomics','International economics','Development economics','Behavioral economics']),
    field('markets','Markets and institutions',['Market structures','Capital markets','Monetary systems','Regulation']),
    field('risk-finance','Financial risk education',['Diversification concepts','Risk-return','Insurance principles','Scenario analysis'])
  ],['Banking','Accounting and audit','Economic research','Public finance','Financial regulation'],[
    step('econ-foundations','Scarcity, choice, incentives and numeracy'),
    step('econ-systems','Markets, accounting and macroeconomic systems',['econ-foundations']),
    step('econ-analysis','Data, risk and policy analysis',['econ-systems']),
    step('econ-research','Independent economic research and model critique',['econ-analysis'])
  ]),
  domain('administration-operations','Administration and Operations','Organizing people, processes, information and resources.',[
    field('administration','Administration',['Records management','Public administration','Office systems','Compliance']),
    field('logistics','Logistics and supply chains',['Procurement','Inventory','Transport systems','Warehousing']),
    field('project-management','Project management',['Scope','Scheduling','Risk registers','Quality assurance']),
    field('operations','Operations management',['Process design','Capacity planning','Continuous improvement','Service operations']),
    field('governance','Governance and controls',['Internal controls','Documentation','Accountability','Operational policy'])
  ],['Public administration','Supply chain','Operations','Program management','Procurement'],[
    step('ops-foundations','Documentation, communication and process literacy'),
    step('ops-systems','Planning, logistics and project methods',['ops-foundations']),
    step('ops-lead','Governance, optimization and risk controls',['ops-systems']),
    step('ops-independent','Independent operational improvement projects',['ops-lead'])
  ]),
  domain('business-entrepreneurship','Business and Entrepreneurship','Creating value, understanding markets and building organizations.',[
    field('strategy','Strategy',['Competitive analysis','Business models','Strategic planning']),
    field('marketing','Marketing',['Market research','Brand strategy','Digital marketing','Customer experience']),
    field('sales','Sales and customer development',['Needs discovery','Ethical selling','Account management']),
    field('innovation','Innovation',['Design thinking','Product discovery','Prototyping','Business experimentation']),
    field('entrepreneurship','Entrepreneurship',['Opportunity evaluation','Unit economics','Scaling','Responsible enterprise'])
  ],['Startups','Small business','Product management','Marketing','Social enterprise'],[
    step('business-foundations','Value creation, customers and basic economics'),
    step('business-models','Markets, strategy and operating models',['business-foundations']),
    step('business-execution','Validation, finance and responsible growth',['business-models']),
    step('business-creation','Evidence-led venture or social project',['business-execution'])
  ]),
  domain('law-governance','Law and Governance','Legal literacy, institutions and structured legal reasoning.',[
    field('legal-foundations','Legal foundations',['Sources of law','Rights and duties','Legal systems']),
    field('civil-law','Civil law',['Contracts','Property concepts','Obligations','Family law concepts']),
    field('public-law','Public and constitutional law',['Constitutional principles','Administrative law','Human rights']),
    field('criminal-law','Criminal law concepts',['Elements of offences','Procedure overview','Evidence principles']),
    field('international-law','International law',['Treaties','International institutions','Humanitarian principles']),
    field('legal-method','Legal method',['Issue spotting','Authority hierarchy','Argumentation','Ethics'])
  ],['Public service','Legal research','Compliance','Policy','Licensed legal professions (formal study required)'],[
    step('law-foundations','Civic literacy, institutions and rights'),
    step('law-systems','Legal sources and core legal concepts',['law-foundations']),
    step('law-method','Evidence, interpretation and legal reasoning',['law-systems']),
    step('law-specialty','Supervised specialist study and formal qualification routes',['law-method'])
  ]),
  domain('medicine-health','Medicine and Health','Educational understanding of health sciences; not diagnosis or clinical practice.',[
    field('anatomy','Anatomy',['Gross anatomy','Neuroanatomy','Histology','Developmental anatomy']),
    field('physiology','Physiology',['Cell physiology','Cardiovascular','Respiratory','Renal','Endocrine','Neurophysiology']),
    field('pathology','Pathology',['General pathology','Immunopathology','Disease mechanisms']),
    field('pharmacology','Pharmacology',['Pharmacodynamics','Pharmacokinetics','Drug safety concepts']),
    field('diagnostics','Diagnostics',['Clinical reasoning concepts','Laboratory medicine','Medical imaging principles']),
    field('first-aid','First aid and emergency foundations',['Scene safety','Emergency recognition','Calling qualified help','Basic first-aid principles']),
    field('public-health','Public health',['Health promotion','Health systems','Prevention','Community health']),
    field('epidemiology','Epidemiology',['Study designs','Surveillance','Outbreak investigation principles']),
    field('nutrition','Nutrition science',['Nutrients','Dietary patterns','Life-stage nutrition']),
    field('rehabilitation','Rehabilitation sciences',['Physical rehabilitation concepts','Occupational therapy concepts','Recovery science']),
    field('sports-medicine','Sports medicine',['Exercise physiology','Injury prevention','Return-to-activity principles']),
    field('neuroscience','Neuroscience',['Neurobiology','Cognition','Sensory systems','Neural development']),
    field('medical-ethics','Medical ethics',['Consent','Confidentiality','Professional boundaries','Equity'])
  ],['Medical research','Public health','Biomedical science','Clinical specialties (formal supervised training)','Rehabilitation sciences'],[
    step('health-foundations','Biology, chemistry, physics and scientific method'),
    step('health-preclinical','Anatomy, physiology, biochemistry and foundational sciences',['health-foundations']),
    step('health-systems','Pathology, pharmacology, epidemiology and ethics',['health-preclinical']),
    step('health-specialty','Specialty-specific formal study and supervised clinical training',['health-systems']),
    step('health-professional','Accredited qualification, licensing and supervised practice',['health-specialty'])
  ]),
  domain('veterinary-one-health','Veterinary and One Health','Animal biology, health, welfare and connections between human, animal and environmental health.',[
    field('comparative-anatomy','Comparative anatomy',['Skeletal systems','Organ systems','Species comparison']),
    field('animal-physiology','Animal physiology',['Nutrition physiology','Reproduction','Neurophysiology','Homeostasis']),
    field('veterinary-medicine','Veterinary medicine',['Preventive care concepts','Clinical specialties overview','Diagnostic principles']),
    field('zoonoses','Zoonoses and infectious disease',['Transmission concepts','Surveillance','Prevention']),
    field('animal-health','Animal health',['Disease prevention','Welfare','Population health']),
    field('animal-behavior','Animal behavior',['Ethology','Learning','Welfare assessment']),
    field('animal-nutrition','Animal nutrition',['Species-specific needs','Feed science','Nutritional assessment']),
    field('veterinary-public-health','Veterinary public health',['Food safety','Animal population health','Epidemiology']),
    field('one-health','One Health',['Human-animal-environment interface','Antimicrobial resistance concepts','Ecosystem health'])
  ],['Companion animal care','Livestock health','Wildlife conservation','Veterinary research','Food safety','Public health'],[
    step('vet-foundations','Biology, chemistry, ecology and animal welfare'),
    step('vet-preclinical','Comparative anatomy, physiology and nutrition',['vet-foundations']),
    step('vet-disease','Pathology, infectious disease and population health',['vet-preclinical']),
    step('vet-specialty','Veterinary specialty learning and supervised clinical training',['vet-disease']),
    step('vet-professional','Accredited veterinary qualification and licensing',['vet-specialty'])
  ]),
  domain('natural-sciences','Natural Sciences','Explanatory sciences and evidence-based investigation of the natural world.',[
    field('biology','Biology',[
      'Foundations of biology and nature of science',
      'Biochemistry and biological molecules',
      'Cell biology and cytology',
      'Cell membranes, transport and signaling',
      'Molecular biology',
      'Genetics and heredity',
      'Genomics and gene regulation',
      'Epigenetics',
      'Evolutionary biology',
      'Systematics, taxonomy and phylogenetics',
      'Developmental biology and embryology',
      'Plant anatomy and morphology',
      'Plant physiology and development',
      'Animal anatomy and comparative morphology',
      'Animal physiology and homeostasis',
      'Human biology and organ systems',
      'Microbiology and microbial diversity',
      'Virology',
      'Mycology',
      'Parasitology',
      'Immunology',
      'Neuroscience and neurobiology',
      'Ecology and ecosystem science',
      'Population and community biology',
      'Conservation biology and biodiversity',
      'Marine and freshwater biology',
      'Behavioral biology and ethology',
      'Reproductive biology',
      'Biotechnology and genetic engineering',
      'Bioinformatics and computational biology',
      'Systems biology',
      'Synthetic biology and bioethics',
      'Experimental design and biological laboratory methods',
      'Biostatistics and quantitative biology'
    ]),
    field('chemistry','Chemistry',['Organic','Inorganic','Physical','Analytical','Biochemistry']),
    field('physics','Physics',['Mechanics','Electromagnetism','Thermodynamics','Optics','Quantum foundations']),
    field('earth-science','Earth sciences',['Geology','Oceanography','Meteorology','Climatology']),
    field('environment','Environmental science',['Conservation','Environmental chemistry','Sustainability'])
  ],['Laboratory research','Environmental monitoring','Scientific education','Conservation','Applied research'],[
    step('science-foundations','Mathematics, measurement and scientific method'),
    step('science-core','Core biology, chemistry, physics and Earth systems',['science-foundations']),
    step('science-methods','Experimental design, statistics and modeling',['science-core']),
    step('science-frontier','Independent research and interdisciplinary synthesis',['science-methods'])
  ]),
  domain('computing-ai-cybersecurity','Computing, AI and Cybersecurity','Computational systems, software, data and defensive security.',[
    field('computer-hardware','Computer hardware and architecture',[
      'Computer architecture',
      'CPU and processor architecture',
      'Motherboards and chipsets',
      'Voltage regulator modules (VRM)',
      'Memory and storage systems',
      'GPU architecture',
      'Power delivery and cooling',
      'Firmware and BIOS/UEFI',
      'Peripheral interfaces and expansion buses',
      'System compatibility and diagnostics'
    ]),
    field('programming','Programming',['Python','JavaScript','Systems languages','Software testing']),
    field('algorithms','Algorithms and data structures',['Complexity','Graphs','Optimization','Distributed algorithms']),
    field('data','Data engineering',['Databases','SQL','Data pipelines','Data governance']),
    field('ai-ml','AI and machine learning',['Statistics for ML','Supervised learning','Deep learning','Evaluation','Responsible AI']),
    field('systems','Computer systems',['Operating systems','Networking','Cloud architecture','Distributed systems']),
    field('cybersecurity','Cybersecurity',['Threat modeling','Secure coding','Cryptography concepts','Defensive monitoring','Authorized labs and CTFs']),
    field('human-computer','Human-computer interaction',['UX research','Accessibility','Interaction design'])
  ],['Software engineering','Data science','AI research','Cloud infrastructure','Defensive cybersecurity','Product design'],[
    step('computing-foundations','Logic, mathematics and computational thinking'),
    step('computing-core','Programming, algorithms and systems',['computing-foundations']),
    step('computing-specialty','Data, AI, security or software specialization',['computing-core']),
    step('computing-engineering','Tested projects, secure design and independent research',['computing-specialty'])
  ]),
  domain('psychology-human-behavior','Psychology and Human Behavior','Scientific study of cognition, behavior, development and social interaction.',[
    field('cognitive-psychology','Cognitive psychology',['Attention','Memory','Reasoning','Decision-making']),
    field('developmental-psychology','Developmental psychology',['Lifespan development','Learning','Social development']),
    field('social-psychology','Social psychology',['Groups','Identity','Influence','Interpersonal behavior']),
    field('behavioral-science','Behavioral science',['Biases','Behavioral economics','Habit formation']),
    field('communication','Communication',['Listening','Conflict resolution','Persuasion literacy','Negotiation']),
    field('research-methods','Psychological research',['Ethics','Measurement','Experimental design','Statistics'])
  ],['Research','Education','Human factors','Organizational development','Clinical professions (formal supervised training)'],[
    step('psych-foundations','Scientific method, biology and research ethics'),
    step('psych-core','Cognition, development and social behavior',['psych-foundations']),
    step('psych-methods','Measurement, statistics and research design',['psych-core']),
    step('psych-specialty','Specialist study and supervised professional pathways',['psych-methods'])
  ]),
  domain('geography-environment-navigation','Geography, Environment and Navigation','Spatial systems, human-environment relations and geographic information.',[
    field('physical-geography','Physical geography',['Landforms','Climate','Hydrology','Biomes']),
    field('human-geography','Human geography',['Urban systems','Population','Migration','Economic geography']),
    field('geopolitics','Geopolitics',['Territory','Resources','Borders','Strategic geography']),
    field('cartography-gis','Cartography and GIS',['Map projections','Remote sensing','Spatial analysis']),
    field('navigation','Navigation',['Orientation','Coordinate systems','Route planning'])
  ],['Urban planning','Environmental management','GIS','Cartography','Climate adaptation'],[
    step('geo-foundations','Maps, scales and spatial reasoning'),
    step('geo-systems','Physical and human geography',['geo-foundations']),
    step('geo-analysis','GIS, spatial data and environmental systems',['geo-systems']),
    step('geo-application','Independent spatial or environmental project',['geo-analysis'])
  ]),
  domain('history-politics-civilization','History, Politics and Civilization','Historical change, political systems, institutions and international relations.',[
    field('world-history','World history',['Ancient civilizations','Medieval worlds','Modern history','Contemporary history']),
    field('political-science','Political science',['Political theory','Comparative politics','Public policy']),
    field('international-relations','International relations',['Diplomacy','Security studies','International organizations']),
    field('civilization-studies','Civilization studies',['Culture','Religion as historical institution','Technology and society']),
    field('historical-method','Historical method',['Primary sources','Historiography','Causality'])
  ],['Historical research','Diplomacy','Public policy','Cultural institutions','International analysis'],[
    step('history-foundations','Chronology, geography and source literacy'),
    step('history-systems','Civilizations, political institutions and social change',['history-foundations']),
    step('history-analysis','Comparative and international analysis',['history-systems']),
    step('history-research','Independent historical or policy research',['history-analysis'])
  ]),
  domain('language-communication','Language and Communication','Language structures, multilingual competence and effective expression.',[
    field('linguistics','Linguistics',['Phonetics','Phonology','Morphology','Syntax','Semantics','Pragmatics']),
    field('language-acquisition','Language acquisition',['Second-language learning','Sociolinguistics','Corpus methods']),
    field('writing-rhetoric','Writing and rhetoric',['Composition','Argumentation','Editing','Style']),
    field('public-speaking','Public speaking',['Speech design','Delivery','Audience adaptation']),
    field('translation','Translation and interpretation',['Meaning transfer','Register','Intercultural mediation'])
  ],['Translation','Education','Publishing','Communication','Research'],[
    step('language-foundations','Sound, vocabulary and grammar'),
    step('language-fluency','Comprehension and production',['language-foundations']),
    step('language-specialty','Rhetoric, translation or linguistics',['language-fluency']),
    step('language-creation','Advanced multilingual communication and research',['language-specialty'])
  ]),
  domain('arts-creative-domains','Arts and Creative Domains','Creative practice, aesthetic analysis and design.',[
    field('visual-arts','Visual arts',['Drawing','Painting','Sculpture','Photography','Digital art']),
    field('music','Music',['Theory','Performance','Composition','Production','Musicology']),
    field('design','Design',['Graphic design','Industrial design','Interaction design','Service design']),
    field('performing-arts','Performing arts',['Theatre','Dance','Performance studies']),
    field('creative-writing','Creative writing',['Fiction','Poetry','Screenwriting','Narrative design'])
  ],['Creative industries','Design','Media production','Performance','Arts research'],[
    step('arts-foundations','Observation, technique and creative vocabulary'),
    step('arts-practice','Structured practice and critique',['arts-foundations']),
    step('arts-creation','Original work and iterative development',['arts-practice']),
    step('arts-portfolio','Portfolio, research and public presentation',['arts-creation'])
  ]),
  domain('research-scientific-method','Research and Scientific Method','Independent inquiry, evidence evaluation and reproducible knowledge creation.',[
    field('research-design','Research design',['Questions','Hypotheses','Variables','Sampling']),
    field('literature-review','Literature and source evaluation',['Search strategy','Critical appraisal','Synthesis']),
    field('measurement','Measurement and data quality',['Validity','Reliability','Bias','Uncertainty']),
    field('analysis','Analysis',['Qualitative methods','Quantitative methods','Causal reasoning']),
    field('research-ethics','Research ethics',['Consent','Privacy','Integrity','Reproducibility']),
    field('scientific-writing','Scientific communication',['Reports','Peer review','Visualization','Replication'])
  ],['Academic research','R&D','Policy research','Independent investigation','Scientific communication'],[
    step('research-foundations','Logic, evidence and research ethics'),
    step('research-methods','Question design, literature and methodology',['research-foundations']),
    step('research-analysis','Data analysis and uncertainty',['research-methods']),
    step('research-output','Reproducible independent research',['research-analysis'])
  ]),
  domain('leadership-team-intelligence','Leadership and Team Intelligence','Coordinating people, decisions and responsibility.',[
    field('leadership','Leadership',['Leadership models','Delegation','Coaching']),
    field('teamwork','Teamwork',['Roles','Trust','Coordination','Feedback']),
    field('conflict','Conflict resolution',['Mediation','Negotiation','Difficult conversations']),
    field('crisis-management','Crisis management',['Situational awareness','Decision protocols','Recovery']),
    field('organizational-psychology','Organizational psychology',['Motivation','Culture','Change management'])
  ],['Team leadership','Project coordination','Community initiatives','Organizational development'],[
    step('lead-foundations','Self-management, communication and responsibility'),
    step('lead-team','Team dynamics and collaboration',['lead-foundations']),
    step('lead-systems','Delegation, conflict and organizational change',['lead-team']),
    step('lead-practice','Supervised leadership projects and reflection',['lead-systems'])
  ]),
  domain('practical-operational-intelligence','Practical and Operational Intelligence','Everyday systems literacy, safe problem solving and preparedness.',[
    field('safety','Safety and preparedness',['Risk awareness','Emergency planning','Reliable help-seeking']),
    field('practical-skills','Practical problem solving',['Basic repairs literacy','Tool safety concepts','Troubleshooting']),
    field('household-systems','Household and infrastructure literacy',['Utilities','Maintenance planning','Resource use']),
    field('documentation','Operational documentation',['Checklists','Procedures','Handover notes']),
    field('logistics-practice','Practical logistics',['Planning','Supplies','Coordination'])
  ],['Community preparedness','Facilities operations','Practical project work','Household systems'],[
    step('practical-foundations','Safety, observation and instruction-following'),
    step('practical-methods','Troubleshooting and documentation',['practical-foundations']),
    step('practical-systems','Planning, maintenance and coordination',['practical-methods']),
    step('practical-project','Supervised practical projects',['practical-systems'])
  ]),
  domain('engineering-technology','Engineering and Technology','Designing, testing and improving physical and digital systems.',[
    field('mechanical-engineering','Mechanical engineering',['Statics','Dynamics','Materials','Thermal systems']),
    field('electrical-engineering','Electrical engineering',['Circuits','Electronics','Power systems','Control']),
    field('civil-engineering','Civil engineering',['Structures','Geotechnics','Transport','Water systems']),
    field('chemical-engineering','Chemical engineering',['Process systems','Thermodynamics','Reaction engineering']),
    field('biomedical-engineering','Biomedical engineering',['Medical devices','Biomechanics','Biomaterials']),
    field('systems-engineering','Systems engineering',['Requirements','Architecture','Reliability','Verification'])
  ],['Mechanical','Electrical','Civil','Chemical','Biomedical','Systems engineering'],[
    step('engineering-foundations','Mathematics, physics and technical drawing'),
    step('engineering-core','Mechanics, materials, circuits and systems',['engineering-foundations']),
    step('engineering-design','Modeling, prototyping and verification',['engineering-core']),
    step('engineering-specialty','Specialist engineering study and supervised projects',['engineering-design'])
  ]),
  domain('agriculture-food-systems','Agriculture and Food Systems','Food production, soil, plants, animals and resilient supply systems.',[
    field('agronomy','Agronomy',['Soil science','Crop systems','Plant health','Irrigation']),
    field('food-science','Food science',['Food chemistry','Microbiology','Processing','Quality systems']),
    field('agroecology','Agroecology',['Biodiversity','Sustainable farming','Resource cycles']),
    field('forestry','Forestry',['Forest ecology','Conservation','Silviculture']),
    field('fisheries','Fisheries and aquaculture',['Aquatic systems','Stock management','Aquaculture'])
  ],['Crop science','Food safety','Agricultural technology','Forestry','Aquaculture'],[
    step('food-foundations','Biology, chemistry, ecology and systems thinking'),
    step('food-systems','Soil, crops, animals and food systems',['food-foundations']),
    step('food-technology','Production, quality and sustainability',['food-systems']),
    step('food-research','Applied agricultural or food-systems project',['food-technology'])
  ]),
  domain('media-information','Media and Information Literacy','Understanding, creating and evaluating information and media.',[
    field('journalism','Journalism',['Reporting','Verification','Interviewing','Editorial ethics']),
    field('media-studies','Media studies',['Media systems','Representation','Audience analysis']),
    field('information-literacy','Information literacy',['Search strategy','Misinformation analysis','Source verification']),
    field('digital-media','Digital media production',['Audio','Video','Interactive storytelling'])
  ],['Journalism','Media production','Communication','Information research'],[
    step('media-foundations','Source literacy and communication'),
    step('media-analysis','Media systems and verification',['media-foundations']),
    step('media-production','Ethical content creation',['media-analysis']),
    step('media-portfolio','Independent evidence-led media project',['media-production'])
  ]),
  domain('ethics-philosophy','Philosophy and Ethics','Conceptual analysis, ethical reasoning and intellectual traditions.',[
    field('logic','Logic',['Deduction','Induction','Fallacies','Argument maps']),
    field('epistemology','Epistemology',['Knowledge','Evidence','Skepticism','Scientific realism']),
    field('ethics','Ethics',['Normative theories','Applied ethics','Professional ethics']),
    field('political-philosophy','Political philosophy',['Justice','Rights','Authority','Freedom']),
    field('philosophy-history','History of philosophy',['Ancient','Medieval','Modern','Contemporary'])
  ],['Research','Ethics review','Public reasoning','Education','Policy'],[
    step('philosophy-foundations','Concepts, definitions and argument structure'),
    step('philosophy-traditions','Logic, epistemology and ethical theories',['philosophy-foundations']),
    step('philosophy-application','Applied ethical and political analysis',['philosophy-traditions']),
    step('philosophy-research','Independent philosophical inquiry',['philosophy-application'])
  ])
];

export function getHumanKnowledgeDomain(domainId) {
  return humanKnowledgeDomains.find((item) => item.id === domainId) ?? null;
}

export function validateHumanKnowledgeTaxonomy(domains = humanKnowledgeDomains) {
  const errors = [];
  if (!Array.isArray(domains)) return { errors: ['domains_must_be_array'] };
  const ids = new Set();
  const stableSubfieldIds = new Set();
  for (const item of domains) {
    if (!item || typeof item.id !== 'string' || !item.id || ids.has(item.id)) {
      errors.push('missing_or_duplicate_domain_id');
      continue;
    }
    ids.add(item.id);
    if (!item.name || !Array.isArray(item.fields) || item.fields.length === 0 ||
        !Array.isArray(item.sectors) || item.sectors.length === 0 ||
        !Array.isArray(item.pathway) || item.pathway.length < 2) {
      errors.push(`incomplete_domain:${item.id}`);
    }
    const fieldIds = new Set();
    for (const entry of item.fields ?? []) {
      if (!entry?.id || fieldIds.has(entry.id)) errors.push(`missing_or_duplicate_field:${item.id}`);
      if (entry?.id) fieldIds.add(entry.id);
      if (!entry?.name || !Array.isArray(entry.subfields)) errors.push(`incomplete_field:${item.id}`);
      for (const [subfieldIndex, subfield] of (entry?.subfields ?? []).entries()) {
        if (typeof subfield === 'string') {
          if (!subfield.trim()) errors.push(`invalid_subfield:${item.id}:${entry?.id}:${subfieldIndex}`);
          continue;
        }
        if (!subfield || typeof subfield !== 'object' || Array.isArray(subfield) ||
            typeof subfield.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(subfield.id) ||
            typeof subfield.name !== 'string' || !subfield.name.trim()) {
          errors.push(`invalid_subfield:${item.id}:${entry?.id}:${subfieldIndex}`);
          continue;
        }
        if (subfield.id !== createStableSubfieldId(entry.id, subfield.name)) {
          errors.push(`non_canonical_subfield_id:${item.id}:${entry.id}:${subfield.id}`);
        }
        if (stableSubfieldIds.has(subfield.id)) {
          errors.push(`duplicate_subfield_id:${subfield.id}`);
        }
        stableSubfieldIds.add(subfield.id);
      }
    }
    const stepIds = new Set();
    for (const itemStep of item.pathway ?? []) {
      if (!itemStep?.id || stepIds.has(itemStep.id) || !Array.isArray(itemStep.prerequisites)) {
        errors.push(`invalid_pathway_step:${item.id}`);
      }
      if (itemStep?.id) stepIds.add(itemStep.id);
    }

    const pathwayById = new Map((item.pathway ?? [])
      .filter((entry) => typeof entry?.id === 'string' && entry.id)
      .map((entry) => [entry.id, entry]));
    for (const itemStep of item.pathway ?? []) {
      for (const prerequisiteId of itemStep?.prerequisites ?? []) {
        if (!pathwayById.has(prerequisiteId)) {
          errors.push(`missing_pathway_prerequisite:${item.id}:${itemStep.id}:${prerequisiteId}`);
        }
      }
    }

    const visitingPathway = new Set();
    const visitedPathway = new Set();
    function visitPathway(stepId) {
      if (visitingPathway.has(stepId)) return true;
      if (visitedPathway.has(stepId)) return false;
      visitingPathway.add(stepId);
      const currentStep = pathwayById.get(stepId);
      for (const prerequisiteId of currentStep?.prerequisites ?? []) {
        if (pathwayById.has(prerequisiteId) && visitPathway(prerequisiteId)) return true;
      }
      visitingPathway.delete(stepId);
      visitedPathway.add(stepId);
      return false;
    }
    for (const stepId of pathwayById.keys()) {
      if (visitPathway(stepId)) {
        errors.push(`pathway_cycle:${item.id}:${stepId}`);
        break;
      }
    }

    if (item.qualification !== 'educational_pathway_only') errors.push(`qualification_boundary_missing:${item.id}`);
  }
  return { errors };
}
