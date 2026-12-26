# Analog Synth Lab — Skeuomorphic UX/UI Redesign

Complete visual and tactile reimagination of BeatMakerPlace using the **E · Analog Synth Lab** hardware language (midnight blue-slate chassis, anodized bevels, crisp OLED cyan displays, backlit silicone pads, coral/magenta signal accents, knurled knobs, SVG VU meters, 12-segment peak-hold LEDs). Delivered in deliberate micro-stages with zero shortcuts.

## Specs

- S1: "mira, quiero darle amor a todo el sitio y reimaginarlo totalmente, necesito darle color, sabor, textura, cariño y comprensión a la ux/ui"
- S2: "quiero que reorganices y reconstruyas totalmente todo y te olvides de lo que tenemos hoy en cuanto a ux/ui y quiero algo fresco, nuevo, vamos por etapas, quiero algo skeuomorphic, con todas las microinteracciones y hovers establecidos correctamente"
- S3: "ok, me interesan temas oscuros, generame otra ronda de demos y esfuerzate mas en esos pequeños detalles que la verdad si me estan gustando"
- S4: "eligo la E, analog synth lab, ahora vamos a empezar, pero no quiero que lo hagas todo de golpe, vamonos por micro etapas para dedicarle el suficiente corazon y amor a la reestructuración total de esto sale?"
- S5: Preserve all existing SaaS business behavior: multi-tier licensing (`MP3`, `WAV`, `Stems`, `Exclusive`), WhatsApp checkout links, `StoreSettings` single source of truth, YouTube headless player, RBAC `/admin`, and clean test/lint baseline.

## Tasks

- [x] T1 (S1-S4) [inline]: **Micro-Etapa 1 — Design System & Hardware Primitives** (`globals.css` tokens/textures, `layout.tsx` canvas, `src/components/hardware/*` primitives: `HwRack`, `HwLed`, `HwScreen`, `HwButton`, `HwKnob`, `HwVuMeter`, `HwPeakBar`, `HwToggle`) | commit: `86111c3`
- [x] T2 (S1-S5) [inline]: **Micro-Etapa 2 — Global Shell** (`Navbar` rack strip, `Footer` hardware rail, `CookieConsentBanner` synth drawer) | commit: `761ec4b`
- [x] T3 (S1-S5) [inline]: **Micro-Etapa 3 — Hero & Master Monitor Bus** (`HeroSection` with OLED drop banner, hardware search well, live stereo VU & peak-hold module) | commit: `422661b`
- [x] T4 (S1-S5) [inline]: **Micro-Etapa 4 — Transport Deck Player** (`GlobalBottomPlayer` with OLED display, transport keycaps with LEDs, hardware scrubber, draggable `HwKnob` gain/warmth) | commit: `9bff398`
- [x] T5 (S1-S5) [inline]: **Micro-Etapa 5 — Tactile Catalog & Beat Cards** (`BeatCard` with vinyl peek/spin hover, sleeve glass glare, animated waveform, backlit fav pad; genre/mode pad filters) | commit: `5497e49`
- [x] T6 (S1-S5) [inline]: **Micro-Etapa 6 — Licensing & FAQ** (`LicenseSelectModal` cartridges + OLED WhatsApp ticket preview, homepage license tier strip & FAQ rack cards) | commit: `2e90a65`
- [x] T7 (S1-S5) [inline]: **Micro-Etapa 7 — Secondary Pages** (`/licencias`, `/como-funciona`, `/perfil`, `/privacidad`) | commit: `5b7c89f`
- [x] T8 (S1-S5) [inline]: **Micro-Etapa 8 — Admin Console CMS** (`/admin` styled as a cohesive Analog Synth Lab studio desk) | commit: `fd846d5`

## Log

- L1: User requested full UX/UI reimagination with skeuomorphic craft, microinteractions, hovers, dark-mode focus, and selected **E · Analog Synth Lab**, asking to proceed in careful micro-stages ("vamonos por micro etapas para dedicarle el suficiente corazon y amor").
- L2: Created feature branch `feat/analog-synth-lab-ui` from clean `main` baseline (39/39 Vitest tests passing, ESLint exit 0).
- L3: Showrooms created as standalone artifacts during proposal phase: Round 1 (`beatmakerplace-skeuo-demos.html`) and Round 2 (`beatmakerplace-dark-skeuo-v2.html`).
