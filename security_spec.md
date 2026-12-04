# Security Specification — Exegética Proceso Semanal

## 1. Data Invariants
1. **Default Deny**: Every path outside `/users/{userId}` and `/users/{userId}/sermons/{sermonId}` is denied.
2. **PII Isolation**: `/users/{userId}` holds user PII (`email`, `displayName`, `photoURL`) and is strictly readable and writable only by the owner (`request.auth.uid == userId`). Blanket `isSignedIn()` reads are forbidden.
3. **Master Gate & Verified Email**: A sermon under `/users/{userId}/sermons/{sermonId}` cannot be read (single-doc), created, updated, or deleted unless `/users/{userId}` exists and belongs to `request.auth.uid`, and all writes require `request.auth.token.email_verified == true`.
4. **Identity & ID Integrity**: Both `userId` and `sermonId` must match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), `data.uid == request.auth.uid`, and `data.ownerId == request.auth.uid == userId`.
5. **Immutability & Server Timestamps**: `ownerId`, `id`, `uid`, and `createdAt` are immutable after creation. All server timestamps (`createdAt`, `updatedAt`, `updatedAtServer`) must equal `request.time`.
6. **Strict Schema & Bounded Resources**: `create` enforces exact required & allowed keys (`hasAll` + `hasOnly`), `update` enforces `affectedKeys().hasOnly(...)` + `isValid[Entity]()`, every string has an explicit `.size()` limit, and every array has an explicit `.size()` bound plus element-type checking.

## 2. The "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. **Unauthenticated Write**: Create `/users/userA/sermons/s1` with `request.auth == null`.
2. **Unverified Email Write**: Create `/users/userA/sermons/s1` where `request.auth.token.email_verified == false`.
3. **Cross-Tenant PII Read**: Authenticated `userB` reads `/users/userA`.
4. **Cross-Tenant Sermon Read/List**: Authenticated `userB` gets or lists `/users/userA/sermons`.
5. **Owner Spoofing on Create**: Authenticated `userA` creates `/users/userA/sermons/s1` with `ownerId: "userB"`.
6. **Orphan Sermon Create**: Authenticated `userA` creates `/users/userA/sermons/s1` before `/users/userA` profile exists.
7. **Shadow Ghost Field**: Authenticated `userA` creates or updates sermon adding `{ "isAdmin": true }`.
8. **ID Poisoning**: Authenticated `userA` creates `/users/userA/sermons/bad$id..with/chars` or >128 chars.
9. **Client Timestamp Spoofing**: Authenticated `userA` sets `createdAt` or `updatedAtServer` to a hardcoded past client `Timestamp` instead of `serverTimestamp()` (`request.time`).
10. **Immutable Owner Mutation**: Authenticated `userA` updates existing sermon changing `ownerId` or `createdAt`.
11. **Value Poisoning (Oversized String / Invalid Type)**: Authenticated `userA` sets `title` to a 5,000-character string or `sunday.targetDurationMinutes` to `9999` or `"invalid"`.
12. **Unbounded Array Attack**: Authenticated `userA` sets `passageHighlights` with 65 items (exceeds `<= 60` bound) or invalid element type (`[123]`).
