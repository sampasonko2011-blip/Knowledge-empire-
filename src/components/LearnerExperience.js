import React, { useState } from 'react';
import {
  createLearningExperienceSession,
  transitionLearningExperienceSession
} from '../engines/learningExperienceOrchestrator.js';
import { getLearningStagePresentation } from '../engines/learningExperiencePresentation.js';
import { buildAiTutorIntervention } from '../engines/aiTutorPolicyEngine.js';

const h = React.createElement;

export const fractionsExperience = {
  schemaVersion: '2.0.0',
  id: 'fractions-denominator-v1',
  subjectId: 'mathematiques',
  conceptId: 'fractions-denominator',
  title: 'Comprendre les fractions',
  objectives: [{
    id: 'identify-denominator',
    description: 'Expliquer le rôle du dénominateur dans une fraction.',
    successCriteria: [
      'Identifier le nombre de parts égales qui composent le tout.',
      'Distinguer le nombre total de parts du nombre de parts sélectionnées.'
    ]
  }],
  contentBlocks: [
    {
      id: 'denominator-explanation',
      type: 'explanation',
      version: '1.0.0',
      content: 'Le dénominateur indique en combien de parts égales le tout est partagé.'
    },
    {
      id: 'denominator-example',
      type: 'worked_example',
      version: '1.0.0',
      prompt: 'Dans 3/5, que représente le 5 ?',
      solution: 'Le tout est partagé en 5 parts égales.',
      reasoning: 'Le dénominateur décrit le nombre total de parts égales, pas le nombre de parts prises.'
    }
  ],
  activities: [{
    id: 'denominator-retrieval',
    type: 'retrieval',
    version: '1.0.0',
    instructions: 'Réponds avec tes propres mots.',
    prompt: 'Dans la fraction 3/5, que nous indique le dénominateur 5 ?',
    expectedResponse: 'Le tout est partagé en cinq parts égales.'
  }],
  feedback: {
    version: '1.0.0',
    successMessage: 'Tu as proposé une explication. Vérifie qu’elle distingue bien le nombre total de parts du nombre de parts sélectionnées.',
    misconceptionFeedback: [{
      misconceptionId: 'denominator-means-selected-parts',
      message: 'Attention : le dénominateur ne compte pas les parts sélectionnées.',
      nextAction: 'Représente un tout découpé en cinq parts égales, puis distingue les parts coloriées.'
    }]
  },
  evidencePolicy: {
    version: '1.0.0',
    completionRequiresAttempt: true,
    supportedWorkCountsAsIndependent: false
  },
  relatedConceptIds: ['fraction-numerator', 'equal-partition']
};

const transition = (session, event, payload = {}) =>
  transitionLearningExperienceSession({ session, event, payload });

