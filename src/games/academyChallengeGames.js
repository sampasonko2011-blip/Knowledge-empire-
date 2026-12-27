const catalog = {
  'maths-anglais': [
    {
      id: 'terminology-sort', title: 'Terminology Sort', skill: 'Mathematical vocabulary',
      mechanic: 'Classify English mathematical terms by meaning, notation and example, then use each term in context.',
      challenges: [
        { prompt: 'Which term describes the rate of change of a function at one point?', options: ['Gradient', 'Intercept', 'Factor'], answer: 'Gradient', explanation: 'Gradient describes the slope or instantaneous rate of change.' },
        { prompt: 'What does “denominator” name in a fraction?', options: ['The bottom number', 'The top number', 'The remainder'], answer: 'The bottom number', explanation: 'The denominator tells how many equal parts make the whole.' }
      ]
    },
    {
      id: 'word-problem-decoder', title: 'Word Problem Decoder', skill: 'Quantitative translation',
      mechanic: 'Translate English word problems into variables, equations and constraints before calculating.',
      challenges: [
        { prompt: 'A number x is increased by 7. Which expression represents the result?', options: ['x + 7', '7x', 'x - 7'], answer: 'x + 7', explanation: '“Increased by 7” means add seven.' },
        { prompt: 'A ticket costs p pounds. What is the cost of 4 tickets?', options: ['4p', 'p + 4', 'p / 4'], answer: '4p', explanation: 'Four equal ticket costs are added: p + p + p + p.' }
      ]
    },
    {
      id: 'proof-presenter', title: 'Proof Presenter', skill: 'Mathematical communication',
      mechanic: 'Choose the logically justified next statement and explain a proof step in precise mathematical English.',
      challenges: [
        { prompt: 'If n is even, which statement follows from the definition of even?', options: ['n = 2k for an integer k', 'n = k + 2', 'n = 2k + 1'], answer: 'n = 2k for an integer k', explanation: 'An even integer is divisible by two.' },
        { prompt: 'Which phrase correctly introduces a consequence?', options: ['Therefore', 'Despite', 'Whereas'], answer: 'Therefore', explanation: '“Therefore” signals a conclusion supported by preceding reasoning.' }
      ]
    }
  ],
  technologie: [
    {
      id: 'prototype-forge', title: 'Prototype Forge', skill: 'Design iteration',
      mechanic: 'Choose components for a simulated product brief, satisfy requirements and compare prototype test results.',
      challenges: [
        { prompt: 'A portable lamp must run without a wall outlet. Which energy source best fits?', options: ['Rechargeable battery', 'Mains-only adapter', 'Fixed wall socket'], answer: 'Rechargeable battery', explanation: 'A rechargeable battery supports portable operation.' },
        { prompt: 'A prototype fails its weight requirement. What is the best next step?', options: ['Review component mass and redesign', 'Ignore the test result', 'Add more components'], answer: 'Review component mass and redesign', explanation: 'Trace the requirement failure to design choices, then retest.' }
      ]
    },
    {
      id: 'circuit-sleuth', title: 'Circuit Sleuth', skill: 'Systems reasoning',
      mechanic: 'Trace a simplified virtual circuit and predict outputs from component and connection changes.',
      challenges: [
        { prompt: 'In a simple closed circuit, what allows current to flow?', options: ['A complete conducting path', 'A broken wire', 'An open switch'], answer: 'A complete conducting path', explanation: 'The circuit needs a continuous path from and back to the source.' },
        { prompt: 'What is the main role of a switch in a basic circuit?', options: ['Open or close the path', 'Store electrical energy', 'Create resistance from nothing'], answer: 'Open or close the path', explanation: 'A switch controls continuity in the circuit.' }
      ]
    },
    {
      id: 'failure-analysis', title: 'Failure Analysis', skill: 'Reliability reasoning',
      mechanic: 'Compare simulated symptoms and test evidence, rank possible causes and select the next informative diagnostic check.',
      challenges: [
        { prompt: 'A test result contradicts your first hypothesis. What should you do?', options: ['Revise the hypothesis using evidence', 'Discard the test', 'Claim the hypothesis is proven'], answer: 'Revise the hypothesis using evidence', explanation: 'A reliable diagnosis changes when new evidence contradicts it.' },
        { prompt: 'Which record best supports a reproducible failure investigation?', options: ['Observed conditions and test results', 'A guess with no context', 'Only the final opinion'], answer: 'Observed conditions and test results', explanation: 'Conditions and results let another person reproduce and evaluate the finding.' }
      ]
    }
  ],
  voltaire: [
    {
      id: 'sentence-surgeon', title: 'Sentence Surgeon', skill: 'Syntax and grammar',
      mechanic: 'Repair agreement, clause structure and punctuation while preserving the intended meaning of French sentences.',
      challenges: [
        { prompt: 'Choisis la forme correcte : « Les élèves ___ arrivés. »', options: ['sont', 'est', 'êtes'], answer: 'sont', explanation: '« Les élèves » est un sujet pluriel : on écrit « sont arrivés ».' },
        { prompt: 'Quelle ponctuation termine normalement une question directe ?', options: ['?', '.', ','], answer: '?', explanation: 'Une question directe se termine par un point d’interrogation.' }
      ]
    },
    {
      id: 'editorial-desk', title: 'Editorial Desk', skill: 'Orthographic accuracy',
      mechanic: 'Edit a short French manuscript by applying spelling, agreement and consistency rules with explanations.',
      challenges: [
        { prompt: 'Quelle phrase est correctement accordée ?', options: ['Elles sont parties.', 'Elles sont parti.', 'Elles est parties.'], answer: 'Elles sont parties.', explanation: 'Avec « être », le participe passé s’accorde avec le sujet.' },
        { prompt: 'Quel mot complète correctement : « Ils ___ leurs devoirs. »', options: ['font', 'fons', 'fonts'], answer: 'font', explanation: 'Le verbe « faire » à la troisième personne du pluriel s’écrit « font ».' }
      ]
    },
    {
      id: 'rhetoric-stage', title: 'Rhetoric Stage', skill: 'Rhetorical expression',
      mechanic: 'Build a short argument by selecting a clear claim, relevant evidence and a fair response to an objection.',
      challenges: [
        { prompt: 'Quel élément soutient le mieux une affirmation ?', options: ['Une preuve pertinente', 'Une répétition', 'Une attaque personnelle'], answer: 'Une preuve pertinente', explanation: 'Un argument solide s’appuie sur des éléments pertinents et vérifiables.' },
        { prompt: 'Quelle expression introduit une objection ?', options: ['Cependant', 'En conclusion', 'Par exemple'], answer: 'Cependant', explanation: '« Cependant » introduit une nuance ou une opposition.' }
      ]
    }
  ]
};

