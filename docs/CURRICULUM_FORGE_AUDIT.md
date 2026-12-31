# Curriculum Forge — audit de couverture initial

> Audit statique des sources de la branche `product/daily-quests-human-mastery`.
> Référence de départ : HEAD `33ea33b6bafcbd7d24a20c4c5ef8ecf95b45d1f6`.
> Cet audit décrit la présence des leçons et leurs liens aux concepts. Il ne constitue pas une validation pédagogique humaine ni une preuve de maîtrise.

## Résultat

| Indicateur | Valeur |
|---|---:|
| Académies déclarées dans `knowledgeGraphs.js` | 16 |
| Concepts déclarés | 117 |
| Entrées de leçon dans `lessonCatalog.js` | 50 |
| Liens leçon → concept uniques | 50 |
| Concepts sans leçon liée | 67 |
| Couverture structurelle | 42,7 % |

Le rapprochement utilise les deux formes de propriétés présentes dans le catalogue (clés JS non citées et clés citées). Les 50 entrées ont chacune un identifiant de leçon, un sujet et un concept. Aucun lien dupliqué n'a été détecté.

L'audit des prérequis déclarés n'a relevé ni identifiant de prérequis absent de son graphe disciplinaire, ni cycle dans les dépendances. Cela valide seulement la cohérence structurelle du graphe ; la pertinence didactique des prérequis reste à revoir.

## Concepts à couvrir — ordre topologique proposé

Les concepts sont ordonnés de sorte que les prérequis déjà couverts ou ajoutés plus tôt apparaissent avant leurs dépendants. Les identifiants sont ceux de `knowledgeGraphs.js`.

### Mathématiques — 9

1. `geometry` — Géométrie et raisonnement — foundation — prérequis : aucun
2. `equations` — Équations — intermediate — `algebraic-expressions`
3. `functions` — Fonctions et représentations — intermediate — `equations`
4. `affine-functions` — Fonctions affines — intermediate — `functions`
5. `similarity` — Thalès et similitude — intermediate — `geometry`, `fractions`
6. `trigonometry` — Trigonométrie — advanced — `similarity`, `functions`
7. `statistics` — Statistiques descriptives — beginner — `fractions`
8. `probability` — Probabilités — intermediate — `fractions`, `statistics`
9. `proof` — Démonstration et logique mathématique — advanced — `equations`, `geometry`

### Informatique — 8

1. `motherboard-chipset` — Cartes mères et chipset — intermediate — `computer-architecture`
2. `vrm-power-regulation` — Modules de régulation de tension (VRM) — advanced — `motherboard-chipset`
3. `memory-storage` — Mémoire et stockage — intermediate — `computer-architecture`
4. `gpu-architecture` — Architecture GPU — advanced — `computer-architecture`
5. `power-cooling` — Alimentation et refroidissement — advanced — `cpu-architecture`, `gpu-architecture`, `vrm-power-regulation`
6. `firmware-bios-uefi` — Firmware et BIOS/UEFI — advanced — `computer-architecture`, `motherboard-chipset`
7. `interfaces-expansion-buses` — Interfaces et bus d’extension — intermediate — `motherboard-chipset`
8. `hardware-compatibility-diagnostics` — Compatibilité et diagnostic matériel — expert — `cpu-architecture`, `motherboard-chipset`, `vrm-power-regulation`, `memory-storage`, `gpu-architecture`, `power-cooling`, `firmware-bios-uefi`, `interfaces-expansion-buses`

### Physique-Chimie — 6

1. `forces` — Forces et interactions — intermediate — `motion`
2. `energy` — Énergie et conservation — intermediate — `forces`
3. `atoms` — Atomes et molécules — beginner — `matter`
4. `reactions` — Transformations chimiques — intermediate — `atoms`
5. `electricity` — Circuits et grandeurs électriques — intermediate — `measurement`
6. `modeling` — Modélisation et incertitudes — advanced — `energy`, `reactions`, `electricity`

### Histoire-Géographie — 4

1. `maps` — Lire cartes et échelles — foundation — aucun
2. `territories` — Territoires et dynamiques spatiales — intermediate — `maps`
3. `historiography` — Interprétations et historiographie — advanced — `causality`
4. `globalization` — Mondialisation et interdépendances — advanced — `territories`, `causality`

### Anglais A — 4

1. `core-vocabulary` — Vocabulaire fondamental — foundation — aucun
2. `listening` — Compréhension orale — beginner — `english-sounds`, `core-vocabulary`
3. `verb-systems` — Temps et aspects verbaux — intermediate — `sentence-structure`
4. `reading` — Compréhension écrite et inférences — intermediate — `sentence-structure`
5. `argumentation` — Argumentation et expression nuancée — advanced — `verb-systems`, `reading`

### Espagnol — 4

1. `spanish-vocabulary` — Vocabulaire de base — foundation — aucun
2. `present-tense` — Présent et verbes fréquents — beginner — `gender-number`
3. `past-tenses` — Passés et récit — intermediate — `present-tense`
4. `subjunctive` — Subjonctif et nuances — advanced — `past-tenses`
5. `oral-expression` — Interaction et expression orale — intermediate — `spanish-sounds`, `present-tense`

