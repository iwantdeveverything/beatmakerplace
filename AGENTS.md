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

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
