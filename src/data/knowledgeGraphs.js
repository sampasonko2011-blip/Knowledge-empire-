const concept = (id, title, level, prerequisites = [], domain = 'Fondamentaux') => ({ id, title, level, prerequisites, domain });

export const knowledgeGraphs = {
  mathematiques: {
    subjectId: 'mathematiques',
    concepts: [
      concept('numbers', 'Nombres et opérations', 'foundation'),
      concept('fractions', 'Fractions et proportions', 'foundation', ['numbers']),
      concept('signed-numbers', 'Nombres relatifs', 'foundation', ['numbers']),
      concept('powers', 'Puissances et notation scientifique', 'beginner', ['numbers']),
      concept('algebraic-expressions', 'Expressions littérales', 'beginner', ['fractions', 'signed-numbers']),
      concept('equations', 'Équations', 'intermediate', ['algebraic-expressions']),
      concept('functions', 'Fonctions et représentations', 'intermediate', ['equations']),
      concept('affine-functions', 'Fonctions affines', 'intermediate', ['functions']),
      concept('geometry', 'Géométrie et raisonnement', 'foundation'),
      concept('similarity', 'Thalès et similitude', 'intermediate', ['geometry', 'fractions']),
      concept('trigonometry', 'Trigonométrie', 'advanced', ['similarity', 'functions']),
      concept('statistics', 'Statistiques descriptives', 'beginner', ['fractions']),
      concept('probability', 'Probabilités', 'intermediate', ['fractions', 'statistics']),
      concept('proof', 'Démonstration et logique mathématique', 'advanced', ['equations', 'geometry'])
    ]
  },
  informatique: {
    subjectId: 'informatique',
    concepts: [
      concept('digital-basics', 'Systèmes numériques et données', 'foundation', [], 'Fondamentaux numériques'),
      concept('computer-architecture', 'Architecture des ordinateurs', 'beginner', ['digital-basics'], 'Architecture matérielle'),
      concept('cpu-architecture', 'Processeur et architecture CPU', 'intermediate', ['computer-architecture'], 'Architecture matérielle'),
      concept('motherboard-chipset', 'Cartes mères et chipset', 'intermediate', ['computer-architecture'], 'Architecture matérielle'),
      concept('vrm-power-regulation', 'Modules de régulation de tension (VRM)', 'advanced', ['motherboard-chipset'], 'Architecture matérielle'),
      concept('memory-storage', 'Mémoire et stockage', 'intermediate', ['computer-architecture'], 'Architecture matérielle'),
      concept('gpu-architecture', 'Architecture GPU', 'advanced', ['computer-architecture'], 'Architecture matérielle'),
      concept('power-cooling', 'Alimentation et refroidissement', 'advanced', ['cpu-architecture', 'gpu-architecture', 'vrm-power-regulation'], 'Architecture matérielle'),
      concept('firmware-bios-uefi', 'Firmware et BIOS/UEFI', 'advanced', ['computer-architecture', 'motherboard-chipset'], 'Architecture matérielle'),
      concept('interfaces-expansion-buses', 'Interfaces et bus d’extension', 'intermediate', ['motherboard-chipset'], 'Architecture matérielle'),
      concept('hardware-compatibility-diagnostics', 'Compatibilité et diagnostic matériel', 'expert', ['cpu-architecture', 'motherboard-chipset', 'vrm-power-regulation', 'memory-storage', 'gpu-architecture', 'power-cooling', 'firmware-bios-uefi', 'interfaces-expansion-buses'], 'Architecture matérielle')
    ]
  },
  physiqueChimie: {
    subjectId: 'physique-chimie',
    concepts: [
      concept('measurement', 'Grandeurs, unités et mesures', 'foundation'),
      concept('matter', 'États et propriétés de la matière', 'foundation'),
      concept('motion', 'Mouvement et vitesse', 'beginner', ['measurement']),
      concept('forces', 'Forces et interactions', 'intermediate', ['motion']),
      concept('energy', 'Énergie et conservation', 'intermediate', ['forces']),
      concept('atoms', 'Atomes et molécules', 'beginner', ['matter']),
      concept('reactions', 'Transformations chimiques', 'intermediate', ['atoms']),
      concept('electricity', 'Circuits et grandeurs électriques', 'intermediate', ['measurement']),
      concept('modeling', 'Modélisation et incertitudes', 'advanced', ['energy', 'reactions', 'electricity'])
    ]
  },
  histoireGeographie: {
    subjectId: 'histoire-geographie',
    concepts: [
      concept('sources', 'Identifier et critiquer les sources', 'foundation'),
      concept('chronology', 'Chronologie et périodisation', 'foundation', ['sources']),
      concept('causality', 'Causes, conséquences et acteurs', 'intermediate', ['chronology']),
      concept('historiography', 'Interprétations et historiographie', 'advanced', ['causality']),
      concept('maps', 'Lire cartes et échelles', 'foundation'),
      concept('territories', 'Territoires et dynamiques spatiales', 'intermediate', ['maps']),
      concept('globalization', 'Mondialisation et interdépendances', 'advanced', ['territories', 'causality'])
    ]
  },
  anglaisA: {
    subjectId: 'anglais-a',
    concepts: [
      concept('english-sounds', 'Phonologie et prononciation', 'foundation'),
      concept('core-vocabulary', 'Vocabulaire fondamental', 'foundation'),
      concept('sentence-structure', 'Structure de la phrase', 'beginner', ['core-vocabulary']),
      concept('verb-systems', 'Temps et aspects verbaux', 'intermediate', ['sentence-structure']),
      concept('listening', 'Compréhension orale', 'beginner', ['english-sounds', 'core-vocabulary']),
      concept('reading', 'Compréhension écrite et inférences', 'intermediate', ['sentence-structure']),
      concept('argumentation', 'Argumentation et expression nuancée', 'advanced', ['verb-systems', 'reading'])
    ]
  }
  ,espagnol: {
    subjectId: 'espagnol',
    concepts: [
      concept('spanish-sounds', 'Sons et prononciation espagnols', 'foundation'),
      concept('spanish-vocabulary', 'Vocabulaire de base', 'foundation'),
      concept('gender-number', 'Genre, nombre et déterminants', 'beginner', ['spanish-vocabulary']),
      concept('present-tense', 'Présent et verbes fréquents', 'beginner', ['gender-number']),
      concept('past-tenses', 'Passés et récit', 'intermediate', ['present-tense']),
      concept('subjunctive', 'Subjonctif et nuances', 'advanced', ['past-tenses']),
      concept('oral-expression', 'Interaction et expression orale', 'intermediate', ['spanish-sounds', 'present-tense'])
    ]
  },
  civics: {
    subjectId: 'civics',
    concepts: [
      concept('citizenship', 'Citoyenneté et droits fondamentaux', 'foundation'),
      concept('institutions', 'Institutions et séparation des pouvoirs', 'beginner', ['citizenship']),
      concept('law', 'Règle de droit et hiérarchie des normes', 'intermediate', ['institutions']),
      concept('democracy', 'Démocratie et représentation', 'intermediate', ['institutions']),
      concept('public-policy', 'Politiques publiques et intérêt général', 'advanced', ['law', 'democracy']),
      concept('deliberation', 'Débat, argumentation et délibération', 'advanced', ['citizenship', 'democracy'])
    ]
  },
  economie: {
    subjectId: 'economie',
    concepts: [
      concept('scarcity', 'Rareté, besoins et choix', 'foundation'),
      concept('supply-demand', 'Offre, demande et prix', 'beginner', ['scarcity']),
      concept('incentives', 'Incitations et coûts d’opportunité', 'intermediate', ['scarcity']),
      concept('firms-markets', 'Entreprises et structures de marché', 'intermediate', ['supply-demand']),
      concept('macroeconomics', 'Production, croissance et inflation', 'advanced', ['supply-demand']),
      concept('game-theory', 'Stratégie et théorie des jeux', 'advanced', ['incentives', 'firms-markets']),
      concept('causal-analysis', 'Données et raisonnement causal', 'research', ['macroeconomics'])
    ]
  },
  geopoliticsIR: {
    subjectId: 'geopolitics-ir',
    concepts: [
      concept('geographic-foundations', 'Territoires, ressources et échelles', 'foundation'),
      concept('actors', 'États et acteurs non étatiques', 'beginner', ['geographic-foundations']),
      concept('power', 'Puissance et influence', 'intermediate', ['actors']),
      concept('conflict-cooperation', 'Conflits, alliances et coopération', 'intermediate', ['power']),
      concept('international-law', 'Droit et institutions internationales', 'advanced', ['actors']),
      concept('strategic-analysis', 'Scénarios et analyse stratégique', 'research', ['conflict-cooperation', 'international-law'])
    ]
  },
  hgAnglais: {
    subjectId: 'hg-anglais',
    concepts: [
      concept('hg-en-vocabulary', 'Geography and history vocabulary', 'foundation'),
      concept('maps-en', 'Maps, scale and spatial description', 'beginner', ['hg-en-vocabulary']),
      concept('historical-sources-en', 'Historical sources and context', 'beginner', ['hg-en-vocabulary']),
      concept('geographical-processes-en', 'Territories and spatial dynamics', 'intermediate', ['maps-en']),
      concept('historical-causality-en', 'Historical causality and change', 'intermediate', ['historical-sources-en']),
      concept('hg-argument-en', 'Evidence-based academic argument', 'advanced', ['geographical-processes-en', 'historical-causality-en'])
    ]
  },
  mathsAnglais: {
    subjectId: 'maths-anglais',
    concepts: [
      concept('math-en-language', 'Mathematical language in English', 'foundation'),
      concept('math-en-numbers', 'Numbers, fractions and ratios', 'foundation', ['math-en-language']),
      concept('math-en-algebra', 'Algebraic expressions and equations', 'beginner', ['math-en-numbers']),
      concept('math-en-functions', 'Functions, graphs and modeling', 'intermediate', ['math-en-algebra']),
      concept('math-en-proof', 'Proof and mathematical argument', 'advanced', ['math-en-functions'])
    ]
  },
  artsPlastiques: {
    subjectId: 'arts-plastiques',
    concepts: [
      concept('visual-observation', 'Observation et langage visuel', 'foundation'),
      concept('elements-design', 'Ligne, forme, couleur et composition', 'beginner', ['visual-observation']),
      concept('materials-techniques', 'Matières, outils et techniques', 'beginner', ['visual-observation']),
      concept('visual-experiment', 'Expérimentation et intention artistique', 'intermediate', ['elements-design', 'materials-techniques']),
      concept('art-history', 'Contextes et références artistiques', 'advanced', ['visual-observation']),
      concept('critical-review', 'Analyse critique et démarche de création', 'advanced', ['visual-experiment', 'art-history'])
    ]
  },
  musique: {
    subjectId: 'musique',
    concepts: [
      concept('active-listening', 'Écoute active et paramètres du son', 'foundation'),
      concept('rhythm', 'Pulsation, rythme et mesure', 'beginner', ['active-listening']),
      concept('pitch', 'Hauteur, intervalles et gammes', 'beginner', ['active-listening']),
      concept('harmony', 'Accords et harmonie', 'intermediate', ['pitch']),
      concept('notation', 'Notation et lecture musicale', 'intermediate', ['rhythm', 'pitch']),
      concept('composition', 'Composition et arrangement', 'advanced', ['harmony', 'notation']),
      concept('improvisation', 'Improvisation et interprétation', 'advanced', ['harmony', 'rhythm'])
    ]
  },
  svt: {
    subjectId: 'svt',
    concepts: [
      concept('scientific-method', 'Démarche scientifique et preuve', 'foundation'),
      concept('cell-biology', 'Cellules et organisation du vivant', 'beginner', ['scientific-method']),
      concept('genetics', 'Hérédité et information génétique', 'intermediate', ['cell-biology']),
      concept('ecosystems', 'Écosystèmes et interactions', 'beginner', ['scientific-method']),
      concept('human-physiology', 'Fonctions et régulations du corps', 'intermediate', ['cell-biology']),
      concept('earth-systems', 'Système Terre et dynamique géologique', 'intermediate', ['scientific-method']),
      concept('experimental-biology', 'Expériences, données et interprétation', 'advanced', ['genetics', 'ecosystems', 'human-physiology'])
    ]
  },
  technologie: {
    subjectId: 'technologie',
    concepts: [
      concept('design-problem', 'Besoin, usage et cahier des charges', 'foundation'),
      concept('systems', 'Systèmes techniques et fonctions', 'beginner', ['design-problem']),
      concept('materials', 'Matériaux et contraintes', 'beginner', ['design-problem']),
      concept('prototyping', 'Prototypage et conception', 'intermediate', ['systems', 'materials']),
      concept('control', 'Commande, capteurs et automatisation', 'advanced', ['systems']),
      concept('verification', 'Tests, fiabilité et amélioration', 'advanced', ['prototyping', 'control'])
    ]
  },
  voltaire: {
    subjectId: 'voltaire',
    concepts: [
      concept('french-orthography', 'Orthographe lexicale et grammaticale', 'foundation'),
      concept('grammar', 'Classes grammaticales et fonctions', 'beginner', ['french-orthography']),
      concept('conjugation', 'Conjugaison et valeurs des temps', 'beginner', ['grammar']),
      concept('syntax', 'Syntaxe et construction de la phrase', 'intermediate', ['grammar', 'conjugation']),
      concept('semantics', 'Lexique, sens et nuances', 'intermediate', ['french-orthography']),
      concept('writing', 'Rédaction, argumentation et révision', 'advanced', ['syntax', 'semantics'])
    ]
  }
};

export const getKnowledgeGraph = (subjectId) => Object.values(knowledgeGraphs).find((graph) => graph.subjectId === subjectId) ?? null;
