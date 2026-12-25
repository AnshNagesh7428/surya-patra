# Surya-Patra Firestore Security Spec

## Data Invariants
1. Every document under `/users/{userId}` and `/users/{userId}/kundalis/{kundaliId}` is strictly owned by `request.auth.uid == userId` with `request.auth.token.email_verified == true`.
2. `ownerId` inside every document must equal `request.auth.uid` on create and remain immutable on update.
3. No shadow/ghost fields are permitted (`hasAll` + `hasOnly` on create; `affectedKeys().hasOnly(...)` on update).
4. Document IDs must match `^[a-zA-Z0-9_-]+$` and be <= 128 chars.
5. `latitude` is bounded to `[-90, 90]`, `longitude` to `[-180, 180]`, and `utcOffsetMinutes` to `[-840, 840]`.
6. `createdAt` and `updatedAt` are server timestamps validated against `request.time`.

## Negative Test Payloads ("Dirty Dozen")
1. Unauthenticated read of `/users/alice/kundalis/k1` -> DENIED
2. Unverified email write of `/users/alice/kundalis/k1` -> DENIED
3. Cross-user read: Bob reads `/users/alice/kundalis/k1` -> DENIED
4. Cross-user list: Bob lists `/users/alice/kundalis` -> DENIED
5. Identity spoof: Alice creates `/users/alice/kundalis/k1` with `ownerId: "bob"` -> DENIED
6. Shadow field: Alice creates kundali with extra `isAdmin: true` -> DENIED
7. Invalid ID poisoning: `kundaliId` length > 128 chars -> DENIED
8. Invalid coordinates: `latitude: 120` -> DENIED
9. Invalid date regex: `birthDate: "99/99/20"` -> DENIED
10. Immutable field mutation: Alice updates `ownerId` or `createdAt` -> DENIED
11. Client-forged timestamp: Alice passes fake `updatedAt` != `request.time` -> DENIED
12. Value poisoning: Alice updates `name` to a 500-char string -> DENIED
