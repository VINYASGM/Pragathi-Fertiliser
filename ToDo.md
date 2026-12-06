# ToDo / Roadmap: Pragathi Fertiliser Offline-First Store Platform

## Phase 0: Workspace Guardrails, Memory Substrate & Review Gates [COMPLETED]
- [x] Antigravity lifecycle hooks (`branch-guard.js`, `shell-sandbox.js`, `lint-enforcer.js`, `knowledge-injector.js`, `open-pr-on-goal.js`)
- [x] Memory substrate (`docs/adr/` ADR-0001 to ADR-0006, `.antigravity/graph.json`, `docs/architecture/`)
- [x] Behavioral skills suite (`.agents/skills/`) & CodeRabbit review gate (`.coderabbit.yaml`)
- [x] Automated guardrail test suite (`tests/test-hooks.js` — 52/52 passing)

## Phase 1: Reconciled Product, Domain & Technical Planning [COMPLETED]
- [x] Reconcile specification to strictly offline-first, zero-e-commerce retail discovery, agronomic education & store-visit platform
- [x] Lock 3-division / 18-subcategory taxonomy, 14-attribute PDP + 2025–2026 Indian statutory gates (CIB&RC, FCO, Seeds Act, 10 Karnataka zones)
- [x] Lock 7 verified offline-capable calculators, 4-state manual-freshness stock model (24h TTL), 13 priority screens + `/admin/stock`, and 14-pillar outdoor daylight design system
- [x] Select tech stack: Astro 5 (SSR/SSG) + TypeScript + Preact Islands + Tailwind CSS + SQLite + Service Worker PWA
- [x] Update `PRD.md`, `TRD.md`, `Architecture.md`, `ToDo.md`, `State.md`, and `context.md`

## Phase 2: Branching, ADR-0007, Contracts & Task Breakdown [COMPLETED]
- [x] Switch off protected `main` onto `feature/offline-store-platform`
- [x] Record `ADR-0007` in `docs/adr/0007-astro-preact-sqlite-pwa-architecture.md` and update `docs/adr/README.md`
- [x] Generate atomic `prd.json` task breakdown via `to-prd`
- [x] Define contract-first TypeScript interfaces in `src/contracts/` (`design-an-interface`)

## Phase 3: Project Scaffold & TDD Core Engines (Zero-E-Commerce) [COMPLETED]
- [x] Initialize Astro 5 + Preact + Tailwind + TypeScript + `better-sqlite3` project & verify build
- [x] Write failing TDD tests for Compliance Gate & 24h Stock Staleness → implement `src/core/compliance.ts` & `src/core/stockFreshness.ts` (5/5 passing)
- [x] Write failing TDD tests for all 7 Calculators → implement `src/core/calculators/*` (9/9 passing)
- [x] Write failing TDD tests for 4-Layer Bilingual + Kanglish Search Engine → implement `src/core/search.ts` (3/3 passing)

## Phase 4: Bilingual Data Catalog, 14-Pillar Design System & All 13+1 Screens [COMPLETED]
- [x] Populate bilingual (`EN` + `KN` + Kanglish) datasets in `src/data/` across all 18 subcategories, 10 Karnataka zones, priority crops & stages, symptom cards, brands & licences
- [x] Build 14-pillar outdoor daylight design system (`#FAF8F4`, `#1F5137`, `#B5471E`, `#C47D12`, `#126E3C`), 56 px sticky top bar, and 4-tab mobile thumb-zone navigation
- [x] Implement all 13 farmer screens (`/`, `/products`, `/products/[category]`, `/products/[category]/[slug]`, `/crops`, `/crops/[crop]`, `/problems`, `/calculators/[tool]`, `/calculators/results`, `/stock-check`, `/visit-contact`, `/about`)
- [x] Implement protected Staff Stock Update Portal (`/admin/stock` + `/api/stock`) backed by SQLite (`data/store.db`)
- [x] Implement Service Worker PWA (`public/sw.js`), Web Manifest, Static Map Facade (`<35 KB`), and SVG product illustrations

## Phase 5: Verification, Bundle Budget & Graphify Refresh [COMPLETED]
- [x] Run full automated test suite (52/52 hook tests + 21/21 unit/compliance/calculator/search/catalog tests passing)
- [x] Run `tsc --noEmit` (0 errors) and `astro build` (client JS ~20 KB gzipped on Home, ~48 KB gzipped on Calculators — well under `<80 KB` budget)
- [x] Verify all 22 live HTTP routes (`200 OK`, zero cart/checkout strings, `/api/stock` 401/200 auth verified)
- [x] Refresh Graphify AST topology (`npm run graphify -- --output .antigravity/graph.json --obsidian docs/architecture`)

## Next / Field Validation Backlog
- [ ] Replace placeholder store address, phone/WhatsApp, GPS coordinates, Plus Code, and district licence numbers in `src/data/storeProfile.ts` with final verified shop records
- [ ] Replace SVG product/store placeholders with genuine daylight WebP storefront & pack photographs
- [ ] Conduct 12–15 moderated Kannada outdoor daylight usability sessions near Mandya APMC / RSK on ₹8,000-tier Android handsets
