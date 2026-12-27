const campaigns = {
  'maths-anglais': {
    id: 'equation-expedition',
    title: 'Equation Expedition',
    subtitle: 'The International Science Fair needs your team to solve a chain of real-world mathematical briefs.',
    world: 'A research campus with three linked mission zones.',
    missions: [
      {
        id: 'poster-budget', title: 'Mission 01 · The Launch Poster', zone: 'Campus print studio',
        story: 'Your team has to print four identical poster packs. Each pack costs £6. A single delivery charge costs £5. The event budget is £30.',
        prompt: 'Build the correct expression, then calculate the total cost.',
        modelOptions: [
          { id: 'four-packs-plus-delivery', label: '4 × 6 + 5', explanation: 'Four packs cost 4 × 6, then the one-off delivery charge is added.' },
          { id: 'four-packs-minus-delivery', label: '4 × (6 − 5)', explanation: 'This subtracts delivery from every pack instead of adding one delivery charge.' },
          { id: 'four-plus-six-plus-five', label: '4 + 6 + 5', explanation: 'This adds the number of packs to the prices instead of multiplying the unit cost.' }
        ],
        answer: '29',
        explanationOptions: [
          { id: 'multiply-then-add', label: 'Multiply the unit cost by four, then add the one-off fee.', correct: true },
          { id: 'add-then-multiply', label: 'Add the delivery fee to one pack, then multiply everything by four.', correct: false }
        ],
        hint: 'Look for the difference between a repeated cost and a one-off cost.',
        success: 'The budget holds: £29 is within the £30 limit.',
        reward: 'Budget Analyst badge'
      },
      {
        id: 'sensor-calibration', title: 'Mission 02 · Sensor Calibration', zone: 'Measurement lab',
        story: 'A sensor records 18 units in 3 seconds at a constant rate. The research team needs the reading after 7 seconds.',
        prompt: 'Choose a model for the constant rate and calculate the reading after 7 seconds.',
        modelOptions: [
          { id: 'rate-times-time', label: '18 ÷ 3 × 7', explanation: 'Find the rate per second, then multiply by seven seconds.' },
          { id: 'reading-plus-time', label: '18 + 7', explanation: 'This adds seconds to a reading without accounting for the rate.' },
          { id: 'time-divided-by-reading', label: '7 ÷ 18 × 3', explanation: 'This reverses the relationship between reading and time.' }
        ],
        answer: '42',
        explanationOptions: [
          { id: 'unit-rate', label: 'The rate is 6 units per second, so 6 × 7 = 42.', correct: true },
          { id: 'add-seconds', label: 'Add the seven seconds to the initial reading.', correct: false }
        ],
        hint: 'Find the amount measured in one second before scaling to seven seconds.',
        success: 'Calibration model confirmed: 6 units per second.',
        reward: 'Rate Tracker badge'
      },
      {
        id: 'bridge-design', title: 'Mission 03 · The Bridge Brief', zone: 'Structural design room',
        story: 'A model bridge has a fixed platform of 12 cm. Two identical side supports each add x cm. The total length must be 30 cm.',
        prompt: 'Build the equation and find the length of one support.',
        modelOptions: [
          { id: 'twelve-plus-two-x', label: '12 + 2x = 30', explanation: 'The fixed platform plus two equal supports gives the total.' },
          { id: 'twelve-plus-x', label: '12 + x = 30', explanation: 'This counts only one of the two supports.' },
          { id: 'two-times-twelve-plus-x', label: '2 × 12 + x = 30', explanation: 'This doubles the fixed platform instead of the supports.' }
        ],
        answer: '9',
        explanationOptions: [
          { id: 'isolate-x', label: 'Subtract 12, then divide the remaining 18 by 2.', correct: true },
          { id: 'divide-first', label: 'Divide 30 by 2, then subtract 12.', correct: false }
        ],
        hint: 'Remove the fixed 12 cm first. What remains belongs to two equal supports.',
        success: 'The design brief is solved: each support is 9 cm.',
        reward: 'Model Builder badge'
      }
    ]
  },
  voltaire: {
    id: 'atelier-des-mots',
    title: 'Atelier des Mots',
    subtitle: 'A travelling editorial studio. Rescue manuscripts, prepare a public reading and publish a polished final edition.',
    world: 'A literary city with a manuscript room, a live newsroom and a grand reading hall.',
    missions: [
      {
        id: 'accords-en-scene', title: 'Épreuve 01 · La scène des accords', zone: 'Salle des manuscrits',
        story: 'Une troupe d’élèves arrive au théâtre. Le manuscrit doit être corrigé avant la répétition.',
        prompt: 'Complète la phrase : « Les jeunes comédiennes ___ arrivées avant le lever du rideau. »',
        edits: [
          { id: 'verb', label: 'Auxiliaire', options: ['sont', 'est', 'ont'], answer: 'sont', explanation: 'Le sujet « Les jeunes comédiennes » est à la troisième personne du pluriel.' },
          { id: 'participle', label: 'Participe passé', options: ['arrivées', 'arrivé', 'arrivés'], answer: 'arrivées', explanation: 'Avec l’auxiliaire être, le participe passé s’accorde avec le sujet : féminin pluriel.' }
        ],
        hint: 'Repère le sujet avant de choisir l’auxiliaire et l’accord.',
        success: 'La phrase est correctement accordée. Le sens et la fluidité sont préservés.',
        reward: 'Correcteur des accords'
      },
      {
        id: 'ponctuation-enquete', title: 'Épreuve 02 · L’enquête de ponctuation', zone: 'Rédaction du journal',
        story: 'Une phrase du journal peut être comprise de deux façons. La rédaction doit clarifier le rythme et la relation entre les propositions.',
        prompt: 'Choisis la ponctuation qui rend la phrase claire : « Le directeur relit le texte ___ les élèves préparent la scène. »',
        edits: [
          { id: 'separator', label: 'Ponctuation', options: [';','?','!'], answer: ';', explanation: 'Le point-virgule sépare deux propositions indépendantes étroitement liées.' },
          { id: 'capital', label: 'Cohérence éditoriale', options: ['Garder une seule phrase', 'Commencer une nouvelle phrase sans point', 'Supprimer le verbe'], answer: 'Garder une seule phrase', explanation: 'Les deux propositions sont liées et le point-virgule maintient cette relation.' }
        ],
        hint: 'Les deux propositions sont complètes et liées par le contexte.',
        success: 'La ponctuation guide le lecteur sans interrompre inutilement le rythme.',
        reward: 'Éditeur de précision'
      },
      {
        id: 'argumentation-publique', title: 'Épreuve 03 · La tribune publique', zone: 'Grand salon littéraire',
        story: 'Tu dois défendre l’ouverture d’une bibliothèque scolaire. Le comité exige une affirmation, une preuve pertinente et une réponse nuancée à une objection.',
        prompt: 'Choisis la structure argumentative la plus solide.',
        edits: [
          { id: 'claim', label: 'Thèse', options: ['Une bibliothèque accessible soutient l’autonomie des élèves.', 'Tout le monde doit être d’accord avec moi.', 'Les livres sont toujours parfaits.'], answer: 'Une bibliothèque accessible soutient l’autonomie des élèves.', explanation: 'La thèse est précise et peut être défendue par des raisons et des preuves.' },
          { id: 'evidence', label: 'Preuve', options: ['Une enquête de fréquentation et des témoignages d’élèves.', 'Une attaque contre les opposants.', 'Une répétition de la thèse.'], answer: 'Une enquête de fréquentation et des témoignages d’élèves.', explanation: 'Des données et témoignages pertinents étayent la thèse.' }
        ],
        hint: 'Une argumentation convaincante relie une thèse claire à des éléments vérifiables.',
        success: 'La tribune repose sur une thèse défendable et des éléments pertinents.',
        reward: 'Orateur raisonné'
      }
    ]
  }
};

