const cases = [
  {
    id: 'late-train',
    title: 'The Late Train',
    skill: 'Detail extraction and evidence discipline',
    audioText: 'The 08:40 service is running approximately fifteen minutes late. We will provide another update shortly.',
    transcript: 'The 08:40 service is running approximately fifteen minutes late. We will provide another update shortly.',
    correctChoiceId: 'a',
    evidenceExplanation: 'The speaker explicitly says the 08:40 service is running approximately fifteen minutes late. Cancellation, weather and other trains are never mentioned.',
    choices: [
      { id: 'a', text: 'The 08:40 train is delayed by fifteen minutes.' },
      { id: 'b', text: 'The train was cancelled because of bad weather.' },
      { id: 'c', text: 'Every train leaving the station is delayed.' }
    ]
  },
  {
    id: 'missing-package',
    title: 'The Missing Package',
    skill: 'Separating stated facts from assumptions',
    audioText: 'A parcel for Room 214 arrived at reception at 10:20. No one has collected it yet, and the reception desk closes at six.',
    transcript: 'A parcel for Room 214 arrived at reception at 10:20. No one has collected it yet, and the reception desk closes at six.',
    correctChoiceId: 'b',
    evidenceExplanation: 'The recording gives an arrival time and says the parcel has not been collected. It does not tell us where the guest is or what the parcel contains.',
    choices: [
      { id: 'a', text: 'The guest in Room 214 is away from the hotel.' },
      { id: 'b', text: 'The parcel arrived at reception at 10:20 and remains uncollected.' },
      { id: 'c', text: 'The parcel contains something fragile.' }
    ]
  },
  {
    id: 'gallery-hours',
    title: 'The Gallery',
    skill: 'Comparing details and interpreting instructions',
    audioText: 'The east gallery will remain open until 7 p.m. The west gallery closes at 6:30, so visitors should allow extra time if they want to see both.',
    transcript: 'The east gallery will remain open until 7 p.m. The west gallery closes at 6:30, so visitors should allow extra time if they want to see both.',
    correctChoiceId: 'c',
    evidenceExplanation: 'The west gallery closes at 6:30 p.m. and the east gallery remains open until 7 p.m. The speaker recommends allowing extra time to visit both.',
    choices: [
      { id: 'a', text: 'Both galleries close at 7 p.m.' },
      { id: 'b', text: 'The east gallery closes before the west gallery.' },
      { id: 'c', text: 'The west gallery closes at 6:30 p.m., earlier than the east gallery.' }
    ]
  }
];

export function getListeningDetectiveCases() {
  return structuredClone(cases);
}

export function evaluateListeningDetectiveAnswer(caseId, choiceId) {
  const item = cases.find((candidate) => candidate.id === caseId);
  if (!item) return { status: 'unknown_case' };

  const choiceExists = item.choices.some((choice) => choice.id === choiceId);
  if (!choiceExists) return { status: 'unknown_choice' };

  return {
    status: 'answered',
    caseId: item.id,
    choiceId,
    isCorrect: choiceId === item.correctChoiceId,
    evidenceExplanation: item.evidenceExplanation,
    learningEvidence: 'none',
    masteryEligible: false
  };
}
