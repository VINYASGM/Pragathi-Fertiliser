# Project State: Pragathi Fertiliser

## Current Phase: Phase 6 — Ajjampura Belt Localized & Verified
**Last Updated:** 2026-12-07  
**Active Branch:** `feature/offline-store-platform`

### Status Overview
- **Ajjampura Localization Complete**: Platform tailored to the Ajjampura–Tarikere–Kadur belt (`Hebburu`, `Beguru`, `Tamatadahalli` watersheds): 3 local soil profiles (`Kempu Mannu`, `Kappu Mannu` pH > 7.5 no-lime warning, `Mishra Mannu`), 5 soil-gap catalog sections, 3-step `SoilCropFinderIsland` + RSK SHC Matcher (`/soil-finder` & `/`), 3-season `SeasonalBanner` (`60%` May–Aug, `33%` Sep–Dec, `6%` Jan–Apr), `TokenSlipWidget` (WhatsApp Inquiry / Token Slip with acreage & village), sticky leaf-photo WhatsApp CTA, footer Dealer Licence (`FCO/CKM/2026/0142`), and UAHS Shivamogga / UAS Bengaluru PoP attribution.
- **Catalog & Crop Scope**: 17 subcategories / 67 products / 86 SKUs across 16 Ajjampura-belt crops (removed irrelevant `coffee`, `black_pepper`, `bt_cotton`; added `pomegranate`, `mango`, `jowar`, `bengal_gram` + `Bentonite Sulphur 90%`, `Fe-EDTA 12%`, `VAM Mycorrhiza`, `Areca & Coconut Special`, `Potassium Humate Granules`).
- **Verified Stack**: Astro 5 (`output: 'static'`, zero `base` path for root Pages/Vercel deployment), Preact 10 Islands, Tailwind CSS v4, TypeScript 5.8 (`strict: true`), build-time seeded SQLite stock (`better-sqlite3` -> static `dist/api/stock` & unit tests), Service Worker PWA (`public/sw.js` `pragathi-agri-v5`).
- **Verification Results**:
  - `npm test`: `52 / 52` hook guardrail tests passing + `35 / 35` TDD domain/Ajjampura/compliance/calculator/search/catalog/SQLite tests passing.
  - `npm run typecheck`: `tsc --noEmit` exited `0`.
  - `npm run build`: `126 page(s)` built in `dist/` with `dist/index.html` at root (`CalculatorSuiteIsland` `53.91 KB` gz, `SoilCropFinderIsland` `7.16 KB` gz, `CompatibilityCheckerIsland` `5.92 KB` gz).
  - *Note*: Server-only runtime SQLite `POST`/`PATCH` routes (`api/enquiry.ts`, `api/stock/bulk.ts`, `api/stock/audit.ts`, `api/stock/export.ts`, and `POST` in `api/stock.ts`) were removed for `output: 'static'` Pages deployment (`tests/e2e/run-e2e.mjs` targets the standalone `@astrojs/node` server).
- **Governance & Memory Substrate**:
  - [PRD.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Pragathi%20Fertiliser/PRD.md) (v3.0.0)
  - [TRD.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Pragathi%20Fertiliser/TRD.md) (v3.0.0)
  - [Architecture.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Pragathi%20Fertiliser/Architecture.md) (v3.0.0)
  - [ToDo.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Pragathi%20Fertiliser/ToDo.md)
  - [context.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Pragathi%20Fertiliser/context.md)
  - [ADR-0007](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Pragathi%20Fertiliser/docs/adr/0007-astro-preact-sqlite-pwa-architecture.md)

### Remaining Real-World Deployment Steps
1. Swap remaining placeholder metadata in `src/data/storeProfile.ts` (real shop phone/WhatsApp, GPS lat/lng, Plus Code, exact 15-char GSTIN starting `29AA...`, and verified Chikkamagaluru district licences — store name, `"Pragati Nilaya"` T.M.C. Road Ajjampur – 577547 address, `1973` established year, and Zuari/FACT brands are now live) and set `ADMIN_STOCK_PIN` in `.env`.
2. Add real daylight storefront & product pack WebP photos.
3. Run outdoor Karnataka field usability testing prior to public launch.
