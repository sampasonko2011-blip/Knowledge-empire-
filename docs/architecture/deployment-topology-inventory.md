# Deployment topology inventory — Knowledge Empire

- Status: OBSERVED inventory, not a deployment decision
- Date: 2026-12-23
- Branch inspected: `phase6/stale-provider-response-gate`
- Head inspected: `92cf01cc72352e74ff67159940887117da5d4062`

## Observed repository shape

1. The root package is a Vite + React 19 application.
2. The application entry point is `src/App.jsx`; it imports browser-side engines and the learner experience component.
3. The inspected learner experience component contains no references to `fetch`, `localStorage`, `sessionStorage`, `indexedDB`, or API/persistence calls.
4. The inspected application entry point contains no backend client or persistence integration.
5. The repository's CI workflow runs on GitHub Actions using Node 22, installs npm dependencies, runs `npm test`, then runs `npm run build`.
6. The root package declares Vite, React, React DOM, Lucide, and @noble/hashes; no database driver or backend SDK is declared.
7. The branch contains client-side domain engines for tutor conversation and response gating, but this inventory did not identify a concrete server-side persistence service or adapter.

## What this proves — and what it does not

- VALIDATED: the inspected branch is currently structured as a client-side Vite/React application with Node-based CI.
- VALIDATED: the repository configuration inspected here does not identify a production database, backend runtime, or persistence owner for active tutor turns.
- UNPROVEN: whether a separate hosting account, external backend project, deployment environment, or private service exists outside this repository.
- UNPROVEN: actual production topology, because no deployment configuration or runtime environment was identified in the inspected files.
- NOT IMPLIED: absence of an external service merely because no service configuration is committed here.

## Architectural consequence

The tutor response gate and its ledgers are domain logic, not a production persistence boundary. They must remain infrastructure-agnostic and receive an adapter through explicit dependency injection.

The production adapter must be implemented on the server-side system that owns the authoritative active-turn state. It must atomically compare the complete turn identity and insert the provider receipt in the same transactional boundary.

Do not move the authoritative gate into browser-only storage. Browser storage cannot establish a shared cross-process/server authority for this invariant.

## Decision required before adapter implementation

Identify the intended production backend/runtime and where active conversation state will live. Then verify whether the same database/transaction boundary can own both active-turn changes and provider receipts.

Only after that decision should an adapter and real-engine concurrency/restart tests be implemented.

## Scope guard

This inventory does not select Supabase, Firebase, SQLite, IndexedDB, or another provider. It does not add dependencies, secrets, infrastructure, API routes, UI changes, deployment configuration, or production behavior.
