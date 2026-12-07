# System Architecture Document: Pragathi Fertiliser

**Version:** 3.1.0  
**Status:** Ajjampura Belt Localized Architecture (`ADR-0007`)  
**Stack:** Astro 5 (SSR/SSG) + TypeScript + Preact Islands + Tailwind CSS + SQLite + Service Worker PWA  

---

## 1. Architectural Principles

1. **Offline-First Retail Discovery, Zero E-Commerce**: Every route, component, and CTA drives physical store visits, phone calls, and WhatsApp consultations. Cart, checkout, payment, and online delivery abstractions are structurally absent.
2. **Compliance-as-Middleware**: Statutory gates (CIB&RC bans, Rule 19(8) greenwash filter, FCO ceilings/incompatibilities, 24h stock staleness degradation) run in shared pure TypeScript modules before rendering or calculation.
3. **Astro Islands & `<80 KB` JS Budget**: Pages render as semantic SSR/SSG HTML with native `<details>` accordions and `0 KB` `tel:`/`wa.me` links; Preact islands hydrate only where interactivity is essential (Calculators, Search/Voice, Pack Stock Switcher, Bilingual Toggle, Lazy Map Facade).
4. **Deterministic Pure Core**: All 5 calculators (`fertilizer`, `pesticide`, `area`, `spray`, `cost`) and search/compliance logic live in framework-agnostic TypeScript modules under `src/core/`, shared identically between Node TDD tests, Astro SSR pages, and offline PWA islands.
5. **Bilingual Parity & Outdoor Ergonomics**: English (`EN`) and Kannada (`KN`) strings live in structured domain records (`LocalizedText`), paired with outdoor-contrast tokens (`#FAF8F4` alabaster, `#1C231F` charcoal-pine, `#1F5137` botanical green, `#126E3C` WhatsApp green) and fluid `≥48 px` touch targets.

---

## 2. High-Level System Topology

```mermaid
flowchart TD
    Farmer["Farmer Browser (Budget Android / 3G-4G / Offline PWA)"] --> SW["Service Worker Cache (App Shell + 5 Calcs + Crops + Map Facade)"]
    Farmer --> AstroEdge["Astro SSR / Static Router (13 Farmer Screens + /admin/stock)"]

    subgraph Islands["Preact Interactive Islands (<80 KB gzip total)"]
        SearchIsland["Bilingual + Kanglish + kn-IN Voice Search"]
        PackStockIsland["PDP Pack-Size Selector & Live Freshness Stamp"]
        CalcIslands["5 Offline-Capable Calculators + localStorage Drafts"]
        StockCheckerIsland["/stock-check Matrix & In-Stock Substitutes"]
        MapFacadeIsland["Static WebP Map Facade + Lazy Map Loader"]
    end

    AstroEdge --> Islands

    subgraph PureCore["Pure TypeScript Domain & Compliance Core (src/core/)"]
        Compliance["Compliance Gate (S.O. 4294/5234(E), Rule 19(8), FCO Caps)"]
        SearchCore["4-Layer Index & Kanglish Transliteration Engine"]
        Agronomy["10 Karnataka Zones, Crop Stages & Symptom Matcher"]
        Calcs["5 Verified Calculators + 2A 15G RTC Guardrail"]
        StockTTL["4-State Stock & 24h Auto-Staleness Engine"]
    end

    Islands --> PureCore
    AstroEdge --> PureCore

    subgraph DataLayer["Data & Persistence Layer"]
        SeedCatalog["Bilingual Catalogue, Crops, Zones, Brands, Licences (src/data/)"]
        SQLiteDB["SQLite Store Stock DB (data/store.db) + /api/stock"]
    end

    PureCore --> SeedCatalog
    StockTTL --> SQLiteDB
    Staff["Store Staff (/admin/stock)"] --> SQLiteDB
```

---

## 3. Directory & Module Boundaries

- `src/contracts/`: Canonical TypeScript interfaces (`product.ts`, `stock.ts`, `calculator.ts`, `agronomy.ts`, `store.ts`).
- `src/core/`: Pure domain logic (`compliance.ts`, `stockFreshness.ts`, `search.ts`, `calculators/{fertilizer,pesticide,area,spray,cost}.ts`).
- `src/data/`: Agronomically grounded bilingual store datasets (`storeProfile.ts`, `ajjampuraAgronomy.ts`, `taxonomy.ts`, `zones.ts`, `crops.ts`, `problems.ts`, `products.ts`, `productsExtra.ts`, `stock-seed.json`).
- `src/server/`: SQLite repository (`stockRepository.ts`) with automatic 24h TTL calculation and PIN-protected stock updates.
- `src/components/`: Reusable Astro static UI (`SeasonalBanner.astro`, `TokenSlipWidget.astro`, `ProductCard.astro`, `StockBadge.astro`, `ToxicityDiamond.astro`) + Preact islands (`SoilCropFinderIsland.tsx`, `SearchBarIsland.tsx`, `PackStockSelectorIsland.tsx`, `StockCheckerIsland.tsx`, `CalculatorSuiteIsland.tsx`, `LazyMapIsland.tsx`, `AdminStockIsland.tsx`).
- `src/pages/`: All farmer screens (`/`, `/soil-finder`, `/products`, `/products/[category]`, `/products/[category]/[slug]`, `/crops`, `/crops/[crop]`, `/problems`, `/calculators/[tool]`, `/calculators/results`, `/stock-check`, `/visit-contact`, `/about`) + `/admin/stock` + `/api/stock` + `/api/health`.
- `public/`: `sw.js` (offline Service Worker), `manifest.webmanifest`, static WebP/SVG category & crop illustrations, and `<35 KB` Static Map Facade.
- `tests/`: Automated unit, compliance, calculator, staleness, search, and route verification tests.

---

## 4. Workspace Governance & Safety Substrate

- **Lifecycle Hooks (`.antigravity/hooks.json`)**: `branch-guard.js` (protects `main`), `shell-sandbox.js`, `lint-enforcer.js`, `knowledge-injector.js`, `open-pr-on-goal.js`.
- **Memory Substrate**: `.antigravity/graph.json`, `docs/adr/` (`ADR-0001`–`ADR-0007`), `docs/architecture/`.
- **Review Gates**: `.coderabbit.yaml` + `.agents/skills/`.
