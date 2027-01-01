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

## Concepts sans leçon — inventaire recalculé depuis les graphes

> Source recalculée depuis les graphes et le catalogue actuels de la branche. 63 leçons uniques couvrent 63 concepts ; 54 concepts restent sans leçon. Leçons en attente de revue humaine ne sont pas comptées comme validées.

### Mathématiques — 6 à couvrir

1. `geometry` — Géométrie et raisonnement — foundation — prérequis : aucun
2. `similarity` — Thalès et similitude — intermediate — prérequis : `geometry`, `fractions`
3. `trigonometry` — Trigonométrie — advanced — prérequis : `similarity`, `functions`
4. `statistics` — Statistiques descriptives — beginner — prérequis : `fractions`
5. `probability` — Probabilités — intermediate — prérequis : `fractions`, `statistics`
6. `proof` — Démonstration et logique mathématique — advanced — prérequis : `equations`, `geometry`

### Informatique — 7 à couvrir

1. `vrm-power-regulation` — Modules de régulation de tension (VRM) — advanced — prérequis : `motherboard-chipset`
2. `memory-storage` — Mémoire et stockage — intermediate — prérequis : `computer-architecture`
3. `gpu-architecture` — Architecture GPU — advanced — prérequis : `computer-architecture`
4. `power-cooling` — Alimentation et refroidissement — advanced — prérequis : `cpu-architecture`, `gpu-architecture`, `vrm-power-regulation`
5. `firmware-bios-uefi` — Firmware et BIOS/UEFI — advanced — prérequis : `computer-architecture`, `motherboard-chipset`
6. `interfaces-expansion-buses` — Interfaces et bus d’extension — intermediate — prérequis : `motherboard-chipset`
7. `hardware-compatibility-diagnostics` — Compatibilité et diagnostic matériel — expert — prérequis : `cpu-architecture`, `motherboard-chipset`, `vrm-power-regulation`, `memory-storage`, `gpu-architecture`, `power-cooling`, `firmware-bios-uefi`, `interfaces-expansion-buses`

### Physique-Chimie — 5 à couvrir

1. `energy` — Énergie et conservation — intermediate — prérequis : `forces`
2. `atoms` — Atomes et molécules — beginner — prérequis : `matter`
3. `reactions` — Transformations chimiques — intermediate — prérequis : `atoms`
4. `electricity` — Circuits et grandeurs électriques — intermediate — prérequis : `measurement`
5. `modeling` — Modélisation et incertitudes — advanced — prérequis : `energy`, `reactions`, `electricity`

### Histoire-Géographie — 3 à couvrir

1. `historiography` — Interprétations et historiographie — advanced — prérequis : `causality`
2. `territories` — Territoires et dynamiques spatiales — intermediate — prérequis : `maps`
3. `globalization` — Mondialisation et interdépendances — advanced — prérequis : `territories`, `causality`

### Anglais A — 3 à couvrir

1. `listening` — Compréhension orale — beginner — prérequis : `english-sounds`, `core-vocabulary`
2. `reading` — Compréhension écrite et inférences — intermediate — prérequis : `sentence-structure`
3. `argumentation` — Argumentation et expression nuancée — advanced — prérequis : `verb-systems`, `reading`

### Espagnol — 3 à couvrir

1. `past-tenses` — Passés et récit — intermediate — prérequis : `present-tense`
2. `subjunctive` — Subjonctif et nuances — advanced — prérequis : `past-tenses`
3. `oral-expression` — Interaction et expression orale — intermediate — prérequis : `spanish-sounds`, `present-tense`

### Civics — 2 à couvrir

1. `public-policy` — Politiques publiques et intérêt général — advanced — prérequis : `law`, `democracy`
2. `deliberation` — Débat, argumentation et délibération — advanced — prérequis : `citizenship`, `democracy`

### Économie — 4 à couvrir

1. `firms-markets` — Entreprises et structures de marché — intermediate — prérequis : `supply-demand`
2. `macroeconomics` — Production, croissance et inflation — advanced — prérequis : `supply-demand`
3. `game-theory` — Stratégie et théorie des jeux — advanced — prérequis : `incentives`, `firms-markets`
4. `causal-analysis` — Données et raisonnement causal — research — prérequis : `macroeconomics`

### Geopolitics & IR — 3 à couvrir

1. `conflict-cooperation` — Conflits, alliances et coopération — intermediate — prérequis : `power`
2. `international-law` — Droit et institutions internationales — advanced — prérequis : `actors`
3. `strategic-analysis` — Scénarios et analyse stratégique — research — prérequis : `conflict-cooperation`, `international-law`

### HG Anglais — 3 à couvrir

1. `geographical-processes-en` — Territories and spatial dynamics — intermediate — prérequis : `maps-en`
2. `historical-causality-en` — Historical causality and change — intermediate — prérequis : `historical-sources-en`
3. `hg-argument-en` — Evidence-based academic argument — advanced — prérequis : `geographical-processes-en`, `historical-causality-en`

### Maths Anglais — 2 à couvrir

1. `math-en-functions` — Functions, graphs and modeling — intermediate — prérequis : `math-en-algebra`
2. `math-en-proof` — Proof and mathematical argument — advanced — prérequis : `math-en-functions`

### Arts plastiques — 3 à couvrir

1. `visual-experiment` — Expérimentation et intention artistique — intermediate — prérequis : `elements-design`, `materials-techniques`
2. `art-history` — Contextes et références artistiques — advanced — prérequis : `visual-observation`
3. `critical-review` — Analyse critique et démarche de création — advanced — prérequis : `visual-experiment`, `art-history`

### Musique — 3 à couvrir

1. `notation` — Notation et lecture musicale — intermediate — prérequis : `rhythm`, `pitch`
2. `composition` — Composition et arrangement — advanced — prérequis : `harmony`, `notation`
3. `improvisation` — Improvisation et interprétation — advanced — prérequis : `harmony`, `rhythm`

### SVT — 3 à couvrir

1. `human-physiology` — Fonctions et régulations du corps — intermediate — prérequis : `cell-biology`
2. `earth-systems` — Système Terre et dynamique géologique — intermediate — prérequis : `scientific-method`
3. `experimental-biology` — Expériences, données et interprétation — advanced — prérequis : `genetics`, `ecosystems`, `human-physiology`

### Technologie — 2 à couvrir

1. `control` — Commande, capteurs et automatisation — advanced — prérequis : `systems`
2. `verification` — Tests, fiabilité et amélioration — advanced — prérequis : `prototyping`, `control`

### Voltaire — 2 à couvrir

1. `syntax` — Syntaxe et construction de la phrase — intermediate — prérequis : `grammar`, `conjugation`
2. `writing` — Rédaction, argumentation et révision — advanced — prérequis : `syntax`, `semantics`
