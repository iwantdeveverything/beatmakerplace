---
name: autonomous-env-manager
description: "Trigger: environment variables, .env, .env.local, dotenvx, firebase config, secrets management, env validation. Manage, validate, and provision environment variables autonomously without manual user editing."
license: Apache-2.0
metadata:
  author: enderor
  version: "1.0"
---

## Activation Contract

Activate this skill when:
- Inspecting, validating, adding, or updating environment variables (`.env.local`, `.env.example`, `src/lib/env.ts`)
- Connecting Firebase / Google Cloud credentials or diagnosing missing configuration
- Ensuring the user never has to manually edit `.env.local` files

## Hard Rules

- Never ask the user to manually open or edit `.env.local` by hand when the agent can run `pnpm env:doctor`, `pnpm env:set`, or `pnpm env:sync-firebase`.
- Never log raw secret keys in chat responses; report variable names and validation status only.
- Treat placeholder strings (`your_api_key_here`, `your_project_id`, `changeme`, `todo`) as unconfigured (`isFirebaseConfigured === false`) inside `src/lib/env.ts`.
- Keep `.env.example` synchronized with every new environment variable added to `src/lib/env.ts`.

## Decision Gates

| Situation | Autonomous Agent Action |
| --- | --- |
| Need to check current `.env.local` health | Run `pnpm env:doctor` (`node scripts/env-manager.mjs doctor`) |
| Firebase CLI / MCP project is authenticated | Run `pnpm env:sync-firebase` (`node scripts/env-manager.mjs sync-firebase`) to pull web SDK config into `.env.local` automatically |
| Setting or updating specific env keys | Run `pnpm env:set KEY=VALUE` (`node scripts/env-manager.mjs set KEY=VALUE`) |
| `.env.local` is missing or has placeholders | Bootstrap `.env.local` automatically and run in resilient Local/Dev fallback until cloud auth is available |

## Execution Steps

1. Centralize all environment reads and placeholder sanitization in `src/lib/env.ts`.
2. Run `pnpm env:doctor` to audit `.env.local` against required schema keys and detect placeholder tokens.
3. If the user provides a Firebase project ID or has `firebase-tools` authenticated, run `pnpm env:sync-firebase [projectId]` to extract the Web App SDK config and write `.env.local` automatically.
4. Verify configuration logic with unit tests in `src/lib/env.test.ts`.
5. Read `references/env-workflow.md` for CLI flags and `@dotenvx/dotenvx` encryption usage.

## Output Contract

Return:
- Output of `pnpm env:doctor` showing variable readiness and active mode (`cloud` vs `local-fallback`).
- Confirmation that `.env.example` and `src/lib/env.ts` remain in sync.

## References

- `references/env-workflow.md` — Commands and architecture for `scripts/env-manager.mjs` and `src/lib/env.ts`.
