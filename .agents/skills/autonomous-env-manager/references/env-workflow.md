# Autonomous Environment Variable Workflow

## CLI Commands (`scripts/env-manager.mjs`)

- `pnpm env:doctor`
  Audits `.env.local` and `.env.example`, detects placeholder values (`your_api_key_here`, `your_project_id`), ensures `.env.local` exists, and reports whether the app will boot in `Google Cloud Firestore` mode or `Local Fallback` mode.

- `pnpm env:set KEY=VALUE [KEY2=VALUE2 ...]`
  Idempotently updates or inserts keys inside `.env.local` without clobbering comments or other keys.

- `pnpm env:sync-firebase [projectId]`
  Uses `npx firebase-tools apps:sdkconfig WEB --json` (or active Firebase project) to fetch live Firebase Web SDK credentials and write all `NEXT_PUBLIC_FIREBASE_*` keys into `.env.local` with zero manual copy-pasting.
