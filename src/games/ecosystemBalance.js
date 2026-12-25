const SCENARIOS = Object.freeze([
  Object.freeze({
    id:'predator-decline',title:'A decline in foxes',disturbance:'predator_pressure',
    context:'A fictional woodland survey records a sharp decline in foxes. Predict how grass and rabbit populations may respond over several seasons.',
    dataNotice:'Fictional, stylized teaching model; not a real ecosystem forecast.',
    baseline:{grass:100,rabbits:35,foxes:12,capacity:120,growth:.30},
    outcome:{grass:100,rabbits:35,foxes:2,capacity:120,growth:.30},
    causalLink:'fewer_foxes_more_rabbits_less_grass',
    explanation:'With fewer foxes, predation pressure on rabbits falls. More rabbits can increase grazing pressure on grass. The effects are linked, but the model simplifies migration, disease, weather and other food sources.'
  }),
  Object.freeze({
    id:'habitat-fragmentation',title:'Habitat fragmentation',disturbance:'habitat_capacity',
    context:'A fictional woodland is divided by new infrastructure. Available habitat and plant-supporting space decline, while the initial animal populations remain unchanged.',
    dataNotice:'Fictional, stylized teaching model; not a real ecosystem forecast.',
    baseline:{grass:100,rabbits:35,foxes:12,capacity:120,growth:.30},
    outcome:{grass:100,rabbits:35,foxes:12,capacity:65,growth:.30},
    causalLink:'less_habitat_less_grass_fewer_rabbits',
    explanation:'A lower habitat capacity limits the grass resource. Reduced plant availability can then constrain herbivore populations. This simplified model does not represent the many ways real species adapt or move.'
  }),
  Object.freeze({
    id:'drought-cycle',title:'A drier season',disturbance:'plant_growth',
    context:'Rainfall is lower in a fictional reserve. Plant growth slows while the initial animal populations and other model conditions remain the same.',
    dataNotice:'Fictional, stylized teaching model; not a real ecosystem forecast.',
    baseline:{grass:100,rabbits:35,foxes:12,capacity:120,growth:.30},
    outcome:{grass:100,rabbits:35,foxes:12,capacity:120,growth:.15},
    causalLink:'slower_plant_growth_less_grass_resource_pressure',
    explanation:'Slower plant growth reduces the resource available to herbivores. Population responses may lag behind environmental change; a short time series cannot establish a universal rule.'
  })
]);
const clamp=(value,min=0,max=200)=>Math.max(min,Math.min(max,value));
function runModel(initial,years){
 let {grass,rabbits,foxes}=initial;
 const rows=[{year:0,grass,rabbits,foxes}];
 for(let year=1;year<=years;year++){
  const grazing=.1*grass*rabbits/(grass+20);
  const predation=.12*rabbits*foxes/(rabbits+20);
  const nextGrass=grass+initial.growth*grass*(1-grass/initial.capacity)-grazing;
  const nextRabbits=rabbits+.8*grazing-.04*rabbits-predation;
  const nextFoxes=foxes+1.5*predation-.08*foxes;
  grass=clamp(nextGrass);rabbits=clamp(nextRabbits);foxes=clamp(nextFoxes);
  rows.push({year,grass,rabbits,foxes});
 }
 return rows.map(row=>Object.freeze(Object.fromEntries(Object.entries(row).map(([key,value])=>[key,Number(value.toFixed(3))]))));
}
const trend=(baseline,outcome,key)=>{
 const delta=outcome[outcome.length-1][key]-baseline[baseline.length-1][key];
 const tolerance=.1;
 return delta>tolerance?'up':delta< -tolerance?'down':'unchanged';
};
export function listEcosystemScenarios(){
 return SCENARIOS.map(({id,title,disturbance,dataNotice})=>({id,title,disturbance,dataNotice}));
}
export function simulateEcosystem({scenarioId,years=8}={}){
 const scenario=SCENARIOS.find(item=>item.id===scenarioId);
 if(!scenario)return Object.freeze({status:'unavailable',errors:['unknown_ecosystem_scenario']});
 if(!Number.isInteger(years)||years<1||years>20)return Object.freeze({status:'invalid_input',errors:['years_must_be_integer_between_1_and_20']});
 const baseline=runModel(scenario.baseline,years),outcome=runModel(scenario.outcome,years);
 const last=Object.fromEntries(['grass','rabbits','foxes'].map(key=>[key,outcome.at(-1)[key]]));
 const trends=Object.fromEntries(['grass','rabbits','foxes'].map(key=>[key,trend(baseline,outcome,key)]));
 return Object.freeze({
  status:'ready',scenarioId,disturbance:scenario.disturbance,years,
  baseline:Object.freeze(baseline),outcome:Object.freeze(outcome),trends:Object.freeze(trends),
  finalPopulation:Object.freeze(last),causalLink:scenario.causalLink,
  explanation:scenario.explanation,dataNotice:scenario.dataNotice,
  assumptions:Object.freeze(['Three simplified populations: grass, rabbits and foxes.','Deterministic yearly steps with fixed parameters.','Migration, disease, seasonal variation and other species are omitted.'])
 });
}
export function evaluateEcosystemPrediction({scenarioId,predicted,causalLink}={}){
 const scenario=SCENARIOS.find(item=>item.id===scenarioId);
 const allowed=new Set(['up','down','unchanged']);
 if(!scenario||!predicted||!['grass','rabbits','foxes'].every(key=>allowed.has(predicted[key])))
  return Object.freeze({status:'invalid_input',errors:Object.freeze(['known_scenario_and_three_population_predictions_required'])});
 const simulation=simulateEcosystem({scenarioId});
 const feedback=[];
 for(const species of ['grass','rabbits','foxes']){
  if(predicted[species]!==simulation.trends[species]){
   const expected=simulation.trends[species];
   feedback.push(Object.freeze({species,expected,explanation:species==='grass'
    ?'Recheck the resource balance: plant growth and grazing both affect the grass population.'
    :species==='rabbits'
     ?'Compare food availability with predation pressure. Herbivores respond to both resources and predators.'
     :'Predator populations depend on prey availability and their own population change over time.'}));
  }
 }
 const causalCorrect=causalLink===scenario.causalLink;
 return Object.freeze({
  status:'evaluated',scenarioId,score:Math.round((3-feedback.length)/3*100),
  expected:simulation.trends,predicted:Object.freeze({...predicted}),feedback:Object.freeze(feedback),
  causalReasoning:Object.freeze({status:causalCorrect?'supported':'needs_review',feedback:causalCorrect
   ?'Your causal chain matches the relationships represented in this simplified model. Real ecosystems may contain additional pathways and feedback loops.'
   :scenario.disturbance==='predator_pressure'
    ?'Start with the fox population: fewer predators reduce pressure on rabbits, which can increase grazing on grass.'
    :scenario.disturbance==='habitat_capacity'
     ?'Start with the habitat limit: lower plant-supporting capacity constrains grass resources and can put pressure on rabbits.'
     :'Start with plant growth: slower grass recovery reduces the food resource available to rabbits.'}),
  explanation:scenario.explanation,dataNotice:scenario.dataNotice,
  masteryDecision:'not_assessed',learningEvidence:'practice_only'
 });
}
