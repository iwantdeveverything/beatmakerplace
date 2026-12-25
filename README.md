# BeatMakerPlace — White-Label Single-Tenant Beatmaker SaaS

Turnkey White-Label SaaS storefront and CMS designed for independent music producers and beatmakers. Built with **Next.js 16**, **React 19**, **Tailwind CSS 4**, **Hexagonal & Screaming Architecture**, and **Supabase (Postgres 17 + Row Level Security + Supabase Auth)** (with automatic `localStorage` fallback for local development only).

## Key SaaS Capabilities

- **Zero-Storage Audio Streaming**: Headless YouTube IFrame audio player with persistent bottom transport bar, scrubber, and automatic metadata/BPM/Musical Key extraction via YouTube oEmbed.
- **Multi-Tier Beat Licensing**: 4 customizable license tiers per beat (**Basic MP3 Lease**, **Studio WAV Master**, **Unlimited Trackout Stems**, **Exclusive Rights**) with an interactive `LicenseSelectModal` and pre-filled WhatsApp 1-on-1 checkout links.
- **Turnkey White-Label CMS (`/admin`)**:
  - **Catalog Manager**: Import from YouTube, create, edit in-place, feature, hide/mark sold, or delete beats.
  - **White-Label Branding & Store Settings**: Customize brand name, producer name, hero copy, currency, and WhatsApp sales phone persisted in Supabase Postgres (`public.store_settings`).
  - **License Tier Templates**: Customize license names, base prices, deliverables, stream caps, and included features.
- **Hardened Security & Privacy**:
  - **Role-Based Access Control (RBAC)**: Only users with server-controlled `app_metadata.role = 'admin'` can access `/admin` or write to `public.beats` and `public.store_settings`.
  - **PII Separation**: Customer emails live exclusively in owner-only `public.customer_profiles`. Community directory cards read from `public.public_customer_profiles`, which contains no `email` column and is opt-in (`isPublicProfile: false` by default).
  - **Fail-Closed Auth & Security Headers**: Production mode disables local dev auth fallback, and `next.config.ts` ships OWASP HTTP security headers and a tailored Content-Security-Policy.
- **Autonomous Environment Management**: Built-in CLI (`scripts/env-manager.mjs`) and runtime validator (`src/lib/env.ts`) that detect placeholder tokens and validate Supabase configuration without exposing raw secrets.

## Autonomous Environment Commands

```bash
# Audit .env.local health and active persistence mode
pnpm env:doctor

# Alias for doctor check
pnpm env:status

# Programmatically set or update keys in .env.local without manual file editing
pnpm env:set NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co" NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="sb_publishable_..."
```

## Promoting Your Producer Account to Admin

Register your producer account normally via Supabase Auth, then grant the tamper-proof `admin` role in `raw_app_meta_data` (never `user_metadata`):

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
where email = 'your-producer-email@example.com';
```

After running this SQL, sign out and sign back in so the refreshed JWT carries `app_metadata.role = 'admin'`.

## Development & Verification

```bash
pnpm dev      # Start Next.js 16 Turbopack dev server
pnpm test     # Run Vitest unit test suite (domain, env, auth, importer)
pnpm lint     # Run ESLint static analysis
pnpm build    # Build production Next.js bundle
```
