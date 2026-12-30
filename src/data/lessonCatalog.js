const lesson = (input) => Object.freeze({
  ...input,
  objectives: Object.freeze([...input.objectives]),
  workedExamples: Object.freeze([...input.workedExamples]),
  checksForUnderstanding: Object.freeze([...input.checksForUnderstanding]),
  commonMistakes: Object.freeze([...input.commonMistakes]),
  relatedConceptIds: Object.freeze([...input.relatedConceptIds]),
  masteryDecision: 'not_assessed',
  evidenceBoundary: 'lesson_checks_are_formative_only'
});

export const lessons = Object.freeze([
  lesson({
    id: 'maths-numbers-and-operations-v1', subjectId: 'mathematiques', conceptId: 'numbers',
    title: 'Nombres et opérations : choisir le bon modèle',
    explanation: 'Un nombre représente une quantité, une position ou une mesure. Les opérations décrivent des transformations : additionner réunit des quantités, soustraire compare ou retire, multiplier répète une quantité ou met à l’échelle, et diviser partage ou mesure combien de groupes tiennent. Avant de calculer, identifie l’unité, la quantité connue et la question. L’ordre des opérations évite de changer le sens d’une expression : parenthèses, puissances, multiplications/divisions, puis additions/soustractions.',
    objectives: ['Associer une opération à une situation quantitative.', 'Respecter les priorités opératoires et vérifier une unité.'],
    workedExamples: [{ prompt: 'Une boîte contient 8 rangées de 6 cartes. Combien de cartes ?', solution: '8 × 6 = 48 cartes.', reasoning: 'Des groupes identiques indiquent une multiplication.' }],
    checksForUnderstanding: [{ prompt: 'Une somme de 24 unités est répartie équitablement entre 6 personnes. Quelle opération ?', expectedResponse: '24 ÷ 6 = 4 unités par personne.' }],
    commonMistakes: ['Additionner des groupes identiques au lieu de multiplier.', 'Oublier les parenthèses ou mélanger les unités.'],
    relatedConceptIds: ['fractions']
  }),
  lesson({
    id: 'informatics-digital-systems-v1', subjectId: 'informatique', conceptId: 'digital-basics',
    title: 'Systèmes numériques : bits, données et représentation',
    explanation: 'Un système numérique représente l’information avec des états discrets. Dans les circuits logiques usuels, un bit prend deux valeurs conventionnelles, 0 ou 1. Un octet regroupe huit bits. Les textes, images, sons et nombres sont encodés selon des conventions : une suite de bits n’a de sens que si l’on connaît son format, son encodage et son contexte. La taille d’un fichier mesure une quantité de données, tandis que le débit décrit une quantité transférée par unité de temps.',
    objectives: ['Distinguer bit, octet, fichier et débit.', 'Expliquer pourquoi un encodage est nécessaire pour interpréter des données.'],
    workedExamples: [{ prompt: 'Combien de bits dans 3 octets ?', solution: '3 × 8 = 24 bits.', reasoning: 'Un octet contient huit bits.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi la même suite binaire peut-elle représenter des informations différentes ?', expectedResponse: 'Parce que son interprétation dépend du format ou de l’encodage utilisé.' }],
    commonMistakes: ['Confondre capacité de stockage et vitesse de transfert.', 'Croire qu’une suite binaire se décode sans connaître son format.'],
    relatedConceptIds: ['computer-architecture']
  }),
  lesson({
    id: 'physics-measurement-v1', subjectId: 'physique-chimie', conceptId: 'measurement',
    title: 'Grandeurs, unités et mesures',
    explanation: 'Une grandeur physique est une propriété que l’on peut mesurer, comme une durée, une longueur ou une masse. Une mesure associe une valeur numérique à une unité. L’unité permet de comparer les résultats et de vérifier la cohérence d’un calcul. Le Système international fournit des unités de référence, par exemple le mètre, le kilogramme et la seconde. Une mesure expérimentale comporte une incertitude : il faut donc éviter d’annoncer une précision supérieure à celle permise par l’instrument et le protocole.',
    objectives: ['Identifier une grandeur et son unité SI.', 'Convertir une unité simple et discuter la précision d’une mesure.'],
    workedExamples: [{ prompt: 'Convertir 2,5 km en mètres.', solution: '2,5 km = 2 500 m.', reasoning: '1 km vaut 1 000 m ; on multiplie par 1 000.' }],
    checksForUnderstanding: [{ prompt: 'Une durée est mesurée à 12 s. Quelle est la grandeur et quelle est son unité ?', expectedResponse: 'La grandeur est la durée ; son unité est la seconde (s).' }],
    commonMistakes: ['Écrire une valeur sans unité.', 'Confondre exactitude, précision et nombre de décimales.'],
    relatedConceptIds: ['motion']
  }),
  lesson({
    id: 'history-source-criticism-v1', subjectId: 'histoire-geographie', conceptId: 'sources',
    title: 'Identifier et critiquer une source historique',
    explanation: 'Une source est une trace mobilisée pour répondre à une question historique ou géographique. Pour l’étudier, identifie sa nature, son auteur ou producteur, sa date, son lieu, son destinataire et son contexte. Distingue ce que le document affirme explicitement de ce que tu en infères. Une source peut être utile sans être neutre ni complète : confronte-la à d’autres documents, vérifie leur provenance et signale les incertitudes. Une critique rigoureuse évalue la portée du document au lieu de le déclarer simplement vrai ou faux.',
    objectives: ['Présenter une source avec ses métadonnées essentielles.', 'Distinguer observation, affirmation, inférence et limite.'],
    workedExamples: [{ prompt: 'Une affiche électorale datée est étudiée pour comprendre une campagne.', solution: 'Identifier l’organisation émettrice, la date, le public visé et le contexte politique.', reasoning: 'L’affiche renseigne sur un message de campagne, pas automatiquement sur l’opinion de toute la population.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi confronter une affiche à des résultats électoraux et à la presse de l’époque ?', expectedResponse: 'Pour trianguler les informations et mesurer ce que chaque source peut réellement établir.' }],
    commonMistakes: ['Confondre le point de vue de l’auteur avec un fait établi.', 'Ignorer la date, le destinataire ou le contexte.'],
    relatedConceptIds: ['chronology']
  }),
  lesson({
    id: 'english-phonology-v1', subjectId: 'anglais-a', conceptId: 'english-sounds',
    title: 'English sounds: hearing contrasts before spelling',
    explanation: 'English spelling does not map perfectly to pronunciation. A phoneme is a sound category that can distinguish meaning; a letter or letter group is a spelling choice. Listening practice should focus on contrasts, word stress and connected speech rather than assuming every written letter is pronounced. Use a reliable audio model, listen to a short segment, identify the stressed syllable, then repeat while keeping the target contrast clear. Accent variation is normal: the goal is intelligibility and flexible listening, not imitation of one single accent.',
    objectives: ['Distinguish a sound from its written representation.', 'Notice word stress and meaningful sound contrasts.'],
    workedExamples: [{ prompt: 'Compare the initial sounds in “ship” and “sheep”.', solution: 'The vowel sound differs; the spelling helps but does not fully explain the sound.', reasoning: 'Listening for the vowel contrast prevents guessing pronunciation from letters alone.' }],
    checksForUnderstanding: [{ prompt: 'Why should a learner listen to a word instead of relying only on its spelling ?', expectedResponse: 'Because English spelling is not a fully predictable pronunciation guide.' }],
    commonMistakes: ['Pronouncing every written letter.', 'Treating one accent as the only correct form.'],
    relatedConceptIds: ['core-vocabulary']
  }),
  lesson({
    id: 'spanish-pronunciation-v1', subjectId: 'espagnol', conceptId: 'spanish-sounds',
    title: 'Sons et prononciation espagnols',
    explanation: 'La prononciation espagnole repose sur des correspondances graphie-son souvent plus régulières que celles de l’anglais, mais plusieurs lettres changent de réalisation selon leur environnement et les variétés régionales. La lettre h est généralement muette ; la lettre j représente un son fricatif ; c et z varient notamment entre certaines régions d’Espagne et la plupart des variétés latino-américaines. L’accent tonique aide à identifier le rythme du mot. Pour progresser, écoute un modèle précis, repère les syllabes, puis compare ta production sans confondre variation régionale et erreur.',
    objectives: ['Repérer syllabes et accent tonique.', 'Identifier des variations de prononciation liées aux lettres c, z, j et h.'],
    workedExamples: [{ prompt: 'Observer “hola”, “jardín” et “cena”.', solution: 'Le h de hola est muet ; j de jardín est un son fricatif ; c de cena se prononce différemment selon les variétés.', reasoning: 'Le contexte orthographique et la variété linguistique guident la prononciation.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi faut-il préciser la variété régionale lorsqu’on décrit la prononciation de c devant e ?', expectedResponse: 'Parce que plusieurs réalisations régionales sont utilisées.' }],
    commonMistakes: ['Prononcer le h initial.', 'Présenter une variante régionale comme universelle.'],
    relatedConceptIds: ['spanish-vocabulary']
  }),
  lesson({
    id: 'civics-citizenship-v1', subjectId: 'civics', conceptId: 'citizenship',
    title: 'Citizenship, rights and responsibilities',
    explanation: 'Citizenship describes membership in a political community and the rights, responsibilities and forms of participation associated with it. Rights may be protected by a constitution, statutes and international commitments, but their scope and enforcement depend on the legal system. A careful civic analysis identifies the right involved, the institution responsible, the applicable rule and the available remedy. Participation includes voting where eligible, public debate, community action and holding institutions accountable. Rights and responsibilities should be discussed without assuming that every country uses the same institutions.',
    objectives: ['Distinguish a right, a responsibility and a civic participation mechanism.', 'Identify why jurisdiction and legal context matter.'],
    workedExamples: [{ prompt: 'A local resident asks for public information about a municipal service.', solution: 'Identify the relevant public body, the applicable access-to-information rule and the official request channel.', reasoning: 'The answer depends on the jurisdiction and the institution holding the information.' }],
    checksForUnderstanding: [{ prompt: 'Why is it unsafe to assume that the same public office handles every civic request in every country ?', expectedResponse: 'Institutional powers and legal procedures vary by jurisdiction.' }],
    commonMistakes: ['Treating a civic principle as identical to a specific legal entitlement everywhere.', 'Confusing personal opinion with the institution’s formal authority.'],
    relatedConceptIds: ['institutions']
  }),
  lesson({
    id: 'economics-scarcity-choice-v1', subjectId: 'economie', conceptId: 'scarcity',
    title: 'Rareté, besoins et choix économiques',
    explanation: 'La rareté signifie que les ressources disponibles ne suffisent pas à satisfaire simultanément tous les usages souhaités. Un choix implique donc un arbitrage. Le coût d’opportunité désigne la meilleure option à laquelle on renonce lorsqu’on choisit une autre possibilité. Il ne se réduit pas nécessairement à une dépense d’argent : il peut s’agir de temps, d’effort ou d’un autre usage des ressources. Pour analyser une décision, identifie les options réalistes, la contrainte, le bénéfice attendu et la meilleure alternative abandonnée.',
    objectives: ['Expliquer la rareté comme une contrainte de ressources.', 'Calculer ou décrire un coût d’opportunité simple.'],
    workedExamples: [{ prompt: 'Une personne dispose de deux heures : réviser ou participer à une activité. Elle choisit de réviser.', solution: 'Le coût d’opportunité est la meilleure activité à laquelle elle renonce pendant ces deux heures.', reasoning: 'Le coût d’opportunité compare le choix retenu à la meilleure alternative, pas à toutes les options additionnées.' }],
    checksForUnderstanding: [{ prompt: 'Si une entreprise utilise une salle pour stocker des produits au lieu de la louer, quel est le coût d’opportunité ?', expectedResponse: 'Le revenu net de location auquel elle renonce, si la location était la meilleure alternative réaliste.' }],
    commonMistakes: ['Confondre coût d’opportunité et somme de toutes les alternatives.', 'Supposer que la rareté signifie toujours pénurie absolue.'],
    relatedConceptIds: ['supply-demand']
  }),
  lesson({
    id: 'geopolitics-territory-scale-v1', subjectId: 'geopolitics-ir', conceptId: 'geographic-foundations',
    title: 'Territoires, ressources et échelles d’analyse',
    explanation: 'L’analyse géopolitique commence par situer les acteurs et les enjeux dans l’espace. Un territoire est un espace approprié, organisé ou revendiqué par des acteurs. Les ressources peuvent être naturelles, humaines, économiques, technologiques ou stratégiques. L’échelle d’analyse change les phénomènes observés : local, national, régional et mondial ne décrivent pas les mêmes mécanismes. Une bonne analyse relie localisation, accès, réseaux, frontières, dépendances et intérêts, tout en séparant faits vérifiés, interprétations et scénarios.',
    objectives: ['Décrire un territoire et les acteurs qui l’organisent.', 'Comparer les effets d’un enjeu à plusieurs échelles.'],
    workedExamples: [{ prompt: 'Étudier un port qui relie une ville, un pays et des routes maritimes internationales.', solution: 'Cartographier les accès locaux, les connexions nationales et les flux internationaux.', reasoning: 'Le même port est à la fois infrastructure urbaine, point logistique national et nœud d’un réseau mondial.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi une analyse locale d’un port ne suffit-elle pas à comprendre son importance stratégique ?', expectedResponse: 'Parce que ses réseaux, dépendances et effets peuvent s’étendre aux échelles nationales et internationales.' }],
    commonMistakes: ['Confondre territoire, État et frontière.', 'Passer d’une échelle à une autre sans justifier le lien.'],
    relatedConceptIds: ['actors']
  }),
  lesson({
    id: 'hg-english-vocabulary-v1', subjectId: 'hg-anglais', conceptId: 'hg-en-vocabulary',
    title: 'Geography and history vocabulary: describe before interpreting',
    explanation: 'Academic history and geography require precise vocabulary. A location tells where something is; a territory adds questions of control, use and representation. A border marks a limit, while a boundary can also be administrative or conceptual. In history, a source is evidence to examine, a period is a chosen way to organize time, and a cause is a factor that helps explain change. Build explanations by defining the term, locating the example and supporting the interpretation with evidence.',
    objectives: ['Use core history and geography terms precisely.', 'Separate description from interpretation in English.'],
    workedExamples: [{ prompt: 'Describe a river that forms part of an international border.', solution: '“The river marks part of the boundary between the two states.”', reasoning: 'The sentence names the feature and its political function without assuming the border is uncontested.' }],
    checksForUnderstanding: [{ prompt: 'What is the difference between a location and a territory ?', expectedResponse: 'A location identifies where; a territory also involves organization, use, control or claims.' }],
    commonMistakes: ['Using border, boundary and territory as exact synonyms.', 'Making an interpretation without evidence.'],
    relatedConceptIds: ['maps-en']
  }),
  lesson({
    id: 'maths-english-language-v1', subjectId: 'maths-anglais', conceptId: 'math-en-language',
    title: 'Mathematical language in English',
    explanation: 'Mathematical English connects everyday words to precise relationships. “Sum” refers to addition, “difference” to subtraction, “product” to multiplication and “quotient” to division. Phrases such as “at least”, “no more than”, “twice” and “the difference between” encode constraints or operations. Translate a sentence in two passes: identify quantities and units, then represent the relationship with symbols. Finally, read the symbolic expression back in words to check that the meaning has not changed.',
    objectives: ['Recognize common operation words in English.', 'Translate a short verbal relationship into a mathematical expression.'],
    workedExamples: [{ prompt: '“Twice a number increased by 5”.', solution: '2x + 5, under the usual reading that the number is doubled and then 5 is added.', reasoning: 'Define the unknown first, then translate each operation in order.' }],
    checksForUnderstanding: [{ prompt: 'Translate “the difference between x and 9” using the order stated.', expectedResponse: 'x - 9.' }],
    commonMistakes: ['Treating “less than” as if word order always matched subtraction order.', 'Writing symbols before identifying the quantities.'],
    relatedConceptIds: ['math-en-numbers']
  }),
  lesson({
    id: 'visual-observation-v1', subjectId: 'arts-plastiques', conceptId: 'visual-observation',
    title: 'Observer et décrire le langage visuel',
    explanation: 'L’observation visuelle consiste à décrire ce qui est effectivement présent avant d’interpréter l’intention de l’artiste. Repère les lignes, formes, couleurs, valeurs, textures, échelles, contrastes, rythmes et relations spatiales. Distingue une observation vérifiable — « la forme rouge est au premier plan » — d’une interprétation — « elle attire le regard ». Une analyse devient plus solide lorsqu’elle relie un choix plastique à un effet perceptible et envisage plusieurs lectures possibles.',
    objectives: ['Identifier des éléments plastiques observables.', 'Relier un choix de composition à un effet visuel argumenté.'],
    workedExamples: [{ prompt: 'Une affiche place un grand cercle clair au centre sur un fond sombre.', solution: 'Décrire le contraste de valeur, l’échelle et la position centrale ; expliquer qu’ils créent un point focal.', reasoning: 'L’interprétation est appuyée par des indices visibles.' }],
    checksForUnderstanding: [{ prompt: 'Quelle différence entre « cette image est triste » et « la palette est peu saturée et les formes sont isolées » ?', expectedResponse: 'La première est une interprétation ; la seconde décrit des indices observables.' }],
    commonMistakes: ['Décrire une émotion comme si elle était un fait universel.', 'Énumérer des éléments sans expliquer leur relation.'],
    relatedConceptIds: ['elements-design']
  }),
  lesson({
    id: 'music-active-listening-v1', subjectId: 'musique', conceptId: 'active-listening',
    title: 'Écoute active et paramètres du son',
    explanation: 'L’écoute active transforme une impression générale en observations organisées. On peut décrire la hauteur (grave ou aiguë), la durée, l’intensité, le timbre, le tempo, la texture et l’organisation des événements sonores. Le timbre aide à distinguer deux sources jouant une même hauteur ; l’intensité décrit le niveau sonore perçu, tandis que la hauteur concerne la fréquence fondamentale et ses composantes. Réécouter un court passage avec une question précise rend l’analyse plus fiable qu’une écoute vague.',
    objectives: ['Distinguer hauteur, intensité, durée et timbre.', 'Décrire un court extrait à partir d’indices auditifs.'],
    workedExamples: [{ prompt: 'Deux instruments jouent la même note mais restent reconnaissables.', solution: 'Ils peuvent différer par leur timbre, leur enveloppe et leur spectre.', reasoning: 'La hauteur seule ne suffit pas à décrire l’identité sonore.' }],
    checksForUnderstanding: [{ prompt: 'Un son devient plus fort sans changer de note : quel paramètre change ?', expectedResponse: 'L’intensité augmente ; la hauteur reste la même.' }],
    commonMistakes: ['Confondre aigu/grave avec fort/faible.', 'Identifier un instrument sans expliquer les indices auditifs.'],
    relatedConceptIds: ['rhythm']
  }),
  lesson({
    id: 'svt-scientific-method-v1', subjectId: 'svt', conceptId: 'scientific-method',
    title: 'Démarche scientifique : question, hypothèse et preuve',
    explanation: 'Une démarche scientifique transforme une question en enquête contrôlable. Formule une question précise, propose une hypothèse testable, identifie les variables, planifie une méthode, recueille des observations et analyse les résultats. Une donnée n’est pas automatiquement une preuve suffisante : il faut examiner la qualité de la mesure, les facteurs confondants, la taille de l’échantillon et les limites du protocole. Une conclusion doit répondre à la question sans dépasser ce que les résultats permettent d’affirmer.',
    objectives: ['Formuler une hypothèse testable.', 'Distinguer résultat, interprétation et limite méthodologique.'],
    workedExamples: [{ prompt: 'On cherche si la lumière influence la croissance de jeunes plantes.', solution: 'Comparer des groupes soumis à des conditions lumineuses définies tout en contrôlant l’eau, le sol et l’espèce.', reasoning: 'Contrôler les autres facteurs aide à isoler l’effet étudié.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi faut-il contrôler l’apport en eau dans cette expérience ?', expectedResponse: 'Parce que l’eau peut aussi influencer la croissance et brouiller l’interprétation de l’effet de la lumière.' }],
    commonMistakes: ['Confondre corrélation et causalité.', 'Généraliser au-delà des observations et du protocole.'],
    relatedConceptIds: ['cell-biology']
  }),
  lesson({
    id: 'technology-design-problem-v1', subjectId: 'technologie', conceptId: 'design-problem',
    title: 'Du besoin au cahier des charges',
    explanation: 'Un projet technologique commence par un besoin formulé du point de vue de l’utilisateur et du contexte. Le cahier des charges transforme ce besoin en fonctions attendues, contraintes, critères mesurables et conditions d’usage. Une solution n’est pas bonne simplement parce qu’elle fonctionne une fois : elle doit répondre aux critères, être sûre dans son contexte, rester compréhensible et pouvoir être testée. Distingue le besoin, la fonction de service, la contrainte et le choix de conception.',
    objectives: ['Transformer un besoin en critères testables.', 'Distinguer fonction de service, contrainte et solution technique.'],
    workedExamples: [{ prompt: 'Concevoir un support de livre pour un bureau partagé.', solution: 'Définir stabilité, dimensions compatibles, réglage, facilité de rangement et matériaux disponibles comme critères.', reasoning: 'Les critères permettent de comparer plusieurs solutions sans imposer d’emblée une forme précise.' }],
    checksForUnderstanding: [{ prompt: 'Pourquoi « construire un support en bois » n’est-il pas encore un besoin correctement formulé ?', expectedResponse: 'C’est déjà une solution technique ; il faut d’abord décrire l’usage et les exigences de l’utilisateur.' }],
    commonMistakes: ['Confondre le besoin avec une solution.', 'Choisir des critères vagues impossibles à vérifier.'],
    relatedConceptIds: ['systems']
  }),
  lesson({
    id: 'voltaire-french-orthography-v1', subjectId: 'voltaire', conceptId: 'french-orthography',
    title: 'Orthographe française : analyser avant d’accorder',
    explanation: 'L’orthographe française combine des formes lexicales mémorisées et des marques grammaticales qui rendent visibles les relations dans la phrase. Pour accorder un mot, identifie d’abord sa classe grammaticale et sa fonction, puis cherche le donneur d’accord pertinent : le nom pour le déterminant et l’adjectif, le sujet pour le verbe dans les cas usuels. Les marques finales sont parfois muettes à l’oral ; la relecture doit donc s’appuyer sur la structure syntaxique et non seulement sur le son.',
    objectives: ['Distinguer orthographe lexicale et marques d’accord.', 'Identifier le donneur d’accord dans une phrase simple.'],
    workedExamples: [{ prompt: '« Les grandes maisons brillent. »', solution: 'Les et grandes s’accordent avec maisons ; brillent s’accorde avec le sujet pluriel les maisons.', reasoning: 'On repère le noyau du groupe nominal puis le sujet du verbe.' }],
    checksForUnderstanding: [{ prompt: 'Dans « Les élèves attentifs écoutent », quel groupe commande l’accord du verbe ?', expectedResponse: 'Le sujet « Les élèves attentifs », dont le noyau est « élèves ».' }],
    commonMistakes: ['Accorder avec le mot le plus proche plutôt qu’avec le donneur.', 'Se fier uniquement à la prononciation pour écrire une marque muette.'],
    relatedConceptIds: ['grammar']
  })
]);
