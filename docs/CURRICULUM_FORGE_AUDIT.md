# Curriculum Forge — audit de couverture corrigé

> Audit statique recalculé depuis `knowledgeGraphs.js`, `lessonCatalog.js` et `academies.js` sur la branche `product/daily-quests-human-mastery`.
> Commit de référence : `1d8f65bd5b44b0e12918eb89dd5884018746b500` (CI #1456 et #1457 validées).
> Ce rapport mesure la présence et le rattachement des leçons, pas leur validation pédagogique humaine ni la maîtrise de l'apprenant.

## Résultat consolidé

| Indicateur | Valeur |
|---|---:|
| Académies | 16 |
| Concepts dans les graphes | 117 |
| Entrées `lesson({...})` du catalogue | 56 |
| Entrées avec identifiant, sujet et concept | 56 |
| Liens académie-concept uniques | 56 |
| Concepts sans leçon liée | 61 |
| Couverture structurelle | 47.9 % |

**Clarification du comptage :** les 56 entrées utilisent deux syntaxes JavaScript pour les clés d'objet : propriétés non citées et propriétés citées (par exemple `id:` et `"id":`). L'audit inclut les deux formes. Les 56 entrées ont chacune un `id`, un `subjectId` et un `conceptId`, et chaque liaison pointe vers un concept existant. Aucun doublon de liaison ni rattachement orphelin n'a été détecté.

| Académie | Concepts | Reliés à une leçon | À couvrir |
|---|---:|---:|---:|
| Mathématiques | 14 | 8 | 6 |
| Informatique | 11 | 4 | 7 |
| Physique-Chimie | 9 | 4 | 5 |
| Histoire-Géographie | 7 | 4 | 3 |
| Anglais A | 7 | 3 | 4 |
| Espagnol | 7 | 3 | 4 |
| Civics | 6 | 3 | 3 |
| Économie | 7 | 3 | 4 |
| Geopolitics & IR | 6 | 3 | 3 |
| HG Anglais | 6 | 3 | 3 |
| Maths Anglais | 5 | 3 | 2 |
| Arts plastiques | 6 | 3 | 3 |
| Musique | 7 | 3 | 4 |
| SVT | 7 | 3 | 4 |
| Technologie | 6 | 3 | 3 |
| Voltaire | 6 | 3 | 3 |
| **Total** | **117** | **52** | **65** |

Le moteur applicatif `getCurriculumCoverage` applique également les validations d'identité, d'académie inconnue, de concept inconnu et de doublon. L'audit documentaire doit rester aligné sur ce contrat.

## Règle de couverture multi-académies

Chaque académie doit conserver au minimum deux leçons structurées, et aucune leçon ne peut être comptée sans son couple `subjectId` + `conceptId` valide. Le test `curriculumCoverageEngine.test.js` applique désormais ce plancher à chacune des 16 académies ; une couverture globale en hausse ne suffit pas si une matière est laissée à zéro ou à une seule leçon.

**Stratégie de la prochaine tranche :** une leçon par académie en rotation équilibrée, en respectant les prérequis de chaque graphe. La première vague traite des concepts de mathématiques, informatique, physique-chimie et histoire-géographie ; les vagues suivantes parcourent anglais A, espagnol, civics, économie, géopolitique, HG anglais, maths anglais, arts plastiques, musique, SVT, technologie et Voltaire. Les priorités seront réordonnées si un prérequis n'est pas satisfait. Les 16 académies restent obligatoires dans le suivi jusqu'à couverture des 117 concepts.

## Concepts sans leçon — ordre de développement proposé

Les éléments ci-dessous sont triés topologiquement à l'intérieur de chaque académie : un concept dont les prérequis ne sont pas déjà couverts ou ajoutés apparaît après eux. Les niveaux et les prérequis reprennent les données du graphe ; ils ne sont pas une validation de leur pertinence disciplinaire.

### Mathématiques — 7 à couvrir

1. `affine-functions` — Fonctions affines — intermediate — prérequis : `functions`
2. `geometry` — Géométrie et raisonnement — foundation — prérequis : aucun
3. `similarity` — Thalès et similitude — intermediate — prérequis : `geometry`, `fractions`
4. `trigonometry` — Trigonométrie — advanced — prérequis : `similarity`, `functions`
5. `statistics` — Statistiques descriptives — beginner — prérequis : `fractions`
6. `probability` — Probabilités — intermediate — prérequis : `fractions`, `statistics`
7. `proof` — Démonstration et logique mathématique — advanced — prérequis : `equations`, `geometry`

**Ajout récent :** `math-functions-v1` couvre `mathematiques:functions`, après `equations`. Elle inclut les domaines, images, antécédents, représentations, limites des inférences à partir de données finies et tâches de transfert. Relecture humaine en attente ; aucune maîtrise n'est attribuée.

### Informatique — 8 à couvrir

1. `motherboard-chipset` — Cartes mères et chipset — intermediate — prérequis : `computer-architecture`
2. `vrm-power-regulation` — Modules de régulation de tension (VRM) — advanced — prérequis : `motherboard-chipset`
3. `memory-storage` — Mémoire et stockage — intermediate — prérequis : `computer-architecture`
4. `gpu-architecture` — Architecture GPU — advanced — prérequis : `computer-architecture`
5. `power-cooling` — Alimentation et refroidissement — advanced — prérequis : `cpu-architecture`, `gpu-architecture`, `vrm-power-regulation`
6. `firmware-bios-uefi` — Firmware et BIOS/UEFI — advanced — prérequis : `computer-architecture`, `motherboard-chipset`
7. `interfaces-expansion-buses` — Interfaces et bus d’extension — intermediate — prérequis : `motherboard-chipset`
8. `hardware-compatibility-diagnostics` — Compatibilité et diagnostic matériel — expert — prérequis : `cpu-architecture`, `motherboard-chipset`, `vrm-power-regulation`, `memory-storage`, `gpu-architecture`, `power-cooling`, `firmware-bios-uefi`, `interfaces-expansion-buses`

### Physique-Chimie — 6 à couvrir

1. `forces` — Forces et interactions — intermediate — prérequis : `motion`
2. `energy` — Énergie et conservation — intermediate — prérequis : `forces`
3. `atoms` — Atomes et molécules — beginner — prérequis : `matter`
4. `reactions` — Transformations chimiques — intermediate — prérequis : `atoms`
5. `electricity` — Circuits et grandeurs électriques — intermediate — prérequis : `measurement`
6. `modeling` — Modélisation et incertitudes — advanced — prérequis : `energy`, `reactions`, `electricity`

### Histoire-Géographie — 4 à couvrir

1. `historiography` — Interprétations et historiographie — advanced — prérequis : `causality`
2. `maps` — Lire cartes et échelles — foundation — prérequis : aucun
3. `territories` — Territoires et dynamiques spatiales — intermediate — prérequis : `maps`
4. `globalization` — Mondialisation et interdépendances — advanced — prérequis : `territories`, `causality`

### Anglais A — 4 à couvrir

1. `verb-systems` — Temps et aspects verbaux — intermediate — prérequis : `sentence-structure`
2. `listening` — Compréhension orale — beginner — prérequis : `english-sounds`, `core-vocabulary`
3. `reading` — Compréhension écrite et inférences — intermediate — prérequis : `sentence-structure`
4. `argumentation` — Argumentation et expression nuancée — advanced — prérequis : `verb-systems`, `reading`

### Espagnol — 4 à couvrir

1. `present-tense` — Présent et verbes fréquents — beginner — prérequis : `gender-number`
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

### Musique — 4 à couvrir

1. `harmony` — Accords et harmonie — intermediate — prérequis : `pitch`
2. `notation` — Notation et lecture musicale — intermediate — prérequis : `rhythm`, `pitch`
3. `composition` — Composition et arrangement — advanced — prérequis : `harmony`, `notation`
4. `improvisation` — Improvisation et interprétation — advanced — prérequis : `harmony`, `rhythm`

### SVT — 4 à couvrir

1. `ecosystems` — Écosystèmes et interactions — beginner — prérequis : `scientific-method`
2. `human-physiology` — Fonctions et régulations du corps — intermediate — prérequis : `cell-biology`
3. `earth-systems` — Système Terre et dynamique géologique — intermediate — prérequis : `scientific-method`
4. `experimental-biology` — Expériences, données et interprétation — advanced — prérequis : `genetics`, `ecosystems`, `human-physiology`

### Technologie — 3 à couvrir

1. `prototyping` — Prototypage et conception — intermediate — prérequis : `systems`, `materials`
2. `control` — Commande, capteurs et automatisation — advanced — prérequis : `systems`
3. `verification` — Tests, fiabilité et amélioration — advanced — prérequis : `prototyping`, `control`

### Voltaire — 3 à couvrir

1. `syntax` — Syntaxe et construction de la phrase — intermediate — prérequis : `grammar`, `conjugation`
2. `semantics` — Lexique, sens et nuances — intermediate — prérequis : `french-orthography`
3. `writing` — Rédaction, argumentation et révision — advanced — prérequis : `syntax`, `semantics`

## Dernière leçon ajoutée — Mathématiques / Équations

- Identifiant : `maths-equations-v1`.
- Concept relié : `mathematiques:equations` ; prérequis déclaré : `algebraic-expressions`.
- Contenu : quatre objectifs, quatre exemples travaillés, quatre contrôles formatifs, erreurs fréquentes, récupération active, révision espacée, tâches de transfert et questions métacognitives.
- Sources OpenStax référencées dans la leçon.
- **Relecture humaine : en attente.** Le moteur laisse `masteryDecision: 'not_assessed'` et `evidenceBoundary: 'lesson_checks_are_formative_only'`.

## Contrat de qualité pour chaque nouvelle leçon

Une entrée ne compte comme couverture structurelle que si son `id`, son `subjectId` et son `conceptId` correspondent à un concept existant, sans doublon.

Une leçon candidate doit ensuite passer les contrôles suivants :

1. **Cadrage** — objectifs observables, niveau, prérequis explicites et périmètre du concept.
2. **Explication** — définition précise, progression du simple au complexe, mécanisme ou raisonnement expliqué, vocabulaire défini.
3. **Modèles** — au moins deux exemples travaillés avec étapes justifiées ; représentation visuelle ou modèle adapté quand il apporte une vraie valeur.
4. **Pratique** — questions de compréhension, exercices gradués, correction expliquée et feedback sur le raisonnement.
5. **Transfert** — problème inédit ou contexte différent, sans simple reproduction de l'exemple.
6. **Erreurs** — confusions fréquentes, diagnostic de leur origine et stratégie de correction.
7. **Révision** — éléments récupérables en mémoire, rappel différé et liens explicites avec les prérequis.
8. **Sources** — références adaptées au domaine, traçables et vérifiables ; aucune citation inventée.
9. **Human Mastery** — concevoir des preuves distinctes pour Execution → Generalization → Transfer → Stress. Une leçon ou un quiz formatif seul ne valide aucune gate.
10. **Frontière de preuve** — conserver `masteryDecision: 'not_assessed'` tant qu'un évaluateur et une politique de preuve appropriés n'ont pas établi le niveau.

Les exigences spécifiques à la discipline priment sur un gabarit uniforme. Pour les langues : compréhension, production, interaction et précision. Pour les sciences : modèles, mesures, variables, données et incertitudes. Pour les arts : intention, expérimentation, réalisation et critique argumentée. Pour l'informatique : architecture matérielle et diagnostic, sans détourner l'académie vers un cursus de programmation.

## Ordre d'exécution

1. Ajouter des tests de couverture qui vérifient les 16 graphes, les 117 concepts, les 51 liens actuels, l'absence de doublons et les 66 éléments non couverts.
2. Développer les leçons manquantes par académie, dans l'ordre des prérequis.
3. Après chaque lot : tests unitaires, audit de qualité, vérification des liens et build.
4. Faire une revue disciplinaire réelle avant de considérer une leçon comme validée.
5. Relier ensuite les leçons aux Mastery Trees, au Tutor, aux révisions, aux simulations et aux preuves Human Mastery.
6. Garder les challenges transversaux libres : aucune combinaison de compétences ne doit être imposée.

## Limites

- Le comptage est structurel, pas une évaluation de profondeur pédagogique. La leçon `maths-equations-v1` est incluse dans les 51 liens, mais reste en attente de relecture humaine.
- Les prérequis sont repris du graphe ; leur exactitude pédagogique reste à revoir.
- La présence d'une leçon ne prouve ni sa qualité, ni la rétention, ni la généralisation, ni le transfert.
- Aucune migration Supabase, fusion ou publication n'est effectuée par ce document.
