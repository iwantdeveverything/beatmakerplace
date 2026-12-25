---
name: beatmaker-white-label-saas
description: "Trigger: beatmaker saas, white-label storefront, beat licenses, lease tiers, stems, exclusive rights, producer branding, whatsapp checkout. Build turnkey single-tenant beatmaker SaaS features."
license: Apache-2.0
metadata:
  author: enderor
  version: "1.0"
---

## Activation Contract

Activate this skill when:
- Building or modifying storefront catalog, beat cards, audio player, or checkout flows
- Configuring producer white-label settings (brand identity, hero copy, social links, WhatsApp checkout number, currency)
- Implementing or editing beat license tiers (MP3 Lease, WAV Master, Unlimited Stems, Exclusive Rights)

## Hard Rules

- Persist producer storefront configuration (`StoreSettings`) in the repository (`settings/store` in Firestore with `localStorage` fallback), never solely in browser state without repository sync.
- Never hardcode a dummy phone number, producer name, or single license tier in UI components when `StoreSettings` is available.
- Support multi-tier licensing per beat: Basic/MP3 Lease (`priceStandard`), Premium WAV (`priceWav`), Unlimited Trackout Stems (`priceStems`), and Exclusive Rights (`priceExclusive`).
- Generate WhatsApp checkout links that include beat title, BPM, musical key, chosen license tier name, formatted price, and included deliverables.
- Keep audio streaming zero-cost via headless YouTube IFrame playback and noembed metadata extraction.

## Decision Gates

| User / Producer Goal | Required SaaS Capability |
| --- | --- |
| Buyer clicks "Buy / License" on a beat | Open `LicenseSelectModal` comparing active tiers and deliverables before launching WhatsApp checkout |
| Producer updates brand, hero copy, or WhatsApp in `/admin` | Validate and persist `StoreSettings` via `StoreSettingsRepository` and reflect changes across storefront |
| Producer edits an existing beat in `/admin` | Load beat into editor form, validate BPM/key/prices, and upsert via `BeatRepository.save()` |
| Beat lacks explicit `priceWav` or `priceStems` | Derive sensible tier price from `StoreSettings.licenseTiers` or base `priceStandard` |

## Execution Steps

1. Load `StoreSettings` via `StoreSettingsContext` at the application root so `Navbar`, `HeroSection`, `BeatCard`, `LicenseSelectModal`, and `/admin` share a single source of truth.
2. When rendering beat purchase actions, let the buyer inspect all license tiers (`MP3`, `WAV`, `Stems`, `Exclusive`) and open a pre-filled WhatsApp negotiation link for the selected tier.
3. In `/admin`, provide dedicated management tabs for Catalog (create/edit/delete + YouTube auto-import), Store & Branding (`StoreSettings`), and License Tiers.
4. Read `references/license-tier-standards.md` for standard music production lease terms and pricing defaults.

## Output Contract

Return:
- Updated domain models, storefront components, and CMS views.
- Verification that white-label settings and all license tiers flow end-to-end from `/admin` to WhatsApp checkout links.

## References

- `references/license-tier-standards.md` — Music industry beat lease tiers, deliverables, and pricing structure.
