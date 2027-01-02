const lesson = (input) => Object.freeze({
  ...input,
  objectives: Object.freeze([...input.objectives]),
  workedExamples: Object.freeze([...input.workedExamples]),
  checksForUnderstanding: Object.freeze([...input.checksForUnderstanding]),
  commonMistakes: Object.freeze([...input.commonMistakes]),
  relatedConceptIds: Object.freeze([...(input.relatedConceptIds ?? [])]),
  masteryDecision: 'not_assessed',
  evidenceBoundary: 'lesson_checks_are_formative_only'
});

export const lessons = Object.freeze([
  lesson({
    id: 'maths-numbers-and-operations-v1', subjectId: 'mathematiques', conceptId: 'numbers', cognitiveTags: ['reasoning', 'quantitative_reasoning', 'working_memory', 'problem_solving', 'number_sense', 'estimation'],
    title: 'Nombres et opérations : comprendre, représenter et choisir un modèle',
    explanation: 'Les nombres permettent de décrire des quantités, des positions, des mesures et des relations. Pour interpréter un nombre, commence par identifier ce qu’il compte, l’unité utilisée et le contexte. Dans l’écriture décimale, la valeur d’un chiffre dépend de sa position : dans 4 582, le 4 représente quatre milliers, le 5 cinq centaines, le 8 huit dizaines et le 2 deux unités. Le zéro peut servir de chiffre de position et représente aussi une quantité nulle. La droite graduée donne un modèle spatial : les nombres augmentent vers la droite et diminuent vers la gauche. Les opérations décrivent des relations différentes. L’addition réunit des quantités ou mesure une augmentation ; la soustraction compare deux quantités ou mesure un écart ; la multiplication exprime des groupes égaux, une mise à l’échelle ou une aire ; la division partage en parts égales ou détermine combien de groupes d’une taille donnée sont contenus dans une quantité. Une même situation peut parfois être modélisée de plusieurs façons, mais les unités et la question déterminent le modèle pertinent. Les propriétés de commutativité et d’associativité autorisent certains réordonnancements de l’addition et de la multiplication ; elles ne s’appliquent pas de la même façon à la soustraction et à la division. La distributivité relie multiplication et addition. Pour une expression comportant plusieurs opérations, les parenthèses indiquent le regroupement, puis on applique les priorités opératoires de manière cohérente. Une estimation avant le calcul aide à détecter un résultat impossible ; une opération inverse, une représentation ou une substitution fournit un contrôle indépendant. Enfin, un calcul n’est interprétable que si l’unité, l’échelle et les hypothèses sont explicites. Le but n’est pas de choisir une opération à partir d’un mot-clé isolé, mais de construire un modèle fidèle à la situation.',
    objectives: [
      { id: 'number-representation', description: 'Interpréter les nombres entiers et décimaux avec la valeur de position, le zéro et la droite graduée.', successCriteria: ['Décomposer un nombre selon la valeur de ses chiffres.', 'Placer et comparer des nombres sur une droite graduée.', 'Expliquer le rôle du zéro dans une écriture positionnelle.'] },
      { id: 'operation-meaning', description: 'Relier les quatre opérations à des modèles et situations quantitatives.', successCriteria: ['Distinguer réunion, écart, groupes égaux et partage.', 'Préciser les unités et la grandeur recherchée.', 'Justifier le choix d’une opération sans s’appuyer uniquement sur un mot-clé.'] },
      { id: 'calculation-control', description: 'Calculer, estimer et vérifier un résultat en respectant les propriétés et priorités opératoires.', successCriteria: ['Appliquer correctement les propriétés pertinentes.', 'Utiliser parenthèses et priorités opératoires.', 'Contrôler le résultat par estimation, opération inverse ou représentation.'] }
    ],
    prerequisites: [],
    levelPathways: {
      foundation: 'Manipuler des collections, des bandes de valeur et une droite graduée. Lire, écrire, décomposer et comparer des nombres ; représenter addition, soustraction, groupes égaux et partage avec des objets ou des dessins.',
      core: 'Effectuer les quatre opérations sur des nombres entiers et décimaux adaptés au niveau. Traduire des situations en expressions, utiliser les propriétés de calcul et vérifier systématiquement les unités et la vraisemblance.',
      advanced: 'Résoudre des problèmes à plusieurs étapes, comparer calcul mental, calcul posé et décomposition, analyser les effets d’un changement d’échelle et justifier les priorités opératoires.',
      challenge: 'Construire un modèle quantitatif pour une situation nouvelle avec contraintes et données superflues ; comparer plusieurs solutions, démontrer leur équivalence lorsque c’est possible et identifier les hypothèses qui limitent le modèle.'
    },
    workedExamples: [
      { prompt: 'Décompose 5 307 en milliers, centaines, dizaines et unités.', solution: '5 307 = 5 000 + 300 + 0 + 7.', reasoning: 'Chaque chiffre est multiplié par la valeur de sa position. Le zéro indique qu’il n’y a aucune dizaine ; il conserve néanmoins la place des unités.', representation: 'place-value-chart' },
      { prompt: 'Une salle possède 7 rangées de 18 sièges. Il y a déjà 23 personnes assises. Combien de sièges restent libres si tous les sièges sont utilisables ?', solution: '7 × 18 = 126 sièges ; 126 − 23 = 103 sièges libres.', reasoning: 'La disposition en rangées correspond à des groupes égaux : multiplication pour le total, puis soustraction des sièges occupés. L’unité reste le siège.', representation: 'equal-groups-and-bar-model' },
      { prompt: 'Une randonnée mesure 12,6 km. Une équipe a parcouru 3,8 km le matin puis 4,25 km l’après-midi. Quelle distance reste-t-il ?', solution: '12,6 − (3,8 + 4,25) = 12,6 − 8,05 = 4,55 km.', reasoning: 'On additionne d’abord les distances parcourues, puis on retire ce total à la distance complète. Une estimation (12,6 − environ 8 ≈ 4,6) confirme l’ordre de grandeur.', representation: 'distance-bar-model' }
    ],
    checksForUnderstanding: [
      { prompt: 'Dans 6 042, que représentent le 6, le 4 et le 0 ?', expectedResponse: '6 milliers, 4 dizaines et aucune centaine ; le zéro maintient la position des dizaines et unités.', feedback: 'Décompose le nombre en 6 000 + 0 + 40 + 2 et relie chaque chiffre à sa position.' },
      { prompt: 'Une boîte contient 9 sachets de 12 billes. Pourquoi la multiplication est-elle adaptée ?', expectedResponse: 'Il y a 9 groupes égaux de 12 billes ; le total est 9 × 12 = 108 billes.', feedback: 'Dessine neuf groupes contenant chacun douze éléments et distingue le nombre de groupes de la taille de chaque groupe.' },
      { prompt: 'Pourquoi 18 − 5 et 18 ÷ 5 ne répondent-ils pas à la même question ?', expectedResponse: 'La soustraction mesure un écart ou un reste ; la division mesure un partage ou le nombre de groupes de taille donnée.', feedback: 'Ajoute les unités à chaque expression et formule une question concrète correspondant à chacune.' }
    ],
    commonMistakes: [
      { misconception: 'Un chiffre garde la même valeur quelle que soit sa position.', correction: 'Utilise un tableau de numération et décompose le nombre en unités, dizaines, centaines et milliers.' },
      { misconception: 'Le zéro peut être supprimé sans changer le nombre.', correction: 'Compare 504, 54 et 5 040 ; le zéro peut marquer une position vide et modifier la valeur des autres chiffres.' },
      { misconception: 'Un mot comme « reste » ou « fois » suffit toujours à choisir l’opération.', correction: 'Représente les quantités, précise l’unité recherchée et vérifie si la relation est un total, un écart, des groupes égaux ou un partage.' },
      { misconception: 'La soustraction et la division peuvent être réordonnées comme l’addition et la multiplication.', correction: 'Teste avec des nombres simples : 8 − 3 n’est pas 3 − 8, et 12 ÷ 3 n’est pas 3 ÷ 12.' }
    ],
    retrievalPractice: [
      { prompt: 'Sans notes, explique la valeur de position dans 7 205.', expectedResponse: '7 milliers, 2 centaines, 0 dizaine et 5 unités.' },
      { prompt: 'Cite les quatre opérations et décris une situation représentée par chacune.', expectedResponse: 'Addition : réunir ; soustraction : écart ou retrait ; multiplication : groupes égaux ou échelle ; division : partage ou mesure du nombre de groupes.' },
      { prompt: 'Comment peux-tu vérifier un résultat de division ?', expectedResponse: 'Multiplier le quotient par le diviseur et tenir compte du reste éventuel ; vérifier aussi les unités et l’ordre de grandeur.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Décompose trois nombres contenant des zéros et explique la valeur de chaque chiffre.' },
      { delay: 'one_week', prompt: 'Résous un problème de deux opérations et justifie le modèle avant de calculer.' },
      { delay: 'one_month', prompt: 'Crée une situation où deux opérations différentes sont plausibles au départ, puis explique quelle information permet de trancher.' }
    ],
    transferTasks: [
      { context: 'Gestion d’un budget fictif', prompt: 'À partir d’un budget, de plusieurs achats et d’une remise, construis deux méthodes de calcul et compare leurs étapes.', evidence: 'Expressions cohérentes, unités monétaires conservées, estimation préalable et vérification finale.' },
      { context: 'Mesures et sciences', prompt: 'Interprète une série de mesures répétées, calcule un total ou une moyenne adaptée et explique ce que le résultat représente.', evidence: 'Choix d’opération justifié, unité explicite et distinction entre mesure individuelle et résumé.' },
      { context: 'Organisation spatiale', prompt: 'Calcule le nombre d’objets nécessaires pour remplir une disposition rectangulaire, puis adapte le modèle si une rangée est incomplète.', evidence: 'Modèle de groupes ou d’aire pertinent, traitement correct du reste et explication des hypothèses.' }
    ],
    metacognitivePrompts: [
      'Quelle information t’a permis de choisir l’opération, et quelle autre opération aurait pu sembler plausible ?',
      'À quel moment as-tu vérifié les unités et l’ordre de grandeur ?',
      'Quelle représentation (droite, tableau, schéma en barres, groupes) a rendu la relation la plus claire ? Pourquoi ?',
      'Si tu devais expliquer ton raisonnement à quelqu’un, quelle étape serait la plus importante à rendre explicite ?'
    ],
    sources: [
      { title: 'OpenStax Prealgebra 2e — Introduction to Whole Numbers', url: 'https://openstax.org/books/prealgebra-2e/pages/1-1-introduction-to-whole-numbers', accessedAt: '2026-12-31' },
      { title: 'OpenStax Prealgebra 2e — Chapter 1 Key Concepts', url: 'https://openstax.org/books/prealgebra-2e/pages/1-key-concepts', accessedAt: '2026-12-31' },
      { title: 'OpenStax Prealgebra 2e — Use the Language of Algebra', url: 'https://openstax.org/books/prealgebra-2e/pages/2-1-use-the-language-of-algebra', accessedAt: '2026-12-31' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['fractions', 'signed-numbers', 'powers', 'algebraic-expressions']
  }),
  lesson({
    id: 'informatics-digital-systems-v1', subjectId: 'informatique', conceptId: 'digital-basics', cognitiveTags: ['reasoning', 'working_memory', 'systems_thinking', 'problem_solving'],
    title: 'Systèmes numériques : bits, données et représentation',
    explanation: 'Un système numérique représente l’information avec des états discrets. Dans les circuits logiques usuels, un bit prend deux valeurs conventionnelles, 0 ou 1. Un octet regroupe huit bits. Les textes, images, sons et nombres sont encodés selon des conventions : une suite de bits n’a de sens que si l’on connaît son format, son encodage et son contexte. La taille d’un fichier mesure une quantité de données, tandis que le débit décrit une quantité transférée par unité de temps.',
    objectives: ['Distinguer bit, octet, fichier et débit.', 'Expliquer pourquoi un encodage est nécessaire pour interpréter des données.'],
    workedExamples: [{ prompt: 'Combien de bits dans 3 octets ?', solution: '3 × 8 = 24 bits.', reasoning: 'Un octet contient huit bits.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi la même suite binaire peut-elle représenter des informations différentes ?', expectedResponse: 'Parce que son interprétation dépend du format ou de l’encodage utilisé.' }],
    commonMistakes: ['Confondre capacité de stockage et vitesse de transfert.', 'Croire qu’une suite binaire se décode sans connaître son format.'],
    relatedConceptIds: ['computer-architecture']
  }),
  lesson({
    id: 'history-source-criticism-v1', subjectId: 'histoire-geographie', conceptId: 'sources', cognitiveTags: ['reasoning', 'critical_reasoning', 'metacognition', 'evidence_evaluation'],
    title: 'Identifier et critiquer une source historique',
    explanation: 'Une source est une trace mobilisée pour répondre à une question historique ou géographique. Pour l’étudier, identifie sa nature, son auteur ou producteur, sa date, son lieu, son destinataire et son contexte. Distingue ce que le document affirme explicitement de ce que tu en infères. Une source peut être utile sans être neutre ni complète : confronte-la à d’autres documents, vérifie leur provenance et signale les incertitudes. Une critique rigoureuse évalue la portée du document au lieu de le déclarer simplement vrai ou faux.',
    objectives: ['Présenter une source avec ses métadonnées essentielles.', 'Distinguer observation, affirmation, inférence et limite.'],
    workedExamples: [{ prompt: 'Une affiche électorale datée est étudiée pour comprendre une campagne.', solution: 'Identifier l’organisation émettrice, la date, le public visé et le contexte politique.', reasoning: 'L’affiche renseigne sur un message de campagne, pas automatiquement sur l’opinion de toute la population.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi confronter une affiche à des résultats électoraux et à la presse de l’époque ?', expectedResponse: 'Pour trianguler les informations et mesurer ce que chaque source peut réellement établir.' }],
    commonMistakes: ['Confondre le point de vue de l’auteur avec un fait établi.', 'Ignorer la date, le destinataire ou le contexte.'],
    relatedConceptIds: ['chronology']
  }),
  lesson({
    id: 'english-phonology-v1', subjectId: 'anglais-a', conceptId: 'english-sounds', cognitiveTags: ['attention', 'memory_retrieval', 'auditory_discrimination', 'language_retrieval'],
    title: 'English sounds: hearing contrasts before spelling',
    explanation: 'English spelling does not map perfectly to pronunciation. A phoneme is a sound category that can distinguish meaning; a letter or letter group is a spelling choice. Listening practice should focus on contrasts, word stress and connected speech rather than assuming every written letter is pronounced. Use a reliable audio model, listen to a short segment, identify the stressed syllable, then repeat while keeping the target contrast clear. Accent variation is normal: the goal is intelligibility and flexible listening, not imitation of one single accent.',
    objectives: ['Distinguish a sound from its written representation.', 'Notice word stress and meaningful sound contrasts.'],
    workedExamples: [{ prompt: 'Compare the initial sounds in “ship” and “sheep”.', solution: 'The vowel sound differs; the spelling helps but does not fully explain the sound.', reasoning: 'Listening for the vowel contrast prevents guessing pronunciation from letters alone.' }],
    checksForUnderstanding: [{ prompt: 'Why should a learner listen to a word instead of relying only on its spelling ?', expectedResponse: 'Because English spelling is not a fully predictable pronunciation guide.' }],
    commonMistakes: ['Pronouncing every written letter.', 'Treating one accent as the only correct form.'],
    relatedConceptIds: ['core-vocabulary']
  }),
  lesson({
    id: 'spanish-pronunciation-v1', subjectId: 'espagnol', conceptId: 'spanish-sounds', cognitiveTags: ['attention', 'memory_retrieval', 'auditory_discrimination', 'language_retrieval'],
    title: 'Sons et prononciation espagnols',
    explanation: 'La prononciation espagnole repose sur des correspondances graphie-son souvent plus régulières que celles de l’anglais, mais plusieurs lettres changent de réalisation selon leur environnement et les variétés régionales. La lettre h est généralement muette ; la lettre j représente un son fricatif ; c et z varient notamment entre certaines régions d’Espagne et la plupart des variétés latino-américaines. L’accent tonique aide à identifier le rythme du mot. Pour progresser, écoute un modèle précis, repère les syllabes, puis compare ta production sans confondre variation régionale et erreur.',
    objectives: ['Repérer syllabes et accent tonique.', 'Identifier des variations de prononciation liées aux lettres c, z, j et h.'],
    workedExamples: [{ prompt: 'Observer “hola”, “jardín” et “cena”.', solution: 'Le h de hola est muet ; j de jardín est un son fricatif ; c de cena se prononce différemment selon les variétés.', reasoning: 'Le contexte orthographique et la variété linguistique guident la prononciation.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi faut-il préciser la variété régionale lorsqu’on décrit la prononciation de c devant e ?', expectedResponse: 'Parce que plusieurs réalisations régionales sont utilisées.' }],
    commonMistakes: ['Prononcer le h initial.', 'Présenter une variante régionale comme universelle.'],
    relatedConceptIds: ['spanish-vocabulary']
  }),
  lesson({
    id: 'civics-citizenship-v1', subjectId: 'civics', conceptId: 'citizenship', cognitiveTags: ['reasoning', 'critical_reasoning', 'perspective_taking'],
    title: 'Citizenship, rights and responsibilities',
    explanation: 'Citizenship describes membership in a political community and the rights, responsibilities and forms of participation associated with it. Rights may be protected by a constitution, statutes and international commitments, but their scope and enforcement depend on the legal system. A careful civic analysis identifies the right involved, the institution responsible, the applicable rule and the available remedy. Participation includes voting where eligible, public debate, community action and holding institutions accountable. Rights and responsibilities should be discussed without assuming that every country uses the same institutions.',
    objectives: ['Distinguish a right, a responsibility and a civic participation mechanism.', 'Identify why jurisdiction and legal context matter.'],
    workedExamples: [{ prompt: 'A local resident asks for public information about a municipal service.', solution: 'Identify the relevant public body, the applicable access-to-information rule and the official request channel.', reasoning: 'The answer depends on the jurisdiction and the institution holding the information.' }],
    checksForUnderstanding: [{ prompt: 'Why is it unsafe to assume that the same public office handles every civic request in every country ?', expectedResponse: 'Institutional powers and legal procedures vary by jurisdiction.' }],
    commonMistakes: ['Treating a civic principle as identical to a specific legal entitlement everywhere.', 'Confusing personal opinion with the institution’s formal authority.'],
    relatedConceptIds: ['institutions']
  }),
  lesson({
    id: 'economics-scarcity-choice-v1', subjectId: 'economie', conceptId: 'scarcity', cognitiveTags: ['reasoning', 'quantitative_reasoning', 'problem_solving', 'decision_making'],
    title: 'Rareté, besoins et choix économiques',
    explanation: 'La rareté signifie que les ressources disponibles ne suffisent pas à satisfaire simultanément tous les usages souhaités. Un choix implique donc un arbitrage. Le coût d’opportunité désigne la meilleure option à laquelle on renonce lorsqu’on choisit une autre possibilité. Il ne se réduit pas nécessairement à une dépense d’argent : il peut s’agir de temps, d’effort ou d’un autre usage des ressources. Pour analyser une décision, identifie les options réalistes, la contrainte, le bénéfice attendu et la meilleure alternative abandonnée.',
    objectives: ['Expliquer la rareté comme une contrainte de ressources.', 'Calculer ou décrire un coût d’opportunité simple.'],
    workedExamples: [{ prompt: 'Une personne dispose de deux heures : réviser ou participer à une activité. Elle choisit de réviser.', solution: 'Le coût d’opportunité est la meilleure activité à laquelle elle renonce pendant ces deux heures.', reasoning: 'Le coût d’opportunité compare le choix retenu à la meilleure alternative, pas à toutes les options additionnées.' }],
    checksForUnderstanding: [{ prompt: 'Si une entreprise utilise une salle pour stocker des produits au lieu de la louer, quel est le coût d’opportunité ?', expectedResponse: 'Le revenu net de location auquel elle renonce, si la location était la meilleure alternative réaliste.' }],
    commonMistakes: ['Confondre coût d’opportunité et somme de toutes les alternatives.', 'Supposer que la rareté signifie toujours pénurie absolue.'],
    relatedConceptIds: ['supply-demand']
  }),
  lesson({
    id: 'geopolitics-territory-scale-v1', subjectId: 'geopolitics-ir', conceptId: 'geographic-foundations', cognitiveTags: ['reasoning', 'systems_thinking', 'spatial_reasoning', 'perspective_taking'],
    title: 'Territoires, ressources et échelles d’analyse',
    explanation: 'L’analyse géopolitique commence par situer les acteurs et les enjeux dans l’espace. Un territoire est un espace approprié, organisé ou revendiqué par des acteurs. Les ressources peuvent être naturelles, humaines, économiques, technologiques ou stratégiques. L’échelle d’analyse change les phénomènes observés : local, national, régional et mondial ne décrivent pas les mêmes mécanismes. Une bonne analyse relie localisation, accès, réseaux, frontières, dépendances et intérêts, tout en séparant faits vérifiés, interprétations et scénarios.',
    objectives: ['Décrire un territoire et les acteurs qui l’organisent.', 'Comparer les effets d’un enjeu à plusieurs échelles.'],
    workedExamples: [{ prompt: 'Étudier un port qui relie une ville, un pays et des routes maritimes internationales.', solution: 'Cartographier les accès locaux, les connexions nationales et les flux internationaux.', reasoning: 'Le même port est à la fois infrastructure urbaine, point logistique national et nœud d’un réseau mondial.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi une analyse locale d’un port ne suffit-elle pas à comprendre son importance stratégique ?', expectedResponse: 'Parce que ses réseaux, dépendances et effets peuvent s’étendre aux échelles nationales et internationales.' }],
    commonMistakes: ['Confondre territoire, État et frontière.', 'Passer d’une échelle à une autre sans justifier le lien.'],
    relatedConceptIds: ['actors']
  }),
  lesson({
    id: 'hg-english-vocabulary-v1', subjectId: 'hg-anglais', conceptId: 'hg-en-vocabulary', cognitiveTags: ['working_memory', 'language_retrieval', 'reasoning'],
    title: 'Geography and history vocabulary: describe before interpreting',
    explanation: 'Academic history and geography require precise vocabulary. A location tells where something is; a territory adds questions of control, use and representation. A border marks a limit, while a boundary can also be administrative or conceptual. In history, a source is evidence to examine, a period is a chosen way to organize time, and a cause is a factor that helps explain change. Build explanations by defining the term, locating the example and supporting the interpretation with evidence.',
    objectives: ['Use core history and geography terms precisely.', 'Separate description from interpretation in English.'],
    workedExamples: [{ prompt: 'Describe a river that forms part of an international border.', solution: '“The river marks part of the boundary between the two states.”', reasoning: 'The sentence names the feature and its political function without assuming the border is uncontested.' }],
    checksForUnderstanding: [{ prompt: 'What is the difference between a location and a territory ?', expectedResponse: 'A location identifies where; a territory also involves organization, use, control or claims.' }],
    commonMistakes: ['Using border, boundary and territory as exact synonyms.', 'Making an interpretation without evidence.'],
    relatedConceptIds: ['maps-en']
  }),
  lesson({
    id: 'maths-english-language-v1', subjectId: 'maths-anglais', conceptId: 'math-en-language', cognitiveTags: ['reasoning', 'quantitative_reasoning', 'language_retrieval'],
    title: 'Mathematical language in English',
    explanation: 'Mathematical English connects everyday words to precise relationships. “Sum” refers to addition, “difference” to subtraction, “product” to multiplication and “quotient” to division. Phrases such as “at least”, “no more than”, “twice” and “the difference between” encode constraints or operations. Translate a sentence in two passes: identify quantities and units, then represent the relationship with symbols. Finally, read the symbolic expression back in words to check that the meaning has not changed.',
    objectives: ['Recognize common operation words in English.', 'Translate a short verbal relationship into a mathematical expression.'],
    workedExamples: [{ prompt: '“Twice a number increased by 5”.', solution: '2x + 5, under the usual reading that the number is doubled and then 5 is added.', reasoning: 'Define the unknown first, then translate each operation in order.' }],
    checksForUnderstanding: [{ prompt: 'Translate “the difference between x and 9” using the order stated.', expectedResponse: 'x - 9.' }],
    commonMistakes: ['Treating “less than” as if word order always matched subtraction order.', 'Writing symbols before identifying the quantities.'],
    relatedConceptIds: ['math-en-numbers']
  }),
  lesson({
    id: 'visual-observation-v1', subjectId: 'arts-plastiques', conceptId: 'visual-observation', cognitiveTags: ['visual_perception', 'creative_thinking', 'strategy_flexibility'],
    title: 'Observer et décrire le langage visuel',
    explanation: 'L’observation visuelle consiste à décrire ce qui est effectivement présent avant d’interpréter l’intention de l’artiste. Repère les lignes, formes, couleurs, valeurs, textures, échelles, contrastes, rythmes et relations spatiales. Distingue une observation vérifiable — « la forme rouge est au premier plan » — d’une interprétation — « elle attire le regard ». Une analyse devient plus solide lorsqu’elle relie un choix plastique à un effet perceptible et envisage plusieurs lectures possibles.',
    objectives: ['Identifier des éléments plastiques observables.', 'Relier un choix de composition à un effet visuel argumenté.'],
    workedExamples: [{ prompt: 'Une affiche place un grand cercle clair au centre sur un fond sombre.', solution: 'Décrire le contraste de valeur, l’échelle et la position centrale ; expliquer qu’ils créent un point focal.', reasoning: 'L’interprétation est appuyée par des indices visibles.' }],
    checksForUnderstanding: [{ prompt: 'Quelle différence entre « cette image est triste » et « la palette est peu saturée et les formes sont isolées » ?', expectedResponse: 'La première est une interprétation ; la seconde décrit des indices observables.' }],
    commonMistakes: ['Décrire une émotion comme si elle était un fait universel.', 'Énumérer des éléments sans expliquer leur relation.'],
    relatedConceptIds: ['elements-design']
  }),
  lesson({
    id: 'music-active-listening-v1', subjectId: 'musique', conceptId: 'active-listening', cognitiveTags: ['attention', 'memory_retrieval', 'auditory_discrimination'],
    title: 'Écoute active et paramètres du son',
    explanation: 'L’écoute active transforme une impression générale en observations organisées. On peut décrire la hauteur (grave ou aiguë), la durée, l’intensité, le timbre, le tempo, la texture et l’organisation des événements sonores. Le timbre aide à distinguer deux sources jouant une même hauteur ; l’intensité décrit le niveau sonore perçu, tandis que la hauteur concerne la fréquence fondamentale et ses composantes. Réécouter un court passage avec une question précise rend l’analyse plus fiable qu’une écoute vague.',
    objectives: ['Distinguer hauteur, intensité, durée et timbre.', 'Décrire un court extrait à partir d’indices auditifs.'],
    workedExamples: [{ prompt: 'Deux instruments jouent la même note mais restent reconnaissables.', solution: 'Ils peuvent différer par leur timbre, leur enveloppe et leur spectre.', reasoning: 'La hauteur seule ne suffit pas à décrire l’identité sonore.' }],
    checksForUnderstanding: [{ prompt: 'Un son devient plus fort sans changer de note : quel paramètre change ?', expectedResponse: 'L’intensité augmente ; la hauteur reste la même.' }],
    commonMistakes: ['Confondre aigu/grave avec fort/faible.', 'Identifier un instrument sans expliquer les indices auditifs.'],
    relatedConceptIds: ['rhythm']
  }),
  lesson({
    id: 'svt-scientific-method-v1', subjectId: 'svt', conceptId: 'scientific-method', cognitiveTags: ['reasoning', 'systems_thinking', 'problem_solving'],
    title: 'Démarche scientifique : question, hypothèse et preuve',
    explanation: 'Une démarche scientifique transforme une question en enquête contrôlable. Formule une question précise, propose une hypothèse testable, identifie les variables, planifie une méthode, recueille des observations et analyse les résultats. Une donnée n’est pas automatiquement une preuve suffisante : il faut examiner la qualité de la mesure, les facteurs confondants, la taille de l’échantillon et les limites du protocole. Une conclusion doit répondre à la question sans dépasser ce que les résultats permettent d’affirmer.',
    objectives: ['Formuler une hypothèse testable.', 'Distinguer résultat, interprétation et limite méthodologique.'],
    workedExamples: [{ prompt: 'On cherche si la lumière influence la croissance de jeunes plantes.', solution: 'Comparer des groupes soumis à des conditions lumineuses définies tout en contrôlant l’eau, le sol et l’espèce.', reasoning: 'Contrôler les autres facteurs aide à isoler l’effet étudié.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi faut-il contrôler l’apport en eau dans cette expérience ?', expectedResponse: 'Parce que l’eau peut aussi influencer la croissance et brouiller l’interprétation de l’effet de la lumière.' }],
    commonMistakes: ['Confondre corrélation et causalité.', 'Généraliser au-delà des observations et du protocole.'],
    relatedConceptIds: ['cell-biology']
  }),
  lesson({
    id: 'technology-design-problem-v1', subjectId: 'technologie', conceptId: 'design-problem', cognitiveTags: ['systems_thinking', 'problem_solving', 'executive_control'],
    title: 'Du besoin au cahier des charges',
    explanation: 'Un projet technologique commence par un besoin formulé du point de vue de l’utilisateur et du contexte. Le cahier des charges transforme ce besoin en fonctions attendues, contraintes, critères mesurables et conditions d’usage. Une solution n’est pas bonne simplement parce qu’elle fonctionne une fois : elle doit répondre aux critères, être sûre dans son contexte, rester compréhensible et pouvoir être testée. Distingue le besoin, la fonction de service, la contrainte et le choix de conception.',
    objectives: ['Transformer un besoin en critères testables.', 'Distinguer fonction de service, contrainte et solution technique.'],
    workedExamples: [{ prompt: 'Concevoir un support de livre pour un bureau partagé.', solution: 'Définir stabilité, dimensions compatibles, réglage, facilité de rangement et matériaux disponibles comme critères.', reasoning: 'Les critères permettent de comparer plusieurs solutions sans imposer d’emblée une forme précise.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi « construire un support en bois » n’est-il pas encore un besoin correctement formulé ?', expectedResponse: 'C’est déjà une solution technique ; il faut d’abord décrire l’usage et les exigences de l’utilisateur.' }],
    commonMistakes: ['Confondre le besoin avec une solution.', 'Choisir des critères vagues impossibles à vérifier.'],
    relatedConceptIds: ['systems']
  }),
  lesson({
    id: 'voltaire-french-orthography-v1', subjectId: 'voltaire', conceptId: 'french-orthography', cognitiveTags: ['language_retrieval', 'memory_retrieval', 'metacognition', 'reasoning'],
    title: 'Orthographe française : analyser avant d’accorder',
    explanation: 'L’orthographe française combine des formes lexicales mémorisées et des marques grammaticales qui rendent visibles les relations dans la phrase. Pour accorder un mot, identifie d’abord sa classe grammaticale et sa fonction, puis cherche le donneur d’accord pertinent : le nom pour le déterminant et l’adjectif, le sujet pour le verbe dans les cas usuels. Les marques finales sont parfois muettes à l’oral ; la relecture doit donc s’appuyer sur la structure syntaxique et non seulement sur le son.',
    objectives: ['Distinguer orthographe lexicale et marques d’accord.', 'Identifier le donneur d’accord dans une phrase simple.'],
    workedExamples: [{ prompt: '« Les grandes maisons brillent. »', solution: 'Les et grandes s’accordent avec maisons ; brillent s’accorde avec le sujet pluriel les maisons.', reasoning: 'On repère le noyau du groupe nominal puis le sujet du verbe.' }],
    checksForUnderstanding: [{ prompt: 'Dans « Les élèves attentifs écoutent », quel groupe commande l’accord du verbe ?', expectedResponse: 'Le sujet « Les élèves attentifs », dont le noyau est « élèves ».' }],
    commonMistakes: ['Accorder avec le mot le plus proche plutôt qu’avec le donneur.', 'Se fier uniquement à la prononciation pour écrire une marque muette.'],
    relatedConceptIds: ['grammar']
  })
,
  lesson({
    "id": "informatics-architecture-v1",
    "subjectId": "informatique",
    "conceptId": "computer-architecture",
    "title": "Architecture d’un ordinateur : relier les composants à leurs fonctions",
    "explanation": "Un ordinateur est un système composé de sous-ensembles qui échangent des données et de l’énergie. Le processeur exécute des instructions, la mémoire vive conserve temporairement les données utiles aux programmes actifs, le stockage garde les données durablement, et la carte mère organise les connexions entre composants. L’alimentation convertit l’énergie électrique pour fournir des tensions adaptées. Les performances ne dépendent pas d’un seul composant : elles résultent de l’adéquation entre processeur, mémoire, stockage, refroidissement, logiciel et tâche réalisée. Une analyse sérieuse identifie le goulot d’étranglement au lieu de conclure qu’un composant est toujours le plus important.",
    "objectives": [
      "Associer les composants principaux à leurs fonctions.",
      "Expliquer pourquoi la performance dépend de l’équilibre du système."
    ],
    "workedExamples": [
      {
        "prompt": "Un ordinateur ralentit lorsque plusieurs applications sont ouvertes et la mémoire vive est presque saturée.",
        "solution": "La pression sur la mémoire peut provoquer des échanges avec le stockage et ralentir le système.",
        "reasoning": "Le symptôme doit être relié à des mesures et au scénario d’usage, pas à une supposition sur le processeur."
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Pourquoi remplacer uniquement le processeur ne garantit-il pas une amélioration dans tous les usages ?",
        "expectedResponse": "Parce que la mémoire, le stockage, le GPU, le refroidissement ou les limites logicielles peuvent être le facteur limitant."
      }
    ],
    "commonMistakes": [
      "Confondre mémoire vive et stockage permanent.",
      "Comparer des composants sans tenir compte du type de tâche."
    ]
  }),
  lesson({
    "id": "physics-matter-v1",
    "subjectId": "physique-chimie",
    "conceptId": "matter",
    "title": "États et propriétés de la matière",
    "explanation": "La matière possède une masse et occupe un volume. Dans le modèle particulaire, un solide conserve généralement sa forme et son volume, un liquide conserve son volume mais prend la forme du récipient, et un gaz occupe tout le volume disponible. Ces comportements s’expliquent par l’organisation et le mouvement des particules. Un changement d’état, comme la fusion ou la vaporisation, modifie l’organisation macroscopique sans transformer nécessairement la nature chimique de la substance. Il faut distinguer une observation (par exemple un volume qui augmente) de l’explication microscopique proposée par un modèle.",
    "objectives": [
      "Décrire les propriétés des états solide, liquide et gazeux.",
      "Relier un changement d’état au modèle particulaire."
    ],
    "workedExamples": [
      {
        "prompt": "Un glaçon fond dans un verre.",
        "solution": "La glace passe de l’état solide à l’état liquide : c’est une fusion.",
        "reasoning": "La substance reste de l’eau ; l’organisation et la mobilité des particules changent."
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Pourquoi l’air peut-il remplir un récipient fermé de formes différentes ?",
        "expectedResponse": "Un gaz se répartit dans tout le volume disponible ; ses particules sont mobiles et espacées."
      }
    ],
    "commonMistakes": [
      "Dire que la matière disparaît pendant un changement d’état.",
      "Confondre évaporation et transformation chimique."
    ]
  }),
  lesson({
    "id": "history-chronology-v1",
    "subjectId": "histoire-geographie",
    "conceptId": "chronology",
    "title": "Chronologie et périodisation : organiser le changement historique",
    "explanation": "La chronologie situe des événements dans le temps ; la périodisation construit des repères pour analyser des transformations. Une date isolée ne suffit pas à expliquer un phénomène : il faut distinguer durée, succession, simultanéité et rythme du changement. Les périodes sont des outils construits par les historiens, utiles pour comparer des situations mais jamais des frontières naturelles absolues. Une frise doit préciser son échelle, son point de départ et les événements sélectionnés. Pour interpréter une chronologie, demande-toi quels phénomènes se prolongent, lesquels se transforment et quels événements servent de repères.",
    "objectives": [
      "Placer des événements sur une frise en respectant l’échelle.",
      "Distinguer succession, simultanéité, durée et rupture."
    ],
    "workedExamples": [
      {
        "prompt": "Deux réformes sont adoptées à cinq ans d’intervalle et leurs effets se prolongent pendant vingt ans.",
        "solution": "La chronologie situe les adoptions ; l’analyse doit aussi représenter la durée et le chevauchement de leurs effets.",
        "reasoning": "La date d’un événement n’est pas identique à la durée de ses conséquences."
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Pourquoi une périodisation peut-elle varier selon la question historique étudiée ?",
        "expectedResponse": "Parce que les ruptures pertinentes ne sont pas les mêmes selon les phénomènes, les espaces et les acteurs étudiés."
      }
    ],
    "commonMistakes": [
      "Présenter une période comme une frontière universelle et incontestable.",
      "Confondre date d’un événement et durée d’un processus."
    ]
  }),
  lesson({
    "id": "english-vocabulary-v1",
    "subjectId": "anglais-a",
    "conceptId": "core-vocabulary",
    "title": "Core vocabulary: learn words through meaning and context",
    "explanation": "Vocabulary knowledge is more than memorising a translation. A useful word representation includes its meaning, pronunciation, grammatical behaviour, common collocations, register and typical contexts. When meeting an unfamiliar word, use surrounding information to form a hypothesis, then verify it with a reliable dictionary or example. Spaced retrieval strengthens access: try to recall a word before looking at the answer, revisit it after increasing intervals, and use it in a new sentence. Keep near-synonyms distinct because their tone and grammatical patterns may differ.",
    "objectives": [
      "Infer a plausible meaning from context and verify it.",
      "Use vocabulary with appropriate collocation and register."
    ],
    "workedExamples": [
      {
        "prompt": "Choose a verb for the phrase '___ a decision'.",
        "solution": "The common collocation is 'make a decision'.",
        "reasoning": "Words are learned in recurring combinations, not only as isolated equivalents."
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Why might 'big mistake' sound more natural than 'large mistake' in many everyday contexts ?",
        "expectedResponse": "Both adjectives can be grammatical, but collocation and register make 'big mistake' the more usual everyday phrase."
      }
    ],
    "commonMistakes": [
      "Memorising a single translation without context.",
      "Assuming near-synonyms can replace each other in every phrase."
    ]
  }),
  lesson({
    "id": "spanish-vocabulary-v1",
    "subjectId": "espagnol",
    "conceptId": "spanish-vocabulary",
    "title": "Vocabulaire espagnol : mémoriser, réutiliser et nuancer",
    "explanation": "Apprendre un mot espagnol consiste à relier sa forme écrite, sa prononciation, son sens et ses contextes d’emploi. Les noms s’apprennent avec leur genre et leur forme plurielle ; les verbes avec leurs constructions fréquentes ; les adjectifs avec les accords qu’ils exigent. Les familles de mots et les expressions récurrentes facilitent le rappel, mais les ressemblances avec le français peuvent aussi créer des faux amis. Pour consolider un mot, rappelle-le sans support, vérifie-le, puis réemploie-le dans une phrase nouvelle et adaptée à la situation.",
    "objectives": [
      "Mémoriser les mots avec genre, prononciation et contexte.",
      "Réutiliser le vocabulaire dans une phrase adaptée."
    ],
    "workedExamples": [
      {
        "prompt": "Apprendre 'la cuenta' dans un restaurant.",
        "solution": "'La cuenta, por favor' signifie 'L’addition, s’il vous plaît'.",
        "reasoning": "L’article aide à mémoriser le genre et l’expression complète donne un contexte de communication."
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Pourquoi apprendre un nom espagnol avec son article ?",
        "expectedResponse": "Pour mémoriser son genre grammatical et mieux accorder les mots qui l’accompagnent."
      }
    ],
    "commonMistakes": [
      "Transférer automatiquement le genre du français à l’espagnol.",
      "Confondre un mot ressemblant au français avec un sens identique."
    ]
  }),
  lesson({
    "id": "civics-institutions-v1",
    "subjectId": "civics",
    "conceptId": "institutions",
    "title": "Institutions et séparation des pouvoirs",
    "explanation": "Les institutions organisent l’exercice de l’autorité publique. Dans de nombreux systèmes constitutionnels, les fonctions législative, exécutive et judiciaire sont réparties afin d’éviter la concentration du pouvoir et de permettre des contrôles réciproques. Les formes concrètes varient selon les constitutions : un parlement peut être monocaméral ou bicaméral, un exécutif peut être organisé différemment, et les juridictions n’ont pas partout les mêmes compétences. Pour analyser une situation civique, identifie la règle applicable, l’institution compétente, ses limites et les mécanismes de contrôle.",
    "objectives": [
      "Distinguer les fonctions législative, exécutive et judiciaire.",
      "Expliquer le rôle des contrôles institutionnels dans un système donné."
    ],
    "workedExamples": [
      {
        "prompt": "Un gouvernement adopte un règlement pour appliquer une loi votée par le parlement.",
        "solution": "Le parlement exerce la fonction législative ; le gouvernement met en œuvre la loi dans le cadre de ses compétences.",
        "reasoning": "Il faut distinguer l’adoption de la règle générale et son application administrative."
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Pourquoi faut-il consulter la constitution d’un pays avant de décrire ses institutions ?",
        "expectedResponse": "Parce que les compétences, les contrôles et l’organisation des pouvoirs dépendent du cadre constitutionnel propre à ce pays."
      }
    ],
    "commonMistakes": [
      "Supposer que toutes les démocraties ont exactement la même organisation institutionnelle.",
      "Confondre contrôle juridictionnel et décision politique."
    ]
  }),
  lesson({
    "id": "geopolitics-actors-v1",
    "subjectId": "geopolitics-ir",
    "conceptId": "actors",
    "title": "Acteurs internationaux : intérêts, capacités et interdépendances",
    "explanation": "Les relations internationales impliquent des acteurs aux statuts et capacités différents : États, organisations internationales, entreprises, collectivités, associations et réseaux transnationaux. Pour analyser leur rôle, distingue leurs objectifs déclarés, leurs intérêts possibles, leurs ressources, leurs contraintes et leurs relations de dépendance. Une capacité ne se transforme pas automatiquement en influence : elle dépend du contexte, des alliances, de la légitimité et des réactions des autres acteurs. Une carte d’acteurs doit rendre visibles les liens documentés et signaler les hypothèses qui restent incertaines.",
    "objectives": [
      "Identifier plusieurs catégories d’acteurs et leurs compétences.",
      "Analyser intérêts, ressources et interdépendances sans confondre corrélation et contrôle."
    ],
    "workedExamples": [
      {
        "prompt": "Une organisation régionale négocie un accord commercial avec plusieurs États membres.",
        "solution": "Cartographier les compétences de l’organisation, les mandats des États et les intérêts des secteurs concernés.",
        "reasoning": "L’influence est distribuée entre règles communes, négociations et capacités nationales."
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Pourquoi une ressource économique importante ne garantit-elle pas automatiquement une influence politique ?",
        "expectedResponse": "Parce que l’influence dépend aussi des institutions, des alliances, des stratégies et de la réaction des autres acteurs."
      }
    ],
    "commonMistakes": [
      "Traiter un État comme un acteur parfaitement unifié sans examiner ses institutions.",
      "Présenter une relation supposée comme un lien causal démontré."
    ]
  }),
  lesson({
    "id": "hg-english-maps-v1",
    "subjectId": "hg-anglais",
    "conceptId": "maps-en",
    "title": "Maps, scale and spatial description",
    "explanation": "A map is a selective representation of space. To read it accurately, identify its title, legend, orientation, scale, projection and date. Scale links map distance to ground distance; a larger-scale map usually shows a smaller area in greater detail. Symbols and colours encode categories, but their meaning depends on the legend. Every map involves choices and distortions, especially when representing a curved Earth on a flat surface. A strong spatial description uses location, direction, pattern, comparison and scale while separating what the map displays from explanations that require additional evidence.",
    "objectives": [
      "Interpret scale, legend and projection limits.",
      "Describe spatial patterns with precise geographical language."
    ],
    "workedExamples": [
      {
        "prompt": "A map scale is 1:100,000. What ground distance does 3 cm represent ?",
        "solution": "3 × 100,000 cm = 300,000 cm = 3 km.",
        "reasoning": "Convert the map distance using the scale ratio, then express the result in a suitable unit."
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Why can two maps of the same region show different patterns without either being automatically false ?",
        "expectedResponse": "They may use different scales, projections, dates, classifications or selected variables."
      }
    ],
    "commonMistakes": [
      "Reading a thematic colour without checking the legend.",
      "Comparing distances without accounting for map scale."
    ]
  }),
  lesson({
    "id": "maths-english-numbers-v1",
    "subjectId": "maths-anglais",
    "conceptId": "math-en-numbers",
    "title": "Numbers, fractions and ratios in mathematical English",
    "explanation": "Mathematical English uses precise terms to describe quantities and relationships. A fraction has a numerator and denominator; a ratio compares two quantities in a stated order. Phrases such as 'three quarters', 'per cent', 'twice as much' and 'in the ratio of two to three' encode different structures. Always identify the unit and the order of compared quantities before calculating. In a word problem, translate the sentence into a diagram, table or equation, solve it, then explain the result in a complete sentence with units.",
    "objectives": [
      "Interpret common English expressions for fractions and ratios.",
      "Translate a verbal relationship into a mathematical representation."
    ],
    "workedExamples": [
      {
        "prompt": "A class has 12 girls and 18 boys. Express the ratio of girls to boys in simplest form.",
        "solution": "12:18 = 2:3.",
        "reasoning": "Divide both terms by their greatest common divisor, 6, while preserving the stated order."
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "What is the difference between 'twice as many as' and 'two more than' ?",
        "expectedResponse": "'Twice as many' means multiply by two; 'two more' means add two."
      }
    ],
    "commonMistakes": [
      "Reversing the order in a ratio.",
      "Confusing multiplicative comparisons with additive differences."
    ]
  }),
  lesson({
    "id": "arts-elements-design-v1",
    "subjectId": "arts-plastiques",
    "conceptId": "elements-design",
    "title": "Ligne, forme, couleur et composition",
    "explanation": "Les éléments visuels constituent le vocabulaire d’une composition. La ligne guide le regard, la forme organise les masses, la couleur crée des contrastes et des relations, tandis que l’espace négatif donne de la respiration et clarifie les rapports entre éléments. La hiérarchie visuelle dépend notamment de l’échelle, de la position, de la valeur, de la saturation et du contraste. Une intention artistique devient lisible lorsque les choix formels servent le message plutôt que de se concurrencer. L’analyse décrit d’abord des indices visibles avant de proposer une interprétation.",
    "objectives": [
      "Identifier les principaux éléments visuels et leurs effets.",
      "Construire une hiérarchie adaptée à une intention de communication."
    ],
    "workedExamples": [
      {
        "prompt": "Une affiche doit mettre en avant une date d’événement et garder les informations secondaires lisibles.",
        "solution": "Donner à la date une échelle et un contraste supérieurs, regrouper les détails secondaires et préserver des marges.",
        "reasoning": "La hiérarchie dirige l’attention sans supprimer les informations nécessaires."
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Pourquoi un contraste maximal sur tous les éléments peut-il rendre une affiche moins lisible ?",
        "expectedResponse": "Parce qu’aucun élément ne domine ; le regard ne sait plus où commencer."
      }
    ],
    "commonMistakes": [
      "Confondre décoration abondante et hiérarchie efficace.",
      "Négliger l’espace négatif et les relations d’échelle."
    ]
  }),
  lesson({
    "id": "music-rhythm-v1",
    "subjectId": "musique",
    "conceptId": "rhythm",
    "title": "Pulsation, rythme et mesure",
    "explanation": "La pulsation est un battement régulier qui sert de repère temporel. Le rythme organise les durées et les accents autour de cette pulsation. La mesure regroupe les pulsations selon une organisation récurrente, tandis que le tempo indique leur vitesse. On peut conserver le même tempo tout en changeant les motifs rythmiques, ou conserver un motif en modifiant le tempo. Pour analyser un extrait, repère d’abord la pulsation, compte les subdivisions, puis identifie les accents et les silences. Le corps et la voix peuvent aider à ressentir le temps avant de lire une notation.",
    "objectives": [
      "Distinguer pulsation, rythme, mesure et tempo.",
      "Reproduire et comparer des motifs rythmiques simples."
    ],
    "workedExamples": [
      {
        "prompt": "Un motif comporte quatre pulsations régulières avec un accent sur la première.",
        "solution": "On peut le compter 1-2-3-4 en marquant plus nettement le premier temps.",
        "reasoning": "L’accent organise le motif sans modifier nécessairement la durée de chaque pulsation."
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Si le tempo double mais que le motif conserve les mêmes subdivisions, qu’est-ce qui change ?",
        "expectedResponse": "La durée réelle du motif diminue de moitié ; sa structure relative reste la même."
      }
    ],
    "commonMistakes": [
      "Confondre tempo rapide et rythme complexe.",
      "Oublier que les silences font partie de l’organisation rythmique."
    ]
  }),
  lesson({
    "id": "svt-cell-biology-v1",
    "subjectId": "svt",
    "conceptId": "cell-biology",
    "title": "Cellules et organisation du vivant",
    "explanation": "La cellule est une unité structurale et fonctionnelle du vivant. Les organismes peuvent être unicellulaires ou constitués de nombreuses cellules spécialisées. Une cellule eucaryote possède notamment une membrane, un cytoplasme et un matériel génétique organisé dans un noyau ; les cellules procaryotes ont une organisation différente. Les organites remplissent des fonctions complémentaires, mais leur présence varie selon les types cellulaires. Les observations au microscope doivent être interprétées en tenant compte de la préparation, du grossissement et des limites de résolution. Un schéma scientifique représente les structures pertinentes sans remplacer l’observation.",
    "objectives": [
      "Identifier les structures cellulaires principales.",
      "Relier organisation cellulaire et fonction dans un organisme."
    ],
    "workedExamples": [
      {
        "prompt": "Une cellule végétale observée présente une paroi, une grande vacuole et des chloroplastes.",
        "solution": "Ces structures sont cohérentes avec une cellule végétale photosynthétique.",
        "reasoning": "La paroi contribue au maintien de la forme, la vacuole participe notamment au stockage et les chloroplastes réalisent la photosynthèse."
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Pourquoi toutes les cellules d’un même organisme n’ont-elles pas exactement la même forme ?",
        "expectedResponse": "Elles peuvent être spécialisées pour des fonctions différentes tout en partageant une organisation cellulaire de base."
      }
    ],
    "commonMistakes": [
      "Présenter tous les organites comme présents dans toutes les cellules.",
      "Confondre grossissement et pouvoir de résolution."
    ]
  }),
  lesson({
    "id": "technology-systems-v1",
    "subjectId": "technologie",
    "conceptId": "systems",
    "title": "Systèmes techniques : fonctions, flux et interactions",
    "explanation": "Un système technique répond à un besoin en transformant des flux de matière, d’énergie ou d’information. L’analyse fonctionnelle distingue le service attendu, les fonctions techniques et les composants qui les réalisent. Un diagramme de blocs montre les relations entre entrées, transformations et sorties ; il aide à repérer les dépendances et les contraintes. Un même composant peut participer à plusieurs fonctions, et une fonction peut être assurée par plusieurs composants. Pour évaluer un système, examine son usage, sa sécurité, sa fiabilité, son impact et les compromis de conception.",
    "objectives": [
      "Décrire le besoin et les fonctions d’un système technique.",
      "Représenter les flux et les interactions entre composants."
    ],
    "workedExamples": [
      {
        "prompt": "Un système d’arrosage automatique reçoit une mesure d’humidité et commande une pompe.",
        "solution": "Entrée : mesure du capteur ; traitement : comparaison au seuil ; sortie : commande de la pompe et circulation d’eau.",
        "reasoning": "Le système transforme une information en action sur un flux de matière."
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Pourquoi faut-il décrire les entrées et sorties avant de choisir les composants ?",
        "expectedResponse": "Parce que les fonctions et contraintes déterminent les composants adaptés ; commencer par les composants risque de manquer le besoin."
      }
    ],
    "commonMistakes": [
      "Lister des composants sans expliquer leur fonction.",
      "Oublier les flux d’information, d’énergie ou de matière."
    ]
  }),
  lesson({
    "id": "voltaire-grammar-v1",
    "subjectId": "voltaire",
    "conceptId": "grammar",
    "title": "Classes grammaticales et fonctions",
    "explanation": "La classe grammaticale indique la nature d’un mot : nom, verbe, adjectif, déterminant, pronom, adverbe, préposition ou conjonction, entre autres. La fonction décrit le rôle joué par un groupe dans une phrase : sujet, complément d’objet, attribut, complément circonstanciel ou complément du nom. Un même mot peut changer de classe selon son emploi, et une même fonction peut être remplie par des groupes de formes différentes. Pour analyser une phrase, repère le verbe conjugué, identifie les groupes qui dépendent de lui, puis justifie chaque fonction par des manipulations syntaxiques.",
    "objectives": [
      "Distinguer nature grammaticale et fonction syntaxique.",
      "Justifier une analyse par des manipulations de phrase."
    ],
    "workedExamples": [
      {
        "prompt": "Dans « Le jeune chercheur observe attentivement le ciel », analyse « jeune » et « le ciel ».",
        "solution": "« jeune » est adjectif qualificatif, épithète du nom « chercheur » ; « le ciel » est groupe nominal complément d’objet direct du verbe « observe ».",
        "reasoning": "La nature décrit la catégorie ; la fonction décrit le rôle dans la construction."
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Pourquoi « rapidement » et « le matin » peuvent-ils remplir des fonctions proches tout en ayant des natures différentes ?",
        "expectedResponse": "« rapidement » est un adverbe et « le matin » un groupe nominal ; ils peuvent tous deux apporter une indication circonstancielle."
      }
    ],
    "commonMistakes": [
      "Confondre nature et fonction.",
      "Identifier une fonction uniquement par la position du mot sans examiner la construction."
    ]
  })
,

  lesson({
    id: 'maths-signed-numbers-v1', subjectId: 'mathematiques', conceptId: 'signed-numbers', cognitiveTags: ['number_sense', 'spatial_reasoning', 'quantitative_reasoning', 'working_memory', 'error_monitoring'],
    title: 'Nombres relatifs : représenter, comparer et raisonner sur les variations',
    explanation: 'Les nombres relatifs décrivent des positions et des variations par rapport à une origine choisie. Sur une droite graduée, l’origine est zéro ; les valeurs positives sont placées à droite et les valeurs négatives à gauche. La distance entre un nombre et zéro est sa valeur absolue : elle mesure l’éloignement sans indiquer le côté. Ainsi, −6 et +6 ont la même valeur absolue mais représentent des positions opposées. Comparer deux nombres revient à comparer leurs positions sur la droite : celui qui est le plus à droite est le plus grand. C’est pourquoi −2 est supérieur à −5, même si 2 est inférieur à 5. L’addition peut se comprendre comme un déplacement orienté : ajouter un nombre positif déplace vers la droite, ajouter un nombre négatif déplace vers la gauche. Soustraire un nombre revient à ajouter son opposé ; cette relation permet de transformer une soustraction en déplacement inverse. Pour multiplier ou diviser deux nombres relatifs non nuls, le signe du résultat dépend de la combinaison des signes : mêmes signes donnent un résultat positif, signes différents un résultat négatif. Cette règle se justifie par la cohérence avec la distributivité et les opérations inverses, et non par une simple astuce à réciter. Dans les problèmes de température, d’altitude, de solde ou de variation, il faut définir l’origine et l’unité avant de calculer. Une variation négative ne signifie pas une quantité impossible : elle indique une direction par rapport à la référence. Pour vérifier un raisonnement, dessine une droite graduée, estime le sens du déplacement, puis contrôle le calcul par l’opération inverse. Distingue toujours la valeur absolue, le signe, la position et la variation ; ce sont quatre idées liées mais différentes.',
    objectives: [
      { id: 'signed-representation', description: 'Représenter et interpréter les nombres relatifs, leur signe et leur valeur absolue.', successCriteria: ['Placer des nombres positifs et négatifs sur une droite graduée.', 'Distinguer signe, position et distance à zéro.', 'Interpréter l’origine et l’unité dans un contexte.'] },
      { id: 'signed-comparison', description: 'Comparer et ordonner des nombres relatifs en justifiant les relations.', successCriteria: ['Comparer deux nombres en utilisant leur position.', 'Expliquer pourquoi un nombre négatif proche de zéro est supérieur à un nombre plus éloigné.', 'Ordonner une liste de nombres relatifs.'] },
      { id: 'signed-operations', description: 'Calculer avec des nombres relatifs et expliquer les opérations comme des transformations.', successCriteria: ['Modéliser additions et soustractions par des déplacements orientés.', 'Déterminer le signe d’un produit ou quotient et justifier la règle.', 'Vérifier un résultat par estimation ou opération inverse.'] }
    ],
    prerequisites: ['numbers'],
    levelPathways: {
      foundation: 'Utiliser une droite graduée, des jetons de deux couleurs et des contextes concrets comme les températures. Placer, lire, comparer et associer chaque nombre à son opposé et à sa distance à zéro.',
      core: 'Effectuer additions et soustractions de nombres relatifs, puis multiplier et diviser des valeurs simples. Justifier chaque résultat avec une représentation ou une propriété.',
      advanced: 'Résoudre des problèmes à plusieurs étapes mêlant variations positives et négatives, parenthèses, priorités opératoires et changements d’unité ; comparer des méthodes de calcul.',
      challenge: 'Construire un modèle de variations successives dans un contexte inédit, déterminer les conditions pour revenir à l’origine, généraliser une règle et expliquer les limites du modèle choisi.'
    },
    workedExamples: [
      { prompt: 'Compare −3 et −7 puis explique le résultat.', solution: '−3 > −7.', reasoning: 'Sur la droite graduée, −3 est situé à droite de −7. Être plus proche de zéro ne signifie pas être plus petit : la position sur la droite détermine l’ordre.', representation: 'number-line' },
      { prompt: 'La température est de −4 °C puis augmente de 9 °C. Quelle est la nouvelle température ?', solution: '−4 + 9 = 5 °C.', reasoning: 'On part de −4 et on se déplace de neuf unités vers la droite. Le point d’arrivée est +5 ; l’unité reste le degré Celsius.', representation: 'temperature-number-line' },
      { prompt: 'Un compte fictif affiche −12 unités. Il reçoit un crédit de 7 unités puis un débit de 3 unités. Quel est son solde ?', solution: '−12 + 7 − 3 = −8 unités.', reasoning: 'Le crédit est une variation positive et le débit une variation négative. Le résultat reste sous l’origine ; l’opération inverse permet de vérifier les déplacements.', representation: 'signed-change-bar-model' }
    ],
    checksForUnderstanding: [
      { prompt: 'Pourquoi −2 est-il supérieur à −5 ?', expectedResponse: 'Parce que −2 est placé à droite de −5 sur la droite graduée.', feedback: 'Place les deux points sur une droite graduée : le nombre le plus à droite est le plus grand.' },
      { prompt: 'Quelle est la valeur absolue de −8 et que représente-t-elle ?', expectedResponse: '8 ; c’est la distance entre −8 et zéro.', feedback: 'La valeur absolue mesure une distance et ne conserve pas le côté de l’origine.' },
      { prompt: 'Un ascenseur part du niveau −2 et monte de 5 étages. Où arrive-t-il ?', expectedResponse: '−2 + 5 = +3.', feedback: 'Représente le départ à −2 puis cinq déplacements d’une unité vers la droite.' }
    ],
    commonMistakes: [
      { misconception: '−7 est supérieur à −3 parce que 7 est supérieur à 3.', correction: 'Compare les positions sur la droite graduée : −3 est à droite de −7, donc −3 est supérieur.' },
      { misconception: 'La valeur absolue conserve le signe négatif.', correction: 'La valeur absolue est une distance non négative : |−6| = 6.' },
      { misconception: 'Ajouter un nombre négatif augmente toujours la valeur.', correction: 'Ajouter un nombre négatif correspond à un déplacement vers la gauche ; vérifie le sens sur la droite graduée.' },
      { misconception: 'Un résultat négatif est forcément impossible dans une situation réelle.', correction: 'Vérifie la référence choisie : un solde, une altitude ou une variation peut légitimement être négatif.' }
    ],
    retrievalPractice: [
      { prompt: 'Sans notes, explique la différence entre −5, son opposé et sa valeur absolue.', expectedResponse: '−5 est une position, son opposé est +5 et sa valeur absolue est 5.' },
      { prompt: 'Ordonne −9, +2, −1 et 0.', expectedResponse: '−9 < −1 < 0 < +2.' },
      { prompt: 'Explique pourquoi soustraire −4 revient à ajouter +4.', expectedResponse: 'Soustraire un nombre revient à ajouter son opposé ; l’opposé de −4 est +4.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Place huit nombres relatifs sur une droite graduée et indique opposés et valeurs absolues.' },
      { delay: 'one_week', prompt: 'Résous un problème de variations successives et justifie chaque signe.' },
      { delay: 'one_month', prompt: 'Explique les opérations sur les relatifs sans réciter de règle : utilise déplacements, distributivité et opérations inverses.' }
    ],
    transferTasks: [
      { context: 'Sciences et températures', prompt: 'Analyse l’évolution de température d’un échantillon sur plusieurs mesures et calcule la variation totale.', evidence: 'Origine et unité explicites, signes cohérents, interprétation de la variation et contrôle.' },
      { context: 'Géographie et altitude', prompt: 'Compare des positions au-dessus et au-dessous du niveau de la mer puis calcule un changement d’altitude.', evidence: 'Droite graduée pertinente, ordre correct et distinction entre position et déplacement.' },
      { context: 'Économie et budget fictif', prompt: 'Modélise des entrées et sorties successives d’un compte dont le solde initial peut être négatif.', evidence: 'Modèle additif cohérent, unités conservées et interprétation du solde final.' }
    ],
    metacognitivePrompts: [
      'Quelle représentation t’a aidé à décider du signe du résultat ?',
      'As-tu confondu la distance à zéro avec la position sur la droite ? Comment l’as-tu vérifié ?',
      'Quelle opération inverse permet de contrôler ton calcul ?',
      'Dans ton contexte, que représentent exactement l’origine, l’unité et un résultat négatif ?'
    ],
    sources: [
      { title: 'OpenStax Prealgebra 2e — Integers', url: 'https://openstax.org/books/prealgebra-2e/pages/3-1-integers', accessedAt: '2026-12-31' },
      { title: 'OpenStax Prealgebra 2e — Add and Subtract Integers', url: 'https://openstax.org/books/prealgebra-2e/pages/3-2-add-and-subtract-integers', accessedAt: '2026-12-31' },
      { title: 'OpenStax Prealgebra 2e — Multiply and Divide Integers', url: 'https://openstax.org/books/prealgebra-2e/pages/3-3-multiply-and-divide-integers', accessedAt: '2026-12-31' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'subject_matter_reviewer_required', reviewedAt: null },
    masteryDecision: 'not_assessed',
    relatedConceptIds: ['numbers', 'fractions', 'algebraic-expressions']
  }),
  lesson({
    id: 'informatics-cpu-architecture-v1', subjectId: 'informatique', conceptId: 'cpu-architecture',
    title: 'Architecture CPU : instructions, calcul et coordination',
    explanation: 'Un processeur exécute des instructions en coordonnant plusieurs unités. Le cycle simplifié consiste à récupérer une instruction, la décoder, exécuter l’opération puis gérer le résultat. Les registres offrent un stockage très rapide pour les valeurs immédiatement utiles ; les unités arithmétiques et logiques réalisent des opérations ; le contrôle orchestre les étapes. Les performances ne dépendent pas seulement de la fréquence : architecture, parallélisme, mémoire, consommation et type de charge influencent ensemble le résultat observé.',
    objectives: ['Décrire les étapes d’exécution d’une instruction.', 'Distinguer fréquence, architecture et parallélisme.'],
    workedExamples: [{ prompt: 'Pourquoi deux processeurs de même fréquence peuvent-ils avoir des performances différentes ?', solution: 'Ils peuvent exécuter un nombre différent d’instructions utiles par cycle et avoir des architectures ou caches différents.', reasoning: 'La fréquence mesure des cycles par seconde, pas directement le travail accompli.' }],
    checksForUnderstanding: [{ prompt: 'Quel est le rôle des registres dans un processeur ?', expectedResponse: 'Conserver très rapidement les données et adresses nécessaires aux instructions en cours.' }],
    commonMistakes: ['Assimiler fréquence et performance globale.', 'Confondre mémoire vive et registres CPU.'], relatedConceptIds: ['computer-architecture', 'motherboard-chipset']
  }),
  lesson({
    id: 'physics-motion-v1', subjectId: 'physique-chimie', conceptId: 'motion',
    title: 'Mouvement et vitesse : décrire une évolution',
    explanation: 'Décrire un mouvement exige de préciser un référentiel et une durée. La vitesse moyenne correspond à la distance parcourue divisée par le temps écoulé, tandis que la vitesse instantanée décrit l’état du mouvement à un instant donné. Une trajectoire indique les positions successives. Les unités doivent rester cohérentes : mètres et secondes donnent des mètres par seconde. Un modèle simplifié peut prévoir une évolution, mais il faut comparer ses hypothèses aux observations avant de le considérer adapté à une situation réelle.',
    objectives: ['Calculer une vitesse moyenne avec des unités cohérentes.', 'Distinguer trajectoire, vitesse moyenne et vitesse instantanée.'],
    workedExamples: [{ prompt: 'Un mobile parcourt 120 m en 10 s. Quelle est sa vitesse moyenne ?', solution: 'v = 120 / 10 = 12 m/s.', reasoning: 'La distance est divisée par la durée ; l’unité devient mètre par seconde.' }],
    checksForUnderstanding: [{ prompt: 'Deux objets parcourent la même distance ; lequel a la vitesse moyenne la plus élevée ?', expectedResponse: 'Celui qui met le moins de temps, puisque v = d / t.' }],
    commonMistakes: ['Oublier le référentiel.', 'Mélanger kilomètres par heure et mètres par seconde sans conversion.'], relatedConceptIds: ['measurement', 'forces']
  }),
  lesson({
    id: 'history-causality-v1', subjectId: 'histoire-geographie', conceptId: 'causality',
    title: 'Causes, conséquences et acteurs historiques',
    explanation: 'Une explication historique ne réduit généralement pas un événement à une cause unique. Il faut distinguer les facteurs de long terme, les déclencheurs immédiats, les décisions des acteurs et les contraintes du contexte. Les conséquences peuvent être politiques, économiques, sociales ou culturelles, et apparaître à des rythmes différents. Une argumentation solide relie chaque affirmation à des sources, hiérarchise les facteurs et signale les débats d’interprétation. Corrélation et succession chronologique ne suffisent pas, à elles seules, à démontrer une causalité.',
    objectives: ['Classer facteurs structurels et déclencheurs.', 'Construire une explication causale appuyée sur des sources.'],
    workedExamples: [{ prompt: 'Étudier une crise politique à partir de plusieurs documents.', solution: 'Séparer tensions antérieures, événement déclencheur, décisions des acteurs et effets ultérieurs.', reasoning: 'La chronologie organise les faits ; la confrontation des sources permet de discuter les liens causaux.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi une conséquence survenue après un événement n’est-elle pas automatiquement causée par lui ?', expectedResponse: 'D’autres facteurs peuvent intervenir ; il faut établir un mécanisme et confronter les sources.' }],
    commonMistakes: ['Réduire un processus complexe à une cause unique.', 'Confondre ordre chronologique et causalité démontrée.'], relatedConceptIds: ['chronology', 'sources']
  }),
  lesson({
    id: 'english-sentence-structure-v1', subjectId: 'anglais-a', conceptId: 'sentence-structure',
    title: 'English sentence structure: build clear clauses',
    explanation: 'A basic English clause often follows subject–verb–object order, but the verb determines which complements are possible. Adjectives usually precede the noun they describe, while adverbs can modify verbs, adjectives or whole clauses. Questions and negatives commonly use an auxiliary such as do, be or have, with word order changing accordingly. Learning the structure means identifying the grammatical role of each phrase rather than translating word by word from French. Context and verb patterns help explain why two similar-looking sentences may require different constructions.',
    objectives: ['Identify subject, verb and complement in a clause.', 'Form a basic question and negative with the appropriate auxiliary.'],
    workedExamples: [{ prompt: 'Turn “She studies English” into a question.', solution: '“Does she study English?”', reasoning: 'The auxiliary does carries the third-person marking, so the main verb returns to its base form.' }],
    checksForUnderstanding: [{ prompt: 'Why is “Does he plays?” incorrect in standard English?', expectedResponse: 'Because does already carries the agreement marking; the main verb should be “play”.' }],
    commonMistakes: ['Keeping the -s on the main verb after does.', 'Translating French word order mechanically.'], relatedConceptIds: ['core-vocabulary', 'verb-systems']
  }),
  lesson({
    id: 'spanish-gender-number-v1', subjectId: 'espagnol', conceptId: 'gender-number',
    title: 'Genre et nombre : accorder les groupes nominaux',
    explanation: 'En espagnol, les déterminants, noms et adjectifs s’accordent généralement en genre et en nombre. Les terminaisons en -o et -a donnent des indices fréquents, mais elles ne constituent pas une règle sans exception : certains noms ont un genre grammatical à mémoriser et d’autres formes sont invariables. Pour construire un groupe nominal, identifie le nom noyau, puis vérifie que les éléments qui le déterminent ou le décrivent correspondent à ses traits grammaticaux. L’accord rend les relations dans la phrase plus faciles à interpréter.',
    objectives: ['Repérer le genre et le nombre du nom noyau.', 'Accorder déterminants et adjectifs dans un groupe nominal simple.'],
    workedExamples: [{ prompt: 'Mettre “el libro rojo” au pluriel.', solution: '“Los libros rojos”.', reasoning: 'Le déterminant, le nom et l’adjectif passent au pluriel ; le genre masculin est conservé.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi dit-on “la mano” malgré la terminaison en -o ?', expectedResponse: 'Parce que le genre grammatical dépend du nom et comporte des exceptions aux indices fréquents de terminaison.' }],
    commonMistakes: ['Déduire systématiquement le genre de la dernière lettre.', 'N’accorder que le nom et oublier l’adjectif.'], relatedConceptIds: ['spanish-vocabulary', 'present-tense']
  }),
  lesson({
    id: 'civics-law-v1', subjectId: 'civics', conceptId: 'law',
    title: 'La règle de droit et la hiérarchie des normes',
    explanation: 'Une règle de droit est une norme générale ou particulière produisant des effets juridiques dans un ordre donné. Les normes ne sont pas toutes de même niveau : une hiérarchie organise leur validité et les conditions dans lesquelles une norme inférieure doit respecter une norme supérieure. L’analyse d’un cas commence par identifier la juridiction, les textes applicables, leur champ et leur date. Il faut distinguer une règle écrite, son interprétation par une autorité compétente et la manière dont elle s’applique aux faits établis.',
    objectives: ['Expliquer l’idée de hiérarchie des normes.', 'Distinguer texte applicable, interprétation et faits du cas.'],
    workedExamples: [{ prompt: 'Deux règles semblent se contredire dans un cas fictif.', solution: 'Identifier leur niveau, leur champ d’application et l’autorité compétente avant de conclure.', reasoning: 'Une conclusion juridique dépend du contexte normatif complet, pas d’une phrase isolée.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi faut-il vérifier la juridiction et la date d’un texte ?', expectedResponse: 'Parce que la compétence et la version applicable déterminent si le texte gouverne le cas.' }],
    commonMistakes: ['Traiter toutes les règles comme ayant la même autorité.', 'Appliquer un texte sans vérifier son champ ni sa date.'], relatedConceptIds: ['institutions', 'citizenship']
  }),
  lesson({
    id: 'economics-incentives-v1', subjectId: 'economie', conceptId: 'incentives',
    title: 'Incitations et coût d’opportunité',
    explanation: 'Une incitation modifie les avantages ou les coûts associés à un choix. Elle peut être monétaire, sociale, réglementaire ou liée au temps. Le coût d’opportunité désigne la meilleure option à laquelle on renonce lorsqu’on choisit une autre possibilité. Pour analyser une décision, il faut préciser les options réellement disponibles, les contraintes et les effets attendus. Une incitation ne détermine pas mécaniquement le comportement : les préférences, l’information et le contexte influencent la réponse des individus ou des organisations.',
    objectives: ['Définir une incitation et un coût d’opportunité.', 'Comparer des choix en explicitant les hypothèses.'],
    workedExamples: [{ prompt: 'Choisir entre deux heures de révision et une activité alternative.', solution: 'Le coût d’opportunité est la valeur de la meilleure activité abandonnée.', reasoning: 'Le coût ne se limite pas à une dépense d’argent ; il inclut ce à quoi l’on renonce.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi une réduction de prix peut-elle modifier la demande sans garantir un achat ?', expectedResponse: 'Le prix est une incitation, mais le budget, les préférences et les autres options comptent aussi.' }],
    commonMistakes: ['Confondre coût d’opportunité et coût financier.', 'Supposer que tout le monde réagit de la même manière à une incitation.'], relatedConceptIds: ['scarcity', 'supply-demand']
  }),
  lesson({
    id: 'geopolitics-power-v1', subjectId: 'geopolitics-ir', conceptId: 'power',
    title: 'Puissance et influence dans les relations internationales',
    explanation: 'La puissance désigne la capacité d’un acteur à influencer des décisions, des comportements ou des règles. Elle peut s’appuyer sur des ressources économiques, diplomatiques, militaires, technologiques, culturelles ou institutionnelles. Il faut distinguer les ressources disponibles, leur conversion en influence et les résultats effectivement observés. Une analyse sérieuse précise l’échelle, la période, les acteurs et les indicateurs retenus. La puissance n’est pas absolue : elle dépend des relations, des interdépendances, des contraintes et des réactions d’autres acteurs.',
    objectives: ['Distinguer ressources de puissance et influence observée.', 'Analyser un acteur selon plusieurs dimensions et échelles.'],
    workedExamples: [{ prompt: 'Comparer l’influence économique et culturelle de deux acteurs.', solution: 'Définir des indicateurs distincts et préciser les régions et périodes étudiées.', reasoning: 'Un indicateur unique ne résume pas la capacité d’influence dans tous les contextes.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi posséder une ressource ne garantit-il pas de pouvoir l’utiliser efficacement ?', expectedResponse: 'Il faut des capacités, des alliances, une stratégie et un contexte favorable pour convertir une ressource en influence.' }],
    commonMistakes: ['Réduire la puissance à la seule dimension militaire.', 'Confondre intention, ressource et résultat.'], relatedConceptIds: ['actors', 'conflict-cooperation']
  }),
  lesson({
    id: 'hg-english-historical-sources-v1', subjectId: 'hg-anglais', conceptId: 'historical-sources-en',
    title: 'Historical sources: provenance, context and evidence',
    explanation: 'A historical source is evidence produced in a particular context for a particular purpose. Start by identifying its creator, date, form, audience and circumstances. Separate what the source directly shows from what you infer, and ask what may be missing or biased. A source can be valuable without being complete or neutral. Compare it with independent evidence and explain how far it supports a claim. This method makes historical writing more precise because conclusions remain proportional to the evidence available.',
    objectives: ['Identify provenance and intended audience.', 'Distinguish direct evidence, inference and limitation.'],
    workedExamples: [{ prompt: 'Analyse a dated campaign poster.', solution: 'Identify its producer, intended audience, message and political context.', reasoning: 'The poster documents a communication strategy; it does not by itself prove how the entire population responded.' }],
    checksForUnderstanding: [{ prompt: 'Why compare a poster with voting data and contemporary reporting?', expectedResponse: 'To triangulate evidence and assess what each source can and cannot establish.' }],
    commonMistakes: ['Treating a source claim as an independently verified fact.', 'Ignoring provenance and intended audience.'], relatedConceptIds: ['hg-en-vocabulary', 'historical-causality-en']
  }),
  lesson({
    id: 'maths-english-algebra-v1', subjectId: 'maths-anglais', conceptId: 'math-en-algebra',
    title: 'Algebraic expressions and equations in English',
    explanation: 'An algebraic expression combines numbers, variables and operations; an equation states that two expressions are equal. The variable represents a quantity that may be unknown or may vary. To solve a simple equation, preserve equality by applying the same valid operation to both sides, then check the proposed value in the original statement. Mathematical vocabulary matters: coefficient, term, expression, equation and solution describe different objects. Clear notation and a verbal explanation help prevent errors when moving between symbolic and everyday language.',
    objectives: ['Distinguish an expression from an equation.', 'Solve and verify a one-step linear equation.'],
    workedExamples: [{ prompt: 'Solve “x + 5 = 12”.', solution: 'Subtract 5 from both sides: x = 7.', reasoning: 'The equality is preserved because the same operation is applied to each side.' }],
    checksForUnderstanding: [{ prompt: 'Why is “3x + 2” not an equation by itself?', expectedResponse: 'It is an expression; an equation requires an equality relation between two expressions.' }],
    commonMistakes: ['Changing only one side of an equation.', 'Calling every algebraic expression an equation.'], relatedConceptIds: ['math-en-language', 'math-en-functions']
  }),
  lesson({
    id: 'arts-materials-techniques-v1', subjectId: 'arts-plastiques', conceptId: 'materials-techniques',
    title: 'Matières et techniques : choisir un procédé artistique',
    explanation: 'Une technique artistique associe un matériau, un outil, un geste et une intention. Le choix du support influence la texture, la transparence, la précision et les possibilités de transformation. Expérimenter consiste à comparer des essais en faisant varier un paramètre à la fois, puis à observer les effets produits. Il ne s’agit pas de chercher une technique universellement meilleure, mais de comprendre les contraintes et les qualités de chaque procédé au regard du projet. Documenter les essais permet d’expliquer les choix de création.',
    objectives: ['Relier matériau, outil, geste et effet visuel.', 'Comparer des essais et justifier un choix technique.'],
    workedExamples: [{ prompt: 'Créer deux rendus d’une même forme avec un crayon sec et une peinture diluée.', solution: 'Comparer netteté du contour, texture, opacité et superposition.', reasoning: 'Le procédé modifie l’effet visuel et doit servir l’intention artistique.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi tester un matériau sur un échantillon avant de l’utiliser dans une œuvre ?', expectedResponse: 'Pour observer son comportement et réduire les incertitudes sur le support final.' }],
    commonMistakes: ['Choisir un matériau uniquement par habitude.', 'Confondre effet recherché et propriété réelle du matériau.'], relatedConceptIds: ['visual-observation', 'elements-design']
  }),
  lesson({
    id: 'music-pitch-v1', subjectId: 'musique', conceptId: 'pitch',
    title: 'Hauteur et intervalles : entendre les relations entre sons',
    explanation: 'La hauteur musicale correspond à la perception d’un son comme plus grave ou plus aigu. Un intervalle décrit la distance entre deux hauteurs selon un système musical. Les gammes organisent plusieurs sons autour d’un centre et créent des attentes mélodiques. Pour identifier un intervalle, compare les deux sons, chante ou imagine leur relation, puis vérifie avec une référence stable. La hauteur ne doit pas être confondue avec le volume : un son plus fort n’est pas nécessairement plus aigu.',
    objectives: ['Distinguer hauteur et intensité sonore.', 'Décrire un intervalle comme relation entre deux notes.'],
    workedExamples: [{ prompt: 'Comparer deux notes jouées successivement à volume égal.', solution: 'Identifier laquelle est plus aiguë, puis nommer l’intervalle si les notes sont connues.', reasoning: 'La comparaison porte sur la fréquence fondamentale perçue, pas sur l’intensité.' }],
    checksForUnderstanding: [{ prompt: 'Un son devient plus fort sans changer de note : sa hauteur change-t-elle nécessairement ?', expectedResponse: 'Non. L’intensité peut augmenter tandis que la hauteur reste identique.' }],
    commonMistakes: ['Confondre aigu et fort.', 'Nommer un intervalle sans identifier les deux hauteurs.'], relatedConceptIds: ['active-listening', 'harmony']
  }),
  lesson({
    id: 'svt-genetics-v1', subjectId: 'svt', conceptId: 'genetics',
    title: 'Hérédité et information génétique',
    explanation: 'L’information génétique est portée par l’ADN, organisé en chromosomes dans les cellules. Un gène est une région d’ADN associée à un produit fonctionnel, souvent une protéine ou un ARN. Les différentes versions d’un même gène sont appelées allèles. La transmission héréditaire dépend de mécanismes cellulaires et de la reproduction ; l’expression d’un caractère peut aussi dépendre de plusieurs gènes et de l’environnement. Il faut donc éviter de présenter un caractère complexe comme le résultat automatique d’un seul gène.',
    objectives: ['Relier ADN, chromosome, gène et allèle.', 'Distinguer transmission génétique et expression d’un caractère.'],
    workedExamples: [{ prompt: 'Expliquer pourquoi deux individus peuvent porter des allèles différents d’un même gène.', solution: 'Ils peuvent avoir hérité de versions différentes de ce gène.', reasoning: 'Les allèles sont des variantes d’une région génétique ; leur présence ne décrit pas à elle seule tous les caractères.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi un caractère observable n’est-il pas toujours déterminé par un seul gène ?', expectedResponse: 'Parce que plusieurs gènes et facteurs environnementaux peuvent contribuer à son expression.' }],
    commonMistakes: ['Confondre gène et chromosome.', 'Supposer qu’un gène détermine toujours seul un caractère complexe.'], relatedConceptIds: ['cell-biology', 'scientific-method']
  }),
  lesson({
    id: 'technology-materials-v1', subjectId: 'technologie', conceptId: 'materials',
    title: 'Matériaux : propriétés, contraintes et choix de conception',
    explanation: 'Un matériau se choisit en fonction des fonctions attendues et des contraintes du système : résistance, masse, rigidité, conductivité, durabilité, coût et impact environnemental. Une propriété mesurée dans des conditions précises ne garantit pas le même comportement dans tous les usages. La sélection consiste à hiérarchiser les critères, comparer des données fiables et expliciter les compromis. Un prototype permet ensuite de vérifier si le matériau répond réellement au cahier des charges dans les conditions d’utilisation prévues.',
    objectives: ['Associer propriétés matérielles et fonctions techniques.', 'Justifier un choix à partir de critères et de compromis.'],
    workedExamples: [{ prompt: 'Choisir un matériau pour un boîtier léger soumis à des chocs modérés.', solution: 'Comparer masse volumique, résistance aux chocs, coût et réparabilité avant de choisir.', reasoning: 'Le meilleur choix dépend de l’ensemble du cahier des charges, pas d’une propriété isolée.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi un matériau très résistant peut-il être un mauvais choix pour un produit ?', expectedResponse: 'Il peut être trop lourd, coûteux, difficile à fabriquer ou inadapté à d’autres contraintes.' }],
    commonMistakes: ['Choisir selon une seule propriété.', 'Confondre une fiche technique et une validation dans l’usage réel.'], relatedConceptIds: ['design-problem', 'systems']
  }),
  lesson({
    id: 'voltaire-conjugation-v1', subjectId: 'voltaire', conceptId: 'conjugation',
    title: 'Conjugaison et valeurs des temps',
    explanation: 'La conjugaison situe un procès dans le temps et indique aussi son aspect, son mode et sa relation avec le point de vue du locuteur. Le présent peut exprimer une action actuelle, une habitude ou une vérité générale. Les temps du passé n’organisent pas tous le récit de la même manière : certains présentent un événement comme borné, d’autres décrivent un arrière-plan ou une habitude. Pour choisir un temps, observe les repères temporels, la relation entre les événements et l’effet recherché dans le texte.',
    objectives: ['Identifier temps, mode et personne d’une forme verbale.', 'Expliquer la valeur d’un temps dans un contexte.'],
    workedExamples: [{ prompt: 'Comparer « Il pleuvait quand elle est arrivée ».', solution: '« pleuvait » installe l’arrière-plan ; « est arrivée » présente l’événement qui survient.', reasoning: 'L’imparfait et le passé composé organisent différemment le déroulement du récit.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi l’imparfait convient-il souvent à la description d’un arrière-plan ?', expectedResponse: 'Il présente une situation en cours ou habituelle sans la borner comme un événement ponctuel.' }],
    commonMistakes: ['Choisir un temps uniquement en fonction d’un mot isolé.', 'Confondre temps grammatical et ordre chronologique réel.'], relatedConceptIds: ['grammar', 'syntax']
  })
,
  lesson({
    id: 'math-fractions-v1', subjectId: 'mathematiques', conceptId: 'fractions', cognitiveTags: ['quantitative_reasoning','visual_reasoning','proportional_reasoning','problem_solving'],
    title: 'Fractions et proportions : représenter, comparer et raisonner',
    explanation: 'Une fraction décrit une quantité relativement à une unité choisie. Dans a/b, le dénominateur b indique en combien de parts égales l’unité est partagée, tandis que le numérateur a indique combien de ces parts sont considérées ; b ne peut pas être nul. Une fraction peut représenter une partie d’un tout, un quotient, un rapport ou un nombre sur une droite graduée. Ces interprétations sont liées mais ne doivent pas être confondues : avant de calculer, précise l’unité de référence et ce que les nombres comptent. Deux fractions sont équivalentes lorsqu’elles représentent le même nombre. Multiplier ou diviser le numérateur et le dénominateur par un même facteur non nul conserve cette valeur. Pour comparer des fractions, tu peux utiliser un modèle visuel, les placer sur une droite graduée ou les écrire avec un dénominateur commun. Pour additionner ou soustraire, les parts doivent être exprimées dans une même unité ; pour multiplier, interprète le produit comme une fraction d’une quantité ; pour diviser, demande combien de groupes de la seconde quantité tiennent dans la première. Une proportion exprime l’égalité de deux rapports et permet de raisonner sur les changements d’échelle. Toujours vérifier le résultat avec une estimation, l’unité et le contexte.',
    objectives: [
      { id: 'fraction-meaning', description: 'Interpréter une fraction comme partie, quotient, rapport et position.', successCriteria: ['Identifier l’unité de référence.', 'Expliquer le rôle du numérateur et du dénominateur.', 'Placer une fraction sur une droite graduée.'] },
      { id: 'fraction-equivalence', description: 'Construire et justifier des fractions équivalentes.', successCriteria: ['Utiliser un modèle visuel.', 'Justifier la multiplication ou division des deux termes par un même facteur non nul.'] },
      { id: 'fraction-operations', description: 'Choisir et exécuter une opération sur des fractions en contexte.', successCriteria: ['Choisir une stratégie pertinente.', 'Conserver les unités et contrôler la vraisemblance.'] }
    ],
    prerequisites: ['numbers'],
    levelPathways: { foundation: 'Construire des fractions avec des bandes, des disques et des droites graduées ; identifier l’unité et les parts égales.', core: 'Comparer, simplifier, additionner, soustraire, multiplier et diviser des fractions en expliquant chaque transformation.', advanced: 'Résoudre des problèmes multi-étapes de rapports, taux et proportions ; comparer plusieurs méthodes et justifier leurs conditions.', challenge: 'Modéliser une situation inconnue avec des rapports imbriqués, critiquer une solution erronée et construire une généralisation avec ses limites.' },
    workedExamples: [
      { prompt: 'Une bande unité est partagée en 8 parts égales. Quelle longueur représentent 6 parts, et comment l’écrire autrement ?', solution: 'La longueur est 6/8 de l’unité, soit 3/4.', reasoning: 'Six huitièmes se simplifient en divisant numérateur et dénominateur par 2. Le point sur la droite graduée reste au même endroit.', representation: 'fraction-bar-and-number-line' },
      { prompt: 'Une recette utilise 3/4 de litre de lait. On prépare une fois et demie la recette. Quelle quantité faut-il ?', solution: '3/4 × 3/2 = 9/8 = 1 1/8 litre.', reasoning: '« Une fois et demie » est le facteur 3/2. Le résultat supérieur à un litre est cohérent puisque la recette est augmentée de moitié.', representation: 'ratio-scaling' }
    ],
    checksForUnderstanding: [
      { prompt: 'Explique pourquoi 4/6 et 2/3 représentent le même nombre.', expectedResponse: 'On divise le numérateur et le dénominateur par 2 ; on conserve la même proportion de l’unité.', feedback: 'Vérifie que tu appliques le même facteur en haut et en bas et que l’unité de référence ne change pas.' },
      { prompt: 'Pourquoi ne peut-on pas additionner directement 1/2 et 1/3 en additionnant les dénominateurs ?', expectedResponse: 'Les demis et les tiers ne sont pas des parts de même taille ; il faut les convertir en sixièmes.', feedback: 'Dessine une unité découpée en deux puis en trois parts pour voir pourquoi les unités doivent correspondre.' }
    ],
    commonMistakes: [
      { misconception: 'Le plus grand dénominateur indique toujours la plus grande fraction.', correction: 'Comparer les valeurs sur une même droite graduée ou avec un dénominateur commun ; la taille des parts diminue quand le dénominateur augmente à numérateur fixé.' },
      { misconception: 'Additionner numérateur et dénominateur séparément lors d’une addition de fractions.', correction: 'Construire une unité commune avant d’additionner les quantités exprimées dans cette unité.' },
      { misconception: 'Une fraction est toujours inférieure à 1.', correction: 'Une fraction impropre peut représenter plusieurs unités ; la droite graduée et les nombres mixtes le montrent.' }
    ],
    misconceptions: ['Confusion entre taille du dénominateur et valeur de la fraction.', 'Addition terme à terme sans unité commune.', 'Supposition que toute fraction est inférieure à un.'],
    retrievalPractice: [{ prompt: 'Sans notes, reconstruis la définition du numérateur et du dénominateur.', expectedResponse: 'Le dénominateur définit le nombre de parts égales de l’unité ; le numérateur compte les parts considérées.' }, { prompt: 'Donne deux méthodes pour justifier que 3/5 = 6/10.', expectedResponse: 'Multiplier les deux termes par 2 ; représenter les deux fractions sur une même bande ou droite graduée.' }],
    spacedReview: [{ delay: 'next_day', prompt: 'Place 5/6, 2/3 et 3/4 dans l’ordre croissant et justifie.' }, { delay: 'one_week', prompt: 'Résous un problème de mise à l’échelle contenant deux opérations sur des fractions.' }, { delay: 'one_month', prompt: 'Explique quand un rapport est préférable à une différence additive.' }],
    transferTasks: [{ context: 'Cartographie', prompt: 'Une distance sur une carte représente une fraction de la distance réelle. Construis et justifie le facteur d’échelle.', evidence: 'Modèle proportionnel correct, unités cohérentes et contrôle par estimation.' }, { context: 'Analyse de données', prompt: 'Compare deux groupes dont les effectifs et les proportions diffèrent ; explique pourquoi comparer seulement les effectifs peut induire en erreur.', evidence: 'Interprétation des rapports, dénominateurs explicités et conclusion nuancée.' }],
    metacognitivePrompts: ['Quelle représentation t’a aidé à comprendre la relation entre les fractions et pourquoi ?', 'À quel moment as-tu vérifié que ton unité de référence était restée la même ?', 'Quelle erreur serait la plus tentante ici et comment la détecterais-tu ?'],
    sources: [{ title: 'OpenStax Prealgebra 2e — 4.1 Visualize Fractions', url: 'https://openstax.org/books/prealgebra-2e/pages/4-1-visualize-fractions', accessedAt: '2026-12-31' }, { title: 'OpenStax Prealgebra 2e — Chapter 4 Key Concepts', url: 'https://openstax.org/books/prealgebra-2e/pages/4-key-concepts', accessedAt: '2026-12-31' }],
    review: { status: 'pending_human_review', reviewerRole: 'subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['numbers','algebraic-expressions','statistics']
  }),
  lesson({
    id: 'math-powers-v1', subjectId: 'mathematiques', conceptId: 'powers', cognitiveTags: ['abstraction','symbolic_reasoning','quantitative_reasoning','pattern_recognition'],
    title: 'Puissances et notation scientifique : compresser et contrôler les ordres de grandeur',
    explanation: 'Une puissance entière positive représente un produit de facteurs identiques : a^n signifie que le facteur a apparaît n fois. La base et l’exposant jouent des rôles différents ; l’exposant n’est pas un multiplicateur appliqué à la base. Les puissances de 10 fournissent une écriture compacte des grands et petits nombres et soutiennent les conversions d’unités et les estimations. Les règles de calcul des puissances découlent des produits : pour une même base non nulle, multiplier des puissances revient à additionner les exposants ; diviser revient à les soustraire ; élever une puissance à une puissance revient à multiplier les exposants. Ces règles ont des conditions et ne doivent pas être appliquées à des bases différentes sans justification. La notation scientifique écrit un nombre non nul sous la forme a × 10^n avec 1 ≤ |a| < 10 et un exposant entier. Elle permet de comparer les ordres de grandeur, de contrôler la cohérence d’un calcul et d’éviter les erreurs de zéros. Pour raisonner, estime d’abord l’ordre de grandeur, transforme ensuite l’expression, puis vérifie le signe, l’échelle et les unités.',
    objectives: [
      { id: 'power-meaning', description: 'Interpréter une puissance comme produit itéré et distinguer base et exposant.', successCriteria: ['Développer une puissance entière positive.', 'Expliquer pourquoi 3^4 n’est pas 3 × 4.'] },
      { id: 'power-laws', description: 'Justifier et appliquer les règles de calcul des puissances.', successCriteria: ['Identifier les conditions d’application.', 'Relier chaque règle à un produit développé.'] },
      { id: 'scientific-notation', description: 'Utiliser la notation scientifique et les ordres de grandeur.', successCriteria: ['Normaliser le coefficient.', 'Comparer des ordres de grandeur et contrôler une unité.'] }
    ],
    prerequisites: ['numbers'],
    levelPathways: { foundation: 'Lire une puissance, identifier base et exposant, et développer les puissances de petits entiers.', core: 'Appliquer les règles de puissances de même base et convertir des nombres en notation scientifique.', advanced: 'Démontrer les règles à partir de produits, combiner puissances et unités, et estimer des calculs sans calculatrice.', challenge: 'Analyser un modèle à plusieurs ordres de grandeur, détecter une erreur d’échelle et justifier les limites de l’approximation.' },
    workedExamples: [
      { prompt: 'Développer puis calculer 2^5.', solution: '2 × 2 × 2 × 2 × 2 = 32.', reasoning: 'L’exposant 5 indique le nombre de facteurs égaux à 2 ; il ne signifie pas 2 × 5.', representation: 'repeated-multiplication' },
      { prompt: 'Écrire 0,000072 en notation scientifique.', solution: '7,2 × 10^-5.', reasoning: 'On déplace la virgule de cinq rangs vers la droite pour obtenir 7,2 ; l’exposant négatif compense ce déplacement.', representation: 'place-value-scale' }
    ],
    checksForUnderstanding: [{ prompt: 'Pourquoi 5^2 + 5^2 ne vaut-il pas 5^4 ?', expectedResponse: 'L’addition de deux puissances n’est pas la multiplication de puissances ; 25 + 25 = 50.', feedback: 'Écris les deux expressions sous forme développée pour comparer les opérations.' }, { prompt: 'Quel ordre de grandeur est représenté par 3,1 × 10^6 ?', expectedResponse: 'Quelques millions ; le nombre est de l’ordre de 10^6.', feedback: 'Compare le coefficient à 1 et 10 et interprète l’exposant comme une échelle.' }],
    commonMistakes: [{ misconception: 'Multiplier la base par l’exposant.', correction: 'Développer la puissance comme une multiplication répétée de la base.' }, { misconception: 'Additionner les exposants lors d’une addition.', correction: 'Les règles d’addition ne sont pas les règles de multiplication ; calculer ou factoriser si possible.' }, { misconception: 'Oublier le signe de l’exposant en notation scientifique.', correction: 'Contrôler si le nombre initial est supérieur ou inférieur à 1.' }],
    misconceptions: ['Confusion entre multiplication et puissance.', 'Application des règles de produit à une somme.', 'Signe de l’exposant incohérent avec la taille du nombre.'],
    retrievalPractice: [{ prompt: 'Énonce et justifie la règle a^m × a^n pour une même base.', expectedResponse: 'a^(m+n), car on regroupe les m+n facteurs identiques.' }, { prompt: 'Sans calculatrice, estime 4,8 × 10^7.', expectedResponse: 'Environ 48 millions, donc un ordre de grandeur de 10^7.' }],
    spacedReview: [{ delay: 'next_day', prompt: 'Convertis trois nombres entre écriture décimale et notation scientifique.' }, { delay: 'one_week', prompt: 'Résous un calcul avec deux règles de puissances et explique les conditions.' }, { delay: 'one_month', prompt: 'Estime et compare des grandeurs physiques écrites avec des puissances de dix.' }],
    transferTasks: [{ context: 'Sciences physiques', prompt: 'Compare deux distances exprimées en notation scientifique et explique l’écart d’ordre de grandeur.', evidence: 'Conversion exacte, estimation et unités correctes.' }, { context: 'Informatique matérielle', prompt: 'Interprète une capacité et un débit exprimés avec des préfixes décimaux ; distingue taille et vitesse.', evidence: 'Conversion des puissances de dix et distinction des grandeurs.' }],
    metacognitivePrompts: ['Quelle vérification rapide te permet de repérer un exposant de mauvais signe ?', 'As-tu appliqué une règle parce que l’opération correspondait réellement à sa condition ?', 'Quelle estimation peux-tu faire avant de calculer précisément ?'],
    sources: [{ title: 'OpenStax Prealgebra 2e — 2.1 Use the Language of Algebra', url: 'https://openstax.org/books/prealgebra-2e/pages/2-1-use-the-language-of-algebra', accessedAt: '2026-12-31' }],
    review: { status: 'pending_human_review', reviewerRole: 'subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['numbers','algebraic-expressions','measurement']
  }),
  lesson({
    id: 'math-algebraic-expressions-v1', subjectId: 'mathematiques', conceptId: 'algebraic-expressions', cognitiveTags: ['abstraction','symbolic_reasoning','working_memory','problem_solving'],
    title: 'Expressions littérales : traduire, transformer et justifier',
    explanation: 'Une expression littérale représente une quantité à l’aide de nombres, de variables et d’opérations. Une variable peut désigner une valeur inconnue, une quantité qui varie ou un paramètre ; son rôle dépend du problème. Un terme est une partie séparée par des additions ou soustractions, et un coefficient multiplie la partie littérale. Deux termes sont semblables lorsqu’ils portent exactement la même partie littérale avec les mêmes exposants. On peut alors regrouper leurs coefficients, mais on ne peut pas additionner des termes de nature différente. Évaluer une expression consiste à substituer une valeur à chaque variable en respectant les priorités opératoires et les parenthèses. Développer utilise la distributivité pour transformer un produit en somme ; factoriser réalise la transformation inverse en mettant un facteur commun en évidence. Ces transformations conservent la valeur de l’expression dans leur domaine de validité. Pour modéliser une situation, définis les variables et leurs unités, traduis les relations, transforme seulement si cela aide, puis teste l’expression avec une valeur simple ou un cas limite. Distingue enfin une expression, qui représente une quantité, d’une équation, qui affirme l’égalité de deux expressions.',
    objectives: [
      { id: 'algebra-language', description: 'Identifier variables, termes, coefficients, facteurs et expressions.', successCriteria: ['Décrire le rôle de chaque symbole.', 'Identifier les termes semblables.'] },
      { id: 'algebra-transform', description: 'Évaluer, réduire, développer et factoriser une expression.', successCriteria: ['Justifier la distributivité.', 'Vérifier l’équivalence par substitution.'] },
      { id: 'algebra-model', description: 'Traduire une situation en expression littérale et expliciter ses hypothèses.', successCriteria: ['Définir les variables et unités.', 'Expliquer pourquoi l’expression représente la situation.'] }
    ],
    prerequisites: ['fractions','signed-numbers'],
    levelPathways: { foundation: 'Lire des expressions simples, distinguer variable et constante et substituer des valeurs entières.', core: 'Réduire des termes semblables, appliquer la distributivité et traduire des énoncés en expressions.', advanced: 'Factoriser, comparer des formes équivalentes et raisonner avec paramètres et contraintes de domaine.', challenge: 'Construire un modèle symbolique d’une situation nouvelle, critiquer ses hypothèses et prouver ou réfuter une équivalence.' },
    workedExamples: [
      { prompt: 'Réduire 3x + 5 - 2x + 7.', solution: 'x + 12.', reasoning: 'On regroupe les termes semblables : 3x - 2x = x et 5 + 7 = 12. Les termes x et les constantes ne se regroupent pas.', representation: 'like-terms-groups' },
      { prompt: 'Développer 4(2x - 3), puis vérifier pour x = 2.', solution: '8x - 12 ; pour x = 2, les deux formes valent 4.', reasoning: 'La distributivité multiplie 4 par chacun des termes de la parenthèse. Une substitution vérifie l’exemple numérique sans remplacer une preuve générale.', representation: 'distributive-area-model' }
    ],
    checksForUnderstanding: [{ prompt: 'Pourquoi 2x + 3y ne se réduit-il pas à 5xy ?', expectedResponse: 'Les termes n’ont pas la même partie littérale et l’addition ne devient pas une multiplication.', feedback: 'Compare les unités ou donne x et y des valeurs différentes pour tester la prétendue égalité.' }, { prompt: 'Quelle différence entre 3x + 2 et 3x = 2 ?', expectedResponse: 'Le premier est une expression ; le second est une équation qui affirme une égalité.', feedback: 'Repère le signe égal et demande si l’écriture affirme une relation ou représente seulement une quantité.' }],
    commonMistakes: [{ misconception: 'Regrouper des termes dont les parties littérales diffèrent.', correction: 'Comparer variables et exposants avant de combiner les coefficients.' }, { misconception: 'Distribuer le facteur seulement au premier terme.', correction: 'Appliquer le facteur à chaque terme de la parenthèse.' }, { misconception: 'Croire qu’une vérification numérique prouve une identité générale.', correction: 'La substitution teste un cas ; une identité doit être justifiée pour toutes les valeurs du domaine.' }],
    misconceptions: ['Confusion entre expression et équation.', 'Addition de termes non semblables.', 'Distributivité appliquée partiellement.', 'Exemple numérique pris pour preuve universelle.'],
    retrievalPractice: [{ prompt: 'Définis coefficient et terme semblable sans consulter la leçon.', expectedResponse: 'Le coefficient multiplie la partie littérale ; les termes semblables ont la même partie littérale.' }, { prompt: 'Développe mentalement 3(a + 4) et justifie.', expectedResponse: '3a + 12, car 3 multiplie chacun des deux termes.' }],
    spacedReview: [{ delay: 'next_day', prompt: 'Réduis une expression comportant parenthèses et termes semblables.' }, { delay: 'one_week', prompt: 'Construis une expression pour un coût fixe plus un coût variable et interprète chaque terme.' }, { delay: 'one_month', prompt: 'Compare deux modèles littéraux et détermine s’ils sont équivalents.' }],
    transferTasks: [{ context: 'Économie', prompt: 'Modélise le coût total d’un service avec un forfait et un prix unitaire ; explicite les variables et les unités.', evidence: 'Expression cohérente, variables définies et interprétation des paramètres.' }, { context: 'Technologie', prompt: 'Exprime le périmètre d’une pièce rectangulaire dont une dimension dépend d’un paramètre ; discute les valeurs admissibles.', evidence: 'Modèle symbolique, domaine réaliste et justification des transformations.' }],
    metacognitivePrompts: ['Comment sais-tu que deux termes peuvent être regroupés ?', 'Quelle preuve te permet de distinguer une identité d’une égalité vraie pour une seule valeur ?', 'Quand une forme développée est-elle plus utile qu’une forme factorisée ?'],
    sources: [{ title: 'OpenStax Prealgebra 2e — 2.2 Evaluate, Simplify, and Translate Expressions', url: 'https://openstax.org/books/prealgebra-2e/pages/2-2-evaluate-simplify-and-translate-expressions', accessedAt: '2026-12-31' }, { title: 'OpenStax Prealgebra 2e — 2.1 Use the Language of Algebra', url: 'https://openstax.org/books/prealgebra-2e/pages/2-1-use-the-language-of-algebra', accessedAt: '2026-12-31' }],
    review: { status: 'pending_human_review', reviewerRole: 'subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['fractions','signed-numbers','equations']
  }),
  lesson({
    id: 'physics-measurement-v1', subjectId: 'physique-chimie', conceptId: 'measurement',
    cognitiveTags: ['quantitative_reasoning', 'unit_analysis', 'estimation', 'error_monitoring', 'scientific_reasoning'],
    title: 'Grandeurs, unités et mesures : construire des résultats fiables',
    explanation: 'Une mesure associe une valeur numérique à une grandeur et à une unité. Dire « 12 » ne suffit pas : 12 mètres, 12 secondes et 12 kilogrammes ne décrivent pas la même chose. Une grandeur physique est une propriété mesurable d’un système, comme une longueur, une durée, une masse ou une température. Avant de mesurer, précise la grandeur recherchée, le système étudié, l’instrument, son unité et les conditions de mesure. Le Système international (SI) fournit des unités de référence cohérentes : mètre (m) pour la longueur, kilogramme (kg) pour la masse, seconde (s) pour le temps et ampère (A) pour l’intensité du courant ; d’autres unités sont dérivées de ces unités de base. Les préfixes comme kilo-, centi- et milli- expriment des puissances de dix. Pour convertir une mesure, multiplie par un facteur de conversion égal à un : la quantité physique reste la même, seule son écriture change. L’analyse dimensionnelle permet de vérifier une formule : les deux membres d’une égalité physique doivent avoir des dimensions compatibles. Un instrument possède une résolution limitée ; l’opérateur, la méthode et l’environnement peuvent également contribuer à l’incertitude. La précision décrit l’accord entre des mesures répétées, tandis que l’exactitude décrit leur proximité avec une valeur de référence. Des mesures répétées peuvent être très proches entre elles tout en partageant un biais systématique ; la répétition seule ne garantit donc pas l’exactitude. On rapporte une mesure avec une précision justifiée par l’instrument et, lorsque c’est pertinent, avec une estimation d’incertitude. Les chiffres significatifs communiquent la précision raisonnablement soutenue par les données : écrire davantage de décimales ne crée pas d’information. Pour une mesure indirecte, les incertitudes des grandeurs d’entrée influencent celle du résultat calculé. Une démarche fiable consiste à définir la grandeur, choisir l’instrument et l’unité, répéter si nécessaire, noter les conditions, convertir proprement, estimer l’incertitude, vérifier les dimensions et interpréter le résultat dans son contexte. La mesure n’est pas un nombre isolé : c’est une observation accompagnée de conventions, de limites et de preuves.',
    objectives: [
      { id: 'measurement-quantities', description: 'Identifier une grandeur, son unité et un instrument adapté à la mesure.', successCriteria: ['Distinguer grandeur, valeur numérique et unité.', 'Choisir un instrument en fonction de la plage et de la résolution nécessaires.', 'Énoncer les conditions et limites de la mesure.'] },
      { id: 'measurement-units', description: 'Utiliser les unités SI, les préfixes et les facteurs de conversion.', successCriteria: ['Associer les grandeurs usuelles à leurs unités cohérentes.', 'Convertir avec un facteur égal à un en conservant la grandeur.', 'Vérifier la cohérence dimensionnelle d’une relation simple.'] },
      { id: 'measurement-quality', description: 'Interpréter la précision, l’exactitude et l’incertitude d’un résultat.', successCriteria: ['Distinguer accord entre répétitions et proximité d’une référence.', 'Identifier des sources possibles d’incertitude.', 'Présenter un résultat avec une précision justifiée et une interprétation.'] }
    ],
    prerequisites: [],
    levelPathways: {
      foundation: 'Mesurer des longueurs et des durées sur des exemples simples. Associer chaque résultat à une unité, lire les graduations d’un instrument et effectuer des conversions courantes avec des tableaux ou des schémas.',
      core: 'Choisir entre règle, balance, chronomètre et instruments adaptés ; convertir des unités SI, utiliser les préfixes et présenter des mesures répétées avec une résolution cohérente.',
      advanced: 'Comparer précision et exactitude, analyser des sources d’incertitude, vérifier les dimensions d’équations et discuter les chiffres significatifs dans des calculs expérimentaux.',
      challenge: 'Concevoir un protocole de mesure pour une grandeur indirecte, comparer plusieurs instruments et méthodes, identifier les biais possibles et défendre un compte rendu quantifié avec limites explicites.'
    },
    workedExamples: [
      { prompt: 'Convertis 2,4 km en mètres et explique pourquoi la grandeur ne change pas.', solution: '2,4 km = 2 400 m.', reasoning: 'Le préfixe kilo signifie 1 000. On multiplie la valeur en kilomètres par 1 000 ; la longueur physique reste identique, seule l’unité choisie change.', representation: 'unit-conversion' },
      { prompt: 'Deux élèves mesurent la même longueur trois fois. A obtient 10,1 ; 10,1 ; 10,2 cm. B obtient 9,6 ; 10,1 ; 10,6 cm. Que peut-on conclure ?', solution: 'Les mesures de A sont plus regroupées, donc plus précises au sens de la répétabilité. Sans valeur de référence, on ne peut pas décider laquelle est la plus exacte.', reasoning: 'La dispersion des répétitions renseigne sur la précision. L’exactitude nécessite une référence fiable ; un ensemble serré peut encore être affecté par un biais systématique.', representation: 'measurement-repeatability' },
      { prompt: 'Une voiture parcourt 150 m en 10 s. Quelle est sa vitesse moyenne et quelle est son unité SI ?', solution: 'v = d / t = 150 m / 10 s = 15 m·s⁻¹.', reasoning: 'La distance divisée par la durée donne une longueur par unité de temps. L’analyse dimensionnelle confirme m/s ; le résultat décrit une vitesse moyenne sur l’intervalle, pas nécessairement la vitesse à chaque instant.', representation: 'quantity-ratio' }
    ],
    checksForUnderstanding: [
      { prompt: 'Pourquoi écrire seulement « 8,5 » est-il insuffisant pour présenter une mesure ?', expectedResponse: 'Il manque la grandeur et l’unité ; la valeur seule ne permet pas d’interpréter le résultat.', feedback: 'Demande-toi ce qui est mesuré et dans quelle unité la valeur prend sens.' },
      { prompt: 'Un instrument affiche des valeurs très proches à chaque répétition. Cela prouve-t-il que la mesure est exacte ?', expectedResponse: 'Non. Cela indique une bonne répétabilité, mais un biais systématique peut éloigner toutes les valeurs de la référence.', feedback: 'Sépare la dispersion des mesures de leur proximité avec une référence.' },
      { prompt: 'Quelle dimension doit avoir une vitesse calculée par distance divisée par durée ?', expectedResponse: 'Une longueur divisée par un temps, par exemple m/s.', feedback: 'Écris les unités dans la formule et simplifie-les comme des symboles algébriques.' }
    ],
    commonMistakes: [
      { misconception: 'Une valeur numérique suffit à décrire une mesure.', correction: 'Ajoute toujours la grandeur et son unité ; précise aussi le contexte et les conditions si elles influencent l’interprétation.' },
      { misconception: 'Des mesures répétées très proches sont nécessairement exactes.', correction: 'Elles indiquent une faible dispersion, mais un biais systématique reste possible. Une référence indépendante aide à juger l’exactitude.' },
      { misconception: 'Convertir des unités change la quantité physique.', correction: 'Une conversion change la représentation numérique et l’unité, pas la grandeur mesurée.' },
      { misconception: 'Ajouter des décimales rend automatiquement un résultat plus précis.', correction: 'Les chiffres annoncés doivent être justifiés par la résolution, la méthode et l’incertitude des mesures.' }
    ],
    retrievalPractice: [
      { prompt: 'Sans notes, distingue grandeur, valeur et unité avec un exemple.', expectedResponse: 'Par exemple, durée (grandeur), 12 (valeur), secondes (unité).' },
      { prompt: 'Explique la différence entre précision et exactitude.', expectedResponse: 'La précision décrit l’accord entre répétitions ; l’exactitude décrit la proximité d’une valeur de référence.' },
      { prompt: 'Vérifie dimensionnellement la relation vitesse = distance / durée.', expectedResponse: 'La dimension est longueur/temps, cohérente avec une vitesse.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Convertis cinq mesures avec des préfixes SI et explicite chaque facteur de conversion.' },
      { delay: 'one_week', prompt: 'Analyse un petit tableau de mesures répétées ; distingue dispersion, biais possible et conclusion permise.' },
      { delay: 'one_month', prompt: 'À partir d’un protocole expérimental, justifie instrument, unité, résolution, incertitude et présentation du résultat.' }
    ],
    transferTasks: [
      { context: 'SVT et observation du vivant', prompt: 'Propose un protocole pour mesurer une longueur biologique sur plusieurs échantillons et comparer les résultats.', evidence: 'Grandeur et unité explicites, méthode reproductible, répétitions, limites et incertitude discutées.' },
      { context: 'Technologie et conception', prompt: 'Choisis des instruments pour vérifier les dimensions d’une pièce et justifie leur résolution au regard de la tolérance demandée.', evidence: 'Choix d’instrument justifié, unités cohérentes, tolérance et limites clairement indiquées.' },
      { context: 'Géographie et données', prompt: 'Compare des distances provenant de cartes à échelles différentes en convertissant les unités et en explicitant les approximations.', evidence: 'Facteurs de conversion corrects, échelle prise en compte et incertitude cartographique reconnue.' }
    ],
    metacognitivePrompts: [
      'Quelle décision expérimentale influence le plus la fiabilité de ton résultat ?',
      'Quelles conclusions sont permises par les données et lesquelles demanderaient une référence ou des mesures supplémentaires ?',
      'As-tu confondu résolution de l’instrument, précision des répétitions et exactitude ? Comment peux-tu le vérifier ?',
      'Quelle unité ou analyse dimensionnelle permettrait de détecter une erreur avant d’interpréter le résultat ?'
    ],
    sources: [
      { title: 'OpenStax College Physics 2e — Physical Quantities and Units', url: 'https://openstax.org/books/college-physics-2e/pages/1-2-physical-quantities-and-units', accessedAt: '2026-12-31' },
      { title: 'OpenStax College Physics 2e — Accuracy, Precision, and Significant Figures', url: 'https://openstax.org/books/college-physics-2e/pages/1-3-accuracy-precision-and-significant-figures', accessedAt: '2026-12-31' },
      { title: 'OpenStax College Physics 2e — Chapter 1 Section Summary', url: 'https://openstax.org/books/college-physics-2e/pages/1-section-summary', accessedAt: '2026-12-31' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['motion', 'electricity', 'matter']
  }),
  lesson({
    id: 'math-functions-v1',
    subjectId: 'mathematiques',
    conceptId: 'functions',
    cognitiveTags: ['functional_reasoning', 'representation_switching', 'quantitative_reasoning', 'pattern_recognition', 'model_validation'],
    title: 'Fonctions : relier des entrées, des sorties et leurs représentations',
    explanation: 'Une fonction associe à chaque élément de son domaine exactement une valeur appelée image. On peut la voir comme une règle qui transforme une entrée en sortie, mais elle ne se réduit pas à une formule : une table, un graphique, une description verbale ou un ensemble de couples peuvent exprimer la même relation. Pour lire une fonction, distingue toujours la variable d’entrée, souvent notée x, de la valeur obtenue f(x). L’écriture f(3) désigne l’image de 3, et non f multiplié par 3. Le domaine précise les entrées autorisées ; il dépend de la définition et du contexte. Dans un modèle de durée, de distance ou de coût, certaines valeurs peuvent être exclues même si une formule algébrique pourrait être calculée. Une fonction peut être représentée par un tableau de valeurs, un graphique dans un repère ou une expression. Passer d’une représentation à une autre permet de repérer des informations différentes : le tableau donne des valeurs précises, le graphique montre une tendance et des intersections, tandis que l’expression peut rendre visibles une structure ou des calculs. Sur un graphique, l’axe horizontal représente généralement l’entrée et l’axe vertical la sortie ; un point (a,b) appartient à la représentation si f(a)=b. Le test de la droite verticale aide à vérifier si une courbe représente une fonction de x : aucune droite verticale ne doit couper le graphe en plusieurs points distincts. Une fonction n’est pas nécessairement linéaire, croissante ou définie pour tous les réels. Pour étudier une fonction, identifie son domaine, calcule ou lis ses images, compare des antécédents, observe les variations et interprète les résultats dans le contexte. Un modèle fonctionnel est utile seulement si ses hypothèses et son domaine sont adaptés à la situation. Les données observées peuvent suggérer une règle sans la prouver pour toutes les valeurs ; il faut distinguer interpolation, extrapolation et certitude mathématique. Enfin, une même relation peut avoir plusieurs représentations équivalentes, et choisir la plus pertinente dépend de la question posée.',
    objectives: [
      { id: 'function-definition', description: 'Définir une fonction et distinguer domaine, entrée, image et antécédent.', successCriteria: ['Expliquer pourquoi chaque entrée du domaine possède une seule image.', 'Interpréter correctement f(a) et identifier un antécédent.', 'Préciser le domaine d’une fonction dans un contexte donné.'] },
      { id: 'function-representations', description: 'Lire et construire des représentations tabulaires, graphiques et symboliques simples.', successCriteria: ['Lire une image sur un graphique ou dans un tableau.', 'Associer des couples (x, f(x)) à des points du plan.', 'Passer d’une description à une table ou une expression lorsque les données le permettent.'] },
      { id: 'function-analysis', description: 'Analyser une fonction à partir de ses représentations sans confondre observation et preuve.', successCriteria: ['Utiliser le test de la droite verticale sur un graphe.', 'Comparer des images et repérer des variations simples.', 'Distinguer une tendance observée d’une propriété démontrée.'] },
      { id: 'function-modeling', description: 'Construire et interpréter un modèle fonctionnel adapté à une situation.', successCriteria: ['Définir les variables et leurs unités.', 'Justifier le domaine pertinent du modèle.', 'Interpréter les résultats et signaler les limites de l’extrapolation.'] }
    ],
    prerequisites: ['equations'],
    levelPathways: {
      foundation: 'Comprendre une fonction comme une relation entrée-sortie, compléter des tables simples et lire des couples sur un graphique avec des axes clairement identifiés.',
      core: 'Calculer des images, rechercher des antécédents, préciser le domaine et convertir entre descriptions, tableaux, graphiques et expressions élémentaires.',
      advanced: 'Analyser des représentations moins familières, comparer des fonctions, examiner les restrictions du domaine et distinguer propriétés graphiques observées et résultats démontrés.',
      challenge: 'Construire un modèle à partir de données inédites, comparer plusieurs représentations et défendre le choix du domaine, les hypothèses et les limites de prédiction.'
    },
    workedExamples: [
      { prompt: 'Une fonction est définie par f(x)=2x+3. Calcule f(4) et explique ce que signifie le résultat.', solution: 'f(4)=2×4+3=11.', reasoning: 'On remplace chaque occurrence de x par 4. Le nombre 11 est l’image de 4 ; 4 est un antécédent de 11 pour cette fonction.', representation: 'function-machine' },
      { prompt: 'Une table donne (1,4), (2,7), (3,10). Quelle règle affine ces trois valeurs, et que permet-elle de conclure ?', solution: 'Les valeurs augmentent de 3 quand x augmente de 1 ; la règle compatible est f(x)=3x+1.', reasoning: 'On vérifie les trois couples : 3×1+1=4, 3×2+1=7 et 3×3+1=10. Ces données soutiennent cette règle sur les points observés ; sans hypothèse supplémentaire, elles ne prouvent pas qu’un phénomène réel suit cette règle hors de l’intervalle mesuré.', representation: 'table-to-rule' },
      { prompt: 'Une courbe contient les points (1,2), (2,4) et (3,6). Quelle image lit-on pour 2 et quelle est la limite d’une conclusion à partir de ces seuls points ?', solution: 'On lit f(2)=4. Les points sont compatibles avec f(x)=2x, mais trois points seuls ne déterminent pas une fonction unique sur tout un domaine continu.', reasoning: 'Les coordonnées associent une entrée à une sortie. Plusieurs courbes peuvent passer par les mêmes points tout en différant entre eux ou en dehors de l’intervalle observé.', representation: 'coordinate-graph' },
      { prompt: 'Le coût d’un service est C(n)=500+200n, où n est un nombre d’articles commandés. Quel est le coût pour 6 articles et quel domaine convient au contexte ?', solution: 'C(6)=500+200×6=1 700 unités monétaires. Le domaine contextuel est constitué des entiers n≥0.', reasoning: 'La formule calcule un coût fixe plus un coût par article. Même si l’expression est calculable pour des réels, le nombre d’articles est entier et ne peut pas être négatif dans ce contexte.', representation: 'contextual-function-model' }
    ],
    checksForUnderstanding: [
      { prompt: 'Que signifie f(5)=12 ?', expectedResponse: 'La valeur 12 est l’image de 5 par f ; 5 est un antécédent de 12.', feedback: 'Lis f(5) comme la sortie associée à l’entrée 5, pas comme une multiplication.' },
      { prompt: 'Une relation associe deux sorties différentes à la même entrée. Est-ce une fonction de cette entrée ?', expectedResponse: 'Non, car une entrée du domaine ne peut avoir qu’une seule image.', feedback: 'Le critère porte sur chaque entrée : elle doit déterminer une sortie unique.' },
      { prompt: 'Pourquoi le domaine d’un modèle de nombre d’articles est-il souvent limité aux entiers non négatifs ?', expectedResponse: 'Parce qu’un nombre d’articles est un comptage ; les valeurs négatives ou fractionnaires ne conviennent pas au contexte.', feedback: 'Distingue le domaine algébrique possible de l’ensemble des valeurs autorisées par la situation.' },
      { prompt: 'Trois points d’un graphique prouvent-ils que la relation suit la même formule partout ?', expectedResponse: 'Non. Ils sont compatibles avec une règle, mais d’autres fonctions peuvent passer par ces points.', feedback: 'Les données finies soutiennent un modèle sans démontrer automatiquement son comportement hors des observations.' }
    ],
    commonMistakes: [
      { misconception: 'f(3) signifie f multiplié par 3.', correction: 'Les parenthèses indiquent l’entrée à laquelle on évalue la fonction : f(3) est l’image de 3.' },
      { misconception: 'Une fonction doit donner des sorties différentes pour toutes les entrées.', correction: 'Deux entrées distinctes peuvent avoir la même image ; seule l’unicité de la sortie pour chaque entrée est exigée.' },
      { misconception: 'Tout graphique représentant une relation représente une fonction de x.', correction: 'Applique le test de la droite verticale : une même abscisse ne peut correspondre à plusieurs ordonnées.' },
      { misconception: 'Une formule calculable pour tout réel autorise tous les réels dans le contexte.', correction: 'Le domaine contextuel dépend des objets modélisés, des unités et des contraintes de la situation.' },
      { misconception: 'Quelques points observés prouvent une règle valable partout.', correction: 'Ils peuvent soutenir une hypothèse ; une preuve mathématique ou des données supplémentaires sont nécessaires pour une généralisation plus forte.' }
    ],
    retrievalPractice: [
      { prompt: 'Sans notes, définis domaine, image et antécédent avec un exemple.', expectedResponse: 'Le domaine contient les entrées autorisées ; l’image de a est f(a) ; a est un antécédent de cette valeur.' },
      { prompt: 'Explique le test de la droite verticale.', expectedResponse: 'Une courbe est le graphe d’une fonction de x si aucune droite verticale ne la coupe en plusieurs points distincts.' },
      { prompt: 'Pourquoi une table de valeurs ne suffit-elle pas toujours à connaître une fonction sur tout un intervalle ?', expectedResponse: 'Les valeurs non observées peuvent être différentes ; plusieurs fonctions peuvent partager les mêmes points.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Calcule des images et retrouve des antécédents à partir de trois expressions et de leurs tables.' },
      { delay: 'one_week', prompt: 'Passe d’un graphique à une table puis à une règle possible, en indiquant ce qui est observé et ce qui est supposé.' },
      { delay: 'one_month', prompt: 'Analyse un modèle fonctionnel nouveau : domaine, unités, représentations, limites et interprétation.' }
    ],
    transferTasks: [
      { context: 'Sciences physiques', prompt: 'Modélise la distance parcourue en fonction du temps à partir d’un tableau de mesures et discute si une fonction affine est plausible.', evidence: 'Variables et unités définies, représentation construite, hypothèses explicites et distinction entre données observées et modèle.' },
      { context: 'Économie', prompt: 'Étudie un coût total dépendant d’une quantité produite et compare le domaine mathématique au domaine réaliste.', evidence: 'Expression interprétée, domaine contextuel justifié et unités cohérentes.' },
      { context: 'Informatique et capteurs', prompt: 'Associe à chaque valeur d’entrée d’un capteur une sortie mesurée ; repère les répétitions et explique quand la relation ne définit plus une fonction déterministe.', evidence: 'Entrées-sorties identifiées, unicité examinée et limites du modèle décrites.' }
    ],
    metacognitivePrompts: [
      'Quelle représentation t’a permis de voir le plus clairement la relation entre entrée et sortie, et pourquoi ?',
      'As-tu distingué ce que les données montrent de ce que tu supposes entre les points ?',
      'Quelle contrainte du contexte modifie le domaine mathématique de ton modèle ?',
      'Comment vérifierais-tu qu’un graphique est bien celui d’une fonction de x ?'
    ],
    sources: [
      { title: 'OpenStax Precalculus 2e — 1.1 Functions and Function Notation', url: 'https://openstax.org/books/precalculus-2e/pages/1-1-functions-and-function-notation', accessedAt: '2026-12-31' },
      { title: 'OpenStax Precalculus 2e — 1.2 Domain and Range', url: 'https://openstax.org/books/precalculus-2e/pages/1-2-domain-and-range', accessedAt: '2026-12-31' },
      { title: 'OpenStax Precalculus 2e — 1.3 Rates of Change and Behavior of Graphs', url: 'https://openstax.org/books/precalculus-2e/pages/1-3-rates-of-change-and-behavior-of-graphs', accessedAt: '2026-12-31' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['equations', 'affine-functions', 'trigonometry', 'statistics']
  }),
  lesson({
    id: 'maths-equations-v1',
    subjectId: 'mathematiques',
    conceptId: 'equations',
    cognitiveTags: ['symbolic_reasoning', 'algebraic_reasoning', 'working_memory', 'problem_solving', 'error_monitoring'],
    title: 'Équations : préserver l’égalité pour déterminer une inconnue',
    explanation: 'Une équation est une égalité qui contient une ou plusieurs inconnues. Résoudre une équation consiste à déterminer toutes les valeurs autorisées qui rendent cette égalité vraie. Le signe égal ne signifie pas « voici le résultat » : il affirme que les deux membres représentent la même valeur. Pour isoler une inconnue, on transforme l’équation en conservant cette égalité. Ajouter ou soustraire une même quantité aux deux membres, ou multiplier ou diviser les deux membres par une même quantité non nulle, produit une équation équivalente. Ces transformations doivent être justifiées : diviser par une expression qui peut être nulle, par exemple, peut faire perdre ou ajouter des solutions si l’on ne traite pas séparément ce cas. Une stratégie générale commence par simplifier chaque membre : développer les parenthèses avec la distributivité, puis réduire les termes semblables. On regroupe ensuite les termes contenant l’inconnue d’un côté et les constantes de l’autre, avant de rendre son coefficient égal à 1 lorsque c’est possible. Enfin, on vérifie la valeur trouvée dans l’équation de départ, pas seulement dans la dernière ligne de calcul. Une équation peut avoir une solution unique, aucune solution ou une infinité de solutions. Si la simplification conduit à une égalité vraie comme 4 = 4, tous les nombres autorisés conviennent ; si elle conduit à une égalité fausse comme 4 = 9, aucun ne convient. Dans un problème, l’équation est un modèle : il faut définir l’inconnue, traduire les relations, résoudre, puis interpréter la réponse avec son unité et les contraintes du contexte. Une solution algébrique peut devoir être rejetée si elle ne respecte pas le domaine du problème, par exemple une durée négative dans une situation qui exige une durée positive.',
    objectives: [
      { id: 'equation-meaning', description: 'Interpréter une équation comme une égalité entre deux expressions et identifier ce qui constitue une solution.', successCriteria: ['Expliquer le rôle du signe égal.', 'Vérifier une valeur par substitution dans les deux membres.', 'Distinguer inconnue, coefficient, constante et solution.'] },
      { id: 'equation-solving', description: 'Résoudre des équations linéaires en justifiant chaque transformation équivalente.', successCriteria: ['Simplifier les expressions avec distributivité et réduction.', 'Effectuer la même opération autorisée sur les deux membres.', 'Traiter les termes en x des deux côtés et les coefficients négatifs ou fractionnaires.'] },
      { id: 'equation-classification', description: 'Reconnaître une équation à solution unique, une identité ou une contradiction.', successCriteria: ['Interpréter une égalité finale vraie ou fausse indépendante de x.', 'Décrire correctement l’ensemble des solutions.', 'Vérifier une conclusion dans l’équation initiale.'] },
      { id: 'equation-modeling', description: 'Construire et interpréter une équation issue d’une situation.', successCriteria: ['Définir l’inconnue et son unité.', 'Traduire les relations sans perdre leur sens.', 'Vérifier que la solution respecte les contraintes du contexte.'] }
    ],
    prerequisites: ['algebraic-expressions'],
    levelPathways: {
      foundation: 'Comprendre l’égalité comme une balance, vérifier des valeurs par substitution et résoudre des équations à une opération avec des nombres simples. Expliquer pourquoi la même transformation est appliquée aux deux membres.',
      core: 'Résoudre des équations linéaires à plusieurs étapes avec parenthèses, termes semblables, nombres relatifs et fractions simples. Vérifier chaque solution dans l’équation initiale et expliciter les transformations.',
      advanced: 'Traiter des inconnues des deux côtés, des coefficients rationnels, des équations qui deviennent des identités ou des contradictions, et analyser les restrictions du domaine avant toute division.',
      challenge: 'Construire des équations à partir de contextes inédits, comparer plusieurs stratégies de résolution, analyser les transformations réversibles ou non, et expliquer comment une hypothèse de domaine affecte l’ensemble des solutions.'
    },
    workedExamples: [
      { prompt: 'Résous 3x + 5 = 20 et vérifie le résultat.', solution: '3x = 15, donc x = 5. Vérification : 3 × 5 + 5 = 20.', reasoning: 'On soustrait 5 aux deux membres pour préserver l’égalité, puis on divise les deux membres par 3, qui est non nul. La substitution dans l’équation de départ donne 20 = 20.', representation: 'balance-model' },
      { prompt: 'Résous 2(x − 3) + 4 = 3x − 7.', solution: '2x − 6 + 4 = 3x − 7, donc 2x − 2 = 3x − 7. En soustrayant 2x puis en ajoutant 7 aux deux membres, on obtient 5 = x, donc x = 5.', reasoning: 'La distributivité et la réduction simplifient d’abord le membre gauche. On rassemble ensuite les termes en x d’un côté. Vérification : le membre gauche vaut 2(5 − 3) + 4 = 8 et le membre droit vaut 15 − 7 = 8.', representation: 'equation-transformation-steps' },
      { prompt: 'Classe les équations 5(x + 2) = 5x + 10 et 3x + 4 = 3x + 9.', solution: 'La première devient 0 = 0 après simplification : c’est une identité, vraie pour tout réel autorisé. La seconde devient 4 = 9 : c’est une contradiction, elle n’a aucune solution.', reasoning: 'Les termes en x s’annulent des deux côtés. Il faut interpréter l’égalité restante plutôt que tenter d’isoler x : une vérité indépendante de x donne tous les nombres du domaine ; une fausseté donne l’ensemble vide.', representation: 'solution-set-classification' },
      { prompt: 'Un trajet fictif coûte 1 500 unités monétaires fixes plus 250 par kilomètre. Le total annoncé est 4 000. Quelle distance x le modèle indique-t-il ?', solution: '1 500 + 250x = 4 000 ; 250x = 2 500 ; x = 10 km.', reasoning: 'On définit x comme la distance en kilomètres. Après résolution, on vérifie 1 500 + 250 × 10 = 4 000 et on exprime la réponse en kilomètres. Les tarifs sont des données fictives destinées au modèle.', representation: 'linear-cost-model' }
    ],
    checksForUnderstanding: [
      { prompt: 'Pourquoi peut-on soustraire 7 aux deux membres d’une équation ?', expectedResponse: 'Parce que soustraire la même quantité aux deux membres conserve l’égalité et produit une équation équivalente.', feedback: 'Imagine une balance : retirer la même masse de chaque plateau conserve son équilibre.' },
      { prompt: 'Dans 4x − 3 = 13, quelle opération permet d’abord d’isoler le terme contenant x ?', expectedResponse: 'Ajouter 3 aux deux membres pour obtenir 4x = 16.', feedback: 'L’objectif est d’annuler −3 sans modifier l’égalité : fais l’opération inverse des deux côtés.' },
      { prompt: 'Que signifie obtenir 0 = 0 après simplification ?', expectedResponse: 'L’équation est une identité ; toutes les valeurs du domaine initial conviennent.', feedback: 'Les inconnues se sont annulées et l’égalité restante est toujours vraie.' },
      { prompt: 'Pourquoi faut-il substituer la solution dans l’équation originale ?', expectedResponse: 'Pour vérifier que les transformations n’ont pas introduit d’erreur et que la valeur satisfait bien le problème de départ.', feedback: 'Remplace l’inconnue dans les deux membres de l’expression initiale et compare les résultats.' }
    ],
    commonMistakes: [
      { misconception: 'On peut déplacer un terme de l’autre côté en changeant son signe sans expliquer l’opération.', correction: 'Écris l’opération effectuée sur les deux membres. Le changement de signe est un raccourci pour ajouter ou soustraire la même quantité des deux côtés.' },
      { misconception: 'Le signe égal annonce le résultat du calcul situé à gauche.', correction: 'Lis-le comme une relation : les deux membres ont la même valeur. Une égalité peut avoir une expression complexe de chaque côté.' },
      { misconception: 'Quand les inconnues disparaissent, l’équation n’a plus de solution.', correction: 'Examine l’égalité restante : une vérité comme 0 = 0 donne tous les nombres du domaine ; une contradiction comme 0 = 5 n’en donne aucun.' },
      { misconception: 'Toute opération appliquée aux deux membres conserve toujours exactement le même ensemble de solutions.', correction: 'Ajouter ou soustraire conserve l’équivalence ; multiplier par zéro ou diviser par une expression pouvant être nulle demande une analyse particulière du domaine.' },
      { misconception: 'Une solution algébrique est toujours acceptable dans le contexte.', correction: 'Vérifie les unités et les contraintes : une quantité qui doit être positive, entière ou comprise dans un intervalle peut exclure certaines solutions.' }
    ],
    retrievalPractice: [
      { prompt: 'Énonce les quatre transformations de base qui préservent l’équivalence d’une équation lorsqu’elles sont autorisées.', expectedResponse: 'Ajouter ou soustraire la même quantité aux deux membres ; multiplier ou diviser les deux membres par une même quantité non nulle.' },
      { prompt: 'Résous mentalement 7x − 4 = 24 et vérifie par substitution.', expectedResponse: '7x = 28, donc x = 4 ; 7 × 4 − 4 = 24.' },
      { prompt: 'Quelle différence entre une identité et une contradiction ?', expectedResponse: 'Une identité est vraie pour toutes les valeurs autorisées ; une contradiction est fausse pour toutes et n’a aucune solution.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Résous trois équations à plusieurs étapes sans regarder les exemples, puis vérifie chacune dans sa forme initiale.' },
      { delay: 'one_week', prompt: 'Classe quatre équations en solution unique, identité ou contradiction et justifie chaque ensemble de solutions.' },
      { delay: 'one_month', prompt: 'Modélise une situation nouvelle par une équation, résous-la et discute les contraintes qui limitent les solutions possibles.' }
    ],
    transferTasks: [
      { context: 'Sciences et formules', prompt: 'À partir d’une relation simple telle que d = v × t, isole la grandeur demandée et explique quelles opérations conservent l’égalité.', evidence: 'Transformation correcte des deux membres, unités cohérentes et substitution de contrôle.' },
      { context: 'Budget et tarifs fictifs', prompt: 'Compare deux modèles de coût linéaire avec une part fixe et une part variable ; détermine à partir de quelle quantité leurs coûts sont égaux.', evidence: 'Variables définies, équation construite à partir des deux modèles, solution interprétée et vérifiée.' },
      { context: 'Conception technique', prompt: 'Détermine une dimension inconnue à partir d’une formule de périmètre ou de conversion, puis vérifie que la valeur respecte les contraintes de conception.', evidence: 'Formule réarrangée sans perte d’équivalence, unité correcte et contraintes explicitement contrôlées.' }
    ],
    metacognitivePrompts: [
      'À quelle étape as-tu le plus besoin de ralentir pour éviter une erreur de signe, et comment peux-tu la contrôler ?',
      'Quelle représentation — balance, transformations symboliques ou contexte concret — t’a aidé à comprendre l’équivalence ?',
      'As-tu vérifié la valeur dans l’équation initiale ou seulement dans la dernière ligne ? Pourquoi cette distinction compte-t-elle ?',
      'Quelle hypothèse sur le domaine des valeurs est nécessaire pour que ta division soit autorisée ?'
    ],
    sources: [
      { title: 'OpenStax Elementary Algebra 2e — 2.4 Use a General Strategy to Solve Linear Equations', url: 'https://openstax.org/books/elementary-algebra-2e/pages/2-4-use-a-general-strategy-to-solve-linear-equations', accessedAt: '2026-12-31' },
      { title: 'OpenStax Elementary Algebra 2e — 2.3 Solve Equations with Variables and Constants on Both Sides', url: 'https://openstax.org/books/elementary-algebra-2e/pages/2-3-solve-equations-with-variables-and-constants-on-both-sides', accessedAt: '2026-12-31' },
      { title: 'OpenStax Elementary Algebra 2e — 2.5 Solve Equations with Fractions or Decimals', url: 'https://openstax.org/books/elementary-algebra-2e/pages/2-5-solve-equations-with-fractions-or-decimals', accessedAt: '2026-12-31' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['algebraic-expressions', 'functions', 'affine-functions', 'proof']
  }),


  lesson({
    id: 'maths-affine-functions-v1', subjectId: 'mathematiques', conceptId: 'affine-functions',
    cognitiveTags: ['functional_reasoning', 'graph_interpretation', 'modeling', 'algebraic_reasoning'],
    title: 'Fonctions affines : relier variation, formule et graphique',
    explanation: 'Une fonction affine associe à chaque nombre x une valeur f(x)=ax+b, où a et b sont des nombres réels. Le coefficient a mesure la variation de la sortie lorsque l’entrée augmente d’une unité : si a est positif, la fonction augmente ; s’il est négatif, elle diminue ; s’il est nul, elle est constante. Le nombre b est l’ordonnée à l’origine, c’est-à-dire f(0), et indique le point où la droite coupe l’axe vertical. Deux points distincts suffisent à déterminer une droite non verticale : on calcule le taux de variation a=(y₂−y₁)/(x₂−x₁), puis on détermine b en remplaçant x et y dans y=ax+b. Une table de valeurs, une expression symbolique et un graphique décrivent la même relation, mais chacune rend certains aspects plus visibles. Le graphique d’une fonction affine est une droite ; son inclinaison traduit le signe et l’amplitude de a, tandis que son intersection avec l’axe vertical traduit b. Dans un contexte, a porte souvent une unité composée, par exemple euros par kilomètre, et b une valeur initiale en euros. Un modèle affine n’est pertinent que sur le domaine où ses hypothèses sont raisonnables : un tarif par paliers, une saturation ou une évolution exponentielle ne sont pas décrits correctement par une seule droite sur tous les domaines. Pour comparer deux fonctions affines, leur point d’intersection représente une entrée où leurs sorties sont égales. Il faut enfin distinguer interpolation, qui estime entre des données observées, et extrapolation, qui prolonge le modèle au-delà ; cette dernière est plus fragile car le mécanisme peut changer.',
    objectives: [
      { id: 'affine-parameters', description: 'Interpréter les paramètres a et b dans f(x)=ax+b.', successCriteria: ['Identifier le taux de variation et la valeur initiale.', 'Préciser les unités des paramètres dans un contexte.', 'Déduire le sens de variation du signe de a.'] },
      { id: 'affine-representations', description: 'Passer entre formule, table de valeurs et graphique.', successCriteria: ['Calculer des images.', 'Construire une droite à partir de deux points distincts.', 'Retrouver a et b à partir de données cohérentes.'] },
      { id: 'affine-modeling', description: 'Construire et critiquer un modèle affine.', successCriteria: ['Définir les variables et leurs unités.', 'Résoudre une comparaison de deux modèles.', 'Justifier le domaine où le modèle reste plausible.'] }
    ],
    prerequisites: ['functions'],
    levelPathways: {
      foundation: 'Lire une expression ax+b, calculer quelques images et repérer l’ordonnée à l’origine sur un graphique.',
      core: 'Déterminer le taux de variation à partir de deux points, construire la formule et vérifier avec une troisième valeur.',
      advanced: 'Comparer deux modèles affines, interpréter leur intersection et analyser les unités et le domaine de validité.',
      challenge: 'Évaluer les limites d’une extrapolation et proposer des données ou un modèle alternatif lorsque la relation cesse d’être affine.'
    },
    workedExamples: [
      { prompt: 'Une fonction est f(x)=3x+2. Calcule f(4) et interprète les paramètres.', solution: 'f(4)=3×4+2=14. Le taux de variation vaut 3 et la valeur initiale vaut 2.', reasoning: 'On remplace x par 4. Le coefficient 3 indique que la sortie augmente de 3 par unité d’entrée ; b=2 est la sortie pour x=0.', representation: 'table-and-line' },
      { prompt: 'Une droite passe par (2,7) et (5,16). Détermine son expression.', solution: 'a=(16−7)/(5−2)=3. Puis 7=3×2+b, donc b=1. La fonction est f(x)=3x+1.', reasoning: 'Le taux de variation est le rapport entre variation verticale et variation horizontale. On substitue ensuite un point pour trouver b et on peut vérifier avec le second point.', representation: 'two-point-slope' },
      { prompt: 'Deux services fictifs coûtent A(x)=500+100x et B(x)=200+150x. Pour quelle quantité leurs coûts sont-ils égaux ?', solution: '500+100x=200+150x, donc 300=50x et x=6. Les coûts sont alors égaux à 1 100 unités.', reasoning: 'On cherche l’intersection des deux modèles. L’égalité donne l’entrée commune ; on substitue ensuite pour vérifier les deux sorties.', representation: 'intersection-of-lines' }
    ],
    checksForUnderstanding: [
      { prompt: 'Dans f(x)=−2x+7, que signifie le coefficient −2 ?', expectedResponse: 'La sortie diminue de 2 lorsque l’entrée augmente de 1.', feedback: 'Le coefficient directeur est le taux de variation signé.' },
      { prompt: 'Comment trouver b si l’on connaît a et un point de la droite ?', expectedResponse: 'Remplacer x et y dans y=ax+b puis isoler b.', feedback: 'La formule doit satisfaire les coordonnées du point.' },
      { prompt: 'Pourquoi une droite ajustée à deux observations ne prouve-t-elle pas que la relation restera linéaire ?', expectedResponse: 'Deux points déterminent une droite, mais le mécanisme réel peut changer hors des données observées.', feedback: 'Distingue construction mathématique et justification empirique du modèle.' }
    ],
    commonMistakes: [
      { misconception: 'Le coefficient b est le taux de variation.', correction: 'b=f(0) est la valeur initiale ; a mesure la variation par unité.' },
      { misconception: 'Une pente négative signifie que toutes les valeurs de la fonction sont négatives.', correction: 'Elle signifie seulement que la fonction décroît ; les valeurs peuvent rester positives sur une partie du domaine.' },
      { misconception: 'Un modèle affine est valable sans limite dès qu’il correspond à deux points.', correction: 'Vérifie le domaine, les hypothèses et les mécanismes susceptibles de changer.' }
    ],
    retrievalPractice: [
      { prompt: 'Pour f(x)=4x−3, donne le taux de variation et f(0).', expectedResponse: 'a=4 et f(0)=−3.' },
      { prompt: 'Une droite passe par (0,5) et (2,1). Calcule son coefficient directeur.', expectedResponse: 'a=(1−5)/(2−0)=−2.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Reconstruis une fonction affine à partir de deux points, sans consulter tes notes.' },
      { delay: 'one_week', prompt: 'Interprète les paramètres d’un modèle affine dans un contexte avec unités.' },
      { delay: 'one_month', prompt: 'Compare deux modèles et justifie leur domaine d’utilisation.' }
    ],
    transferTasks: [
      { context: 'Sciences', prompt: 'À partir de mesures de température prises à intervalles réguliers, examine si un modèle affine est plausible sur la période observée.', evidence: 'Calcul du taux de variation, unités, résidus ou écarts et limites de validité explicités.' },
      { context: 'Vie quotidienne', prompt: 'Compare deux tarifs fictifs comprenant chacun un coût fixe et un coût variable.', evidence: 'Équations construites, intersection interprétée et décision limitée au domaine pertinent.' }
    ],
    metacognitivePrompts: ['Quelle représentation t’a permis de comprendre le mieux le taux de variation ?', 'Quelles données supplémentaires rendraient ton modèle plus crédible ?', 'Comment distingues-tu une conclusion algébrique d’une conclusion sur le monde réel ?'],
    sources: [
      { title: 'OpenStax — Algebra and Trigonometry, Linear Functions', url: 'https://openstax.org/books/algebra-and-trigonometry-2e/pages/3-4-modeling-with-linear-functions', accessedAt: '2026-12-31' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['functions', 'equations', 'statistics']
  }),
  lesson({
    id: 'computer-motherboard-chipset-v1', subjectId: 'informatique', conceptId: 'motherboard-chipset',
    cognitiveTags: ['systems_thinking', 'hardware_architecture', 'causal_diagnosis', 'technical_reasoning'],
    title: 'Carte mère et chipset : comprendre les chemins de communication',
    explanation: 'La carte mère est le circuit imprimé principal qui accueille et relie les composants d’un ordinateur. Elle distribue l’alimentation, fournit des connecteurs mécaniques et organise des chemins de communication entre processeur, mémoire, stockage, cartes d’extension et périphériques. Le socket définit la famille de processeurs compatible ; le format de carte, comme ATX ou microATX, contraint les dimensions et les points de fixation ; les emplacements mémoire et d’extension imposent leurs propres générations et limites. Le chipset est un ensemble de contrôleurs et de ressources d’entrées-sorties associés à une plateforme. Sur les plateformes modernes, certaines liaisons à très haute vitesse — notamment avec la mémoire et le stockage principal — sont gérées directement par le processeur, tandis que le chipset fournit d’autres ports et connexions. Il ne faut donc pas imaginer que chaque périphérique passe nécessairement par le chipset. Les lignes PCI Express, les ports SATA, USB et les interfaces réseau ont des capacités et des topologies différentes ; plusieurs connecteurs physiques peuvent partager une même ressource interne. La documentation de la carte mère précise les combinaisons possibles, les emplacements désactivés lorsqu’un autre est utilisé et les limites de génération ou de débit. La compatibilité ne se déduit jamais d’un seul élément : il faut croiser socket, génération de processeur, version du firmware, mémoire prise en charge, format, alimentation et connectique. Pour diagnostiquer une limitation, on part du symptôme, on identifie le chemin de données ou d’alimentation concerné, puis on vérifie les spécifications et les journaux disponibles plutôt que d’attribuer automatiquement le problème au chipset.',
    objectives: [
      { id: 'board-components', description: 'Identifier les fonctions principales d’une carte mère.', successCriteria: ['Distinguer socket, emplacements mémoire, extension et connectique.', 'Expliquer le rôle de la distribution électrique et des liaisons.', 'Relier les contraintes de format aux composants compatibles.'] },
      { id: 'chipset-topology', description: 'Expliquer le rôle du chipset dans une plateforme moderne.', successCriteria: ['Distinguer les liaisons gérées par le processeur de celles fournies par le chipset.', 'Lire une topologie simplifiée.', 'Repérer les ressources partagées à partir du manuel.'] },
      { id: 'compatibility-reasoning', description: 'Évaluer une compatibilité à partir de spécifications.', successCriteria: ['Croiser socket, processeur, mémoire, firmware et format.', 'Justifier une conclusion avec une documentation constructeur.', 'Séparer hypothèse de diagnostic et preuve observée.'] }
    ],
    prerequisites: ['computer-architecture'],
    levelPathways: {
      foundation: 'Nommer les éléments d’une carte mère et décrire leur fonction sans confondre connecteur et contrôleur.',
      core: 'Suivre les chemins de communication entre CPU, chipset, stockage et périphériques à partir d’un schéma.',
      advanced: 'Analyser les ressources partagées et les contraintes de compatibilité à partir d’un manuel technique.',
      challenge: 'Comparer deux plateformes et argumenter leurs différences de connectivité, d’évolutivité et de contraintes.'
    },
    workedExamples: [
      { prompt: 'Un manuel indique que le second emplacement M.2 partage des lignes avec deux ports SATA. Que faut-il conclure ?', solution: 'L’utilisation de cet emplacement peut rendre certains ports SATA indisponibles ; il faut vérifier le tableau de partage du manuel.', reasoning: 'Les connecteurs visibles ne garantissent pas des ressources indépendantes. Le tableau de topologie décrit les conflits ou désactivations.', representation: 'board-lane-topology' },
      { prompt: 'Un processeur possède un socket compatible, mais le fabricant indique qu’une mise à jour du firmware est nécessaire. La compatibilité est-elle acquise ?', solution: 'Pas sans vérifier la version installée et la procédure officiellement prise en charge.', reasoning: 'Le socket est une condition nécessaire mais insuffisante. La prise en charge dépend aussi du firmware et de la liste CPU du constructeur.', representation: 'compatibility-matrix' },
      { prompt: 'Un périphérique USB fonctionne à un débit inférieur à celui annoncé. Quelle démarche initiale est la plus solide ?', solution: 'Identifier le périphérique, le port, le contrôleur et les éventuels hubs ou ressources partagées, puis comparer leurs spécifications.', reasoning: 'Le débit effectif dépend de toute la chaîne et du protocole négocié ; le chipset n’est qu’un élément possible.', representation: 'io-path-diagnosis' }
    ],
    checksForUnderstanding: [
      { prompt: 'Le chipset gère-t-il nécessairement toutes les communications de l’ordinateur ?', expectedResponse: 'Non. Le processeur gère directement certaines liaisons ; le chipset fournit d’autres ressources d’entrées-sorties.', feedback: 'Raisonne en topologie et consulte le schéma de la plateforme.' },
      { prompt: 'Pourquoi le socket seul ne suffit-il pas à prouver la compatibilité d’un processeur ?', expectedResponse: 'Il faut aussi vérifier la liste de prise en charge, le chipset ou la plateforme, le firmware et les contraintes électriques et thermiques.', feedback: 'Une compatibilité matérielle dépend d’un ensemble de conditions.' },
      { prompt: 'Où vérifier si deux connecteurs partagent des ressources ?', expectedResponse: 'Dans le manuel de la carte mère, les tableaux de partage des lignes et les spécifications constructeur.', feedback: 'La documentation du modèle exact est la source décisive.' }
    ],
    commonMistakes: [
      { misconception: 'Tous les ports de la carte mère sont indépendants.', correction: 'Certaines connexions partagent des lignes ou contrôleurs ; vérifie les tableaux du manuel.' },
      { misconception: 'Le chipset est le seul chemin entre CPU et périphériques.', correction: 'Les plateformes modernes répartissent les contrôleurs entre CPU et chipset.' },
      { misconception: 'Même socket signifie compatibilité garantie.', correction: 'Contrôle aussi firmware, liste CPU, mémoire, alimentation et spécifications de la carte.' }
    ],
    retrievalPractice: [
      { prompt: 'Cite trois éléments à vérifier au-delà du socket pour évaluer la compatibilité d’un processeur.', expectedResponse: 'Liste CPU et version firmware, chipset ou plateforme, mémoire prise en charge et contraintes électriques/thermiques.' },
      { prompt: 'Quelle différence entre un connecteur physique et une ressource de communication ?', expectedResponse: 'Le connecteur est l’interface visible ; la ressource sous-jacente (lignes, contrôleur, bus) peut être partagée.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Dessine de mémoire une topologie CPU-chipset-mémoire-stockage et explique chaque liaison.' },
      { delay: 'one_week', prompt: 'Analyse un tableau de spécifications constructeur et repère deux contraintes de partage.' },
      { delay: 'one_month', prompt: 'Évalue une configuration hypothétique à partir de son manuel et justifie chaque compatibilité.' }
    ],
    transferTasks: [
      { context: 'Diagnostic matériel', prompt: 'À partir d’un symptôme de périphérique non détecté, construis une carte des composants et liaisons à vérifier sans conclure trop tôt.', evidence: 'Hypothèses hiérarchisées, documentation du modèle exact et distinction entre faits et inconnues.' },
      { context: 'Choix de plateforme', prompt: 'Compare deux cartes mères fictives pour un besoin de stockage et d’extension.', evidence: 'Comparaison des lignes, ports, limites de partage et compatibilité avec références documentées.' }
    ],
    metacognitivePrompts: ['Quelle hypothèse de ton diagnostic est encore non vérifiée ?', 'Quelle information du manuel changerait le plus ta conclusion ?', 'As-tu confondu une prise physique avec une ressource indépendante ?'],
    sources: [
      { title: 'Intel — Chipset overview and platform resources', url: 'https://www.intel.com/content/www/us/en/products/details/chipsets.html', accessedAt: '2026-12-31' },
      { title: 'PCI-SIG — PCI Express specifications overview', url: 'https://pcisig.com/specifications', accessedAt: '2026-12-31' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'hardware_subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['computer-architecture', 'cpu-architecture', 'vrm-power-regulation', 'memory-storage', 'interfaces-expansion-buses']
  }),
  lesson({
    id: 'physics-forces-interactions-v1', subjectId: 'physique-chimie', conceptId: 'forces',
    cognitiveTags: ['causal_reasoning', 'vector_reasoning', 'modeling', 'scientific_reasoning'],
    title: 'Forces et interactions : expliquer les changements de mouvement',
    explanation: 'Une force modélise une interaction entre des objets. Elle se représente par un vecteur caractérisé par une direction, un sens, une intensité et un point d’application dans le modèle choisi. Une force n’est pas une propriété isolée d’un objet : elle décrit l’action d’un autre système ou d’un champ. Le poids est l’attraction gravitationnelle exercée par un astre ; la réaction de contact et le frottement apparaissent dans les interactions de contact ; la tension est transmise par un fil ou un câble idéalisé. Un diagramme objet-interactions aide à identifier les systèmes qui agissent, puis un diagramme des forces représente les actions exercées sur l’objet étudié. Dans un référentiel donné, la deuxième loi de Newton relie la somme vectorielle des forces extérieures à l’accélération : ΣF = m a, pour une masse constante dans le cadre classique. Si la résultante est nulle, l’accélération est nulle : l’objet reste au repos ou en mouvement rectiligne uniforme. Cela corrige une intuition fréquente : une force résultante n’est pas nécessaire pour maintenir un mouvement uniforme ; elle est nécessaire pour modifier le vecteur vitesse. Les forces se compensent seulement si leur somme vectorielle est nulle, pas simplement parce que deux flèches semblent opposées. Le choix du système, du référentiel et des approximations est essentiel. On néglige parfois la résistance de l’air ou on assimile un objet à un point matériel, mais ces choix doivent être annoncés et adaptés à la question. Les unités fournissent un contrôle : le newton vaut kg·m·s⁻². Un modèle fiable identifie les forces, choisit des axes, projette les vecteurs, applique les lois et vérifie si le résultat est cohérent avec la situation.',
    objectives: [
      { id: 'force-model', description: 'Décrire une force et identifier l’interaction qui la produit.', successCriteria: ['Nommer système et agent de l’interaction.', 'Caractériser un vecteur force.', 'Distinguer force et mouvement.'] },
      { id: 'newton-law', description: 'Relier résultante des forces, masse et accélération.', successCriteria: ['Énoncer ΣF=ma dans son cadre.', 'Déterminer si la résultante est nulle.', 'Utiliser des unités cohérentes.'] },
      { id: 'force-diagrams', description: 'Construire et exploiter un diagramme des forces.', successCriteria: ['Isoler le système étudié.', 'Lister les interactions pertinentes.', 'Projeter les forces sur des axes et interpréter le résultat.'] }
    ],
    prerequisites: ['motion'],
    levelPathways: {
      foundation: 'Identifier poids, contact et frottement dans des situations simples et représenter leur direction.',
      core: 'Construire des diagrammes de forces et calculer une accélération dans des cas unidimensionnels.',
      advanced: 'Projeter des forces sur plusieurs axes et discuter les approximations du modèle.',
      challenge: 'Comparer des modèles avec et sans frottement et évaluer comment les hypothèses changent les prédictions.'
    },
    workedExamples: [
      { prompt: 'Un objet de masse 2 kg subit une résultante horizontale de 6 N. Quelle est son accélération ?', solution: 'a=F/m=6/2=3 m·s⁻².', reasoning: 'La deuxième loi donne la résultante divisée par la masse. Les unités N/kg équivalent à m·s⁻².', representation: 'force-vector-diagram' },
      { prompt: 'Un livre repose immobile sur une table horizontale. La résultante verticale est-elle nulle ?', solution: 'Oui. Le poids vers le bas et la force de contact de la table vers le haut se compensent dans ce modèle.', reasoning: 'L’accélération verticale est nulle ; la somme vectorielle des forces doit donc être nulle. Cela ne signifie pas qu’aucune force n’agit.', representation: 'free-body-diagram' },
      { prompt: 'Un cycliste avance en ligne droite à vitesse constante. Que peut-on dire de la résultante des forces dans le référentiel terrestre approximé ?', solution: 'Elle est nulle dans le modèle, car l’accélération est nulle ; les forces motrices et résistantes se compensent.', reasoning: 'La vitesse constante n’exige pas une force résultante dans le sens du mouvement. Une résultante non nulle changerait le vecteur vitesse.', representation: 'balanced-forces' }
    ],
    checksForUnderstanding: [
      { prompt: 'Un objet en mouvement doit-il toujours subir une résultante dans le sens de son mouvement ?', expectedResponse: 'Non. Si son mouvement est rectiligne uniforme, la résultante est nulle.', feedback: 'La résultante explique l’accélération, pas le fait d’être en mouvement.' },
      { prompt: 'Que faut-il préciser avant de dessiner les forces ?', expectedResponse: 'Le système étudié et les interactions exercées sur lui.', feedback: 'Un diagramme de forces concerne un objet ou système isolé.' },
      { prompt: 'Quelle unité obtient-on pour F/m ?', expectedResponse: 'kg·m·s⁻² / kg = m·s⁻².', feedback: 'Vérifie les dimensions avec le newton.' }
    ],
    commonMistakes: [
      { misconception: 'Une force est nécessaire pour entretenir une vitesse constante.', correction: 'Une résultante non nulle est nécessaire pour accélérer ; à vitesse constante, la résultante est nulle.' },
      { misconception: 'Les forces d’action et de réaction s’annulent sur le même objet.', correction: 'Elles agissent sur deux objets différents ; elles ne s’annulent pas dans le diagramme d’un seul système.' },
      { misconception: 'Deux forces opposées se compensent toujours.', correction: 'Elles doivent avoir même intensité et même direction opposée, et la somme de toutes les forces doit être considérée.' }
    ],
    retrievalPractice: [
      { prompt: 'Énonce la relation entre résultante des forces et accélération pour une masse constante.', expectedResponse: 'La somme vectorielle des forces extérieures est égale à m fois le vecteur accélération.' },
      { prompt: 'Si ΣF=0, quelles possibilités de mouvement sont compatibles ?', expectedResponse: 'Repos ou mouvement rectiligne uniforme dans le référentiel considéré.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Dessine trois diagrammes de forces sans regarder les exemples et identifie le système isolé.' },
      { delay: 'one_week', prompt: 'Résous un cas avec forces sur deux axes et vérifie les unités.' },
      { delay: 'one_month', prompt: 'Compare une prédiction sans frottement à une situation où les résistances sont prises en compte.' }
    ],
    transferTasks: [
      { context: 'Sport', prompt: 'Analyse qualitativement les forces sur un ballon pendant une phase de vol en explicitant les approximations.', evidence: 'Système isolé, poids identifié, résistance de l’air discutée et limites du modèle exposées.' },
      { context: 'Ingénierie', prompt: 'Établis un diagramme de forces pour une charge immobile soutenue par deux câbles dans un modèle simplifié.', evidence: 'Vecteurs, axes, projections et équilibre justifiés.' }
    ],
    metacognitivePrompts: ['As-tu décrit les forces ou simplement le mouvement observé ?', 'Quelle interaction as-tu peut-être oubliée ?', 'Quelle approximation pourrait le plus modifier le résultat ?'],
    sources: [
      { title: 'OpenStax — University Physics Volume 1, Newton’s Laws of Motion', url: 'https://openstax.org/books/university-physics-volume-1/pages/5-introduction', accessedAt: '2026-12-31' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'physics_subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['motion', 'energy', 'measurement']
  }),
  lesson({
    id: 'history-geography-map-scales-v1', subjectId: 'histoire-geographie', conceptId: 'maps',
    cognitiveTags: ['spatial_reasoning', 'source_criticism', 'quantitative_reasoning', 'geographic_reasoning'],
    title: 'Lire une carte : échelle, projection, légende et choix de représentation',
    explanation: 'Une carte est une représentation sélective de l’espace, construite pour répondre à une question. Elle ne reproduit jamais le territoire dans tous ses détails : le cartographe choisit une échelle, une projection, des symboles, une légende et des informations à mettre en avant. L’échelle numérique 1:n signifie qu’une unité mesurée sur la carte correspond à n unités identiques sur le terrain. Ainsi, à l’échelle 1:50 000, 1 cm sur la carte représente 50 000 cm, soit 500 m sur le terrain. Pour convertir correctement, on garde d’abord les unités identiques puis on convertit le résultat. Une échelle graphique reste utile lorsque la carte est agrandie ou réduite avec son échelle dessinée. Les projections transforment une surface courbe en plan ; elles déforment nécessairement certaines propriétés comme les surfaces, les angles, les distances ou les directions. Une carte conforme préserve localement les angles mais pas les superficies à l’échelle mondiale ; une projection équivalente préserve les aires mais déforme les formes. La légende explique les figurés ponctuels, linéaires et surfaciques, ainsi que les couleurs et classes utilisées. Il faut examiner le titre, la date, la source, le périmètre, la projection et les choix de classification avant d’interpréter. Une carte choroplèthe colore des zones selon une variable rapportée à une unité pertinente ; comparer des nombres bruts entre régions de tailles ou de populations différentes peut induire en erreur. Une carte de flux montre des déplacements ou des échanges, mais sa largeur de flèche, son sens et son unité doivent être explicités. Pour analyser une carte, on commence par décrire ce qui est effectivement représenté, puis on formule une interprétation en la reliant à d’autres sources. Une carte est une preuve située, pas une vérité neutre ou exhaustive.',
    objectives: [
      { id: 'map-scale', description: 'Convertir une distance de carte en distance réelle et inversement.', successCriteria: ['Interpréter une échelle 1:n.', 'Conserver les unités pendant le calcul.', 'Vérifier l’ordre de grandeur.'] },
      { id: 'map-design', description: 'Identifier les choix de projection, de légende et de classification.', successCriteria: ['Distinguer figurés ponctuels, linéaires et surfaciques.', 'Expliquer une déformation de projection.', 'Repérer une variable brute ou normalisée.'] },
      { id: 'map-criticism', description: 'Interpréter une carte en tenant compte de sa provenance et de ses limites.', successCriteria: ['Identifier titre, date, source et périmètre.', 'Séparer observation et interprétation.', 'Croiser la carte avec une autre source adaptée.'] }
    ],
    prerequisites: [],
    levelPathways: {
      foundation: 'Lire le titre et la légende, repérer les directions et convertir des distances simples.',
      core: 'Comparer des cartes à différentes échelles et expliquer l’effet de la projection et de la classification.',
      advanced: 'Évaluer les biais possibles d’une carte thématique et justifier le choix d’un indicateur normalisé.',
      challenge: 'Comparer plusieurs représentations du même territoire et argumenter comment leurs choix cartographiques influencent la conclusion.'
    },
    workedExamples: [
      { prompt: 'Sur une carte au 1:50 000, deux lieux sont séparés de 3 cm. Quelle distance réelle cela représente-t-il ?', solution: '3×50 000=150 000 cm, soit 1 500 m ou 1,5 km.', reasoning: 'On multiplie la distance de carte par le dénominateur puis on convertit les centimètres en mètres et kilomètres.', representation: 'scale-bar-conversion' },
      { prompt: 'Deux régions ont des populations différentes. Pourquoi une carte des nombres totaux peut-elle être trompeuse pour comparer l’intensité d’un phénomène ?', solution: 'Les totaux dépendent aussi de la taille ou de la population ; un taux ou une valeur par habitant peut être plus pertinent selon la question.', reasoning: 'La variable doit correspondre à la comparaison recherchée. La normalisation modifie l’interprétation et doit être explicitée.', representation: 'choropleth-normalization' },
      { prompt: 'Une carte mondiale conserve les angles locaux mais agrandit fortement certaines régions vers les hautes latitudes. Quelle limite faut-il signaler ?', solution: 'La projection préserve localement les angles mais déforme les superficies ; les tailles apparentes ne sont pas proportionnelles aux aires réelles.', reasoning: 'Toute projection plane d’une sphère implique des compromis. Il faut identifier la propriété préservée et celle qui est déformée.', representation: 'projection-distortion' }
    ],
    checksForUnderstanding: [
      { prompt: 'Que signifie 1:25 000 ?', expectedResponse: 'Une unité sur la carte correspond à 25 000 unités identiques sur le terrain.', feedback: 'Les deux unités doivent d’abord être les mêmes.' },
      { prompt: 'Pourquoi une carte n’est-elle jamais une représentation totalement neutre ?', expectedResponse: 'Elle sélectionne des informations et résulte de choix d’échelle, projection, classification, symboles et périmètre.', feedback: 'Observe ce qui est inclus, omis et mis en valeur.' },
      { prompt: 'Quelle différence entre observation et interprétation ?', expectedResponse: 'L’observation décrit les signes visibles de la carte ; l’interprétation propose leur signification et doit être justifiée.', feedback: 'Une lecture rigoureuse sépare données affichées et explication.' }
    ],
    commonMistakes: [
      { misconception: 'À l’échelle 1:50 000, 1 cm représente 50 000 mètres.', correction: 'Il représente 50 000 cm, soit 500 m ; garde les unités identiques avant conversion.' },
      { misconception: 'La projection d’une carte mondiale conserve toutes les propriétés.', correction: 'Les projections impliquent des compromis entre angles, surfaces, distances et directions.' },
      { misconception: 'Une couleur plus foncée signifie toujours une valeur totale plus élevée.', correction: 'Lis la légende, les classes, l’unité et vérifie si la variable est un total ou un taux.' }
    ],
    retrievalPractice: [
      { prompt: 'À l’échelle 1:100 000, que représente 2 cm sur la carte ?', expectedResponse: '200 000 cm, soit 2 km.' },
      { prompt: 'Cite quatre informations à contrôler avant d’interpréter une carte.', expectedResponse: 'Titre, date, source, périmètre, échelle, projection, légende et unité.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Effectue deux conversions d’échelle et explique chaque conversion d’unité.' },
      { delay: 'one_week', prompt: 'Compare deux cartes du même espace et identifie les choix de projection et de légende.' },
      { delay: 'one_month', prompt: 'Rédige une analyse qui distingue observations cartographiques, interprétations et limites de la source.' }
    ],
    transferTasks: [
      { context: 'Actualité et médias', prompt: 'Analyse une carte publiée dans un article : vérifie source, date, unité, projection et choix de représentation avant de discuter le message.', evidence: 'Critique argumentée et séparation entre ce que la carte montre et ce qu’on en déduit.' },
      { context: 'Géographie', prompt: 'Choisis une représentation adaptée pour comparer la densité, les flux ou les superficies entre territoires.', evidence: 'Indicateur justifié, échelle et légende cohérentes, limites explicitées.' }
    ],
    metacognitivePrompts: ['Quelle information de la légende a changé ton interprétation ?', 'La carte répond-elle réellement à la question posée ?', 'Quelle autre source pourrait confirmer ou nuancer ton interprétation ?'],
    sources: [
      { title: 'USGS — Map scales', url: 'https://www.usgs.gov/programs/national-geospatial-program/topographic-maps', accessedAt: '2026-12-31' },
      { title: 'National Geographic Education — MapMaker resources', url: 'https://education.nationalgeographic.org/resource/map/', accessedAt: '2026-12-31' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'geography_subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['maps', 'territories', 'globalization']
  }),


  lesson({
    id: 'english-verb-systems-v1', subjectId: 'anglais-a', conceptId: 'verb-systems',
    title: 'Temps et aspects verbaux : situer, décrire et organiser les événements',
    explanation: 'Un système verbal ne sert pas seulement à placer une action sur une ligne du temps. Il permet aussi de présenter un événement comme achevé, en cours, habituel, antérieur à un autre ou envisagé. Pour choisir une forme, distingue trois questions : quand la situation se déroule-t-elle par rapport au moment de parole ou à un autre repère ; comment le locuteur la présente-t-il ; quelle relation veut-il établir avec le reste du discours ? En anglais, le présent simple décrit notamment les habitudes, les états et les faits présentés comme généraux : “She studies every day.” Le présent progressif met en avant une situation en cours ou temporaire : “She is studying now.” Le prétérit situe un événement dans un passé envisagé comme distinct du présent du discours : “She studied yesterday.” Le present perfect relie une situation passée à un repère présent, par exemple par un résultat actuel ou une expérience : “She has finished her work.” Il ne se combine normalement pas avec un repère passé terminé comme “yesterday”. Le past perfect marque l’antériorité par rapport à un autre repère passé : “She had left before I arrived.” Les formes futures ne constituent pas un seul temps morphologique : “will”, “be going to” et le présent progressif peuvent exprimer respectivement une décision ou prédiction, une intention ou un indice, et un arrangement déjà prévu, selon le contexte. Les verbes d’état comme “know” ou “believe” se rencontrent généralement moins naturellement au progressif dans leur sens statif. Les adverbes temporels aident, mais ne déterminent pas mécaniquement la forme : le sens, le point de vue et le contexte priment. Enfin, une forme verbale doit rester cohérente dans un récit, tout en permettant les changements de repère justifiés, le discours rapporté et les effets de style.',
    objectives: [
      { id: 'english-time-reference', description: 'Identifier le repère temporel et la relation entre les événements.', successCriteria: ['Repérer le moment de parole et les repères du récit.', 'Distinguer simultanéité, antériorité et postériorité.', 'Justifier une forme par le sens et non par un mot isolé.'] },
      { id: 'english-aspect-choice', description: 'Comparer les valeurs usuelles des formes simples, progressives et perfect.', successCriteria: ['Distinguer habitude, état, déroulement et bilan.', 'Expliquer le lien entre present perfect et repère présent.', 'Reconnaître l’antériorité exprimée par le past perfect.'] },
      { id: 'english-discourse-control', description: 'Employer des formes verbales cohérentes dans un texte ou une interaction.', successCriteria: ['Maintenir les repères d’un récit.', 'Changer de forme lorsque le point de vue change.', 'Réviser les erreurs de cohérence temporelle.'] }
    ],
    prerequisites: ['sentence-structure'],
    levelPathways: {
      foundation: 'Construire une ligne du temps avec moment de parole, passé et futur. Associer des phrases courtes à des situations clairement contextualisées.',
      core: 'Comparer présent simple et progressif, prétérit et present perfect. Justifier les choix avec les repères temporels et la perspective du locuteur.',
      advanced: 'Combiner plusieurs repères dans un récit, utiliser le past perfect et interpréter les effets du perfect, du progressif et des formes futures.',
      challenge: 'Réécrire un récit en changeant son point de vue temporel, puis expliquer ce qui change dans l’interprétation, la focalisation et la chronologie.'
    },
    workedExamples: [
      { prompt: 'Compare “I work from home” et “I am working from home this week”.', solution: 'La première phrase présente une habitude ou situation générale ; la seconde décrit une situation temporaire limitée à cette semaine.', reasoning: 'Le présent simple présente le fait sans le cadrer comme temporaire. Le progressif met en avant son déroulement ou son caractère provisoire.', representation: 'habit-versus-temporary-timeline' },
      { prompt: 'Choisis entre “She has lost her key” et “She lost her key yesterday”.', solution: 'Les deux sont possibles dans des contextes différents. La première relie la perte à une conséquence présente ; la seconde situe l’événement dans une période passée terminée.', reasoning: 'Le present perfect établit un lien avec le présent. “Yesterday” est un repère passé terminé qui appelle normalement le prétérit.', representation: 'past-event-present-result' },
      { prompt: 'Complète : “When we arrived, the film ___ already ___.”', solution: '“had already started”.', reasoning: 'Le début du film est antérieur à notre arrivée, deux événements passés dont l’un sert de repère à l’autre.', representation: 'two-past-events-timeline' }
    ],
    checksForUnderstanding: [
      { prompt: 'Pourquoi “I have seen him yesterday” est-il généralement incorrect en anglais standard ?', expectedResponse: '“Yesterday” désigne une période passée terminée ; on emploie normalement le prétérit : “I saw him yesterday”.', feedback: 'Sépare le repère passé terminé du lien avec le présent.' },
      { prompt: 'Quelle différence de point de vue entre “They play” et “They are playing” ?', expectedResponse: 'Le premier peut décrire une habitude ou un fait général ; le second présente une activité en cours ou temporaire.', feedback: 'Demande-toi si la phrase décrit une routine ou une situation cadrée comme actuelle.' },
      { prompt: 'Dans “By the time the bus came, we had waited for an hour”, quel événement sert de repère ?', expectedResponse: 'L’arrivée du bus est le repère passé ; l’attente avait commencé avant ce moment.', feedback: 'Place les deux événements sur une ligne du temps.' }
    ],
    commonMistakes: [
      { misconception: 'Chaque adverbe impose automatiquement un temps.', correction: 'Interprète le repère, le sens et le point de vue ; un même adverbe peut apparaître dans plusieurs constructions.' },
      { misconception: 'Present perfect signifie simplement passé.', correction: 'Cherche le lien avec un repère présent : résultat, expérience ou durée qui se prolonge.' },
      { misconception: 'Le progressif est toujours interchangeable avec la forme simple.', correction: 'Vérifie si le verbe décrit une activité dynamique, un état, une habitude ou une situation temporaire.' }
    ],
    retrievalPractice: [
      { prompt: 'Donne un exemple de present simple pour une habitude et un present progressive pour une situation temporaire.', expectedResponse: 'Ex. “I walk to school every day” / “I am taking the bus this week”.' },
      { prompt: 'Explique la différence entre prétérit et past perfect dans un récit à deux événements passés.', expectedResponse: 'Le prétérit situe un événement passé ; le past perfect marque un événement antérieur à un autre repère passé.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Classe huit phrases selon leur repère et leur aspect, puis justifie trois choix.' },
      { delay: 'one_week', prompt: 'Raconte une journée passée en utilisant prétérit et past perfect de manière cohérente.' },
      { delay: 'one_month', prompt: 'Révise un texte authentique et explique les choix de temps et d’aspect qui structurent son sens.' }
    ],
    transferTasks: [
      { context: 'Récit journalistique', prompt: 'Compare deux comptes rendus d’un même événement et repère comment les temps verbaux organisent le point de vue.', evidence: 'Analyse des repères temporels et justification des formes dans leur contexte.' },
      { context: 'Interaction orale', prompt: 'Raconte une expérience passée, son résultat actuel et une habitude liée à cette expérience.', evidence: 'Production compréhensible avec distinction cohérente entre prétérit, present perfect et présent simple.' }
    ],
    metacognitivePrompts: ['Quel repère temporel as-tu choisi avant de choisir la forme ?', 'As-tu choisi le temps à partir du sens ou d’un mot déclencheur ?', 'Quelle phrase devient ambiguë si tu changes d’aspect ?'],
    sources: [
      { title: 'British Council LearnEnglish — English grammar', url: 'https://learnenglish.britishcouncil.org/grammar', accessedAt: '2027-01-01' },
      { title: 'Cambridge Dictionary — English Grammar Today', url: 'https://dictionary.cambridge.org/grammar/british-grammar/', accessedAt: '2027-01-01' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'english_language_subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['sentence-structure', 'listening', 'reading']
  }),
  lesson({
    id: 'spanish-present-tense-v1', subjectId: 'espagnol', conceptId: 'present-tense',
    title: 'Présent espagnol : conjuguer, décrire et interagir',
    explanation: 'Le présent espagnol permet de parler d’habitudes, de faits actuels, de vérités générales et de futurs programmés lorsque le contexte le permet. Pour conjuguer correctement, identifie d’abord l’infinitif et son groupe en -ar, -er ou -ir, retire la terminaison, puis ajoute la terminaison correspondant à la personne. Pour les verbes réguliers, les terminaisons du présent sont : -o, -as, -a, -amos, -áis, -an pour -ar ; -o, -es, -e, -emos, -éis, -en pour -er ; -o, -es, -e, -imos, -ís, -en pour -ir. Le sujet peut être omis parce que la terminaison indique souvent la personne, mais il est ajouté pour insister, lever une ambiguïté ou contraster. Certains verbes présentent des irrégularités fréquentes : ser, estar, ir, tener, hacer et venir doivent être appris dans des phrases et non comme des listes isolées. Les changements de radical, comme e vers ie ou o vers ue dans plusieurs verbes, se produisent selon des patrons qui ne touchent pas toutes les personnes de la même manière ; la forme nosotros et vosotros conserve généralement le radical non modifié pour ces patrons courants. Ser et estar ne sont pas deux traductions interchangeables de “être” : ser sert notamment à identifier, catégoriser ou caractériser ; estar situe, décrit un état ou une localisation, avec des exceptions lexicalisées. Le présent progressif espagnol se forme avec estar au présent et un gérondif, mais il n’a pas exactement la même fréquence ni la même distribution que le progressif anglais. Pour parler d’un futur prévu, le présent simple peut être utilisé avec un marqueur temporel. La maîtrise réelle implique donc de choisir une forme en fonction de la personne, du verbe, de la situation et de l’intention communicative.',
    objectives: [
      { id: 'spanish-regular-present', description: 'Conjuguer les verbes réguliers en -ar, -er et -ir au présent.', successCriteria: ['Identifier le groupe verbal.', 'Choisir la terminaison selon la personne.', 'Construire une phrase affirmative et négative correcte.'] },
      { id: 'spanish-irregular-present', description: 'Reconnaître et employer les verbes fréquents irréguliers et à changement de radical.', successCriteria: ['Conjuguer plusieurs verbes fréquents en contexte.', 'Repérer les formes irrégulières sans généraliser abusivement.', 'Utiliser ser et estar selon le sens.'] },
      { id: 'spanish-communication', description: 'Utiliser le présent pour décrire des habitudes, situations et projets contextualisés.', successCriteria: ['Produire une description compréhensible.', 'Poser et répondre à des questions simples.', 'Justifier les choix de personne et de conjugaison.'] }
    ],
    prerequisites: ['gender-number'],
    levelPathways: {
      foundation: 'Associer les pronoms aux personnes, repérer les infinitifs et conjuguer quelques verbes réguliers dans des phrases courtes.',
      core: 'Maîtriser les trois groupes réguliers, les verbes fréquents irréguliers et les changements de radical dans des échanges quotidiens.',
      advanced: 'Comparer ser et estar, combiner plusieurs propositions, utiliser le présent avec des marqueurs temporels et corriger les erreurs d’accord verbal.',
      challenge: 'Mener un entretien, synthétiser les réponses à la troisième personne et adapter le registre et les formes verbales à l’intention.'
    },
    workedExamples: [
      { prompt: 'Conjugue hablar, comer et vivir avec nosotros.', solution: 'Nosotros hablamos, comemos y vivimos.', reasoning: 'On retire -ar, -er ou -ir et on ajoute respectivement -amos, -emos ou -imos.', representation: 'spanish-verb-ending-table' },
      { prompt: 'Complète : “Yo ___ (tener) dos hermanos y mi amiga ___ (ser) médica.”', solution: '“Yo tengo dos hermanos y mi amiga es médica.”', reasoning: 'Tener est irrégulier à la première personne du singulier ; ser s’accorde avec la troisième personne du singulier et exprime ici une profession/identité.', representation: 'subject-verb-agreement' },
      { prompt: 'Choisis ser ou estar : “Madrid ___ en España” et “La puerta ___ abierta”.', solution: '“Madrid está en España” et “La puerta está abierta”.', reasoning: 'La localisation et l’état résultant sont ici exprimés avec estar. Les usages de ser et estar dépendent toutefois de constructions et de sens précis.', representation: 'ser-estar-context-map' }
    ],
    checksForUnderstanding: [
      { prompt: 'Quelles terminaisons distinguent les verbes réguliers en -ar et -er à la première personne du pluriel ?', expectedResponse: '-amos pour -ar et -emos pour -er.', feedback: 'Repère d’abord l’infinitif avant de choisir la terminaison.' },
      { prompt: 'Pourquoi peut-on dire “Hablo español” sans écrire “yo” ?', expectedResponse: 'La terminaison -o indique généralement la première personne du singulier ; le pronom reste possible pour insister ou contraster.', feedback: 'La terminaison porte une information grammaticale.' },
      { prompt: 'Pourquoi “soy en casa” ne convient-il pas pour dire “je suis à la maison” ?', expectedResponse: 'La localisation d’une personne s’exprime normalement avec estar : “estoy en casa”.', feedback: 'Distingue identification/caractérisation et localisation.' }
    ],
    commonMistakes: [
      { misconception: 'Tous les verbes sont réguliers une fois la terminaison retirée.', correction: 'Apprends les verbes fréquents irréguliers dans des phrases et vérifie les changements de radical.' },
      { misconception: 'Le pronom sujet doit toujours être exprimé.', correction: 'Observe la terminaison ; ajoute le pronom lorsqu’il apporte une insistance ou une distinction utile.' },
      { misconception: 'Ser et estar correspondent à une règle absolue “permanent contre temporaire”.', correction: 'Apprends leurs fonctions et constructions fréquentes avec des exemples contextualisés ; la règle simplifiée ne couvre pas tous les usages.' }
    ],
    retrievalPractice: [
      { prompt: 'Conjugue estudiar, aprender et escribir avec tú.', expectedResponse: 'Tú estudias, aprendes y escribes.' },
      { prompt: 'Donne deux contextes différents où tu emploies ser et deux où tu emploies estar.', expectedResponse: 'Exemples contextualisés d’identité/caractérisation avec ser et de localisation/état avec estar.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Conjugue six verbes réguliers mélangés et trois verbes irréguliers en phrases.' },
      { delay: 'one_week', prompt: 'Enregistre une courte présentation de tes habitudes et de ton environnement ; transcris puis corrige les verbes.' },
      { delay: 'one_month', prompt: 'Réalise un entretien sans liste de conjugaison et analyse les formes que tu as dû récupérer en mémoire.' }
    ],
    transferTasks: [
      { context: 'Vie quotidienne', prompt: 'Présente une personne, ses habitudes et son environnement en variant les verbes et les personnes grammaticales.', evidence: 'Production orale ou écrite intelligible avec conjugaison et choix ser/estar justifiés.' },
      { context: 'Information', prompt: 'Réalise un mini-sondage, rapporte les réponses à la troisième personne et distingue faits habituels et situation actuelle.', evidence: 'Synthèse fidèle avec accords verbaux et repères contextuels.' }
    ],
    metacognitivePrompts: ['Quel indice t’a permis d’identifier la personne grammaticale ?', 'Quelle forme irrégulière as-tu récupérée sans réciter une liste ?', 'As-tu choisi ser ou estar en fonction du sens exact ?'],
    sources: [
      { title: 'Real Academia Española — Diccionario panhispánico de dudas', url: 'https://www.rae.es/dpd/', accessedAt: '2027-01-01' },
      { title: 'Instituto Cervantes — Centro Virtual Cervantes', url: 'https://cvc.cervantes.es/', accessedAt: '2027-01-01' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'spanish_language_subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['spanish-vocabulary', 'gender-number', 'past-tenses', 'oral-expression']
  }),
  lesson({
    id: 'civics-democracy-v1', subjectId: 'civics', conceptId: 'democracy',
    title: 'Démocratie et représentation : participation, mandat et responsabilité',
    explanation: 'La démocratie désigne un ensemble de principes et d’institutions par lesquels le pouvoir politique tire sa légitimité de la participation des citoyens et reste soumis à des mécanismes de contrôle. Dans une démocratie représentative, les citoyens choisissent des représentants pour exercer certaines fonctions pendant une durée définie ; les élections permettent de désigner, renouveler ou sanctionner ces représentants, mais elles ne suffisent pas à elles seules à garantir un régime démocratique. La compétition politique doit être réelle, les libertés d’expression, d’association et d’information protégées, les règles électorales connues, et les droits des minorités respectés. La démocratie directe permet aux citoyens de prendre certaines décisions eux-mêmes, par exemple par référendum ou assemblée délibérative, mais les modalités et limites dépendent du cadre constitutionnel. La participation ne se réduit pas au vote : débats publics, associations, pétitions, consultations, médias, syndicats et initiatives locales peuvent contribuer à la formation de l’opinion et au contrôle des décisions. La représentation pose des questions d’autorisation et de responsabilité : un élu reçoit un mandat, doit rendre compte de son action et peut être remplacé selon les règles. Les systèmes électoraux influencent la traduction des voix en sièges ; la représentation proportionnelle, majoritaire ou mixte produit des incitations et des résultats différents. Pour analyser une démocratie concrète, examine les règles, les pratiques, l’accès à l’information, l’indépendance des contrôles, la participation effective et les possibilités de contestation pacifique. Évite de traiter démocratie comme une étiquette binaire : les institutions peuvent fonctionner avec des degrés variables d’inclusion, de pluralisme et de responsabilité. Enfin, distingue les faits observables, les normes démocratiques invoquées et ton évaluation argumentée.',
    objectives: [
      { id: 'democratic-principles', description: 'Expliquer les principes de souveraineté populaire, pluralisme, droits et responsabilité.', successCriteria: ['Distinguer légitimité électorale et garanties démocratiques.', 'Identifier des libertés nécessaires au pluralisme.', 'Expliquer pourquoi les droits des minorités comptent.'] },
      { id: 'representation-models', description: 'Comparer représentation, participation directe et mécanismes délibératifs.', successCriteria: ['Décrire le rôle d’un mandat représentatif.', 'Comparer plusieurs modes de participation.', 'Expliquer comment un système électoral transforme les voix en sièges.'] },
      { id: 'democracy-analysis', description: 'Évaluer un dispositif démocratique à partir de règles, pratiques et preuves.', successCriteria: ['Distinguer règle formelle et pratique observée.', 'Identifier des mécanismes de contrôle et de reddition de comptes.', 'Construire une conclusion nuancée et sourcée.'] }
    ],
    prerequisites: ['institutions'],
    levelPathways: {
      foundation: 'Identifier les citoyens, représentants, élections et libertés dans des situations concrètes.',
      core: 'Expliquer les mécanismes de représentation, participation et responsabilité dans un système politique documenté.',
      advanced: 'Comparer les effets de systèmes électoraux, étudier la qualité de la participation et analyser les tensions entre majorité et droits.',
      challenge: 'Évaluer un cas réel à partir de textes, données et témoignages contradictoires ; distinguer critères normatifs, faits vérifiés et incertitudes.'
    },
    workedExamples: [
      { prompt: 'Un pays organise des élections, mais interdit à certains partis de faire campagne et limite la presse indépendante. Pourquoi le seul scrutin ne suffit-il pas à conclure qu’il s’agit d’une démocratie pluraliste ?', solution: 'Parce que la compétition et les libertés nécessaires au choix informé sont restreintes ; l’existence d’un scrutin ne garantit pas à elle seule le pluralisme.', reasoning: 'La légitimité électorale doit être étudiée avec les libertés, les règles de compétition, l’accès à l’information et les possibilités de contrôle.', representation: 'democratic-guarantees-checklist' },
      { prompt: 'Dans un système proportionnel, une liste obtient 30 % des suffrages. Que peut-on attendre, sans connaître les règles précises ?', solution: 'Une part des sièges peut être proche de sa part de voix, mais le résultat dépend des seuils, circonscriptions et méthodes de répartition.', reasoning: 'Le principe de proportionnalité ne permet pas de calculer exactement les sièges sans connaître le système électoral.', representation: 'votes-to-seats-model' },
      { prompt: 'Une municipalité organise une consultation avant de modifier un service public. Est-ce automatiquement une décision de démocratie directe ?', solution: 'Non. Une consultation peut éclairer la décision sans être juridiquement contraignante ; il faut vérifier qui décide et selon quelle règle.', reasoning: 'Participation, délibération et décision contraignante sont des mécanismes différents.', representation: 'consultation-decision-flow' }
    ],
    checksForUnderstanding: [
      { prompt: 'Pourquoi des élections libres ne suffisent-elles pas sans libertés publiques ?', expectedResponse: 'Les citoyens doivent pouvoir s’informer, débattre, s’organiser et choisir entre des options réelles.', feedback: 'Relie qualité du choix, pluralisme et droits.' },
      { prompt: 'Quelle différence entre consultation et référendum contraignant ?', expectedResponse: 'Une consultation recueille des avis ; un référendum peut produire une décision selon les règles juridiques applicables.', feedback: 'Vérifie l’effet juridique et l’autorité décisionnaire.' },
      { prompt: 'Comment un élu rend-il compte de son mandat ?', expectedResponse: 'Par transparence, contrôle parlementaire ou public, débat, élections et mécanismes juridiques applicables.', feedback: 'Distingue responsabilité politique, électorale et juridique.' }
    ],
    commonMistakes: [
      { misconception: 'La démocratie se résume au vote.', correction: 'Étudie aussi libertés, pluralisme, participation, contrôle et droits fondamentaux.' },
      { misconception: 'La majorité peut décider sans aucune limite.', correction: 'Les droits fondamentaux et les règles constitutionnelles protègent aussi les personnes et groupes minoritaires.' },
      { misconception: 'Une consultation populaire est toujours contraignante.', correction: 'Vérifie le texte qui organise la consultation et l’effet juridique du résultat.' }
    ],
    retrievalPractice: [
      { prompt: 'Cite trois garanties nécessaires à une compétition politique pluraliste.', expectedResponse: 'Exemples : liberté d’expression, liberté d’association, accès à l’information, élections libres et règles équitables.' },
      { prompt: 'Explique en une phrase la différence entre représentation et démocratie directe.', expectedResponse: 'La représentation confie des décisions à des élus mandatés ; la démocratie directe permet aux citoyens de décider eux-mêmes de certaines questions.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Classe cinq dispositifs selon qu’ils relèvent de l’élection, de la consultation, de la délibération ou de la décision directe.' },
      { delay: 'one_week', prompt: 'Compare deux systèmes électoraux et explique leurs effets possibles sur la représentation.' },
      { delay: 'one_month', prompt: 'Évalue un cas institutionnel en distinguant garanties juridiques, pratiques observées et limites des sources.' }
    ],
    transferTasks: [
      { context: 'Éducation civique', prompt: 'Conçois une procédure de décision collective pour une communauté scolaire et précise comment elle protège les avis minoritaires.', evidence: 'Règles de participation, transparence, décision et recours explicités.' },
      { context: 'Analyse comparée', prompt: 'Compare deux pays à partir de leurs textes électoraux et d’observations indépendantes sur la participation et les libertés.', evidence: 'Analyse sourcée séparant données, critères et interprétation.' }
    ],
    metacognitivePrompts: ['Quel critère démocratique as-tu utilisé et pourquoi ?', 'As-tu confondu existence d’une règle et application réelle ?', 'Quelles preuves pourraient contredire ton évaluation initiale ?'],
    sources: [
      { title: 'International IDEA — Electoral System Design Database', url: 'https://www.idea.int/data-tools/data/electoral-system-design', accessedAt: '2027-01-01' },
      { title: 'United Nations — Universal Declaration of Human Rights', url: 'https://www.un.org/en/about-us/universal-declaration-of-human-rights', accessedAt: '2027-01-01' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'civics_democracy_subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['institutions', 'law', 'public-policy', 'deliberation']
  }),
  lesson({
    id: 'economics-supply-demand-v1', subjectId: 'economie', conceptId: 'supply-demand',
    title: 'Offre, demande et prix : expliquer les échanges et les changements de marché',
    explanation: 'Un marché met en relation des acheteurs et des vendeurs autour d’un bien, d’un service ou d’un facteur de production. La demande décrit les quantités que les acheteurs souhaitent et peuvent acheter à différents prix, toutes choses pertinentes maintenues constantes. La courbe de demande est souvent décroissante : lorsque le prix augmente, certains acheteurs réduisent leur quantité demandée ou quittent le marché. Cette relation peut s’expliquer par la substitution vers d’autres biens et par la contrainte de budget ; elle n’est pas une loi mécanique valable sans hypothèses. L’offre décrit les quantités que les producteurs souhaitent et peuvent vendre à différents prix. Dans le modèle concurrentiel élémentaire, la courbe d’offre est souvent croissante car un prix plus élevé rend rentable la production d’unités supplémentaires, sous réserve des coûts et capacités. Il faut distinguer un mouvement le long d’une courbe, provoqué par le changement du prix du bien lui-même, d’un déplacement de la courbe, provoqué par un autre facteur : revenu, préférences, prix des biens liés, coûts des intrants, technologie, nombre d’acheteurs ou de vendeurs, anticipations et règles publiques. L’équilibre du modèle est le prix et la quantité où les plans d’achat et de vente sont compatibles. Un prix inférieur à cet équilibre peut créer une pénurie dans le modèle ; un prix supérieur peut créer un excédent. Dans les marchés réels, ajustements, contrats, stocks, pouvoir de marché, information imparfaite, externalités et interventions publiques modifient le résultat. Une analyse rigoureuse nomme le marché, l’horizon temporel et les hypothèses, distingue corrélation et causalité, puis explique le mécanisme avant de conclure. Les courbes sont des modèles de raisonnement, pas des photographies automatiques de la réalité.',
    objectives: [
      { id: 'demand-model', description: 'Interpréter la demande et distinguer prix du bien et déterminants externes.', successCriteria: ['Expliquer la relation prix-quantité demandée sous hypothèses.', 'Identifier un déplacement de demande.', 'Distinguer demande et quantité demandée.'] },
      { id: 'supply-model', description: 'Interpréter l’offre et ses déterminants de coût et de capacité.', successCriteria: ['Expliquer la relation prix-quantité offerte.', 'Identifier un déplacement d’offre.', 'Relier coûts, technologie et capacité à la décision de production.'] },
      { id: 'market-equilibrium', description: 'Analyser équilibre, pénurie et excédent dans un modèle de marché.', successCriteria: ['Repérer l’équilibre sur un graphique.', 'Expliquer pénurie et excédent.', 'Présenter les hypothèses et limites du modèle.'] }
    ],
    prerequisites: ['scarcity'],
    levelPathways: {
      foundation: 'Décrire acheteurs, vendeurs, prix et quantités dans un marché concret ; lire des axes et comparer deux situations.',
      core: 'Tracer offre et demande, trouver l’équilibre et distinguer mouvement le long d’une courbe et déplacement de courbe.',
      advanced: 'Étudier plusieurs chocs simultanés, anticipations, élasticités et effets distributifs avec hypothèses explicites.',
      challenge: 'Construire un modèle qualitatif à partir de données réelles, identifier les variables omises et proposer des explications alternatives testables.'
    },
    workedExamples: [
      { prompt: 'Le prix d’un fruit augmente, sans autre changement. Que prévoit le modèle de demande standard ?', solution: 'La quantité demandée diminue : on se déplace le long de la courbe de demande.', reasoning: 'Le prix du bien lui-même change ; cela ne déplace pas automatiquement la courbe de demande.', representation: 'demand-curve-movement' },
      { prompt: 'Une nouvelle technique réduit le coût de production. Quel effet initial sur l’offre ?', solution: 'L’offre se déplace vers la droite : les producteurs peuvent proposer davantage à chaque prix, toutes choses égales par ailleurs.', reasoning: 'La technologie modifie un déterminant non-prix de l’offre.', representation: 'supply-curve-shift' },
      { prompt: 'À un prix fixé, les acheteurs souhaitent acquérir 120 unités et les vendeurs en proposent 85. Quel déséquilibre apparaît ?', solution: 'Une pénurie de 35 unités dans ce modèle, car la quantité demandée dépasse la quantité offerte.', reasoning: 'L’écart est calculé à prix identique : 120 − 85 = 35. Il ne donne pas à lui seul le temps ou l’ampleur de l’ajustement réel.', representation: 'shortage-gap' }
    ],
    checksForUnderstanding: [
      { prompt: 'Pourquoi une baisse du prix du bien provoque-t-elle normalement un mouvement le long de la demande plutôt qu’un déplacement ?', expectedResponse: 'Parce que le prix du bien est l’axe de la courbe ; un déterminant externe comme le revenu ou les préférences déplace la courbe.', feedback: 'Distingue variable représentée sur l’axe et facteur externe.' },
      { prompt: 'Comment une hausse du coût des matières premières affecte-t-elle généralement l’offre ?', expectedResponse: 'Elle tend à réduire l’offre à chaque prix, déplaçant la courbe vers la gauche, sous les hypothèses du modèle.', feedback: 'Relie coûts unitaires, rentabilité et quantités proposées.' },
      { prompt: 'Que signifie un prix inférieur au prix d’équilibre dans le modèle simple ?', expectedResponse: 'La quantité demandée dépasse la quantité offerte : il apparaît une pénurie.', feedback: 'Compare les quantités sur les deux courbes au même prix.' }
    ],
    commonMistakes: [
      { misconception: 'Une hausse du prix déplace toujours la courbe de demande.', correction: 'Un changement du prix du bien provoque un mouvement le long de la courbe ; un facteur externe déplace la courbe.' },
      { misconception: 'Demande signifie seulement envie d’acheter.', correction: 'La demande économique combine volonté et capacité d’achat à différents prix.' },
      { misconception: 'L’équilibre théorique décrit exactement tous les marchés réels.', correction: 'Énonce les hypothèses et examine pouvoir de marché, frictions, information, externalités et institutions.' }
    ],
    retrievalPractice: [
      { prompt: 'Classe revenu, coût des intrants et prix du bien : lesquels peuvent déplacer une courbe ?', expectedResponse: 'Le revenu peut déplacer la demande ; le coût des intrants déplace l’offre ; le prix du bien provoque un mouvement le long de la courbe correspondante.' },
      { prompt: 'Définis pénurie et excédent dans le modèle d’offre et demande.', expectedResponse: 'Pénurie : quantité demandée supérieure à quantité offerte ; excédent : quantité offerte supérieure à quantité demandée.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Dessine deux marchés et annote un mouvement le long d’une courbe et un déplacement de courbe.' },
      { delay: 'one_week', prompt: 'Explique deux chocs simultanés et distingue leurs effets sur prix et quantité lorsque le sens est déterminable.' },
      { delay: 'one_month', prompt: 'Analyse un marché réel en séparant données observées, mécanismes supposés et facteurs non mesurés.' }
    ],
    transferTasks: [
      { context: 'Marché local', prompt: 'Choisis un marché local non sensible, documente un changement de coût ou de préférence et formule un schéma offre-demande avec ses hypothèses.', evidence: 'Graphique annoté, mécanisme explicite et limites identifiées.' },
      { context: 'Politique publique', prompt: 'Étudie qualitativement un prix plafond ou plancher dans un marché donné et identifie les effets possibles ainsi que les objectifs poursuivis.', evidence: 'Analyse des incitations, pénurie/excédent potentiel et arbitrages, sans conclure au-delà des données.' }
    ],
    metacognitivePrompts: ['Quel facteur précis a changé : prix du bien ou déterminant externe ?', 'Quelle hypothèse du modèle pourrait ne pas tenir dans le marché réel ?', 'Quelles données permettraient de distinguer ton explication d’une alternative ?'],
    sources: [
      { title: 'CORE Econ — The Economy', url: 'https://www.core-econ.org/the-economy/', accessedAt: '2027-01-01' },
      { title: 'OpenStax — Principles of Economics 3e', url: 'https://openstax.org/details/books/principles-economics-3e', accessedAt: '2027-01-01' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'economics_subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['scarcity', 'incentives', 'firms-markets', 'macroeconomics']
  }),

  lesson({
    id: 'music-harmony-v1', subjectId: 'musique', conceptId: 'harmony',
    title: 'Accords et harmonie : entendre les relations entre les notes',
    explanation: 'L’harmonie étudie la manière dont plusieurs hauteurs sont entendues ensemble et dont les accords s’enchaînent dans le temps. Une hauteur est une fréquence perçue comme plus ou moins grave ou aiguë ; un intervalle décrit la distance musicale entre deux hauteurs. Un accord est un ensemble de notes organisé selon des relations d’intervalles, souvent construit par superposition de tierces dans la musique tonale occidentale. Une triade comprend une fondamentale, une tierce et une quinte ; selon la qualité de ses intervalles, elle peut être majeure, mineure, diminuée ou augmentée. La fondamentale donne un repère nominal, mais la note la plus grave peut être différente : on parle alors de renversement. Une progression harmonique relie plusieurs accords et crée des attentes, des repos, des tensions ou des surprises. Dans un contexte tonal, les fonctions de tonique, sous-dominante et dominante décrivent des rôles fréquents, mais elles ne résument pas toutes les musiques. Les systèmes modaux, les musiques non occidentales, le jazz, les musiques populaires et les pratiques contemporaines organisent les hauteurs selon des conventions diverses. Il faut donc préciser le style et le contexte avant d’affirmer qu’un accord est stable ou dissonant. Pour analyser ou composer, commence par identifier les notes, compare les intervalles, repère la basse et écoute la conduite des voix. Une étiquette théorique ne remplace jamais l’écoute : chante ou joue les notes, observe comment chaque voix se déplace et vérifie si l’analyse correspond à ce qui est entendu. Enfin, la dissonance n’est pas une faute : elle peut être recherchée comme couleur, tension ou élément expressif, selon le langage musical utilisé.',
    objectives: [
      { id: 'harmony-intervals', description: 'Identifier les intervalles et les notes constitutives d’accords simples.', successCriteria: ['Repérer fondamentale, tierce et quinte dans une triade.', 'Distinguer qualité majeure, mineure et autres qualités usuelles.', 'Relier une analyse écrite à une écoute ou une réalisation instrumentale.'] },
      { id: 'harmony-inversions', description: 'Comprendre basse, fondamentale et renversements.', successCriteria: ['Identifier la note la plus grave.', 'Distinguer position fondamentale et renversements.', 'Expliquer comment la basse modifie la couleur sans changer nécessairement l’identité de l’accord.'] },
      { id: 'harmony-progression', description: 'Analyser une progression dans son contexte stylistique.', successCriteria: ['Repérer des répétitions et changements harmoniques.', 'Décrire tension, repos et mouvement des voix.', 'Énoncer les limites d’une interprétation tonale hors de son contexte.'] }
    ],
    prerequisites: ['pitch'],
    levelPathways: {
      foundation: 'Écouter et comparer des sons simultanés, chanter des intervalles simples et reconnaître des triades majeures ou mineures à partir de modèles guidés.',
      core: 'Construire et identifier des triades, reconnaître leurs renversements et décrire des progressions courtes avec le nom des accords et la basse.',
      advanced: 'Analyser conduite des voix, fonctions tonales, accords de septième et emprunts simples dans plusieurs styles, en justifiant les interprétations par l’écoute.',
      challenge: 'Composer plusieurs harmonisations d’une même mélodie, comparer leurs effets expressifs et expliquer les choix de voicing, de basse, de rythme harmonique et de contexte stylistique.'
    },
    workedExamples: [
      { prompt: 'Construis une triade de do majeur à partir de do.', solution: 'Do–mi–sol : fondamentale do, tierce majeure do–mi et quinte juste do–sol.', reasoning: 'La triade se construit en empilant les notes correspondant à la fondamentale, à la tierce et à la quinte dans le modèle tonal présenté.', representation: 'triad-interval-stack' },
      { prompt: 'Un accord contient mi–sol–do, avec mi à la basse. Est-il nécessairement un nouvel accord ?', solution: 'Non. Il peut s’agir de do majeur au premier renversement, si le contexte confirme do comme fondamentale.', reasoning: 'La note la plus grave est mi, mais l’ensemble des notes et le contexte harmonique permettent d’identifier la fondamentale do.', representation: 'chord-inversion-voicing' },
      { prompt: 'Dans une progression en do majeur, compare fa majeur puis sol majeur avant do majeur.', solution: 'Le passage fa–sol–do peut être entendu comme un mouvement de sous-dominante vers dominante puis tonique dans le modèle tonal courant.', reasoning: 'La basse et les notes de chaque accord créent une direction harmonique fréquente ; cette lecture dépend toutefois du contexte et ne doit pas être imposée à toute musique.', representation: 'tonic-predominant-dominant' }
    ],
    checksForUnderstanding: [
      { prompt: 'Quelles notes composent une triade de la mineur ?', expectedResponse: 'La, do et mi.', feedback: 'Construis la triade à partir de la fondamentale en identifiant tierce et quinte.' },
      { prompt: 'Quelle différence entre fondamentale et basse ?', expectedResponse: 'La fondamentale identifie la racine harmonique ; la basse est la note la plus grave effectivement jouée.', feedback: 'Un renversement peut placer une autre note de l’accord à la basse.' },
      { prompt: 'Pourquoi une analyse tonale doit-elle tenir compte du style ?', expectedResponse: 'Parce que les fonctions, conventions et attentes harmoniques varient selon les traditions musicales.', feedback: 'Distingue un modèle d’analyse utile d’une règle universelle.' }
    ],
    commonMistakes: [
      { misconception: 'La note la plus grave est toujours la fondamentale.', correction: 'Identifie toutes les notes et examine les intervalles ainsi que le contexte avant de nommer la fondamentale.' },
      { misconception: 'Un accord dissonant est incorrect.', correction: 'La dissonance peut être un choix expressif ; décris sa fonction dans le style et le passage étudiés.' },
      { misconception: 'Toutes les musiques suivent les fonctions tonales classiques.', correction: 'Précise le système musical, le style et les conventions avant d’appliquer une grille tonale.' }
    ],
    retrievalPractice: [
      { prompt: 'Chante ou écris les notes d’une triade de sol majeur et nomme ses intervalles.', expectedResponse: 'Sol–si–ré : tierce majeure et quinte juste depuis sol.' },
      { prompt: 'Explique ce qui change lorsqu’une triade passe de sa position fondamentale à un renversement.', expectedResponse: 'La note à la basse change et la disposition des voix change, tandis que les notes de l’accord peuvent rester identiques.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Reconstruis cinq triades à partir de fondamentales données et identifie leur qualité.' },
      { delay: 'one_week', prompt: 'Écoute une courte progression et relève les changements d’accords et les mouvements de basse.' },
      { delay: 'one_month', prompt: 'Compare une progression tonale et un passage d’un autre style sans supposer qu’ils obéissent aux mêmes fonctions.' }
    ],
    transferTasks: [
      { context: 'Composition', prompt: 'Harmonise une mélodie courte de deux façons et compare les effets produits par les accords et la basse.', evidence: 'Deux réalisations audibles, noms d’accords justifiés et comparaison de la conduite des voix.' },
      { context: 'Écoute critique', prompt: 'Choisis un extrait musical et décris les changements harmoniques que tu peux réellement identifier, en distinguant observation et hypothèse.', evidence: 'Repères temporels, notes ou accords lorsque vérifiables, et limites explicites de l’analyse.' }
    ],
    metacognitivePrompts: ['Ai-je identifié les notes avant de donner un nom à l’accord ?', 'Mon analyse correspond-elle à ce que j’entends ou seulement à une règle mémorisée ?', 'Quelles autres interprétations seraient plausibles dans ce style ?'],
    sources: [
      { title: 'Open Music Theory — Triads', url: 'https://viva.pressbooks.pub/openmusictheory/chapter/triads/', accessedAt: '2027-01-01' },
      { title: 'Open Music Theory — Harmonic Function', url: 'https://viva.pressbooks.pub/openmusictheory/chapter/harmonic-function/', accessedAt: '2027-01-01' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'music_theory_subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['pitch', 'notation', 'composition', 'improvisation']
  }),
  lesson({
    id: 'svt-ecosystems-v1', subjectId: 'svt', conceptId: 'ecosystems',
    title: 'Écosystèmes : interactions, flux de matière et dynamique du vivant',
    explanation: 'Un écosystème associe une communauté d’organismes et les composantes physiques du milieu dans lequel ils interagissent. Les facteurs abiotiques comprennent notamment lumière, température, eau, sol et disponibilité des nutriments ; les facteurs biotiques comprennent les organismes et leurs relations. Les producteurs primaires transforment une source d’énergie, souvent la lumière, en matière organique. Les consommateurs obtiennent matière et énergie en se nourrissant d’autres organismes, tandis que les décomposeurs transforment les restes et déchets organiques et contribuent au recyclage des éléments. La matière circule dans les réseaux trophiques et les éléments chimiques sont recyclés, alors que l’énergie disponible diminue à chaque transfert et se dissipe en partie sous forme de chaleur. Une chaîne alimentaire simplifie un réseau plus complexe : une espèce peut avoir plusieurs ressources et plusieurs prédateurs, et son rôle peut varier selon son stade de vie ou la saison. Les interactions incluent compétition, prédation, herbivorie, parasitisme et mutualisme. Une modification d’une population peut produire des effets directs et indirects, mais leur ampleur dépend des conditions, des autres espèces et des délais. La biodiversité décrit la diversité des gènes, des espèces et des écosystèmes ; elle contribue à des fonctions écologiques, sans rendre chaque système automatiquement stable. Pour étudier un écosystème, définis une échelle spatiale et temporelle, identifie les variables, distingue corrélation et causalité et recherche des preuves convergentes. Les modèles de réseaux trophiques, les relevés de terrain et les expériences contrôlées répondent à des questions différentes et comportent des limites. Enfin, une observation locale ne suffit pas à généraliser à tous les milieux : documente le site, la méthode, l’effort d’échantillonnage et les incertitudes.',
    objectives: [
      { id: 'ecosystem-components', description: 'Distinguer composantes biotiques, abiotiques et échelles écologiques.', successCriteria: ['Identifier organismes et facteurs physiques d’un milieu.', 'Définir population, communauté et écosystème.', 'Préciser l’échelle spatiale et temporelle d’une étude.'] },
      { id: 'trophic-networks', description: 'Interpréter les transferts de matière et d’énergie dans un réseau trophique.', successCriteria: ['Identifier producteurs, consommateurs et décomposeurs.', 'Distinguer recyclage de la matière et transfert d’énergie.', 'Construire un réseau qui ne réduit pas toutes les relations à une seule chaîne.'] },
      { id: 'ecological-interactions', description: 'Analyser les interactions et leurs conséquences avec prudence.', successCriteria: ['Distinguer compétition, prédation, parasitisme et mutualisme.', 'Formuler une hypothèse sur un changement de population.', 'Séparer données observées, mécanisme proposé et incertitude.'] }
    ],
    prerequisites: ['scientific-method'],
    levelPathways: {
      foundation: 'Observer un milieu familier, classer éléments vivants et non vivants et représenter une chaîne alimentaire simple.',
      core: 'Construire un réseau trophique, expliquer le rôle des producteurs et décomposeurs et comparer plusieurs interactions entre espèces.',
      advanced: 'Analyser des variations de population, des facteurs limitants et des effets indirects en tenant compte de l’échelle et de la qualité des données.',
      challenge: 'Élaborer une enquête écologique à partir d’un jeu de données ou d’observations, tester plusieurs explications et proposer un suivi qui permettrait de les départager.'
    },
    workedExamples: [
      { prompt: 'Dans une prairie, l’herbe est consommée par des sauterelles, elles-mêmes mangées par des oiseaux. Quel sens donner aux flèches ?', solution: 'Herbe → sauterelle → oiseau, la flèche indiquant le transfert de matière et d’énergie du consommé vers le consommateur.', reasoning: 'La direction de la flèche doit être définie explicitement ; elle ne représente pas le déplacement physique de l’animal.', representation: 'food-web-energy-arrows' },
      { prompt: 'Pourquoi les décomposeurs restent-ils importants même s’ils ne figurent pas toujours dans une chaîne alimentaire scolaire ?', solution: 'Ils transforment les matières organiques mortes et contribuent au retour des éléments dans le milieu.', reasoning: 'Le recyclage des éléments relie les organismes au sol et aux autres compartiments de l’écosystème.', representation: 'nutrient-cycle-decomposers' },
      { prompt: 'Une population de prédateurs diminue pendant une saison où les proies deviennent aussi moins abondantes. Peut-on conclure que la baisse des prédateurs a causé celle des proies ?', solution: 'Non. La chronologie et la corrélation seules ne suffisent pas ; plusieurs facteurs communs ou relations inverses sont possibles.', reasoning: 'Il faut comparer des hypothèses, examiner les délais et rechercher d’autres données sur ressources, habitat, climat et pression humaine.', representation: 'causal-ecology-model' }
    ],
    checksForUnderstanding: [
      { prompt: 'Quelle différence entre communauté et écosystème ?', expectedResponse: 'La communauté regroupe les populations d’organismes ; l’écosystème inclut aussi les composantes physiques et leurs interactions.', feedback: 'Ajoute le milieu abiotique à la communauté pour décrire l’écosystème.' },
      { prompt: 'La matière et l’énergie sont-elles recyclées de la même manière ?', expectedResponse: 'Les éléments de matière sont recyclés ; l’énergie traverse le système et se dissipe en partie à chaque transfert.', feedback: 'Suis séparément les atomes et l’énergie disponible.' },
      { prompt: 'Pourquoi un relevé unique ne décrit-il pas nécessairement toute la biodiversité d’un site ?', expectedResponse: 'L’échantillonnage dépend du lieu, du moment, de la méthode et de la détectabilité des espèces.', feedback: 'Précise effort, saison, surface et limites de détection.' }
    ],
    commonMistakes: [
      { misconception: 'Les flèches d’une chaîne alimentaire indiquent toujours qui chasse qui.', correction: 'Définis leur sens comme transfert de matière et d’énergie et vérifie la convention utilisée.' },
      { misconception: 'L’énergie est recyclée comme les nutriments.', correction: 'Distingue les cycles de matière du flux d’énergie qui se dissipe progressivement.' },
      { misconception: 'Une corrélation entre deux populations prouve une relation causale directe.', correction: 'Formule des hypothèses concurrentes et cherche des données sur les facteurs communs, les délais et les mécanismes.' }
    ],
    retrievalPractice: [
      { prompt: 'Définis producteur, consommateur et décomposeur en une phrase chacun.', expectedResponse: 'Le producteur fabrique de la matière organique à partir de ressources minérales et d’une source d’énergie ; le consommateur se nourrit d’autres organismes ; le décomposeur transforme la matière organique morte.' },
      { prompt: 'Cite deux raisons pour lesquelles un inventaire d’espèces peut sous-estimer la biodiversité.', expectedResponse: 'Espèces discrètes ou saisonnières, effort limité, méthode sélective, conditions de détection et surface échantillonnée.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Reconstitue un réseau trophique à partir de six organismes et justifie le sens des flèches.' },
      { delay: 'one_week', prompt: 'Explique séparément le devenir de la matière et celui de l’énergie dans un écosystème.' },
      { delay: 'one_month', prompt: 'Analyse un relevé écologique et identifie les conclusions permises et celles qui dépassent l’échantillonnage.' }
    ],
    transferTasks: [
      { context: 'Écologie locale', prompt: 'Décris un écosystème local à partir d’observations non intrusives et construis un réseau trophique simplifié avec les limites de tes observations.', evidence: 'Échelle définie, organismes et facteurs abiotiques distingués, flèches expliquées et incertitudes signalées.' },
      { context: 'Données scientifiques', prompt: 'Interprète une série temporelle de populations et compare au moins deux mécanismes possibles avant de conclure.', evidence: 'Graphique annoté, variables identifiées, hypothèses alternatives et données supplémentaires proposées.' }
    ],
    metacognitivePrompts: ['Quelle partie de mon schéma est observée et quelle partie est inférée ?', 'Ai-je confondu flux d’énergie et cycle de matière ?', 'Quelle autre explication pourrait produire le même motif dans les données ?'],
    sources: [
      { title: 'OpenStax Biology 2e — Ecology and the Biosphere', url: 'https://openstax.org/books/biology-2e/pages/44-introduction', accessedAt: '2027-01-01' },
      { title: 'OpenStax Biology 2e — Ecosystems', url: 'https://openstax.org/books/biology-2e/pages/46-introduction', accessedAt: '2027-01-01' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'ecology_subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['scientific-method', 'genetics', 'human-physiology', 'earth-systems']
  }),
  lesson({
    id: 'technology-prototyping-v1', subjectId: 'technologie', conceptId: 'prototyping',
    title: 'Prototypage : matérialiser une idée, tester et apprendre des écarts',
    explanation: 'Un prototype est une représentation ou une réalisation partielle d’une solution conçue pour répondre à une question précise. Il peut être un croquis, une maquette, un modèle numérique, un assemblage simple ou une version fonctionnelle limitée. Un prototype n’a pas besoin d’être complet : sa valeur dépend de l’incertitude qu’il permet de réduire. Avant de le construire, formule le besoin, identifie les utilisateurs et le contexte, transforme le besoin en critères observables et hiérarchise les contraintes de sécurité, de coût, de matériaux, de temps et de maintenance. Choisis ensuite une fidélité adaptée : un modèle rapide permet d’explorer la forme ou l’ergonomie, tandis qu’un prototype fonctionnel sert à tester un mécanisme ou une performance. Définis une hypothèse et un protocole avant l’essai, sinon le résultat risque d’être interprété après coup selon ce que l’on voulait voir. Mesure les résultats avec des critères explicites, note les écarts entre prévision et observation et distingue défaut de conception, erreur de fabrication et limite du test. Un échec de prototype n’est pas un échec de la démarche : il révèle une information si les conditions sont documentées et si la prochaine version répond à une question nouvelle. Les essais doivent rester proportionnés au niveau de risque ; un modèle scolaire ne doit pas être présenté comme certifié pour un usage réel. La conception itérative alterne définition du problème, génération d’options, réalisation, essai, analyse et amélioration. Enfin, compare plusieurs solutions plutôt que de supposer qu’une seule forme est optimale : les compromis entre performance, durabilité, accessibilité, réparabilité et coût dépendent du contexte.',
    objectives: [
      { id: 'prototype-purpose', description: 'Choisir un prototype adapté à une incertitude de conception.', successCriteria: ['Formuler la question que le prototype doit éclairer.', 'Distinguer maquette, modèle et prototype fonctionnel.', 'Justifier le niveau de fidélité retenu.'] },
      { id: 'prototype-test', description: 'Construire un protocole d’essai lié à des critères observables.', successCriteria: ['Définir hypothèse, variable et critère de réussite.', 'Documenter les conditions d’essai.', 'Comparer mesure et attente sans déplacer les critères après coup.'] },
      { id: 'prototype-iteration', description: 'Utiliser les résultats pour améliorer une solution et expliciter ses compromis.', successCriteria: ['Identifier un écart significatif.', 'Proposer une modification reliée à cet écart.', 'Décrire limites, risques et compromis de la nouvelle version.'] }
    ],
    prerequisites: ['systems', 'materials'],
    levelPathways: {
      foundation: 'Dessiner une solution simple, fabriquer une maquette sûre avec des matériaux courants et expliquer ce qu’elle permet de vérifier.',
      core: 'Construire un prototype de faible risque, définir des critères, effectuer des essais répétés et noter les résultats dans un tableau.',
      advanced: 'Comparer plusieurs architectures, contrôler les variables pertinentes, analyser les compromis et justifier les changements entre versions.',
      challenge: 'Organiser une boucle de conception documentée avec critères pondérés, analyse des risques, tests de robustesse et justification des limites avant tout usage réel.'
    },
    workedExamples: [
      { prompt: 'Une équipe veut concevoir un support de téléphone en carton. Quelle question un premier prototype peut-il tester ?', solution: 'La stabilité et l’angle de vision dans les conditions prévues.', reasoning: 'Une maquette simple permet de tester géométrie et ergonomie sans prétendre valider la durabilité ou la sécurité d’un produit final.', representation: 'prototype-question-test-loop' },
      { prompt: 'Deux prototypes supportent des charges différentes, mais ont été testés sur des surfaces et avec des durées différentes. Peut-on comparer directement ?', solution: 'Non, les conditions ne sont pas équivalentes ; il faut définir un protocole commun et répéter les essais.', reasoning: 'Une comparaison valide exige des conditions contrôlées ou une prise en compte explicite des variables qui diffèrent.', representation: 'fair-test-comparison' },
      { prompt: 'Un prototype est plus léger mais moins rigide. Comment choisir ?', solution: 'Comparer les critères du besoin et les contraintes ; le choix dépend de l’usage et du compromis accepté.', reasoning: 'L’optimisation est multi-critère : poids, rigidité, coût, durabilité et sécurité peuvent entrer en tension.', representation: 'design-tradeoff-matrix' }
    ],
    checksForUnderstanding: [
      { prompt: 'Pourquoi un prototype peut-il être utile sans être fonctionnel ?', expectedResponse: 'Il peut tester forme, dimensions, ergonomie ou compréhension du besoin sans réaliser toutes les fonctions.', feedback: 'Relie le niveau de fidélité à la question à résoudre.' },
      { prompt: 'Que faut-il définir avant un essai pour éviter de choisir le critère après avoir vu le résultat ?', expectedResponse: 'Une hypothèse, un protocole, les conditions et des critères de réussite observables.', feedback: 'Préenregistre les critères et documente les conditions.' },
      { prompt: 'Que doit contenir une amélioration justifiée ?', expectedResponse: 'Un écart observé, une cause plausible, une modification liée à cette cause et un nouvel essai.', feedback: 'Relie chaque changement à une preuve issue du test précédent.' }
    ],
    commonMistakes: [
      { misconception: 'Un prototype doit déjà ressembler au produit final.', correction: 'Choisis la fidélité minimale qui répond à la question de conception.' },
      { misconception: 'Un seul essai réussi prouve la fiabilité.', correction: 'Répète les essais pertinents, varie les conditions prévues et précise les limites de l’échantillon.' },
      { misconception: 'Une amélioration est forcément meilleure sur tous les critères.', correction: 'Rends les compromis explicites et vérifie que les critères prioritaires du besoin restent satisfaits.' }
    ],
    retrievalPractice: [
      { prompt: 'Cite les étapes d’une boucle de prototypage et explique pourquoi les critères précèdent le test.', expectedResponse: 'Besoin, critères, hypothèse, prototype, protocole, essai, analyse et itération ; les critères définis avant l’essai limitent les interprétations opportunistes.' },
      { prompt: 'Donne un exemple de compromis entre deux propriétés d’un objet.', expectedResponse: 'Par exemple poids et rigidité, coût et durabilité, performance et facilité de réparation.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Pour trois besoins différents, choisis le prototype le plus simple qui réduirait une incertitude.' },
      { delay: 'one_week', prompt: 'Élabore un protocole d’essai avec critères, variables et conditions répétables.' },
      { delay: 'one_month', prompt: 'Compare deux versions d’un prototype et justifie chaque modification par les résultats observés.' }
    ],
    transferTasks: [
      { context: 'Conception scolaire', prompt: 'Conçois une maquette sûre d’un objet utile à la classe et teste un critère mesurable avec plusieurs essais.', evidence: 'Besoin défini, croquis, critère préalable, protocole, résultats et amélioration argumentée.' },
      { context: 'Analyse de produit', prompt: 'Compare deux solutions techniques existantes selon des critères d’usage, de durabilité, de coût et de réparabilité.', evidence: 'Matrice de comparaison, sources ou mesures explicites et compromis justifiés.' }
    ],
    metacognitivePrompts: ['Quelle incertitude voulais-je réduire avec ce prototype ?', 'Ai-je changé mes critères après avoir vu le résultat ?', 'Quel compromis ai-je accepté et pour quelle raison ?'],
    sources: [
      { title: 'NASA — Systems Engineering Handbook', url: 'https://www.nasa.gov/reference/systems-engineering-handbook/', accessedAt: '2027-01-01' },
      { title: 'Engineering Design Process — TeachEngineering', url: 'https://www.teachengineering.org/populartopics/designprocess', accessedAt: '2027-01-01' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'technology_design_subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['systems', 'materials', 'control', 'verification']
  }),
  lesson({
    id: 'voltaire-semantics-v1', subjectId: 'voltaire', conceptId: 'semantics',
    title: 'Lexique et sémantique : comprendre le sens, les nuances et le contexte',
    explanation: 'La sémantique étudie le sens des mots, des expressions et des énoncés, tandis que le lexique désigne l’ensemble des unités de vocabulaire disponibles dans une langue ou chez un locuteur. Un mot n’a pas toujours un sens unique : la polysémie permet à une même forme d’avoir plusieurs sens liés, et l’homonymie concerne des formes identiques ou proches dont les sens sont distincts. Le contexte linguistique, la situation, le registre et les connaissances partagées orientent l’interprétation. La dénotation renvoie au contenu relativement descriptif d’une expression ; la connotation ajoute des associations affectives, sociales ou culturelles. Les synonymes ne sont presque jamais parfaitement interchangeables : ils peuvent différer par intensité, registre, collocations ou point de vue. Les antonymes organisent des oppositions, mais certaines sont graduelles, d’autres complémentaires ou relationnelles. Les champs lexicaux regroupent des mots autour d’un domaine, alors que les familles de mots partagent une base morphologique. Les expressions idiomatiques ne se comprennent pas toujours par addition du sens littéral de leurs éléments. Pour interpréter un texte, examine les cooccurrences, les reprises, les oppositions, les métaphores et la situation d’énonciation. Pour enrichir son expression, choisis un mot précis, vérifie ses constructions et observe les exemples d’usage dans des sources fiables. Un dictionnaire donne des sens et des emplois possibles, mais le contexte détermine souvent celui qui convient. Enfin, une interprétation doit pouvoir être justifiée par des indices textuels ; lorsque plusieurs lectures restent possibles, formule l’ambiguïté plutôt que d’imposer une seule réponse.',
    objectives: [
      { id: 'semantic-relations', description: 'Identifier polysémie, homonymie, synonymie, antonymie et relations lexicales.', successCriteria: ['Distinguer plusieurs sens d’une même forme.', 'Comparer des synonymes selon registre et nuance.', 'Classer des oppositions lexicales pertinentes.'] },
      { id: 'contextual-meaning', description: 'Interpréter un mot ou une expression à partir du contexte.', successCriteria: ['Mobiliser les indices de cooccurrence et de situation.', 'Distinguer dénotation et connotation.', 'Signaler une ambiguïté lorsque les indices ne tranchent pas.'] },
      { id: 'lexical-precision', description: 'Choisir et employer un vocabulaire précis dans différents registres.', successCriteria: ['Vérifier sens, construction et collocations.', 'Adapter le mot au destinataire et à l’intention.', 'Justifier une reformulation par la nuance recherchée.'] }
    ],
    prerequisites: ['french-orthography'],
    levelPathways: {
      foundation: 'Repérer les mots importants d’un texte, utiliser le contexte pour choisir un sens et distinguer quelques familles de mots.',
      core: 'Analyser polysémie, synonymes, antonymes, champs lexicaux et niveaux de langue dans des textes variés.',
      advanced: 'Interpréter connotations, métaphores, ambiguïtés et effets de registre ; comparer plusieurs reformulations et leurs conséquences.',
      challenge: 'Rédiger une analyse lexicale argumentée d’un texte, proposer plusieurs lectures plausibles et défendre la plus solide à partir d’indices précis.'
    },
    workedExamples: [
      { prompt: 'Dans “Il a posé un lapin” et “Le lapin traverse le jardin”, le mot lapin a-t-il le même sens ?', solution: 'Non. Dans la première expression, “poser un lapin” signifie ne pas se présenter à un rendez-vous ; dans la seconde, il s’agit de l’animal.', reasoning: 'La locution idiomatique possède un sens conventionnel qui ne se déduit pas littéralement de chaque mot.', representation: 'literal-versus-idiomatic-meaning' },
      { prompt: 'Compare “maison”, “demeure” et “baraque”.', solution: 'Les trois peuvent désigner un lieu d’habitation, mais leur registre et leur connotation diffèrent.', reasoning: 'Un synonyme doit être choisi selon le ton, le contexte et l’effet recherché, pas seulement selon une définition commune.', representation: 'synonym-register-spectrum' },
      { prompt: 'Dans “Cette décision est lourde”, quel indice permet d’interpréter lourde ?', solution: 'Le nom décision oriente vers un sens figuré lié aux conséquences ou à la responsabilité, plutôt qu’au poids physique.', reasoning: 'Les relations entre les mots de la phrase et la situation guident la sélection du sens.', representation: 'contextual-sense-selection' }
    ],
    checksForUnderstanding: [
      { prompt: 'Quelle différence entre polysémie et homonymie ?', expectedResponse: 'La polysémie relie plusieurs sens d’un même mot ; l’homonymie concerne des formes identiques ou proches dont les sens sont distincts.', feedback: 'Examine si les sens peuvent être reliés historiquement ou sémantiquement, tout en restant prudent sur les cas limites.' },
      { prompt: 'Pourquoi “maison” et “baraque” ne sont-ils pas interchangeables dans tous les textes ?', expectedResponse: 'Le registre et les connotations diffèrent ; le choix modifie le ton et parfois le point de vue.', feedback: 'Compare le destinataire, la situation et l’effet stylistique.' },
      { prompt: 'Que faire si deux sens restent possibles dans une phrase courte ?', expectedResponse: 'Présenter les deux interprétations et rechercher des indices contextuels supplémentaires.', feedback: 'Une analyse rigoureuse reconnaît l’ambiguïté au lieu de la supprimer artificiellement.' }
    ],
    commonMistakes: [
      { misconception: 'Un synonyme peut remplacer un mot dans toutes les phrases.', correction: 'Vérifie registre, construction, collocations et nuance dans le contexte précis.' },
      { misconception: 'Le dictionnaire suffit à déterminer le sens dans un texte.', correction: 'Utilise les définitions comme possibilités, puis justifie le sens retenu par les indices du texte.' },
      { misconception: 'Une expression idiomatique doit être comprise littéralement.', correction: 'Vérifie si l’ensemble constitue une locution dont le sens est conventionnel.' }
    ],
    retrievalPractice: [
      { prompt: 'Explique la différence entre dénotation et connotation avec un exemple.', expectedResponse: 'La dénotation désigne le contenu descriptif ; la connotation ajoute des associations affectives, sociales ou culturelles.' },
      { prompt: 'Donne deux synonymes d’un même mot et précise pourquoi ils ne sont pas toujours équivalents.', expectedResponse: 'Réponse contextualisée montrant une différence de registre, d’intensité, de collocation ou de connotation.' }
    ],
    spacedReview: [
      { delay: 'next_day', prompt: 'Analyse cinq mots polysémiques dans des phrases et justifie le sens retenu.' },
      { delay: 'one_week', prompt: 'Réécris un paragraphe dans un registre différent et explique les nuances perdues ou ajoutées.' },
      { delay: 'one_month', prompt: 'Repère une ambiguïté dans un texte et construis deux interprétations étayées par des indices.' }
    ],
    transferTasks: [
      { context: 'Révision rédactionnelle', prompt: 'Améliore un paragraphe en remplaçant des mots vagues par des termes précis adaptés au destinataire.', evidence: 'Reformulations justifiées par le sens, le registre et les constructions lexicales.' },
      { context: 'Lecture critique', prompt: 'Analyse le choix de vocabulaire dans un article ou un discours et explique les connotations possibles sans attribuer une intention non démontrée.', evidence: 'Citations courtes ou repères textuels, distinction observation/interprétation et hypothèses alternatives.' }
    ],
    metacognitivePrompts: ['Quel indice du contexte soutient le sens que j’ai choisi ?', 'Ai-je confondu proximité de sens et interchangeabilité ?', 'Quelle autre lecture serait possible et qu’est-ce qui permet de la départager ?'],
    sources: [
      { title: 'CNRTL — Centre National de Ressources Textuelles et Lexicales', url: 'https://www.cnrtl.fr/', accessedAt: '2027-01-01' },
      { title: 'Académie française — Dictionnaire', url: 'https://www.dictionnaire-academie.fr/', accessedAt: '2027-01-01' }
    ],
    review: { status: 'pending_human_review', reviewerRole: 'french_language_subject_matter_reviewer_required', reviewedAt: null },
    relatedConceptIds: ['french-orthography', 'grammar', 'syntax', 'writing']
  }),

  lesson({
    "id": "maths-geometry-reasoning-v1",
    "subjectId": "mathematiques",
    "conceptId": "geometry",
    "title": "Géométrie et raisonnement : construire, représenter et démontrer",
    "explanation": "La géométrie étudie les formes, les positions, les transformations et les relations spatiales. Un raisonnement géométrique commence par distinguer les données, les définitions et ce qu’il faut établir. Un dessin aide à explorer une situation, mais il ne constitue pas à lui seul une preuve : il peut être approximatif ou représenter un cas particulier. Les objets de base — points, droites, segments, angles et figures — sont décrits par des propriétés précises. Le parallélisme, la perpendicularité, l’égalité de longueurs et la mesure des angles permettent de construire des relations. Les propriétés doivent être appliquées dans leurs conditions exactes : par exemple, deux droites perpendiculaires forment un angle droit, et les angles d’un triangle ont une somme de 180° en géométrie euclidienne plane. Une construction à la règle, au compas ou avec un outil dynamique permet de tester des conjectures et d’observer des invariants. Pour démontrer, on enchaîne des affirmations justifiées par des définitions, des propriétés admises ou des résultats déjà établis. Il faut éviter le raisonnement circulaire, où la conclusion est utilisée comme justification. Les transformations — symétrie, translation, rotation — conservent certaines grandeurs et aident à comparer des figures. Enfin, un problème peut être abordé par plusieurs représentations : figure annotée, codage, coordonnées, calcul de longueurs ou argument verbal. Une solution solide explique pourquoi chaque étape suit des hypothèses, et précise le domaine dans lequel le résultat est valable.",
    "objectives": [
      {
        "id": "geometry-objects",
        "description": "Identifier les objets géométriques et coder leurs relations.",
        "successCriteria": [
          "Distinguer point, droite, segment, angle et figure.",
          "Annoter une figure avec les données utiles.",
          "Traduire une propriété en notation géométrique."
        ]
      },
      {
        "id": "geometry-properties",
        "description": "Utiliser les propriétés des angles, triangles et transformations.",
        "successCriteria": [
          "Choisir une propriété compatible avec les hypothèses.",
          "Calculer une grandeur manquante et vérifier sa cohérence.",
          "Décrire un invariant d’une transformation."
        ]
      },
      {
        "id": "geometry-proof",
        "description": "Construire un raisonnement géométrique justifié.",
        "successCriteria": [
          "Séparer données, conjecture et conclusion.",
          "Justifier chaque étape par une définition ou propriété.",
          "Expliquer pourquoi un dessin seul ne prouve pas un résultat."
        ]
      }
    ],
    "prerequisites": [],
    "levelPathways": {
      "foundation": "Reconnaître les figures usuelles, tracer des segments et angles, comparer des longueurs et repérer symétries dans des objets concrets.",
      "core": "Utiliser les propriétés des triangles, parallèles, perpendiculaires et transformations ; résoudre des problèmes à plusieurs étapes avec figure codée.",
      "advanced": "Construire des démonstrations, relier géométrie et calcul, utiliser coordonnées et transformations pour établir des propriétés.",
      "challenge": "Étudier une configuration nouvelle, comparer plusieurs preuves possibles et expliciter les hypothèses minimales nécessaires."
    },
    "workedExamples": [
      {
        "prompt": "Dans un triangle, deux angles mesurent 48° et 67°. Quel est le troisième angle ?",
        "solution": "180° − 48° − 67° = 65°.",
        "reasoning": "La somme des angles intérieurs d’un triangle euclidien est 180°. Le résultat est positif et inférieur à 180°, ce qui est cohérent.",
        "representation": "triangle-angle-sum"
      },
      {
        "prompt": "Un segment [AB] mesure 6 cm. M est son milieu. Quelle est la longueur AM ?",
        "solution": "AM = 3 cm et MB = 3 cm.",
        "reasoning": "Le milieu appartient au segment et le partage en deux segments de même longueur. On divise donc 6 par 2.",
        "representation": "segment-midpoint"
      },
      {
        "prompt": "Un dessin semble montrer deux droites parallèles. Comment le justifier ?",
        "solution": "Il faut une donnée ou une propriété qui établit le parallélisme, par exemple des angles correspondants égaux dans les conditions du théorème réciproque.",
        "reasoning": "L’apparence du dessin dépend de son échelle et de sa précision ; une preuve s’appuie sur des relations établies.",
        "representation": "parallel-lines-angle-criteria"
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Pourquoi mesurer un angle sur un dessin ne suffit-il pas toujours à démontrer sa valeur ?",
        "expectedResponse": "Le dessin peut être imprécis ou non à l’échelle ; la valeur doit découler des données et propriétés.",
        "feedback": "Distingue observation instrumentale, conjecture et justification logique."
      },
      {
        "prompt": "Quelle propriété permet de calculer le troisième angle d’un triangle ?",
        "expectedResponse": "La somme des angles intérieurs d’un triangle euclidien vaut 180°.",
        "feedback": "Écris une égalité avec les trois angles avant de calculer."
      },
      {
        "prompt": "Que conserve une symétrie axiale ?",
        "expectedResponse": "Les longueurs et les mesures d’angles, ainsi que l’alignement et les distances correspondantes.",
        "feedback": "Compare une figure et son image point par point."
      }
    ],
    "commonMistakes": [
      {
        "misconception": "Un dessin qui semble vrai constitue une démonstration.",
        "correction": "Énonce les hypothèses et enchaîne des propriétés qui impliquent la conclusion."
      },
      {
        "misconception": "Une propriété peut être appliquée même si ses conditions ne sont pas réunies.",
        "correction": "Vérifie explicitement les hypothèses du théorème avant de l’utiliser."
      },
      {
        "misconception": "Le milieu signifie seulement un point situé près du centre.",
        "correction": "Un milieu appartient au segment et crée deux longueurs égales."
      }
    ],
    "retrievalPractice": [
      {
        "prompt": "Énonce la somme des angles intérieurs d’un triangle et donne un usage.",
        "expectedResponse": "Elle vaut 180° en géométrie euclidienne plane et permet de déterminer un angle inconnu."
      },
      {
        "prompt": "Quelle différence entre conjecture et démonstration ?",
        "expectedResponse": "Une conjecture est une proposition plausible à tester ; une démonstration établit la conclusion à partir d’hypothèses et de propriétés justifiées."
      }
    ],
    "spacedReview": [
      {
        "delay": "next_day",
        "prompt": "Trace deux triangles différents et détermine un angle inconnu en explicitant la propriété utilisée."
      },
      {
        "delay": "one_week",
        "prompt": "Rédige une démonstration courte en séparant données, propriété et conclusion."
      },
      {
        "delay": "one_month",
        "prompt": "Résous un problème géométrique nouveau avec deux représentations et compare leur pouvoir explicatif."
      }
    ],
    "transferTasks": [
      {
        "context": "Architecture et plans",
        "prompt": "Analyse un plan simplifié et détermine si deux murs sont perpendiculaires ou parallèles à partir des mesures fournies.",
        "evidence": "Figure annotée, données distinguées des suppositions et justification géométrique."
      },
      {
        "context": "Arts visuels",
        "prompt": "Repère une symétrie ou une rotation dans une composition et explique les éléments invariants.",
        "evidence": "Transformation identifiée, correspondances explicites et description des invariants."
      }
    ],
    "metacognitivePrompts": [
      "Quelle partie de mon raisonnement dépend d’une propriété plutôt que de l’apparence du dessin ?",
      "Ai-je vérifié toutes les hypothèses du résultat utilisé ?",
      "Une autre représentation rendrait-elle la preuve plus claire ?"
    ],
    "sources": [
      {
        "title": "OpenStax — Prealgebra 2e, Geometry",
        "url": "https://openstax.org/books/prealgebra-2e/pages/9-introduction",
        "accessedAt": "2027-01-02"
      },
      {
        "title": "Khan Academy — Geometry",
        "url": "https://www.khanacademy.org/math/geometry",
        "accessedAt": "2027-01-02"
      }
    ],
    "review": {
      "status": "pending_human_review",
      "reviewerRole": "mathematics_subject_matter_reviewer_required",
      "reviewedAt": null
    },
    "relatedConceptIds": [
      "similarity",
      "proof",
      "trigonometry"
    ]
  }),
  lesson({
    "id": "informatics-vrm-power-regulation-v1",
    "subjectId": "informatique",
    "conceptId": "vrm-power-regulation",
    "title": "VRM : régulation de tension et alimentation du processeur",
    "explanation": "Un module de régulation de tension, ou VRM, adapte l’énergie fournie par l’alimentation et la carte mère aux besoins électriques de composants tels que le processeur. Une alimentation fournit plusieurs rails de tension ; le processeur utilise une tension beaucoup plus basse et variable, avec des appels de courant rapides. Le VRM réalise une conversion à découpage et contrôle sa sortie pour maintenir une tension adaptée malgré les variations de charge. Les phases de puissance répartissent le travail entre plusieurs ensembles de composants de commutation et d’inductances. Leur nombre ne suffit pas à déterminer la qualité : la conception, les composants, le refroidissement, le contrôleur, le firmware et les limites de courant comptent aussi. Les MOSFET ou étages de puissance commutent l’énergie ; les inductances et condensateurs contribuent au filtrage et au stockage temporaire. Une charge plus élevée peut accroître les pertes et la température. La télémétrie thermique et électrique aide à comprendre le comportement, mais ses valeurs dépendent des capteurs et de leur calibration. Une alimentation instable, une température excessive ou une limite de courant peut entraîner une réduction automatique des performances ou une instabilité. Pour analyser une carte mère, il faut relier le VRM au processeur supporté, au connecteur d’alimentation, au refroidissement et aux limites documentées par le fabricant. Il ne faut pas conclure qu’un modèle est supérieur à partir d’un seul chiffre marketing. Une comparaison sérieuse examine des mesures reproductibles, les conditions d’essai et la documentation technique.",
    "objectives": [
      {
        "id": "vrm-function",
        "description": "Expliquer le rôle d’un VRM dans la chaîne d’alimentation d’un processeur.",
        "successCriteria": [
          "Distinguer tension d’entrée et tension régulée.",
          "Décrire le rôle général du contrôleur, des étages de puissance et du filtrage.",
          "Relier variation de charge et réponse du régulateur."
        ]
      },
      {
        "id": "vrm-thermal",
        "description": "Interpréter les facteurs qui influencent température et stabilité.",
        "successCriteria": [
          "Identifier pertes et dissipation thermique.",
          "Expliquer pourquoi nombre de phases seul est insuffisant.",
          "Lire une mesure en tenant compte des conditions et capteurs."
        ]
      },
      {
        "id": "vrm-compatibility",
        "description": "Évaluer une configuration à partir de documentation fiable.",
        "successCriteria": [
          "Vérifier compatibilité carte mère/processeur.",
          "Prendre en compte alimentation et refroidissement.",
          "Justifier les limites d’une comparaison technique."
        ]
      }
    ],
    "prerequisites": [
      "motherboard-chipset"
    ],
    "levelPathways": {
      "foundation": "Identifier le connecteur CPU, les composants visibles autour du socket et la différence entre alimentation et régulation.",
      "core": "Décrire la conversion à découpage, les phases de puissance, le filtrage et les effets de la charge sur la température.",
      "advanced": "Comparer des conceptions à partir de mesures contrôlées, de fiches techniques et de limites électriques documentées.",
      "challenge": "Évaluer un scénario de configuration en explicitant les hypothèses, les contraintes thermiques, la charge et les incertitudes de mesure."
    },
    "workedExamples": [
      {
        "prompt": "Pourquoi le processeur ne reçoit-il pas directement le 12 V du connecteur EPS ?",
        "solution": "Le VRM convertit et régule cette tension vers une tension plus basse adaptée aux besoins du processeur.",
        "reasoning": "Le processeur requiert une alimentation basse tension avec une réponse rapide aux variations de courant ; le VRM assure cette adaptation.",
        "representation": "power-delivery-chain"
      },
      {
        "prompt": "Deux cartes annoncent respectivement 8 et 12 phases. Peut-on conclure que la seconde est meilleure ?",
        "solution": "Non. Il faut connaître l’architecture réelle, les composants, les limites, le refroidissement et les mesures sous charge.",
        "reasoning": "Le nombre annoncé ne décrit ni la capacité thermique ni la qualité du contrôle et peut compter différemment les étages.",
        "representation": "vrm-comparison-matrix"
      },
      {
        "prompt": "Une température VRM augmente sous charge. Quelles informations faut-il examiner avant de conclure ?",
        "solution": "Charge, durée, température ambiante, ventilation, emplacement du capteur, limites de fonctionnement et répétabilité.",
        "reasoning": "La température est un résultat de plusieurs variables ; sans protocole comparable, l’interprétation est fragile.",
        "representation": "thermal-test-protocol"
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Quel est le rôle central du VRM ?",
        "expectedResponse": "Adapter et réguler la tension et le courant fournis au processeur selon ses besoins.",
        "feedback": "Replace le VRM entre l’alimentation de la carte mère et les rails basse tension du CPU."
      },
      {
        "prompt": "Pourquoi le nombre de phases ne suffit-il pas à comparer deux VRM ?",
        "expectedResponse": "La topologie, les composants, le contrôleur, le refroidissement et les mesures réelles influencent les performances.",
        "feedback": "Demande quelles informations manquent pour transformer un chiffre marketing en comparaison technique."
      },
      {
        "prompt": "Pourquoi faut-il documenter les conditions d’une mesure thermique ?",
        "expectedResponse": "La charge, l’ambiante, la ventilation, la durée et le capteur influencent la valeur.",
        "feedback": "Construis un protocole avec variables contrôlées et répétitions."
      }
    ],
    "commonMistakes": [
      {
        "misconception": "Davantage de phases signifie automatiquement un meilleur VRM.",
        "correction": "Comparer la conception complète et des mesures sous conditions contrôlées."
      },
      {
        "misconception": "Le VRM est simplement un dissipateur autour du processeur.",
        "correction": "Le dissipateur évacue la chaleur ; le VRM est un circuit de conversion et de régulation."
      },
      {
        "misconception": "Une température isolée suffit à déclarer un composant sûr ou défectueux.",
        "correction": "Vérifier les spécifications, le capteur, les conditions et les tendances répétées."
      }
    ],
    "retrievalPractice": [
      {
        "prompt": "Décris la chaîne entre connecteur d’alimentation et processeur.",
        "expectedResponse": "L’alimentation fournit un rail, la carte mère l’achemine, le VRM convertit et régule la tension, puis le processeur reçoit ses rails adaptés."
      },
      {
        "prompt": "Cite quatre facteurs à considérer en comparant deux VRM.",
        "expectedResponse": "Topologie, composants, contrôleur, refroidissement, limites de courant, température et mesures reproductibles."
      }
    ],
    "spacedReview": [
      {
        "delay": "next_day",
        "prompt": "Dessine la chaîne d’alimentation CPU et annote le rôle de chaque partie."
      },
      {
        "delay": "one_week",
        "prompt": "Compare deux fiches techniques de cartes mères et note les informations absentes pour conclure sur le VRM."
      },
      {
        "delay": "one_month",
        "prompt": "Élabore un protocole de comparaison thermique reproductible et identifie ses limites."
      }
    ],
    "transferTasks": [
      {
        "context": "Diagnostic de configuration",
        "prompt": "À partir de fiches techniques fictives, évalue si une carte mère répond aux contraintes documentées d’un processeur et d’un boîtier.",
        "evidence": "Compatibilité justifiée, contraintes d’alimentation/refroidissement et incertitudes explicites."
      },
      {
        "context": "Analyse de données",
        "prompt": "Compare deux séries de températures VRM prises sous charges différentes et explique pourquoi elles ne permettent pas forcément de classer les cartes.",
        "evidence": "Variables de confusion identifiées et protocole de mesure proposé."
      }
    ],
    "metacognitivePrompts": [
      "Quel chiffre me paraît convaincant mais manque de contexte ?",
      "Ai-je distingué observation, interprétation et hypothèse ?",
      "Quelles données supplémentaires changeraient ma conclusion ?"
    ],
    "sources": [
      {
        "title": "Intel — Processor Power Delivery and Voltage Regulation (technical resources)",
        "url": "https://www.intel.com/content/www/us/en/developer/articles/technical/intel-64-architecture-processor-topology-enumeration.html",
        "accessedAt": "2027-01-02"
      },
      {
        "title": "Texas Instruments — Power Management and Voltage Regulation",
        "url": "https://www.ti.com/power-management/overview.html",
        "accessedAt": "2027-01-02"
      }
    ],
    "review": {
      "status": "pending_human_review",
      "reviewerRole": "computer_hardware_subject_matter_reviewer_required",
      "reviewedAt": null
    },
    "relatedConceptIds": [
      "computer-architecture",
      "motherboard-chipset",
      "power-cooling",
      "hardware-compatibility-diagnostics"
    ]
  }),
  lesson({
    "id": "physics-energy-conservation-v1",
    "subjectId": "physique-chimie",
    "conceptId": "energy",
    "title": "Énergie et conservation : transferts, conversions et bilans",
    "explanation": "L’énergie est une grandeur qui permet de décrire les transformations et les transferts dans un système. Elle ne se confond pas avec la force, la puissance ou la température. Dans un système isolé, l’énergie totale se conserve : elle peut changer de forme ou être transférée entre objets, mais elle ne disparaît pas. Dans une situation réelle, il faut définir le système étudié et sa frontière. Un objet en mouvement possède une énergie cinétique ; une interaction gravitationnelle peut être décrite par une énergie potentielle ; un ressort déformé stocke de l’énergie élastique ; un système thermique peut échanger de l’énergie par transfert thermique. La puissance décrit la rapidité d’un transfert d’énergie et se mesure en watts, soit des joules par seconde. Les bilans comptables distinguent énergie reçue, énergie cédée, variation d’énergie stockée et dissipation vers l’environnement. Le mot « perte » signifie souvent que l’énergie quitte la partie utile du système ou se répartit sous une forme moins facilement exploitable ; il ne signifie pas que l’énergie totale est détruite. Les modèles simplifiés doivent annoncer leurs hypothèses, par exemple négliger les frottements ou supposer une température constante. Les unités et ordres de grandeur servent de contrôles. Une analyse rigoureuse compare les états initial et final, repère les transferts et vérifie que le bilan est cohérent avec les observations.",
    "objectives": [
      {
        "id": "energy-forms",
        "description": "Distinguer formes, transferts et conversions d’énergie.",
        "successCriteria": [
          "Identifier énergie cinétique, potentielle et thermique dans un contexte.",
          "Distinguer transfert et conversion.",
          "Définir le système et sa frontière."
        ]
      },
      {
        "id": "energy-balance",
        "description": "Établir un bilan énergétique qualitatif ou quantitatif.",
        "successCriteria": [
          "Repérer énergie reçue, cédée et stockée.",
          "Utiliser les unités joule et watt correctement.",
          "Expliquer la dissipation sans parler de destruction d’énergie."
        ]
      },
      {
        "id": "energy-model",
        "description": "Évaluer les hypothèses et limites d’un modèle énergétique.",
        "successCriteria": [
          "Identifier les transferts négligés.",
          "Comparer prédiction et observation.",
          "Expliquer l’effet des frottements ou échanges thermiques."
        ]
      }
    ],
    "prerequisites": [
      "forces"
    ],
    "levelPathways": {
      "foundation": "Repérer des transferts dans des situations quotidiennes : objet soulevé, lampe, mouvement et chauffage.",
      "core": "Construire des bilans simples, utiliser joules et watts et distinguer énergie stockée et puissance.",
      "advanced": "Relier travail des forces, énergie cinétique et potentielle, rendement et dissipation dans des systèmes couplés.",
      "challenge": "Élaborer un modèle de système réel, expliciter les frontières, estimer les termes dominants et discuter les incertitudes."
    },
    "workedExamples": [
      {
        "prompt": "Un appareil transfère 600 J en 10 s. Quelle est sa puissance moyenne ?",
        "solution": "P = E / t = 600 / 10 = 60 W.",
        "reasoning": "La puissance mesure l’énergie transférée par unité de temps ; 1 W = 1 J/s.",
        "representation": "energy-power-rate"
      },
      {
        "prompt": "Une balle tombe et accélère. Que devient son énergie potentielle gravitationnelle ?",
        "solution": "Elle diminue tandis que l’énergie cinétique augmente ; avec les frottements, une partie est transférée à l’environnement sous forme thermique et sonore.",
        "reasoning": "Le bilan porte sur le système choisi. L’énergie mécanique peut diminuer si des forces dissipatives agissent, alors que l’énergie totale du système élargi se conserve.",
        "representation": "falling-ball-energy-transfer"
      },
      {
        "prompt": "Pourquoi un moteur qui chauffe n’a-t-il pas détruit l’énergie non convertie en mouvement utile ?",
        "solution": "Une partie de l’énergie est transférée à l’environnement sous forme thermique et sonore.",
        "reasoning": "Le rendement compare l’énergie utile à l’énergie reçue ; les transferts non utiles restent des transferts d’énergie.",
        "representation": "energy-efficiency-flow"
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Quelle différence entre énergie et puissance ?",
        "expectedResponse": "L’énergie mesure une quantité transférée ou stockée ; la puissance mesure le débit d’énergie par unité de temps.",
        "feedback": "Vérifie les unités : joule pour l’énergie, watt pour la puissance."
      },
      {
        "prompt": "Que signifie une énergie dite perdue dans un moteur ?",
        "expectedResponse": "Elle est généralement transférée vers l’environnement ou une forme moins utile, pas détruite.",
        "feedback": "Élargis la frontière du système pour retrouver les transferts."
      },
      {
        "prompt": "Pourquoi doit-on définir le système étudié ?",
        "expectedResponse": "Pour savoir quels transferts traversent la frontière et quels objets sont inclus dans le bilan.",
        "feedback": "Dessine une frontière et indique les flèches d’énergie entrantes et sortantes."
      }
    ],
    "commonMistakes": [
      {
        "misconception": "L’énergie disparaît lors des frottements.",
        "correction": "Elle est transférée notamment sous forme thermique vers les objets et l’environnement."
      },
      {
        "misconception": "Puissance et énergie sont deux noms pour la même grandeur.",
        "correction": "La puissance est un débit d’énergie : P = E/t dans un transfert uniforme."
      },
      {
        "misconception": "Le rendement est toujours égal à 100 % dans un système réel.",
        "correction": "Les transferts vers des formes ou destinations non utiles réduisent le rendement utile."
      }
    ],
    "retrievalPractice": [
      {
        "prompt": "Énonce le principe de conservation de l’énergie dans un système isolé.",
        "expectedResponse": "L’énergie totale du système isolé reste constante ; les formes et répartitions peuvent changer."
      },
      {
        "prompt": "Convertis 2 400 J transférés en 40 s en puissance moyenne.",
        "expectedResponse": "60 W."
      }
    ],
    "spacedReview": [
      {
        "delay": "next_day",
        "prompt": "Dessine trois chaînes de transferts d’énergie et précise le système choisi."
      },
      {
        "delay": "one_week",
        "prompt": "Résous un bilan énergétique en incluant un transfert thermique négligé au premier essai."
      },
      {
        "delay": "one_month",
        "prompt": "Analyse un appareil réel à partir de sa puissance nominale, d’une durée et d’un rendement estimé ; explicite les limites."
      }
    ],
    "transferTasks": [
      {
        "context": "Habitat et isolation",
        "prompt": "Compare qualitativement deux scénarios de chauffage d’une pièce en identifiant les transferts à travers les murs, fenêtres et ventilation.",
        "evidence": "Système défini, flux entrants/sortants, hypothèses et explication des pertes thermiques."
      },
      {
        "context": "Transport",
        "prompt": "Analyse la conversion d’énergie d’un vélo qui ralentit puis freine et distingue énergie mécanique et transferts thermiques.",
        "evidence": "Chaîne énergétique cohérente et frontière du système explicite."
      }
    ],
    "metacognitivePrompts": [
      "Ai-je défini la frontière de mon système avant d’écrire le bilan ?",
      "Quel transfert ai-je d’abord oublié ?",
      "Le résultat respecte-t-il les unités et l’ordre de grandeur ?"
    ],
    "sources": [
      {
        "title": "OpenStax — University Physics Volume 1: Work and Kinetic Energy",
        "url": "https://openstax.org/books/university-physics-volume-1/pages/7-introduction",
        "accessedAt": "2027-01-02"
      },
      {
        "title": "OpenStax — University Physics Volume 1: Conservation of Energy",
        "url": "https://openstax.org/books/university-physics-volume-1/pages/8-introduction",
        "accessedAt": "2027-01-02"
      }
    ],
    "review": {
      "status": "pending_human_review",
      "reviewerRole": "physics_subject_matter_reviewer_required",
      "reviewedAt": null
    },
    "relatedConceptIds": [
      "forces",
      "motion",
      "modeling",
      "electricity"
    ]
  }),
  lesson({
    "id": "economics-firms-market-structures-v1",
    "subjectId": "economie",
    "conceptId": "firms-markets",
    "title": "Entreprises et structures de marché : concurrence, pouvoir et stratégies",
    "explanation": "Une entreprise combine des ressources pour produire des biens ou services et cherche à atteindre des objectifs sous contraintes. Elle prend des décisions de production, de prix, d’investissement et d’organisation en fonction de la demande, des coûts, des technologies et des règles du marché. Une structure de marché décrit notamment le nombre d’offreurs et d’acheteurs, la différenciation des produits, les barrières à l’entrée et le pouvoir de marché. En concurrence forte, une entreprise isolée dispose de peu de pouvoir pour influencer le prix ; dans un monopole, un seul offreur domine un marché défini, sous réserve de substituts et de contraintes réglementaires. Entre ces cas existent oligopoles et concurrence monopolistique. Le pouvoir de marché permet parfois d’influencer les prix ou les quantités, mais il dépend de l’élasticité de la demande, des substituts, de l’entrée de concurrents et du comportement stratégique. Les coûts fixes ne varient pas directement avec la quantité produite à court terme ; les coûts variables évoluent avec la production. Le coût total additionne les deux, et le coût moyen rapporte le coût total à la quantité. Les entreprises peuvent chercher des économies d’échelle lorsque le coût moyen diminue avec l’augmentation de la production, mais des déséconomies peuvent apparaître. Les barrières à l’entrée peuvent être technologiques, financières, réglementaires ou liées aux effets de réseau. Pour comparer des marchés, il faut définir précisément le produit et la zone géographique, examiner les données disponibles et éviter de déduire la structure d’un simple nombre de marques visibles. Les modèles théoriques clarifient les mécanismes, mais leurs hypothèses doivent être confrontées au contexte.",
    "objectives": [
      {
        "id": "market-structure",
        "description": "Distinguer les principales structures de marché et leurs hypothèses.",
        "successCriteria": [
          "Comparer concurrence, monopole, oligopole et concurrence monopolistique.",
          "Identifier barrières à l’entrée et différenciation.",
          "Définir le marché pertinent avec prudence."
        ]
      },
      {
        "id": "firm-costs",
        "description": "Analyser les décisions de production et les catégories de coûts.",
        "successCriteria": [
          "Distinguer coûts fixes, variables, totaux et moyens.",
          "Interpréter une économie d’échelle.",
          "Relier coûts et décision de production."
        ]
      },
      {
        "id": "market-power",
        "description": "Évaluer le pouvoir de marché et les limites d’un modèle.",
        "successCriteria": [
          "Identifier substituts et élasticité comme contraintes.",
          "Expliquer comment l’entrée peut modifier le pouvoir de marché.",
          "Séparer hypothèse théorique et observation."
        ]
      }
    ],
    "prerequisites": [
      "supply-demand"
    ],
    "levelPathways": {
      "foundation": "Reconnaître une entreprise, ses clients, ses coûts et les différences entre marchés locaux.",
      "core": "Comparer structures de marché, barrières à l’entrée, coûts fixes et variables avec des exemples simples.",
      "advanced": "Analyser économies d’échelle, différenciation, élasticité et stratégies d’entreprises dans un oligopole.",
      "challenge": "Évaluer un marché défini à partir de données, construire des hypothèses concurrentes et discuter les limites d’identification."
    },
    "workedExamples": [
      {
        "prompt": "Une entreprise supporte 1 000 unités de coût fixe et 5 unités de coût variable par article. Quel est son coût total pour 100 articles ?",
        "solution": "Coût total = 1 000 + 5 × 100 = 1 500 unités monétaires.",
        "reasoning": "Les coûts fixes sont comptés une fois sur la période ; les coûts variables s’ajoutent pour chaque unité produite.",
        "representation": "fixed-variable-cost-model"
      },
      {
        "prompt": "Pourquoi un monopole n’implique-t-il pas toujours un prix sans limite ?",
        "solution": "La demande, les substituts, la réglementation et la possibilité d’entrée ou d’innovation contraignent l’entreprise.",
        "reasoning": "Le pouvoir de marché dépend du marché pertinent et des réactions possibles des clients et concurrents.",
        "representation": "market-power-constraints"
      },
      {
        "prompt": "Une usine double sa production tandis que son coût moyen diminue. Quel mécanisme cela illustre-t-il ?",
        "solution": "Une économie d’échelle sur la plage observée.",
        "reasoning": "Les coûts fixes et certains gains organisationnels peuvent être répartis sur davantage d’unités ; l’effet n’est pas nécessairement permanent.",
        "representation": "average-cost-curve"
      }
    ],
    "checksForUnderstanding": [
      {
        "prompt": "Quelle différence entre coût fixe et coût variable à court terme ?",
        "expectedResponse": "Le coût fixe ne dépend pas directement de la quantité produite sur la période ; le coût variable évolue avec la production.",
        "feedback": "Teste le raisonnement en comparant une production nulle et une production positive."
      },
      {
        "prompt": "Cite deux facteurs qui limitent le pouvoir d’un monopole.",
        "expectedResponse": "Substituts, élasticité de la demande, réglementation, innovation ou entrée potentielle.",
        "feedback": "Un marché réel est contraint par les réactions des consommateurs et les règles."
      },
      {
        "prompt": "Que décrit une économie d’échelle ?",
        "expectedResponse": "Une baisse du coût moyen lorsque la production augmente sur une plage donnée.",
        "feedback": "Distingue coût total et coût moyen, puis précise que l’effet peut s’inverser."
      }
    ],
    "commonMistakes": [
      {
        "misconception": "Un marché avec peu de marques visibles est nécessairement un oligopole.",
        "correction": "Définis le marché pertinent, les substituts, les parts de marché et les barrières à l’entrée."
      },
      {
        "misconception": "Les coûts fixes restent fixes quelle que soit la durée étudiée.",
        "correction": "La distinction dépend de l’horizon temporel : certains coûts deviennent ajustables à long terme."
      },
      {
        "misconception": "Les économies d’échelle continuent toujours avec la croissance.",
        "correction": "Les capacités, la coordination et la complexité peuvent créer des déséconomies."
      }
    ],
    "retrievalPractice": [
      {
        "prompt": "Nomme quatre structures de marché et un critère qui les distingue.",
        "expectedResponse": "Concurrence, monopole, oligopole et concurrence monopolistique ; nombre d’offreurs, différenciation et barrières à l’entrée."
      },
      {
        "prompt": "Calcule le coût moyen si le coût total est de 2 400 pour 300 unités.",
        "expectedResponse": "8 unités monétaires par unité."
      }
    ],
    "spacedReview": [
      {
        "delay": "next_day",
        "prompt": "Classe quatre scénarios fictifs selon leur structure de marché et justifie chaque choix."
      },
      {
        "delay": "one_week",
        "prompt": "Calcule coûts totaux et moyens pour plusieurs niveaux de production et interprète leur évolution."
      },
      {
        "delay": "one_month",
        "prompt": "Analyse un marché en identifiant substituts, barrières et incertitudes dans la définition du marché pertinent."
      }
    ],
    "transferTasks": [
      {
        "context": "Économie numérique",
        "prompt": "Compare deux plateformes fictives en examinant effets de réseau, coûts de changement et barrières à l’entrée.",
        "evidence": "Critères définis, mécanismes expliqués et distinction entre données et hypothèses."
      },
      {
        "context": "Entreprise locale",
        "prompt": "Construis une analyse simple des coûts fixes et variables d’une petite entreprise fictive et étudie l’effet d’un changement de volume.",
        "evidence": "Calculs vérifiables, hypothèses explicites et interprétation du coût moyen."
      }
    ],
    "metacognitivePrompts": [
      "Ai-je défini le marché avant de lui attribuer une structure ?",
      "Quelle hypothèse du modèle est la moins réaliste dans ce contexte ?",
      "Quelles données pourraient contredire mon interprétation ?"
    ],
    "sources": [
      {
        "title": "OpenStax — Principles of Economics 3e: How Perfectly Competitive Firms Make Output Decisions",
        "url": "https://openstax.org/books/principles-economics-3e/pages/8-1-perfect-competition-and-why-it-matters",
        "accessedAt": "2027-01-02"
      },
      {
        "title": "OpenStax — Principles of Economics 3e: Monopoly",
        "url": "https://openstax.org/books/principles-economics-3e/pages/9-introduction-to-a-single-firm-market",
        "accessedAt": "2027-01-02"
      }
    ],
    "review": {
      "status": "pending_human_review",
      "reviewerRole": "economics_subject_matter_reviewer_required",
      "reviewedAt": null
    },
    "relatedConceptIds": [
      "supply-demand",
      "incentives",
      "macroeconomics",
      "game-theory"
    ]
  }),

]);
