# Curriculum Forge — audit de couverture recalculé

> Source : `src/data/knowledgeGraphs.js`, `src/data/lessonCatalog.js` sur `product/daily-quests-human-mastery`.
> Comptage structurel uniquement : une leçon liée ne constitue ni validation disciplinaire humaine, ni preuve d'apprentissage, ni maîtrise.

## Résultat consolidé

| Indicateur | Valeur |
|---|---:|
| Académies | 16 |
| Concepts dans les graphes | 117 |
| Leçons structurées avec ID, académie et concept | 63 |
| Concepts sans leçon liée | 54 |
| Couverture structurelle | 53.8 % |
| Doublons de liens académie-concept | 0 |
| Liens orphelins (concept absent du graphe) | 0 |

| Académie | Concepts | Leçons liées | À couvrir |
|---|---:|---:|---:|
| Mathématiques | 14 | 8 | 6 |
| Informatique | 11 | 4 | 7 |
| Physique-Chimie | 9 | 4 | 5 |
| Histoire-Géographie | 7 | 4 | 3 |
| Anglais A | 7 | 4 | 3 |
| Espagnol | 7 | 4 | 3 |
| Civics | 6 | 4 | 2 |
| Économie | 7 | 3 | 4 |
| Geopolitics & IR | 6 | 3 | 3 |
| HG Anglais | 6 | 3 | 3 |
| Maths Anglais | 5 | 3 | 2 |
| Arts plastiques | 6 | 3 | 3 |
| Musique | 7 | 4 | 3 |
| SVT | 7 | 4 | 3 |
| Technologie | 6 | 4 | 2 |
| Voltaire | 6 | 4 | 2 |
| **Total** | **117** | **63** | **54** |

## Concepts sans leçon — liste recalculée depuis les graphes

> Comptage mis à jour après la quatrième tranche : 63 liens uniques sur 117 concepts ; 54 concepts restent sans leçon. La liste ci-dessous est conservée comme inventaire de travail et doit être relue contre le graphe à chaque tranche.

### Mathématiques — 6 à couvrir

1. `geometry` — Géométrie et raisonnement — foundation — prérequis : aucun
2. `similarity` — Thalès et similitude — intermediate — prérequis : `geometry`, `fractions`
3. `trigonometry` — Trigonométrie — advanced — prérequis : `similarity`, `functions`
4. `statistics` — Statistiques descriptives — beginner — prérequis : `fractions`
5. `probability` — Probabilités — intermediate — prérequis : `fractions`, `statistics`
6. `proof` — Démonstration et logique mathématique — advanced — prérequis : `equations`, `geometry`

### Informatique — 8 à couvrir

1. `computer-architecture` — Architecture des ordinateurs — beginner — prérequis : `digital-basics`
2. `vrm-power-regulation` — Modules de régulation de tension (VRM) — advanced — prérequis : `motherboard-chipset`
3. `memory-storage` — Mémoire et stockage — intermediate — prérequis : `computer-architecture`
4. `gpu-architecture` — Architecture GPU — advanced — prérequis : `computer-architecture`
5. `power-cooling` — Alimentation et refroidissement — advanced — prérequis : `cpu-architecture`, `gpu-architecture`, `vrm-power-regulation`
6. `firmware-bios-uefi` — Firmware et BIOS/UEFI — advanced — prérequis : `computer-architecture`, `motherboard-chipset`
7. `interfaces-expansion-buses` — Interfaces et bus d’extension — intermediate — prérequis : `motherboard-chipset`
8. `hardware-compatibility-diagnostics` — Compatibilité et diagnostic matériel — expert — prérequis : `cpu-architecture`, `motherboard-chipset`, `vrm-power-regulation`, `memory-storage`, `gpu-architecture`, `power-cooling`, `firmware-bios-uefi`, `interfaces-expansion-buses`

### Physique-Chimie — 6 à couvrir

