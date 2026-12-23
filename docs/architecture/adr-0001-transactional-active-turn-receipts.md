# ADR-0001: Transactional active-turn receipt acceptance

- Status: PROPOSED — implementation decision deferred
- Date: 2026-12-23
- Scope: Phase 6.2 provider-response acceptance
- Branch: `phase6/stale-provider-response-gate`

## Context

The provider response gate validates the request identity and policy, reads the active turn through `turnAuthority.getActiveTurn()`, and then calls `store.putIfAbsentForActiveTurn()`.

These are separate calls. A turn can change after the authority read and before the receipt write. The in-memory test store can simulate a recheck, but it does not prove a durable cross-process transaction or restart persistence.

Repository inventory on this branch found no concrete database, persistence adapter, or backend service to bind this contract to. The root package does not declare a database driver. Therefore this ADR does not select or add infrastructure.

## Required invariant

A provider receipt may be created only if, at the instant of the durable write, the authoritative active-turn identity still exactly matches:

- `conversationId`
- `messageId`
- `turnId`
- `contextFingerprint`

The active-turn comparison and receipt insertion must be one indivisible operation in the persistence system that owns the authoritative turn state.

The operation must also enforce:

1. Unique `requestId` within the relevant conversation/receipt scope.
2. Same request and same payload returns `duplicate` without creating a second receipt.
3. Same request with a different identity or payload returns `conflict`.
4. A superseded or non-active turn returns `stale_turn`.
5. Unknown outcomes, transaction errors, timeouts, and unavailable storage fail closed.
6. Receipt data is durable across process restarts and visible consistently to concurrent instances.

## Proposed adapter contract

The current split `getActiveTurn()` then `putIfAbsentForActiveTurn()` must not be treated as a production atomicity guarantee.

A future persistence adapter should expose one operation conceptually equivalent to:

```ts
acceptReceiptIfActive({
  expectedIdentity,
  requestId,
  payload
}) -> created | duplicate | stale_turn | conflict
```

Within one database transaction or equivalent atomic primitive, the implementation must:
- read/lock or conditionally match the authoritative active-turn row;
- compare the full expected identity, including context fingerprint;
- insert the receipt under a uniqueness constraint;
- resolve duplicate/conflict outcomes without weakening the active-turn condition;
- commit only the successful receipt outcome.

The adapter must be hosted by the same persistence boundary that owns authoritative active-turn changes. If those records live in different systems, a distributed transaction or redesign of ownership is required; a preflight read is insufficient.

## Options to evaluate once the persistence owner is known

| Option | Potential fit | Required proof / limitation |
|---|---|---|
| Existing relational database transaction | Strong candidate when the active turn and receipt share one database | Unique constraints, isolation/locking semantics, concurrent integration test, restart test |
| Existing backend atomic conditional-write primitive | Strong candidate if it can compare authoritative turn state and create the receipt in one transaction | Vendor-specific transaction semantics and cross-process concurrency test |
| SQLite transaction | Possible for a deliberately single-host deployment | Must establish filesystem/process topology, locking and durability; not suitable as an assumed shared multi-host store |
| IndexedDB / browser storage | Local client persistence only | Does not establish a shared server authority across devices/processes; not sufficient for this invariant |
| In-memory Map | Test double only | Not durable and not shared across processes; rejected for production |

No option is selected by this ADR.

## Required validation before Phase 6 can claim transactional completion

- Two independent adapter instances race to accept the same active-turn receipt.
- A turn transition races with receipt acceptance; only one serialized outcome is possible.
- Same request/payload is idempotent.
- Same request/different payload conflicts.
- Context fingerprint mismatch is rejected.
- Process restart preserves receipt and active-turn state.
- Storage failure, timeout, and unknown adapter response fail closed.
- Tests run against the real persistence engine, not only a Map fake.

## Consequences

- The current gate remains useful as validation logic, but its durable TOCTOU guarantee is UNPROVEN.
- The in-memory store remains test-only.
- No database, backend, provider, UI integration, merge, or deployment is introduced by this ADR.
- Implementation is blocked until the repository's actual persistence owner and deployment topology are identified.