export default function LearnerExperience({ onClose = () => {} }) {
  const [session, setSession] = useState(() =>
    createLearningExperienceSession({
      experience: fractionsExperience,
      sessionId: 'fractions-demo-session'
    }).session
  );
  const [response, setResponse] = useState('');
  const [hintUsed, setHintUsed] = useState(false);
  const [application, setApplication] = useState('');
  const [reflection, setReflection] = useState('');
  const [applicationHelpUsed, setApplicationHelpUsed] = useState(false);
  const [error, setError] = useState('');

  const view = getLearningStagePresentation(session);
  if (view.status !== 'success') {
    return h('section', { className: 'learner-experience', role: 'alert' },
      h('h2', null, 'Parcours momentanément indisponible'),
      h('p', null, 'L’étape actuelle ne peut pas être affichée.'),
      h('button', { type: 'button', onClick: onClose }, 'Fermer')
    );
  }

  const commit = (event, payload = {}) => {
    const result = transition(session, event, payload);
    if (result.status !== 'accepted') {
      setError(result.errors.join(', '));
      return false;
    }
    setSession(result.session);
    setError('');
    return true;
  };

  const stage = session.stage;
  const presentation = view.presentation;
  const objective = fractionsExperience.objectives[0];
  const activity = fractionsExperience.activities[0];
  const content = fractionsExperience.contentBlocks;
  const tutorPolicy = buildAiTutorIntervention({
    context: {
      academyId: fractionsExperience.subjectId,
      conceptId: fractionsExperience.conceptId,
      learningObjective: objective.description,
      activityType: 'lesson',
      sourceRefs: []
    },
    assessmentMode: 'supported',
    request: 'explain'
  });
  const canShowFactualExplanation =
    tutorPolicy.status === 'ready' && tutorPolicy.mode === 'explanatory_tutor';

  return h('section', {
    className: 'learner-experience',
    'aria-labelledby': 'learner-experience-title'
  },
    h('div', { className: 'learner-experience-heading' },
      h('div', null,
        h('div', { className: 'eyebrow' }, 'LEARNER EXPERIENCE · PILOTE'),
        h('h2', { id: 'learner-experience-title' }, fractionsExperience.title)
      ),
      h('button', { type: 'button', className: 'close-experience', onClick: onClose }, 'Fermer')
    ),
    h('ol', {
      className: 'learner-stage-track',
      'aria-label': 'Étapes du parcours',
      style: { listStyle: 'none', padding: 0 }
    },
      ['learn', 'practice', 'feedback', 'apply', 'review', 'progress'].map((item, index) =>
        h('li', {
          key: item,
          className: item === stage ? 'learner-stage active' : 'learner-stage',
          'aria-current': item === stage ? 'step' : undefined
        }, String(index + 1).padStart(2, '0') + ' ' + item.toUpperCase())
      )
    ),
    h('div', { className: 'learner-stage-content', 'aria-live': 'polite' },
      h('div', { className: 'eyebrow' }, 'ÉTAPE ' + (['learn', 'practice', 'feedback', 'apply', 'review', 'progress'].indexOf(stage) + 1) + ' / 6'),
      h('h3', null, presentation.title),
      h('p', { className: 'learner-stage-description' }, presentation.description),
      stage === 'learn' && h(React.Fragment, null,
        h('div', { className: 'learner-objective' },
          h('h4', null, 'Objectif'),
          h('p', null, objective.description),
          h('ul', null, objective.successCriteria.map(item => h('li', { key: item }, item)))
        ),
        h('div', { className: 'learner-content-block' },
          h('h4', null, 'À retenir'),
          canShowFactualExplanation
            ? h('p', null, content[0].content)
            : h('p', { role: 'status' }, "Explication factuelle masquée tant qu'une source vérifiée n'est pas disponible.")
        ),
        h('div', { className: 'learner-content-block' },
          h('h4', null, 'Exemple guidé'),
          h('p', null, content[1].prompt),
          canShowFactualExplanation && h('p', null, content[1].solution),
          canShowFactualExplanation && h('small', null, content[1].reasoning)
        ),
        h('button', {
          type: 'button',
          className: 'learner-primary',
          onClick: () => commit('START_PRACTICE')
        }, 'Commencer la pratique')
      ),
      stage === 'practice' && h('form', {
        onSubmit: event => {
          event.preventDefault();
          commit('SUBMIT_ATTEMPT', {
            response,
            assistance: hintUsed ? ['hint'] : [],
            assisted: hintUsed
          });
        }
      },
        h('div', { className: 'learner-content-block' },
          h('h4', null, 'À toi'),
          h('p', null, activity.instructions),
          h('p', null, activity.prompt)
        ),
        h('label', { className: 'learner-field' },
          'Ta réponse',
          h('textarea', {
            value: response,
            onChange: event => setResponse(event.target.value),
            rows: 3,
            required: true,
            placeholder: 'Explique ce que représente le 5…'
          })
        ),
        h('button', {
          type: 'button',
          className: 'learner-secondary',
          onClick: () => setHintUsed(true),
          disabled: hintUsed
        }, hintUsed ? 'Indice consulté' : 'Afficher un indice'),
        hintUsed && h('p', { className: 'learner-hint', role: 'status' },
          'Indice : pense au nombre de parts égales qui composent le tout.'
        ),
        h('button', { type: 'submit', className: 'learner-primary' }, 'Soumettre ma réponse')
      ),
      stage === 'feedback' && h(React.Fragment, null,
        h('div', { className: 'learner-content-block' },
          h('h4', null, 'Ta réponse'),
          h('p', null, session.attempts[session.attempts.length - 1]?.response ?? ''),
          h('p', null, session.attempts[session.attempts.length - 1]?.assisted
            ? 'Aide consultée : cette tentative est enregistrée comme assistée.'
            : 'Aucune aide déclarée pour cette tentative.')
        ),
        h('div', { className: 'learner-feedback' },
          h('h4', null, 'Retour'),
          h('p', null, fractionsExperience.feedback.successMessage),
          h('p', null, 'Prochaine action : explique la différence entre le dénominateur et le numérateur.')
        ),
        !session.feedback && h('button', {
          type: 'button',
          className: 'learner-primary',
          onClick: () => commit('RECORD_FEEDBACK', {
            message: fractionsExperience.feedback.successMessage,
            nextAction: 'Expliquer la différence entre le dénominateur et le numérateur.'
          })
        }, 'Enregistrer mon retour'),
        session.feedback && h('button', {
          type: 'button',
          className: 'learner-primary',
          onClick: () => commit('CONTINUE_TO_APPLY')
        }, 'Passer à l’application')
      ),
      stage === 'apply' && h('form', {
        onSubmit: event => {
          event.preventDefault();
          commit('COMPLETE_APPLY', {
            artifactRef: application.trim(),
            independent: !applicationHelpUsed
          });
        }
      },
        h('div', { className: 'learner-content-block' },
          h('h4', null, 'Nouvelle situation'),
          h('p', null, 'Un gâteau est partagé en 8 parts égales. Trois parts sont prises. Que représente le 8 ? Et que représente le 3 ?')
        ),
        h('label', { className: 'learner-field' },
          'Ton explication',
          h('textarea', {
            value: application,
            onChange: event => setApplication(event.target.value),
            rows: 3,
            required: true,
            placeholder: 'Dans cette situation…'
          })
        ),
        h('label', { className: 'learner-check' },
          h('input', {
            type: 'checkbox',
            checked: applicationHelpUsed,
            onChange: event => setApplicationHelpUsed(event.target.checked)
          }),
          'J’ai utilisé une aide pour cette application'
        ),
        h('button', { type: 'submit', className: 'learner-primary' }, 'Soumettre mon application')
      ),
      stage === 'review' && h('form', {
        onSubmit: event => {
          event.preventDefault();
          commit('COMPLETE_REVIEW', { outcome: reflection.trim() });
        }
      },
        h('div', { className: 'learner-content-block' },
          h('h4', null, 'Revue de la session'),
          h('p', null, 'Une session terminée ne suffit pas à établir une maîtrise durable. Une évaluation indépendante ultérieure sera nécessaire.')
        ),
        h('label', { className: 'learner-field' },
          'Ce que tu retiens',
          h('textarea', {
            value: reflection,
            onChange: event => setReflection(event.target.value),
            rows: 3,
            required: true,
            placeholder: 'Je retiens que…'
          })
        ),
        h('button', { type: 'submit', className: 'learner-primary' }, 'Terminer la revue')
      ),
      stage === 'progress' && h('div', { className: 'learner-feedback' },
        h('h4', null, 'Session terminée'),
        h('p', null, 'Ton parcours est terminé sur cet appareil pour le moment. Cette session temporaire n’a pas été enregistrée sur un serveur.'),
        h('p', null, 'Cette session ne prouve pas une maîtrise durable. Les tentatives assistées et indépendantes restent distinguées.'),
        h('p', null, 'Tentatives indépendantes : ' + (session.evidence.independentAttempt ? 'oui' : 'non')),
        h('p', null, 'Application indépendante : ' + (session.evidence.independentApplication ? 'oui' : 'non')),
        h('button', { type: 'button', className: 'learner-primary', onClick: onClose }, 'Revenir aux académies')
      ),
      error && h('p', { className: 'learner-error', role: 'alert' }, 'Action refusée : ' + error)
    ),
    h('p', { className: 'learner-disclosure' },
      'Session temporaire en mémoire locale · aucune donnée personnelle collectée · aucune sauvegarde serveur.'
    )
  );
}
