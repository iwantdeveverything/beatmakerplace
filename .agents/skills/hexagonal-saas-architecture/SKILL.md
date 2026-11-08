---
name: hexagonal-saas-architecture
description: "Trigger: software architecture, hexagonal, clean architecture, screaming architecture, domain model, use cases, ports and adapters. Enforce Hexagonal and Screaming Architecture boundaries in Next.js SaaS modules."
license: Apache-2.0
metadata:
  author: enderor
  version: "1.0"
---

## Activation Contract

Activate this skill when:
- Designing or refactoring feature modules under `src/modules/{feature}/`
- Adding domain entities, value objects, repository interfaces (ports), application use cases, or infrastructure adapters
- Reviewing coupling between Next.js UI/routes (`src/app/`, `src/components/`) and persistence SDKs (Firebase, localStorage, REST)

## Hard Rules

- Organize code by business capability (`src/modules/{capability}/`), never by technical layer at the root.
- Enforce the inward dependency rule: `domain` imports nothing outside `domain`; `application` imports only `domain`; `infrastructure` and `context`/`components` depend inward on `domain` and `application`.
- Never import Firebase SDK (`firebase/firestore`, `firebase/auth`), `localStorage`, or Next.js router/headers inside `domain/` or `application/`.
- Define outbound ports (`*.repository.ts`) inside `domain/` and implement concrete adapters (`firestore-*.repository.ts`, `local-*.repository.ts`) inside `infrastructure/`.
- Expose an offline-capable adapter fallback via a factory (`*-repository.factory.ts`) so local development and CI tests run with zero external cloud dependencies.
- Colocate unit tests (`*.test.ts`) with domain entities and application use cases.

## Decision Gates

| Concern | Target Layer | Allowed Dependencies |
| --- | --- | --- |
| Business invariants, pricing, formatting, validation | `src/modules/{feature}/domain/` | Pure TypeScript only |
| Orchestrating repositories, workflows, mutations | `src/modules/{feature}/application/` | `domain/` interfaces & entities |
| Firestore SDK, Browser `localStorage`, HTTP oEmbed | `src/modules/{feature}/infrastructure/` | `domain/`, `src/lib/` |
| React state wiring for Next.js client trees | `src/modules/{feature}/context/` | `domain/`, `application/`, `infrastructure/` factory |

## Execution Steps

1. Inspect `src/modules/{feature}/` to identify existing `domain/`, `application/`, and `infrastructure/` boundaries.
2. Model pure entities, value objects, and validation functions in `domain/{entity}.entity.ts` with colocated Vitest specs in `domain/{entity}.entity.test.ts`.
3. Declare repository contracts in `domain/{entity}.repository.ts`.
4. Implement application use cases in `application/{entity}.use-cases.ts` accepting the repository port via parameter or constructor injection.
5. Implement dual adapters in `infrastructure/` (cloud Firestore + local storage fallback) and wire selection in `infrastructure/{entity}-repository.factory.ts`.
6. Read `references/port-mapping-rules.md` when mapping DTOs or handling persistence errors across boundaries.

## Output Contract

Return:
- Created or updated module paths across `domain/`, `application/`, `infrastructure/`, and `context/`.
- Verification that zero framework or SDK imports leak into `domain/` or `application/`.
- Unit test execution results for domain and application specs.

## References

- `references/port-mapping-rules.md` — Port/adapter mapping conventions and dual-repository fallback patterns.
