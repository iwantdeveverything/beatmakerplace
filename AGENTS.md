<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project Agent Skills

| Skill | Path | Purpose |
| --- | --- | --- |
| `hexagonal-saas-architecture` | `.agents/skills/hexagonal-saas-architecture/SKILL.md` | Enforces Hexagonal (Ports & Adapters) and Screaming Architecture boundaries across `src/modules/{capability}/`. |
| `beatmaker-white-label-saas` | `.agents/skills/beatmaker-white-label-saas/SKILL.md` | Turnkey single-tenant beatmaker storefront, multi-tier licensing (MP3, WAV, Stems, Exclusive), and WhatsApp checkout workflows. |
| `autonomous-env-manager` | `.agents/skills/autonomous-env-manager/SKILL.md` | Autonomous `.env.local` validation, placeholder sanitization, and Firebase SDK auto-sync (`pnpm env:doctor`, `pnpm env:sync-firebase`, `pnpm env:set`). |

## Feature Delivery & 100x Quality Standard

For every new feature issue or major epic, follow this combined workflow:

### Git & Issue Workflow
- Create **1 Parent Epic Issue -> N Sub-issues -> 1 short-lived branch (`feat/*`, `fix/*`, `docs/*`) & 1 focused PR per sub-issue**.
- Use **conventional commits only**. Never commit directly to `main`, never auto-merge PRs, and never add `Co-Authored-By` or AI attribution to commits.
- Keep Issue/PR checklists and verified commit SHAs in sync, and push immediately after verification.

### Applicable `100x` Suite Integration
- **`100x-adhd`**: Use when shaping an open-ended idea into a clear brief before writing code.
- **`100x`**: Run the full feature/app pipeline (*Core -> Build -> Polish -> Must-not-break*) with real Playwright/browser proof.
- **`100x-judge` / `100x-grind`**: Run external model review rounds until the work is ready to ship with zero blockers or major findings.
- **`100x-status` / `100x-continue` / `100x-report`**: Use for multi-turn or paused runs.
- Do not use conflicting non-ship modes (`100x-mockup`, `100x-solo`, `100x-bakeoff`) for production feature issues unless explicitly requested.

### Precedence Rule
Repository standards always take precedence over `100x`'s default single-branch (`100x/<slug>`) naming:
1. Epic/Sub-issue/PR branching and conventional commits.
2. Hexagonal Architecture boundaries (`hexagonal-saas-architecture`).
3. Mandatory Security Gate (`appsec-web-api`, `applied-cryptography`) on auth, API, upload, crypto, and header surfaces.
4. End-to-end `verification` alongside `pnpm test && pnpm lint && pnpm build`.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
