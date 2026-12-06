# ADR-0007: Astro SSR/SSG, Preact Islands, SQLite & Offline-First PWA Architecture

- **Status**: Accepted
- **Date**: 2026-12-06
- **Authors**: User & Antigravity Agent
- **Tags**: #architecture #astro #preact #sqlite #pwa #offline-first #karnataka

---

## Context & Problem Statement
Pragathi Fertiliser is a mobile-first, bilingual (Kannada and English) offline-first retail discovery, agronomic education, and store-visit platform serving farmers across Karnataka and South India. Target users operate primarily on budget Android smartphones (4.7-inch screens, 2 GB RAM, variable 3G/4G networks) in bright outdoor daylight. The architecture must strictly exclude e-commerce cart/checkout flows, guarantee an initial client JS payload `< 80 KB` gzipped, run all 7 agricultural calculators 100% offline, and support twice-daily manual store stock updates with automatic 24-hour staleness degradation.

---

## Decision Drivers
- Meet Google Core Web Vitals (`LCP <= 2.5 s`, `INP <= 200 ms`, `CLS <= 0.10`) and `< 80 KB` gzipped client JS budget on 2 GB RAM Android devices.
- Deliver instant SSR/SSG HTML with zero SPA splash screens and native `<details>` accordions.
- Isolate interactive calculator, search/voice, pack-stock, and lazy-map islands using minimal Preact hydration.
- Persist twice-daily manual stock statuses (9 AM & 3 PM) with server-verified 24-hour staleness protection via a lightweight protected `/admin/stock` portal.
- Align with [[0001-memory-substrate-graphify-obsidian|ADR-0001]], [[0002-antigravity-lifecycle-hooks|ADR-0002]], [[0003-adr-specification-and-invariants|ADR-0003]], and [[0005-behavioral-skills-suite|ADR-0005]].

---

## Considered Options
1. **Astro 5 (SSR via Node adapter) + Preact Islands + Tailwind CSS + SQLite (`better-sqlite3`) + Service Worker PWA**
2. Next.js (App Router) + React + Prisma + SQLite
3. SvelteKit + Tailwind CSS + SQLite
4. Express SSR + Vanilla JS

---

## Decision Outcome
**Chosen Option**: Option 1 (**Astro 5 + TypeScript + Preact Islands + Tailwind CSS + SQLite + Service Worker PWA**) because Astro ships 0 KB JavaScript for static/editorial sections (Categories, Statutory Panels, About, Store Details, Crop Guides) and hydrates lightweight Preact (~4 KB runtime) islands exclusively for the 7 offline calculators, bilingual/Kanglish/voice search, PDP pack-size selector, stock-check matrix, and lazy map loader—easily satisfying the `< 80 KB` gzipped budget while sharing pure TypeScript modules (`src/core/`) across server and client.

### Positive Consequences
- Static and SSR sections render immediately over 2G/3G with near-zero main-thread blocking.
- Pure TypeScript core (`src/core/`) runs identically in Node TDD tests, Astro SSR routes, and offline Preact calculator islands.
- SQLite (`data/store.db`) stores manual stock timestamps locally with zero external DB server overhead, backed by automatic seed fallback.

### Negative Consequences / Tradeoffs
- Interactive islands must pass explicit props/JSON snapshots rather than sharing a single global React context tree; solved cleanly via URL params, `localStorage` state, and custom `pg-locale-change` events.

---

## Invariants & Compliance Rules
1. **Zero E-Commerce Invariant**: No shopping cart, checkout route, payment gateway, or order-placement API may be introduced.
2. **Initial JS Budget**: Client JS emitted for initial page load must remain strictly under `80 KB` gzipped.
3. **Compliance-as-Middleware**: Statutory CIB&RC bans (S.O. 4294(E), S.O. 5234(E)), Rule 19(8) greenwash guards, FCO caps, and 24-hour stock staleness rules execute inside `src/core/` before UI rendering.
4. **Bilingual Parity**: Every domain entity and calculator label carries verified `en` and `kn` strings; Kannada body text enforces `>= 16 px` and `>= 1.65x` line-height without `overflow: hidden` clipping.
