# Port and Adapter Mapping Rules

## 1. Domain Purity
- Entities are plain TypeScript interfaces or classes with pure helper functions.
- Never leak Firestore `DocumentData`, `Timestamp`, or `QueryDocumentSnapshot` outside `infrastructure/`. Convert all timestamps to ISO-8601 strings at the adapter boundary.

## 2. Dual-Adapter Resilience Pattern
- Every persistence port in this SaaS provides:
  1. `Firestore{Entity}Repository` for production Google Cloud Firestore persistence.
  2. `Local{Entity}Repository` backed by `localStorage` + deterministic seed data for instant offline evaluation and automated tests.
- The factory (`get{Entity}Repository()`) inspects `isFirebaseConfigured` from `src/lib/firebase.ts` and returns a singleton adapter instance.

## 3. Application Use Cases
- UI components and React contexts call application use cases or domain validators rather than duplicating validation rules in form handlers.
- Normalize and validate user inputs inside `domain/` or `application/` before calling `repository.save()`.
