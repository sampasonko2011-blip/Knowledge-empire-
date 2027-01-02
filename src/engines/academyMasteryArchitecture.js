import { getHumanMasteryLinksForAcademy } from './humanMasteryAcademyLinks.js';
import { getMasteryLadder } from './masteryTreeEngine.js';

const applications = {
'systems-thinking':[['physique-chimie','Modéliser un système physique et ses interactions.'],['svt','Relier organismes, populations et environnement.'],['economie','Analyser les interactions entre acteurs économiques.'],['technologie','Décomposer un système technique et ses interfaces.'],['geopolitics-ir','Étudier les interdépendances internationales.']],
'evidence-literacy':[['histoire-geographie','Confronter des sources historiques et géographiques.'],['svt','Interpréter des résultats expérimentaux et leurs limites.'],['economie','Évaluer données et inférences causales.'],['civics','Justifier une analyse par des textes pertinents.'],['geopolitics-ir','Trianguler des sources internationales.'],['voltaire','Soutenir une interprétation par des indices textuels.']],
'quantitative-reasoning':[['mathematiques','Résoudre et démontrer un problème quantitatif.'],['maths-anglais','Expliquer un modèle mathématique en anglais.'],['physique-chimie','Relier grandeurs, équations et observations.'],['economie','Interpréter un modèle de marché et ses données.'],['musique','Analyser pulsation, durée et structure rythmique.']],
'causal-reasoning':[['svt','Interpréter une expérience et isoler des variables.'],['economie','Discuter une relation causale dans des données.'],['histoire-geographie','Hiérarchiser facteurs et déclencheurs historiques.'],['physique-chimie','Relier variables et effets expérimentaux.'],['geopolitics-ir','Construire plusieurs scénarios causaux.']],
'abstraction-modeling':[['mathematiques','Formaliser un problème et justifier une démonstration.'],['informatique','Modéliser architecture et flux matériels.'],['physique-chimie','Construire un modèle et délimiter son domaine.'],['technologie','Traduire un besoin en fonctions et contraintes.'],['economie','Formaliser un choix sous contraintes.']],
'argumentation':[['voltaire','Construire un texte argumentatif cohérent.'],['anglais-a','Defend a claim with evidence and counterarguments.'],['civics','Délibérer sur une question civique.'],['geopolitics-ir','Défendre une analyse stratégique nuancée.'],['histoire-geographie','Rédiger une explication historique sourcée.']],
'problem-solving':[['mathematiques','Résoudre un problème non routinier.'],['informatique','Diagnostiquer une panne matérielle à partir d’indices.'],['technologie','Prototyper une solution sous contraintes.'],['economie','Comparer des décisions et leurs coûts.'],['arts-plastiques','Résoudre un problème de composition.']],
'creative-thinking':[['arts-plastiques','Développer plusieurs pistes de création.'],['musique','Composer ou improviser sous contraintes.'],['technologie','Imaginer plusieurs prototypes.'],['anglais-a','Produire plusieurs formulations adaptées.'],['economie','Concevoir et critiquer des modèles de valeur.']],
'metacognition':[['mathematiques','Expliquer une stratégie et vérifier une solution.'],['anglais-a','Analyser ses erreurs de compréhension.'],['svt','Distinguer observation, interprétation et incertitude.'],['histoire-geographie','Réviser une interprétation après confrontation.'],['technologie','Documenter essais, erreurs et décisions.']],
'transfer':[['maths-anglais','Expliquer une structure mathématique dans deux contextes linguistiques.'],['physique-chimie','Réutiliser un modèle dans une expérience nouvelle.'],['economie','Transposer un modèle de décision et discuter ses limites.'],['geopolitics-ir','Appliquer une grille à un cas inédit.'],['arts-plastiques','Réutiliser un principe dans un autre médium.'],['informatique','Transférer une méthode de diagnostic matériel.']]
};
const names = {
'systems-thinking':['Pensée systémique','Identifier composants, relations, rétroactions, contraintes et effets indirects.',['causal_system_model','novel_system_prediction','model_revision']],
'evidence-literacy':['Culture de la preuve','Évaluer provenance, qualité, limites, incertitude et portée des éléments disponibles.',['source_critique','claim_evidence_argument','uncertainty_statement']],
'quantitative-reasoning':['Raisonnement quantitatif','Construire, calculer, interpréter et critiquer des représentations quantitatives.',['model_construction','calculation_with_units','interpretation_and_critique']],
'causal-reasoning':['Raisonnement causal','Distinguer corrélation, mécanisme, facteur confondant, cause et conséquence.',['causal_diagram','alternative_explanation','counterfactual_test']],
'abstraction-modeling':['Abstraction et modélisation','Passer du concret à une structure, expliciter les hypothèses et tester le modèle.',['formal_model','assumption_audit','model_transfer']],
'argumentation':['Argumentation structurée','Formuler une thèse, articuler raisons et preuves, traiter objections et nuancer.',['structured_argument','counterargument_response','oral_defence']],
'problem-solving':['Résolution de problèmes','Définir le problème, générer des stratégies, tester, corriger et justifier.',['novel_problem_solution','strategy_comparison','debugging_or_iteration_log']],
'creative-thinking':['Pensée créative','Explorer des possibilités, combiner des idées et produire des solutions originales pertinentes.',['divergent_idea_set','original_artifact','constraint_based_revision']],
'metacognition':['Métacognition et autorégulation','Planifier, surveiller sa compréhension, détecter ses erreurs et ajuster ses stratégies.',['prediction_vs_result','error_analysis','strategy_revision']],
'transfer':['Transfert et flexibilité','Reconnaître une structure commune et mobiliser un savoir dans une situation nouvelle.',['unseen_context_application','analogy_with_limits','independent_transfer']]
};
const ladder = () => getMasteryLadder().map(x=>x.id);
export function buildAcademyMasteryArchitecture({academies=[],knowledgeGraphs={},lessons=[],domains=[]}={}) {
 if(!Array.isArray(academies)||!academies.length||!knowledgeGraphs||typeof knowledgeGraphs!=='object'||!Array.isArray(lessons)||!Array.isArray(domains)) return {status:'invalid_input',academies:[],coverage:{totalConcepts:0,authoredLessons:0,uncoveredConcepts:0}};
 const domainIds=new Set(domains.map(x=>x.id)), seen=new Set(); let totalConcepts=0,authoredLessons=0;
 const output=[];
 for(const academy of academies){
  if(!academy?.id||seen.has(academy.id)) return {status:'invalid_input',academies:[],coverage:{totalConcepts:0,authoredLessons:0,uncoveredConcepts:0}};
  seen.add(academy.id);
  const graph=Object.values(knowledgeGraphs).find(x=>x?.subjectId===academy.id);
  if(!graph||!Array.isArray(graph.concepts)||!graph.concepts.length) return {status:'invalid_input',academies:[],coverage:{totalConcepts:0,authoredLessons:0,uncoveredConcepts:0}};
  const ids=new Set(graph.concepts.map(x=>x.id));
  if(ids.size!==graph.concepts.length||graph.concepts.some(x=>!x?.id||!x.title||!Array.isArray(x.prerequisites)||x.prerequisites.some(p=>!ids.has(p)))) return {status:'invalid_input',academies:[],coverage:{totalConcepts:0,authoredLessons:0,uncoveredConcepts:0}};
  const links=getHumanMasteryLinksForAcademy(academy.id);
  if(!links.length||links.some(x=>!domainIds.has(x.domainId))) return {status:'invalid_input',academies:[],coverage:{totalConcepts:0,authoredLessons:0,uncoveredConcepts:0}};
  const fieldLinks=links.flatMap(x=>x.fieldIds.map(fieldId=>({domainId:x.domainId,fieldId})));
  const conceptList=graph.concepts.map((concept,index)=>{
   const lesson=lessons.find(x=>x.subjectId===academy.id&&x.conceptId===concept.id);
   totalConcepts++; if(lesson) authoredLessons++;
   return {conceptId:concept.id,title:concept.title,level:concept.level??'unspecified',domain:concept.domain??'Discipline-specific',prerequisites:[...concept.prerequisites],sequence:index+1,lessonStatus:lesson?'authored':'not_authored',lessonId:lesson?.id??null,humanMasteryFieldLinks:fieldLinks.map(x=>({...x}))};
  });
  output.push({academyId:academy.id,academyName:academy.name,description:academy.description,identity:'discipline_exclusive',concepts:conceptList,pathway:[{id:'foundations',title:'Fondations et langage disciplinaire',prerequisites:[]},{id:'core-competence',title:'Concepts centraux et méthodes',prerequisites:['foundations']},{id:'advanced-reasoning',title:'Raisonnement disciplinaire avancé',prerequisites:['core-competence']},{id:'integration-creation',title:'Intégration, critique et création',prerequisites:['advanced-reasoning']},{id:'independent-frontier',title:'Capacité indépendante et exploration des frontières',prerequisites:['integration-creation']}],masteryStages:ladder(),qualificationBoundary:links.some(x=>['medicine-health','veterinary-one-health','law-governance'].includes(x.domainId))?'educational_pathway_not_professional_qualification':'educational_pathway_only'});
 }
 return {status:'available',version:'academy-exclusive-mastery-v1',academies:output,coverage:{totalConcepts,authoredLessons,uncoveredConcepts:totalConcepts-authoredLessons}};
}
export function buildTransversalMasteryMap({academies=[],knowledgeGraphs={}}={}) {
 if(!Array.isArray(academies)||!academies.length||!knowledgeGraphs||typeof knowledgeGraphs!=='object') return {status:'invalid_input',skills:[]};
 const ids=new Set(academies.map(x=>x.id));
 const skills=Object.entries(applications).map(([id,rows])=>({id,name:names[id][0],description:names[id][1],academyApplications:rows.filter(([academyId])=>ids.has(academyId)).map(([academyId,task])=>({academyId,task})),evidenceTypes:[...names[id][2]],masteryAuthority:'independent_evidence_only',canonicalStages:ladder()}));
 return {status:skills.some(x=>x.academyApplications.length<3)?'incomplete_mapping':'available',version:'transversal-mastery-v1',description:'A shared competency layer connects disciplines without replacing or merging their exclusive mastery trees.',skills};
}
