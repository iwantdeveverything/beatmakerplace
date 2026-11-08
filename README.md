# BeatMakerPlace — White-Label Single-Tenant Beatmaker SaaS

Turnkey White-Label SaaS storefront and CMS designed for independent music producers and beatmakers. Built with **Next.js 16**, **React 19**, **Tailwind CSS 4**, **Hexagonal & Screaming Architecture**, and **Google Cloud Firestore / Firebase Auth** (with automatic zero-config `localStorage` fallback).

## Key SaaS Capabilities

- **Zero-Storage Audio Streaming**: Headless YouTube IFrame audio player with persistent bottom transport bar, scrubber, and automatic metadata/BPM/Musical Key extraction via YouTube oEmbed.
- **Multi-Tier Beat Licensing**: 4 customizable license tiers per beat (**Basic MP3 Lease**, **Studio WAV Master**, **Unlimited Trackout Stems**, **Exclusive Rights**) with an interactive `LicenseSelectModal` and pre-filled WhatsApp 1-on-1 checkout links.
- **Turnkey White-Label CMS (`/admin`)**:
  - **Catalog Manager**: Import from YouTube, create, edit in-place, feature, hide/mark sold, or delete beats.
  - **White-Label Branding & Store Settings**: Customize brand name, producer name, hero copy, currency, and WhatsApp sales phone persisted in Firestore (`settings/store`) with local fallback.
  - **License Tier Templates**: Customize license names, base prices, deliverables, stream caps, and included features.
- **Autonomous Environment Management**: Built-in CLI (`scripts/env-manager.mjs`) and runtime validator (`src/lib/env.ts`) that detect placeholder tokens and synchronize Firebase Web SDK credentials automatically.
- **Production Firestore Security Rules**: Hardened `firestore.rules` with schema, type, range, and `hasOnly` allowlist validation on both `create` and `update`.

## Autonomous Environment Commands

```bash
# Audit .env.local health and active persistence mode
pnpm env:doctor

# Automatically pull Firebase Web SDK config into .env.local via firebase-tools
pnpm env:sync-firebase [project-id]

# Programmatically set or update keys in .env.local without manual file editing
pnpm env:set NEXT_PUBLIC_DEFAULT_BRAND_NAME="Krono Studio" NEXT_PUBLIC_DEFAULT_WHATSAPP=5491122334455
```

## Development & Verification

```bash
pnpm dev      # Start Next.js 16 Turbopack dev server
pnpm test     # Run Vitest unit test suite (domain, env, auth, importer)
pnpm lint     # Run ESLint static analysis
pnpm build    # Build production Next.js bundle
```