const byAcademy = new Map(Object.entries(catalog));
export function listAcademyChallengeGames(academyId) {
  return (byAcademy.get(academyId) ?? []).map(({ challenges, ...game }) => ({
    ...game,
    challenges: challenges.map(({ prompt, options }) => ({ prompt, options: [...options] }))
  }));
}
export function getAcademyChallenge(academyId, gameId, index) {
  if (!Number.isInteger(index) || index < 0) return null;
  const game = (byAcademy.get(academyId) ?? []).find(item => item.id === gameId);
  const challenge = game?.challenges[index];
  return challenge ? { academyId, gameId, index, prompt: challenge.prompt, options: [...challenge.options], answer: challenge.answer, explanation: challenge.explanation } : null;
}
export function evaluateAcademyChallenge(challenge, answer) {
  if (!challenge || typeof challenge !== 'object' || typeof challenge.answer !== 'string') {
    return { status: 'invalid_challenge', correct: false, feedback: 'Challenge unavailable.' };
  }
  if (typeof answer !== 'string' || !answer.trim()) {
    return { status: 'invalid_answer', correct: false, feedback: 'Choose an answer before checking.' };
  }
  const normalize = value => value.normalize('NFKC').trim().toLocaleLowerCase('en');
  const correct = normalize(answer) === normalize(challenge.answer);
  return {
    status: 'evaluated',
    correct,
    feedback: correct ? challenge.explanation : 'Not quite. Review the concept and try again.',
    explanation: challenge.explanation
  };
}
