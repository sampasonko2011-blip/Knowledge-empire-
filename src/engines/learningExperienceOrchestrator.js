import { validateLearningExperienceContract } from './lessonEngine.js';

const clone = (value) => structuredClone(value);

const isNonEmptyText = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const result = (status, session, errors = []) => ({
  status,
  session: session ? clone(session) : null,
  errors: [...errors]
});

export function createLearningExperienceSession({
  experience,
  sessionId,
  startedAt = null
} = {}) {
  const validation = validateLearningExperienceContract(experience);
  if (!validation.valid) {
    return {
      status: 'rejected',
      session: null,
      errors: [...validation.errors]
    };
  }
  if (!isNonEmptyText(sessionId)) {
    return {
      status: 'rejected',
      session: null,
      errors: ['session_id_required']
    };
  }

  return {
    status: 'active',
    session: {
      sessionId,
      experienceId: experience.id,
      schemaVersion: experience.schemaVersion,
      subjectId: experience.subjectId,
      conceptId: experience.conceptId,
      stage: 'learn',
      status: 'active',
      startedAt,
      updatedAt: startedAt,
      persistenceStatus: 'draft',
      completed: false,
      attempts: [],
      feedback: null,
      evidence: {
        independentAttempt: false,
        independentApplication: false
      },
      application: null,
      progress: {
        reviewedAt: null,
        nextReviewAt: null,
        outcome: null
      },
      history: [{ event: 'SESSION_CREATED', at: startedAt }]
    },
    errors: []
  };
}

const appendHistory = (session, event, at) => {
  session.updatedAt = at ?? session.updatedAt;
  session.history.push({ event, at: at ?? null });
};

export function transitionLearningExperienceSession({
  session,
  event,
  at = null,
  payload = {}
} = {}) {
  if (!session || typeof session !== 'object' || !Array.isArray(session.history) ||
      !Array.isArray(session.attempts)) {
    return result('rejected', null, ['valid_learning_session_required']);
  }
  const next = clone(session);
  if (next.status !== 'active' || next.completed) {
    return result('rejected', next, ['learning_session_not_active']);
  }

  const reject = (code) => result('rejected', next, [code]);
  switch (event) {
    case 'START_PRACTICE':
      if (next.stage !== 'learn') return reject('event_not_allowed_from_current_stage');
      next.stage = 'practice';
      break;

    case 'START_APPLY':
      return reject('event_not_allowed_from_current_stage');

    case 'SUBMIT_ATTEMPT': {
      if (next.stage !== 'practice') return reject('event_not_allowed_from_current_stage');
      if (!isNonEmptyText(payload.response)) return reject('attempt_response_required');
      const assistance = Array.isArray(payload.assistance) ? [...payload.assistance] : [];
      const assisted = payload.assisted === true || assistance.length > 0;
      const independent = !assisted && payload.independent !== false;
      next.attempts.push({
        attemptId: isNonEmptyText(payload.attemptId) ? payload.attemptId : 'attempt-' + (next.attempts.length + 1),
        activityId: payload.activityId ?? null,
        response: payload.response,
        assistance,
        assisted,
        independent,
        submittedAt: at ?? null
      });
      next.evidence.independentAttempt = next.attempts.some(attempt => attempt.independent);
      next.stage = 'feedback';
      break;
    }

    case 'RECORD_FEEDBACK':
      if (next.stage !== 'feedback') return reject('event_not_allowed_from_current_stage');
      if (!isNonEmptyText(payload.message) || !isNonEmptyText(payload.nextAction)) {
        return reject('actionable_feedback_required');
      }
      next.feedback = {
        message: payload.message,
        nextAction: payload.nextAction,
        recordedAt: at ?? null
      };
      break;

    case 'CONTINUE_TO_APPLY':
      if (next.stage !== 'feedback') return reject('event_not_allowed_from_current_stage');
      if (!next.feedback || !isNonEmptyText(next.feedback.message) || !isNonEmptyText(next.feedback.nextAction)) {
        return reject('actionable_feedback_required');
      }
      next.stage = 'apply';
      break;

    case 'COMPLETE_APPLY':
      if (next.stage !== 'apply') return reject('event_not_allowed_from_current_stage');
      if (!isNonEmptyText(payload.artifactRef)) return reject('application_artifact_required');
      next.application = {
        artifactRef: payload.artifactRef,
        independent: payload.independent === true,
        completedAt: at ?? null
      };
      next.evidence.independentApplication = next.application.independent;
      next.stage = 'review';
      break;

    case 'COMPLETE_REVIEW':
      if (next.stage !== 'review') return reject('event_not_allowed_from_current_stage');
      if (!isNonEmptyText(payload.outcome)) return reject('review_outcome_required');
      if (payload.nextReviewAt !== undefined &&
          payload.nextReviewAt !== null &&
          !isNonEmptyText(payload.nextReviewAt)) {
        return reject('next_review_timestamp_invalid');
      }
      next.progress = {
        reviewedAt: at ?? null,
        nextReviewAt: payload.nextReviewAt ?? null,
        outcome: payload.outcome
      };
      next.stage = 'progress';
      next.completed = true;
      next.status = 'completed';
      break;

    default:
      return reject('unknown_learning_session_event');
  }

  appendHistory(next, event, at);
  return result('accepted', next);
}

export function setLearningExperiencePersistenceStatus(session, nextStatus) {
  if (!session || typeof session !== 'object') {
    return result('rejected', null, ['valid_learning_session_required']);
  }
  const allowed = {
    draft: ['saving'],
    saving: ['saved', 'save_failed'],
    save_failed: ['saving'],
    saved: ['saving']
  };
  const current = session.persistenceStatus;
  if (!allowed[current]?.includes(nextStatus)) {
    return result('rejected', session, ['invalid_persistence_status_transition']);
  }
  const next = clone(session);
  next.persistenceStatus = nextStatus;
  return result('accepted', next);
}