1. `matter` — États et propriétés de la matière — foundation — prérequis : aucun
2. `energy` — Énergie et conservation — intermediate — prérequis : `forces`
3. `atoms` — Atomes et molécules — beginner — prérequis : `matter`
4. `reactions` — Transformations chimiques — intermediate — prérequis : `atoms`
5. `electricity` — Circuits et grandeurs électriques — intermediate — prérequis : `measurement`
6. `modeling` — Modélisation et incertitudes — advanced — prérequis : `energy`, `reactions`, `electricity`

### Histoire-Géographie — 4 à couvrir

1. `chronology` — Chronologie et périodisation — foundation — prérequis : `sources`
2. `historiography` — Interprétations et historiographie — advanced — prérequis : `causality`
3. `territories` — Territoires et dynamiques spatiales — intermediate — prérequis : `maps`
4. `globalization` — Mondialisation et interdépendances — advanced — prérequis : `territories`, `causality`

### Anglais A — 4 à couvrir

1. `core-vocabulary` — Vocabulaire fondamental — foundation — prérequis : aucun
2. `listening` — Compréhension orale — beginner — prérequis : `english-sounds`, `core-vocabulary`
3. `reading` — Compréhension écrite et inférences — intermediate — prérequis : `sentence-structure`
4. `argumentation` — Argumentation et expression nuancée — advanced — prérequis : `verb-systems`, `reading`

### Espagnol — 4 à couvrir

1. `spanish-vocabulary` — Vocabulaire de base — foundation — prérequis : aucun
2. `past-tenses` — Passés et récit — intermediate — prérequis : `present-tense`
3. `subjunctive` — Subjonctif et nuances — advanced — prérequis : `past-tenses`
4. `oral-expression` — Interaction et expression orale — intermediate — prérequis : `spanish-sounds`, `present-tense`

### Civics — 3 à couvrir

1. `democracy` — Démocratie et représentation — intermediate — prérequis : `institutions`
2. `public-policy` — Politiques publiques et intérêt général — advanced — prérequis : `law`, `democracy`
3. `deliberation` — Débat, argumentation et délibération — advanced — prérequis : `citizenship`, `democracy`

### Économie — 4 à couvrir

1. `firms-markets` — Entreprises et structures de marché — intermediate — prérequis : `supply-demand`
2. `macroeconomics` — Production, croissance et inflation — advanced — prérequis : `supply-demand`
3. `game-theory` — Stratégie et théorie des jeux — advanced — prérequis : `incentives`, `firms-markets`
4. `causal-analysis` — Données et raisonnement causal — research — prérequis : `macroeconomics`

### Geopolitics & IR — 4 à couvrir

1. `actors` — États et acteurs non étatiques — beginner — prérequis : `geographic-foundations`
2. `conflict-cooperation` — Conflits, alliances et coopération — intermediate — prérequis : `power`
3. `international-law` — Droit et institutions internationales — advanced — prérequis : `actors`
4. `strategic-analysis` — Scénarios et analyse stratégique — research — prérequis : `conflict-cooperation`, `international-law`

### HG Anglais — 4 à couvrir

1. `maps-en` — Maps, scale and spatial description — beginner — prérequis : `hg-en-vocabulary`
2. `geographical-processes-en` — Territories and spatial dynamics — intermediate — prérequis : `maps-en`
3. `historical-causality-en` — Historical causality and change — intermediate — prérequis : `historical-sources-en`
4. `hg-argument-en` — Evidence-based academic argument — advanced — prérequis : `geographical-processes-en`, `historical-causality-en`

### Maths Anglais — 3 à couvrir

1. `math-en-numbers` — Numbers, fractions and ratios — foundation — prérequis : `math-en-language`
2. `math-en-functions` — Functions, graphs and modeling — intermediate — prérequis : `math-en-algebra`
3. `math-en-proof` — Proof and mathematical argument — advanced — prérequis : `math-en-functions`

### Arts plastiques — 4 à couvrir

1. `elements-design` — Ligne, forme, couleur et composition — beginner — prérequis : `visual-observation`
2. `visual-experiment` — Expérimentation et intention artistique — intermediate — prérequis : `elements-design`, `materials-techniques`
3. `art-history` — Contextes et références artistiques — advanced — prérequis : `visual-observation`
4. `critical-review` — Analyse critique et démarche de création — advanced — prérequis : `visual-experiment`, `art-history`