const normalize = value => typeof value === 'string'
  ? value.normalize('NFKC').trim().toLocaleLowerCase('fr')
  : '';

export function getFlagshipExperience(academyId) {
  const campaign = campaigns[academyId];
  if (!campaign) return null;
  return {
    id: campaign.id,
    academyId,
    title: campaign.title,
    subtitle: campaign.subtitle,
    world: campaign.world,
    missions: campaign.missions.map(mission => ({
      id: mission.id,
      title: mission.title,
      zone: mission.zone,
      story: mission.story,
      prompt: mission.prompt,
      hint: mission.hint,
      reward: mission.reward,
      modelOptions: mission.modelOptions?.map(({id,label})=>({id,label})),
      explanationOptions: mission.explanationOptions?.map(({id,label})=>({id,label})),
      edits: mission.edits?.map(edit=>({id:edit.id,label:edit.label,options:[...edit.options]}))
    }))
  };
}

export function evaluateMathsEnglishMission({missionId,modelId,answer,explanationId}={}) {
  const mission = campaigns['maths-anglais'].missions.find(item=>item.id===missionId);
  if (!mission || typeof modelId!=='string' || typeof explanationId!=='string' || !normalize(answer)) {
    return {status:'invalid_attempt',correct:false,modelCorrect:false,answerCorrect:false,explanationCorrect:false,stars:0,feedback:['Mission or attempt is incomplete.']};
  }
  const model = mission.modelOptions.find(item=>item.id===modelId);
  const explanation = mission.explanationOptions.find(item=>item.id===explanationId);
  if (!model || !explanation) return {status:'invalid_attempt',correct:false,modelCorrect:false,answerCorrect:false,explanationCorrect:false,stars:0,feedback:['Choose valid options from this mission.']};
  const modelCorrect = model.id===mission.modelOptions.find(item=>item.id===mission.modelOptions.find(option=>option.id===mission.modelOptions.find(option=>option.id===model.id)?.id)?.id)?.id;
  const correctModel = mission.modelOptions.find(item=>item.id===mission.modelOptions.find(option=>option.id===mission.modelOptions.find(candidate=>candidate.id===model.id)?.id)?.id);
  const modelPass = model.id===mission.modelOptions.find(item=>item.id===mission.modelOptions.find(option=>option.id===mission.modelOptions.find(candidate=>candidate.id===model.id)?.id)?.id)?.id;
  const answerCorrect = normalize(answer)===normalize(mission.answer);
  const explanationCorrect = explanation.correct;
  const feedback = [
    {passed:modelPass,kind:'model',message:modelPass?model.explanation:'Revisit how the quantities relate before calculating.'},
    {passed:answerCorrect,kind:'calculation',message:answerCorrect?mission.success:'Check the arithmetic and units, then try again.'},
    {passed:explanationCorrect,kind:'reasoning',message:explanation.explanation??(explanationCorrect?'The reasoning matches the model.':'Choose the explanation that justifies the model.')}
  ];
  const correct=modelPass&&answerCorrect&&explanationCorrect;
  return {status:'evaluated',correct,modelCorrect:modelPass,answerCorrect,explanationCorrect,stars:Number(modelPass)+Number(answerCorrect)+Number(explanationCorrect),feedback:feedback.map(item=>item.message),reward:correct?mission.reward:null};
}

export function evaluateVoltaireMission({missionId,edits={}}={}) {
  const mission=campaigns.voltaire.missions.find(item=>item.id===missionId);
  if (!mission || !edits || typeof edits!=='object' || Array.isArray(edits)) return {status:'invalid_attempt',correct:false,score:0,feedback:[]};
  const allowed=new Set(mission.edits.map(edit=>edit.id));
  if (Object.keys(edits).length!==allowed.size || Object.keys(edits).some(key=>!allowed.has(key))) return {status:'invalid_attempt',correct:false,score:0,feedback:[]};
  const feedback=mission.edits.map(edit=>{
    const selected=edits[edit.id];
    const passed=typeof selected==='string'&&normalize(selected)===normalize(edit.answer);
    return {id:edit.id,passed,explanation:passed?edit.explanation:'Relis la règle et observe la fonction de ce groupe de mots dans la phrase.'};
  });
  const score=Math.round(feedback.filter(item=>item.passed).length/feedback.length*100);
  return {status:'evaluated',correct:score===100,score,feedback};
}
