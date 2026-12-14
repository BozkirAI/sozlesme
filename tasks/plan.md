# Implementation Plan: BozkırEdu Sözleşme ve Resmi Tutanak Stüdyosu

## Overview
BozkırEdu Sözleşme ve Resmi Tutanak Stüdyosu (`sozlesme.bozkiredu.org`), yazılımcılar, tasarımcılar, serbest çalışanlar ve kurumlar için ücretsiz, reklamsız, filigransız, sunucusuz ve çevrimdışı çalışabilen (PWA) bir sözleşme hazırlama, çift taraflı imza/kaşe ekleme, Web Crypto SHA-256 belge bütünlük mühürleme ve vektörel A4 PDF üretme platformudur.

## Architecture Decisions
- **Stack**: Vite 6 + React 19 + TypeScript 5.8 + Tailwind CSS v4 + Lucide React + Vitest.
- **Design System**: BozkırEdu editoryal monokrom tasarım dili (`bw-light`, `bw-dark`, `paper`, `midnight` tema ön ayarları), başlıklar için `Plus Jakarta Sans`, resmi A4 hukuk dizgisi için `Source Serif 4` / `Plus Jakarta Sans` seçici, TC/VKN/IBAN/SHA-256 alanları için `JetBrains Mono`.
- **Offline & Privacy First**: Tüm 6 Türkçe sözleşme şablonu, Türkçe sayı-yazı çevirici, vektörel QR kod üretici, Web Crypto SHA-256 bütünlük motoru, kelime düzeyinde diff motoru, IndexedDB profil deposu ve `@media print` A4 PDF motoru %100 istemci tarafında çevrimdışı çalışır.
- **Zero-Raster Vector A4 PDF**: Tarayıcının yerleşik vektörel baskı motoru (`@page { size: A4; margin: 14mm; }`) ile seçilebilir metin, vektörel QR SVG ve `break-inside: avoid` sayfa kırma kuralları uygulanır.
- **Optional OpenRouter BYOK**: API anahtarı yalnızca `localStorage` içinde saklanır; anahtarsız kopyalanabilir istemler her zaman erişilebilirdir.

## Task List

### Phase 1: Foundation & Design System
- [ ] Task 1: Project scaffolding (`package.json`, Vite, TS, Tailwind v4, Vitest, `LICENSE`, `scripts/check-budget.mjs`)
- [ ] Task 2: BozkırEdu editorial CSS design tokens, theme presets, zero-flash boot curtain, A4 print CSS, and GPU motion utilities

### Checkpoint: Foundation
- [ ] `npm run typecheck` and `npm run build` succeed cleanly

### Phase 2: Core Engines (Testable Pure Modules)
- [ ] Task 3: Domain types, Turkish number-to-words (`tutarYaziyla`), Turkish provinces list, and 6 comprehensive offline contract templates + dynamic clause engine
- [ ] Task 4: Web Crypto SHA-256 canonical sealing & tamper verification engine + pure vector QR code SVG generator
- [ ] Task 5: Word-level clause diff engine, IndexedDB profile store, undo/redo state manager, and `.bozkirsozlesme.json` round-trip serializer
- [ ] Task 6: Comprehensive Vitest suite covering all engines

### Checkpoint: Core Engines
- [ ] `npm test` passes with 100% green assertions

### Phase 3: Studio UI, Interactive Signature, Verification Gate & Diff Viewer
- [ ] Task 7: Landing showcase + template gallery with cursor spotlight + top studio bar with View Transitions theme switch & Low-RAM toggle
- [ ] Task 8: Split Studio left configurator (6 tabs with CSS `linear()` sliding pill: Taraflar, Kapsam, Ücret, Koruma, Maddeler, İmza & Mühür) + velocity-sensitive Bézier signature pad + calligraphic generator + PNG stamp uploader
- [ ] Task 9: Pure white A4 live preview paper with live clause spotlight, FLIP clause animations, SHA-256 400ms hex scramble seal, page footer QR, and print layout
- [ ] Task 10: Document Verification Gate (`Belge Doğrula`), Version Diff Viewer (`Sürüm Farkı`), and OpenRouter BYOK Assistant Drawer

### Checkpoint: Full Application
- [ ] `npm run typecheck`, `npm test`, `npm run build`, and `npm run check:budget` all pass

### Phase 4: PWA, SEO, Assets, Playwright Verification & Demo GIF
- [ ] Task 11: SEO metadata (`index.html`, `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, `sw.js`, `_headers`, SVG/PNG brand icons & OG cover)
- [ ] Task 12: Playwright end-to-end verification (desktop, mobile, dark/light, A4 print media emulation, zero console/page errors) + 960×540 `docs/assets/demo.gif` capture
- [ ] Task 13: Humanized BozkırEdu-style `README.md` with badges and embedded demo GIF + final verification pass

## Risks and Mitigations
| Risk | Impact | Mitigation |
|---|---|---|
| Bundle size exceeding budget due to fonts/libraries | Med | Subset fonts (latin + latin-ext), no heavy PDF/QR third-party libs, enforce via `scripts/check-budget.mjs` |
| Signature canvas blurry on HiDPI displays | Med | Scale backing canvas by `window.devicePixelRatio` and normalize Bézier stroke velocity |
| Print layout breaking signature block across pages | High | Strict `break-inside: avoid` on `.a4-clause`, `.a4-payment-table`, `.a4-signatures` and Playwright `@media print` verification |
| Non-deterministic JSON key ordering breaking SHA-256 verification | High | Canonical recursive key-sorting serializer shared by both sealing and verification |