### Musique — 5 à couvrir

1. `rhythm` — Pulsation, rythme et mesure — beginner — prérequis : `active-listening`
2. `harmony` — Accords et harmonie — intermediate — prérequis : `pitch`
3. `notation` — Notation et lecture musicale — intermediate — prérequis : `rhythm`, `pitch`
4. `composition` — Composition et arrangement — advanced — prérequis : `harmony`, `notation`
5. `improvisation` — Improvisation et interprétation — advanced — prérequis : `harmony`, `rhythm`

### SVT — 5 à couvrir

1. `cell-biology` — Cellules et organisation du vivant — beginner — prérequis : `scientific-method`
2. `ecosystems` — Écosystèmes et interactions — beginner — prérequis : `scientific-method`
3. `human-physiology` — Fonctions et régulations du corps — intermediate — prérequis : `cell-biology`
4. `earth-systems` — Système Terre et dynamique géologique — intermediate — prérequis : `scientific-method`
5. `experimental-biology` — Expériences, données et interprétation — advanced — prérequis : `genetics`, `ecosystems`, `human-physiology`

### Technologie — 4 à couvrir

1. `systems` — Systèmes techniques et fonctions — beginner — prérequis : `design-problem`
2. `prototyping` — Prototypage et conception — intermediate — prérequis : `systems`, `materials`
3. `control` — Commande, capteurs et automatisation — advanced — prérequis : `systems`
4. `verification` — Tests, fiabilité et amélioration — advanced — prérequis : `prototyping`, `control`

### Voltaire — 4 à couvrir

1. `grammar` — Classes grammaticales et fonctions — beginner — prérequis : `french-orthography`
2. `syntax` — Syntaxe et construction de la phrase — intermediate — prérequis : `grammar`, `conjugation`
3. `semantics` — Lexique, sens et nuances — intermediate — prérequis : `french-orthography`
4. `writing` — Rédaction, argumentation et révision — advanced — prérequis : `syntax`, `semantics`

## Règles de couverture et de qualité

- Les 16 académies doivent rester présentes dans chaque audit ; chacune conserve au moins deux leçons structurées.
- Un lien n'est compté que si `subjectId` et `conceptId` correspondent à un concept existant de la bonne académie, sans doublon.
- Les leçons doivent respecter les prérequis du graphe ; la liste ci-dessus expose les prérequis déclarés sans prétendre les avoir validés par une revue disciplinaire.
- Chaque leçon complète doit comporter objectifs observables, explication approfondie, exemples résolus, contrôles formatifs avec feedback, erreurs fréquentes, récupération active, révisions espacées, transfert, questions métacognitives et sources vérifiables.
- Les exigences sont spécifiques à chaque matière : langues (compréhension, production, interaction), sciences (modèles, mesures, variables, données et incertitudes), arts (intention, expérimentation, réalisation, critique), informatique (architecture matérielle et diagnostic).
- Relecture humaine obligatoire avant validation disciplinaire ; conserver `masteryDecision: 'not_assessed'` et `evidenceBoundary: 'lesson_checks_are_formative_only'` tant qu'aucune preuve indépendante ne justifie autre chose.
- Human Mastery conserve ses quatre gates distinctes : Execution → Generalization → Transfer → Stress. Un quiz de leçon ne valide pas une gate.
- Les challenges transversaux restent libres : aucune combinaison de compétences imposée.

## État de la dernière tranche

La dernière vague a ajouté quatre leçons distinctes : `english-verb-systems-v1`, `spanish-present-tense-v1`, `civics-institutions-v1` et `economics-supply-demand-v1`. Elles attendent une revue humaine. Elles n'attribuent aucune maîtrise.

## Limites

- Cet audit mesure uniquement les liens statiques entre catalogue et graphes.
- Il ne mesure pas la profondeur réelle, la validité de chaque source, l'expérience utilisateur, la rétention, la généralisation, le transfert ou la résistance au stress.
- Les prérequis du graphe nécessitent une revue disciplinaire.
- Aucune migration Supabase, fusion ou publication n'est effectuée par ce document.
