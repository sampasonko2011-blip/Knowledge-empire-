# Listening Detective runtime and assessment trust boundary

Status: Phase 7 implementation contract; assessment integrity is NOT production-validated.

## Current validated behavior

- The AI Tutor policy can select a pedagogical activity and the Mission Engine can resolve a compatible Listening Detective adapter.
- The mission adapter creates practice or independent-assessment mission metadata for the three existing case IDs.
- The session runtime validates academy, game, objective, blueprint, adapter, activity type, case ordering, and mode-specific answer policy.
- The public session view omits `correctChoiceId` and `evidenceExplanation`.
- Practice returns explanatory feedback after an attempt.
- Assessment mode withholds feedback and correctness from the session result.
- Neither mode emits mastery evidence; `learningEvidence` remains `none` and `masteryEligible` remains false.
- Session completion requires an explicit `next()` after the final answer.

## Critical trust-boundary limitation

The current `src/games/listeningDetective.js` module contains case answer keys and the evaluator. It is imported by the session runtime. If this module is included in a browser bundle, the answer keys and evaluation logic are inspectable by the learner.

Hiding fields from `getCurrentCase()` is a presentation/API hygiene measure, NOT a security boundary. It does not protect assessment integrity against a user inspecting the shipped JavaScript bundle or invoking exported functions.

Therefore:
- Do not describe current assessment mode as secure or tamper-resistant.
- Do not use client-side correctness as independent mastery evidence.
- Do not award mastery, XP tied to mastery, or durable learning credentials from this runtime.
- Do not treat hidden UI fields, minification, or obfuscation as protection.

## Required production architecture before independent assessment

1. Keep learner-visible case content and choices in a public payload.
2. Keep answer keys and authoritative evaluation outside the learner-controlled browser.
3. Submit only the learner's selected choice plus a mission/session identity to a trusted evaluator.
4. Have the trusted evaluator verify mission identity, case identity, allowed choice, active session, and attempt policy.
5. Return only the minimum feedback permitted by the activity mode.
6. Store any evidence through an authoritative, replay-resistant boundary with explicit provenance.
7. Ensure the AI Tutor consumes only verified evidence and distinguishes assisted practice from independent performance.

A server endpoint, trusted execution environment, or another genuinely authoritative boundary must be selected and implemented before the assessment can be called secure. This repository currently has no demonstrated server-side evaluator for this game.

## Phase 7 acceptance gates

- Unit and integration tests cover mission-to-session mapping, valid/invalid choices, duplicate submissions, progression, completion, and reset.
- Assessment UI does not reveal feedback or answer correctness.
- Production assessment answer keys are absent from client-delivered assets.
- The trusted evaluator rejects tampered, stale, replayed, mismatched, or unauthorized submissions.
- Practice feedback remains explanatory and discipline-specific.
- Learning evidence remains absent until the authoritative evidence pipeline is implemented and validated.
- Browser tests cover keyboard, touch, audio behavior/fallback, responsive layout, and console/network errors.
- WebsitePublisher sandbox must use the same versioned runtime contract as GitHub or explicitly identify any prototype-only divergence.

## Current status

The unit/CI test correction is green in CI run #626 for commit `12220c82ac0b400c9e1484a480cfe06f659559a6`. This is repository CI evidence only. It does not validate browser interactions or secure assessment integrity.

No production deployment or merge is implied by this document.