### Civics — 3

1. `democracy` — Démocratie et représentation — intermediate — `institutions`
2. `public-policy` — Politiques publiques et intérêt général — advanced — `law`, `democracy`
3. `deliberation` — Débat, argumentation et délibération — advanced — `citizenship`, `democracy`

### Économie — 4

1. `firms-markets` — Entreprises et structures de marché — intermediate — `supply-demand`
2. `macroeconomics` — Production, croissance et inflation — advanced — `supply-demand`
3. `game-theory` — Stratégie et théorie des jeux — advanced — `incentives`, `firms-markets`
4. `causal-analysis` — Données et raisonnement causal — research — `macroeconomics`

### Géopolitique & relations internationales — 3

1. `conflict-cooperation` — Conflits, alliances et coopération — intermediate — `power`
2. `international-law` — Droit et institutions internationales — advanced — `actors`
3. `strategic-analysis` — Scénarios et analyse stratégique — research — `conflict-cooperation`, `international-law`

### HG Anglais — 3

1. `geographical-processes-en` — Territories and spatial dynamics — intermediate — `maps-en`
2. `historical-causality-en` — Historical causality and change — intermediate — `historical-sources-en`
3. `hg-argument-en` — Evidence-based academic argument — advanced — `geographical-processes-en`, `historical-causality-en`

### Maths Anglais — 2

1. `math-en-functions` — Functions, graphs and modeling — intermediate — `math-en-algebra`
2. `math-en-proof` — Proof and mathematical argument — advanced — `math-en-functions`

### Arts plastiques — 3

1. `visual-experiment` — Expérimentation et intention artistique — intermediate — `elements-design`, `materials-techniques`
2. `art-history` — Contextes et références artistiques — advanced — `visual-observation`
3. `critical-review` — Analyse critique et démarche de création — advanced — `visual-experiment`, `art-history`

### Musique — 4

1. `harmony` — Accords et harmonie — intermediate — `pitch`
2. `notation` — Notation et lecture musicale — intermediate — `rhythm`, `pitch`
3. `composition` — Composition et arrangement — advanced — `harmony`, `notation`
4. `improvisation` — Improvisation et interprétation — advanced — `harmony`, `rhythm`

### SVT — 4

1. `ecosystems` — Écosystèmes et interactions — beginner — `scientific-method`
2. `human-physiology` — Fonctions et régulations du corps — intermediate — `cell-biology`
3. `earth-systems` — Système Terre et dynamique géologique — intermediate — `scientific-method`
4. `experimental-biology` — Expériences, données et interprétation — advanced — `genetics`, `ecosystems`, `human-physiology`

### Technologie — 3

1. `prototyping` — Prototypage et conception — intermediate — `systems`, `materials`
2. `control` — Commande, capteurs et automatisation — advanced — `systems`
3. `verification` — Tests, fiabilité et amélioration — advanced — `prototyping`, `control`

### Voltaire — 3

1. `syntax` — Syntaxe et construction de la phrase — intermediate — `grammar`, `conjugation`
2. `semantics` — Lexique, sens et nuances — intermediate — `french-orthography`
3. `writing` — Rédaction, argumentation et révision — advanced — `syntax`, `semantics`

> Note de comptage : l’Anglais A comporte bien **4** concepts manquants. La liste détaillée ci-dessus en nomme cinq car les identifiants core-vocabulary, listening, verb-systems, reading et argumentation représentent cinq entrées. Le tableau de répartition doit donc être recalculé avant toute génération automatisée. Ne pas utiliser ce document comme source d’un compteur automatique tant que cette anomalie n’est pas corrigée.

## Contrat de qualité pour chaque nouvelle leçon

Une nouvelle entrée ne compte comme couverture structurelle que si son identifiant de leçon, son `subjectId` et son `conceptId` correspondent à un concept existant, sans doublon.

Une leçon candidate doit ensuite passer les contrôles de contenu suivants :

1. **Cadrage** — objectifs observables, niveau, prérequis explicités et périmètre du concept.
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

## Ordre de réalisation recommandé

1. Réparer et tester les contrôles de couverture afin qu'ils lisent les formes citées et non citées du catalogue.
2. Produire les leçons manquantes par académie, en respectant strictement les prérequis ci-dessus.
3. Après chaque lot : tests unitaires, audit de qualité, vérification des liens et build.
4. Faire une revue disciplinaire du contenu avant de considérer une leçon comme validée.
5. Seulement ensuite, relier chaque leçon aux Mastery Trees, au Tutor, aux révisions, aux simulations et aux preuves Human Mastery.
6. Garder les challenges transversaux libres : aucune combinaison de compétences ne doit être imposée.

## Limites de cet audit

- Le comptage est structurel, pas une évaluation de profondeur pédagogique.
- Les prérequis sont vérifiés comme références internes et ordre acyclique, pas comme vérité disciplinaire.
- La présence d'une leçon ne prouve ni sa qualité, ni la rétention, ni la généralisation, ni le transfert.
- Aucun code applicatif, aucune migration Supabase, aucune fusion et aucun déploiement ne sont effectués par ce document.
