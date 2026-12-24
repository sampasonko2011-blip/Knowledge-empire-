const SCENARIOS = Object.freeze([
  Object.freeze({
    id: 'station-directions',
    title: 'Encontrar la estación',
    setting: 'Estás en una plaza y necesitas llegar a la estación de tren. La persona a quien preguntas no conoce tu destino exacto.',
    communicativeGoal: 'Pedir y aclarar direcciones',
    hint: 'Prueba una pregunta cortés y prepárate para pedir una aclaración.',
    options: Object.freeze([
      Object.freeze({ id:'polite-directions', text:'Disculpe, ¿podría indicarme cómo llegar a la estación?', meaning:'met', grammar:'accurate', register:'appropriate', outcome:'success', nextTurn:'La persona señala la avenida y te pregunta si prefieres ir andando o en autobús.', feedback:'La petición es clara y cortés. «¿Podría indicarme…?» usa el condicional para suavizar la pregunta.' }),
      Object.freeze({ id:'direct-directions', text:'Oye, dime dónde está la estación.', meaning:'met', grammar:'accurate', register:'too_direct', outcome:'partial', nextTurn:'La persona entiende la pregunta, pero responde con cierta reserva.', feedback:'El destino se entiende y la frase es gramatical. En una situación formal con una persona desconocida, «Oye, dime…» puede sonar demasiado directo.' }),
      Object.freeze({ id:'unclear-directions', text:'¿Dónde estación ir yo?', meaning:'partial', grammar:'needs_revision', register:'neutral', outcome:'partial', nextTurn:'La persona pide que reformules la pregunta.', feedback:'La intención general se puede inferir, pero falta una estructura interrogativa natural. Puedes decir «¿Cómo llego a la estación?».' })
    ])
  }),
  Object.freeze({
    id: 'cafe-order',
    title: 'Pedir en una cafetería',
    setting: 'Entras en una cafetería concurrida. Quieres pedir un zumo y preguntar si hay una mesa libre.',
    communicativeGoal: 'Hacer una petición y comprobar disponibilidad',
    hint: 'Elige una fórmula de petición adecuada y conserva el objetivo comunicativo.',
    options: Object.freeze([
      Object.freeze({ id:'polite-request', text:'Un zumo de naranja, por favor. ¿Hay alguna mesa libre?', meaning:'met', grammar:'accurate', register:'appropriate', outcome:'success', nextTurn:'La camarera responde: «Sí, hay una mesa junto a la ventana».', feedback:'La petición se entiende, «por favor» marca cortesía y la pregunta sobre la mesa es natural.' }),
      Object.freeze({ id:'understandable-error', text:'Yo querer un zumo, por favor. ¿Hay mesa libre?', meaning:'met', grammar:'needs_revision', register:'appropriate', outcome:'partial', nextTurn:'La camarera comprende el pedido y espera a que confirmes la bebida.', feedback:'El significado llega y la cortesía es adecuada. La forma «yo querer» necesita una conjugación: «Quiero un zumo» o «Quisiera un zumo».' }),
      Object.freeze({ id:'abrupt-request', text:'Dame zumo ahora.', meaning:'met', grammar:'accurate', register:'too_direct', outcome:'partial', nextTurn:'La camarera entiende el pedido, pero te pide que esperes un momento.', feedback:'El mensaje es comprensible y gramatical, pero la orden puede sonar brusca. «¿Me trae un zumo, por favor?» es más cortés.' })
    ])
  }),
  Object.freeze({
    id: 'school-project',
    title: 'Preparar un trabajo en grupo',
    setting: 'Una compañera propone dividir un proyecto escolar. Necesitas expresar acuerdo parcial y sugerir otra organización.',
    communicativeGoal: 'Negociar y proponer una alternativa',
    hint: 'Reconoce la propuesta, expresa tu matiz y ofrece una alternativa concreta.',
    options: Object.freeze([
      Object.freeze({ id:'collaborative-proposal', text:'Me parece bien, aunque podríamos repartir las tareas según nuestros puntos fuertes.', meaning:'met', grammar:'accurate', register:'appropriate', outcome:'success', nextTurn:'Tu compañera pregunta qué tarea prefieres asumir.', feedback:'Aceptas parcialmente, introduces una alternativa con «aunque» y mantienes un tono colaborativo.' }),
      Object.freeze({ id:'flat-rejection', text:'No. Eso está mal.', meaning:'partial', grammar:'accurate', register:'too_direct', outcome:'partial', nextTurn:'Tu compañera te pregunta qué cambiarías exactamente.', feedback:'Expresas desacuerdo, pero no propones una alternativa. Explica qué parte cambiarías y por qué.' }),
      Object.freeze({ id:'unclear-proposal', text:'Quizás nosotros hacer cosas diferentes.', meaning:'partial', grammar:'needs_revision', register:'neutral', outcome:'partial', nextTurn:'Tu compañera pide un ejemplo concreto.', feedback:'La idea es aproximada, pero falta conjugación y precisión. «Quizá podríamos repartir las tareas de otra manera» expresa mejor la propuesta.' })
    ])
  })
]);

const freezeResult = (value) => Object.freeze(value);

export function listConversationRouteScenarios() {
  return freezeResult(SCENARIOS.map(scenario => freezeResult({
    ...scenario,
    options: freezeResult(scenario.options.map(option => freezeResult({ ...option })))
  })));
}

export function getConversationRouteScenario(scenarioId) {
  const scenario = SCENARIOS.find(item => item.id === scenarioId);
  return scenario ? freezeResult({
    status:'ready',
    ...scenario,
    options: freezeResult(scenario.options.map(option => freezeResult({ ...option })))
  }) : freezeResult({ status:'unavailable' });
}

export function evaluateConversationTurn({ scenarioId, optionId } = {}) {
  const scenario = SCENARIOS.find(item => item.id === scenarioId);
  const option = scenario?.options.find(item => item.id === optionId);
  if (!scenario || !option) return freezeResult({
    status:'invalid_input', communicativeOutcome:'not_assessed',
    feedback:'Elige una situación y una respuesta disponibles.',
    dimensions:freezeResult({meaning:'not_assessed',grammar:'not_assessed',register:'not_assessed'}),
    learningEvidence:'none', masteryDecision:'not_assessed'
  });
  return freezeResult({
    status:'evaluated',
    scenarioId,
    optionId,
    communicativeOutcome:option.outcome,
    nextTurn:option.nextTurn,
    dimensions:freezeResult({meaning:option.meaning,grammar:option.grammar,register:option.register}),
    feedback:option.feedback,
    learningEvidence:'practice_only',
    masteryDecision:'not_assessed'
  });
}

export function getConversationScaffold({ consecutiveSuccesses = 0, lastOutcome = 'none' } = {}) {
  if (!Number.isInteger(consecutiveSuccesses) || consecutiveSuccesses < 0) {
    return freezeResult({status:'invalid_input',level:'guided',hintVisible:true});
  }
  if (lastOutcome === 'partial' || lastOutcome === 'retry' || consecutiveSuccesses === 0) {
    return freezeResult({status:'ready',level:'guided',hintVisible:true});
  }
  if (consecutiveSuccesses === 1) return freezeResult({status:'ready',level:'prompt',hintVisible:true});
  if (consecutiveSuccesses === 2) return freezeResult({status:'ready',level:'minimal',hintVisible:false});
  return freezeResult({status:'ready',level:'independent',hintVisible:false});
}
