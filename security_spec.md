# Security Specification — IronWeek

## 1. Data Invariants
1. **Strict Owner Isolation**: Every document under `/users/{userId}`, `/users/{userId}/exercises/{exerciseId}`, and `/users/{userId}/weeks/{weekKey}` can only be read or mutated by the authenticated user whose `request.auth.uid == userId` and `email_verified == true`.
2. **Master Gate**: Subcollections (`exercises` and `weeks`) require the parent `/users/{userId}` document to exist with `owner == userId` on create/update (read access is strictly scoped to the path owner `uid == userId`).
3. **Immutable Ownership & Timestamps**: `uid` / `ownerId`, `weekKey`, and `createdAt` can never be mutated after creation. `createdAt` and `updatedAt` must strictly equal `request.time`.
4. **No Shadow Fields**: Strict `hasAll` + `hasOnly` on create and `affectedKeys().hasOnly(...)` on update.
5. **Bounded Types & Sizes**: Every string, number, and list (`completedIds.size() <= 100`) is bounded; `customImageUrl` only allows empty string or `https://` URLs up to 500 characters.

## 2. Dirty Dozen Malicious Payloads
1. **Cross-user read**: User B attempts `get('/users/userA/exercises/ex1')` -> `PERMISSION_DENIED`.
2. **Cross-user list**: User B attempts `list('/users/userA/weeks')` -> `PERMISSION_DENIED`.
3. **Identity spoofing on create**: User A creates `/users/userA/exercises/ex1` with `ownerId: 'userB'` -> `PERMISSION_DENIED`.
4. **Shadow field injection**: User A creates profile with `{ uid, displayName, planSeeded, createdAt, updatedAt, isAdmin: true }` -> `PERMISSION_DENIED`.
5. **Owner hijack on update**: User A updates exercise changing `ownerId` -> `PERMISSION_DENIED`.
6. **Fake timestamp**: User A sets `createdAt` to a client timestamp in the past -> `PERMISSION_DENIED`.
7. **Invalid ID poisoning**: User A writes `/users/userA/exercises/` + 200-char ID with invalid symbols -> `PERMISSION_DENIED`.
8. **Invalid day enum**: User A creates exercise with `dayOfWeek: 'funday'` -> `PERMISSION_DENIED`.
9. **Oversized name**: User A writes exercise `name` with 250 chars -> `PERMISSION_DENIED`.
10. **Javascript URL injection**: User A sets `customImageUrl: 'javascript:alert(1)'` -> `PERMISSION_DENIED`.
11. **Unbounded array DoS**: User A sets `completedIds` to 150 items -> `PERMISSION_DENIED`.
12. **WeekKey mismatch / tampering**: User A writes `/users/userA/weeks/2026-W53` with `weekKey: '2026-W01'` -> `PERMISSION_DENIED`.
