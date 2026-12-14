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
      concept('digital-basics', 'Systèmes numériques et données', 'foundation'),
      concept('logic', 'Logique et conditions', 'beginner', ['digital-basics']),
      concept('variables', 'Variables et types', 'beginner', ['digital-basics']),
      concept('control-flow', 'Boucles et contrôle du flux', 'beginner', ['logic', 'variables']),
      concept('functions', 'Fonctions et modularité', 'intermediate', ['control-flow']),
      concept('data-structures', 'Structures de données', 'intermediate', ['functions']),
      concept('algorithms', 'Algorithmique et complexité', 'advanced', ['data-structures']),
      concept('testing', 'Tests et débogage', 'intermediate', ['functions']),
      concept('architecture', 'Architecture logicielle', 'expert', ['algorithms', 'testing'])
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
};

export const getKnowledgeGraph = (subjectId) => Object.values(knowledgeGraphs).find((graph) => graph.subjectId === subjectId) ?? null;
