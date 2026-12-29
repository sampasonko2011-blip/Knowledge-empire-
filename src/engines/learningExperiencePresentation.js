const presentations = {
  learn: {
    title: 'Découvrir la notion',
    description: 'Comprends l’objectif, explore les explications et observe un exemple guidé.',
    nextEvent: 'START_PRACTICE',
    actionLabel: 'Commencer la pratique'
  },
  practice: {
    title: 'Mettre ses acquis à l’épreuve',
    description: 'Réponds sans consulter la solution. Tu peux demander un indice ; l’aide sera distinguée du travail autonome.',
    nextEvent: 'SUBMIT_ATTEMPT',
    actionLabel: 'Soumettre ma réponse'
  },
  feedback: {
    title: 'Comprendre le retour',
    description: 'Repère ce qui est réussi, comprends l’écart et choisis une prochaine action concrète.',
    nextEvent: 'RECORD_FEEDBACK',
    actionLabel: 'Enregistrer mon retour'
  },
  apply: {
    title: 'Appliquer dans une situation',
    description: 'Mobilise la notion dans une tâche contextualisée et conserve une trace de ton raisonnement.',
    nextEvent: 'COMPLETE_APPLY',
    actionLabel: 'Soumettre mon application'
  },
  review: {
    title: 'Faire le point',
    description: 'Analyse les preuves recueillies et planifie une prochaine révision si nécessaire.',
    nextEvent: 'COMPLETE_REVIEW',
    actionLabel: 'Terminer la revue'
  },
  progress: {
    title: 'Progression enregistrée',
    description: 'Cette session est terminée. La fin de session ne signifie pas à elle seule une maîtrise durable.',
    nextEvent: null,
    actionLabel: null,
    completed: true
  }
};

export function getLearningStagePresentation(session) {
  if (!session || typeof session !== 'object' || typeof session.stage !== 'string') {
    return { status: 'rejected', presentation: null, errors: ['valid_learning_session_required'] };
  }
  const presentation = presentations[session.stage];
  if (!presentation) {
    return { status: 'rejected', presentation: null, errors: ['unknown_learning_stage'] };
  }
  if (session.stage === 'progress' && session.status !== 'completed') {
    return { status: 'rejected', presentation: null, errors: ['completed_session_required_for_progress_stage'] };
  }
  if (session.stage !== 'progress' && session.status === 'completed') {
    return { status: 'rejected', presentation: null, errors: ['completed_session_cannot_have_active_stage'] };
  }
  return {
    status: 'success',
    presentation: { stage: session.stage, completed: false, ...presentation },
    errors: []
  };
}
