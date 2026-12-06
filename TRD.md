# Technical Requirements Document (TRD): Pragathi Fertiliser — Offline-First Retail Discovery & Agronomic Platform

**Version:** 3.0.0  
**Status:** Stack Selected & Ready for Contract-First Implementation  
**Target Stack:** Astro 5 (SSR/SSG) + TypeScript + Preact Islands + Tailwind CSS + SQLite (`better-sqlite3` / JSON fallback) + Service Worker PWA  

---

## 1. Non-Negotiable Technical Constraints & Performance Budgets

1. **Zero E-Commerce Endpoints or UI**: No `/cart`, `/checkout`, `/orders`, payment SDKs, or order-submission APIs may exist anywhere in the codebase.
2. **Low-Bandwidth & Entry-Level Android Budget (4.7", 2 GB RAM)**:
   - Initial client JS payload strictly **`< 80 KB` gzipped** (Astro zero-JS static/SSR HTML by default; tiny Preact islands hydrated via `client:load` / `client:idle` only for interactive Calculators, Search/Voice, Stock Checker, Pack Selector, Language Switcher, and Lazy Map).
   - Native `<details>` / `<summary>` used for accordions/FAQ/drawers instead of JS accordion libraries.
   - `Noto Sans Kannada UI` subset (`U+0C80-0CFF`) + `Inter` with `font-display: swap` and system Android Kannada fallback; Western Arabic `tabular-nums` (`0–9`).
   - Static Map Facade (`< 35 KB` WebP/SVG inside `aspect-video` 16:9 container to enforce `CLS <= 0.10`); Google Business Profile iframe mounted only on explicit tap.
   - Zero third-party WhatsApp widgets, carousels, or tracking pixels; WhatsApp links use pure `https://wa.me/91XXXXXXXXXX?text=...`.
3. **Offline-First Service Worker (`public/sw.js`)**:
   - Precaches App Shell, CSS, calculator island JS, all 7 calculators' agronomic datasets, land conversion constants, crop guides, and Store Contact/Map Facade/Plus Code.
   - Network-first for `/stock-check` and `/api/stock` (with automatic offline notice fallback); cache-first/stale-while-revalidate for static assets & agronomic pages.

---

## 2. Canonical TypeScript Domain Contracts (`src/contracts/`)

### 2.1 Bilingual & Taxonomy Contracts
```typescript
export type Locale = 'en' | 'kn';

export interface LocalizedText {
  readonly en: string;
  readonly kn: string;
}

export type DivisionId = 'fertilizers' | 'crop_protection' | 'other_products';

export type SubcategoryId =
  // Fertilizers (8)
  | 'nitrogenous' | 'phosphatic' | 'potassic' | 'complex_fertilizers'
  | 'micronutrients' | 'organic_fertilizers' | 'biofertilizers' | 'water_soluble'
  // Crop Protection (6)
  | 'insecticides' | 'fungicides' | 'herbicides' | 'nematicides' | 'acaricides' | 'biopesticides'
  // Other Products (4)
  | 'seeds' | 'pgr' | 'soil_conditioners' | 'accessories';

export type RegulatoryFramework = 'CIBRC' | 'FCO' | 'SEEDS_ACT' | 'NON_REGULATED';
export type ToxicityCategory = 'CAT_1_RED' | 'CAT_2_YELLOW' | 'CAT_3_BLUE' | 'CAT_4_GREEN' | 'NONE';
export type SeedTagColor = 'AZURE_BLUE' | 'OPAL_GREEN' | 'WHITE' | 'GOLDEN_YELLOW';
export type StockStatus = 'IN_STOCK' | 'LIMITED_STOCK' | 'OUT_OF_STOCK' | 'CONFIRMATION_REQUIRED';
```

### 2.2 Product (14 Mandatory PDP Attributes + Statutory & Search Metadata)
```typescript
export interface FormulationGuide {
  readonly code: 'EC' | 'SC' | 'WP' | 'WG' | 'WDG' | 'SL' | 'SP' | 'SG' | 'GR' | 'ZC' | 'OD' | 'FS' | 'PRILLED' | 'GRANULAR' | 'WSF' | 'LIQUID' | 'SEED' | 'HARDWARE';
  readonly mixingCue: LocalizedText;
}

export interface LabelDosageRow {
  readonly cropId: string;
  readonly targetProblemId: string;
  readonly dosePerAcreMin: number;
  readonly dosePerAcreMax: number;
  readonly dosePerLiter?: number;
  readonly doseUnit: 'ml' | 'g' | 'kg' | 'L';
  readonly waterVolumePerAcreL: number;
  readonly phiDays?: number;
  readonly approvedStages: readonly string[];
}

export interface PackVariant {
  readonly skuId: string;
  readonly productId: string;
  readonly packLabel: string;           // e.g., "150 ml", "45 kg", "50 kg", "450 g"
  readonly netQty: number;
  readonly netUnit: 'ml' | 'L' | 'g' | 'kg' | 'unit';
  readonly printedMrpInr: number;
  readonly indicativePriceInr: number;  // Invariant: <= printedMrpInr & <= statutoryCeilingInr
  readonly statutoryCeilingInr?: number;
  readonly isHighVelocityPeak?: boolean;
}

export interface ProductRecord {
  readonly id: string;                  // (1) slug / id
  readonly slug: string;
  readonly name: LocalizedText;         // (1) EN + KN
  readonly brandId: string;             // (2)
  readonly brandName: LocalizedText;
  readonly division: DivisionId;        // (3)
  readonly subcategory: SubcategoryId;
  readonly activeIngredients: LocalizedText; // (4) ISO/IS common name + %
  readonly nutrientGrade?: string;      // e.g. "46-0-0", "18-46-0"
  readonly formulation: FormulationGuide; // (5)
  readonly framework: RegulatoryFramework;
  readonly cibrcRegNo?: string;
  readonly toxicityCategory: ToxicityCategory;
  readonly antidoteNote?: LocalizedText;
  readonly phiDays?: number;
  readonly fcoAadhaarIposRequired?: boolean;
  readonly fcoNbsSubsidized?: boolean;
  readonly seedMeta?: {
    readonly tagColor: SeedTagColor;
    readonly minGerminationPct: number;
    readonly physicalPurityPct: number;
    readonly validityMonths: number;
  };
  readonly recommendedCropIds: readonly string[];    // (8)
  readonly targetProblemIds: readonly string[];      // (9)
  readonly applicationMethod: LocalizedText;         // (10)
  readonly dosageInstructions: LocalizedText;        // (11)
  readonly labelDosages: readonly LabelDosageRow[];  // Verified CIB&RC / UAS / FCO rows
  readonly safetyPrecautions: LocalizedText;         // (12)
  readonly incompatibilityAlerts: readonly LocalizedText[];
  readonly ppeRequired: readonly ('GLOVES' | 'MASK' | 'GOGGLES' | 'FULL_SLEEVES' | 'BOOTS')[];
  readonly manufacturerInfo: LocalizedText;          // (13)
  readonly kanglishAliases: readonly string[];       // Phonetic aliases ("korajen", "bavistin")
  readonly searchKeywords: readonly string[];        // Vernacular symptom/pest terms
  readonly bannedStateCodes?: readonly string[];
  readonly excludedCropIds?: readonly string[];
  readonly regulatoryWatchNote?: LocalizedText;
  readonly packVariants: readonly PackVariant[];     // (6), (7), (14)
  readonly packImageSrc: string;
  readonly labelImageSrc?: string;
}
```

### 2.3 Manual-Freshness Stock State Contract (4-State + 24h Staleness TTL)
```typescript
export interface PackStockRecord {
  readonly skuId: string;
  readonly productId: string;
  readonly manualStatus: StockStatus;
  readonly quantityNote?: string;
  readonly lastUpdatedIso: string;      // ISO-8601 timestamp from staff update
  readonly updatedBy: string;
}

export interface EffectiveStockView {
  readonly skuId: string;
  readonly effectiveStatus: StockStatus; // Auto-degrades to CONFIRMATION_REQUIRED if age > 24h
  readonly isStaleOver24h: boolean;
  readonly lastUpdatedIso: string;
  readonly manualCadenceNote: LocalizedText;
}
```

---

## 3. Compliance Gate Rules (`src/core/compliance.ts`)

1. **Banned Active Exclusion**: `NATIONAL_BANNED_ACTIVES` (incl. `paraquat`, `dicofol`, `dinocap`, `methomyl`, `endosulfan`, `monocrotophos 36% sl`, plus S.O. 4294(E) & S.O. 5234(E) entries) are rejected at dataset load and filtered from search/calculators.
2. **Greenwash Claim Validator**: Rejects any CIB&RC product copy containing `/\b(safe|non-poisonous|non-injurious|harmless)\b/i` per Insecticides Rules Rule 19(8).
3. **Price Ceiling Validator**: Enforces `indicativePriceInr <= printedMrpInr` and `indicativePriceInr <= statutoryCeilingInr` (e.g., Urea 45 kg `<= ₹266.50`, Bt Cotton BG-II `<= ₹901`).
4. **Crop-Pest Label Lock**: Pesticide Calculator Mode A strictly restricts `(product, crop, target)` selection to verified `labelDosages` entries and blocks excluded crops (e.g., Dimethoate on raw-eaten produce, Mancozeb on Guava/Jowar/Tapioca, Chlorpyrifos on Ber/Citrus/Tobacco/Coffee).
5. **Freshness TTL Guard**: `resolveEffectiveStock(record, nowMs)`: if `nowMs - Date.parse(record.lastUpdatedIso) > 24 * 60 * 60 * 1000`, overrides `IN_STOCK` / `LIMITED_STOCK` / `OUT_OF_STOCK` to `CONFIRMATION_REQUIRED` with `isStaleOver24h = true`.

---

## 4. Seven Deterministic Offline Calculators (`src/core/calculators/`)

All 7 calculators execute as pure TypeScript functions shared between server validation/unit tests and client-side offline islands:

| # | Module | Core Equations & Guardrails |
| :--- | :--- | :--- |
| **1** | `fertilizer.ts` | `Target_nutrient = RDF_per_acre * Acres * SHC_factor`; P-source first (`P_product_kg = (Target_P2O5 / Grade_P_pct) * 100`), subtract bonus N from DAP (`18%`) or Complex (`20%/12%/10%`) before `Urea_kg = (Remaining_N / 46) * 100` (`45 kg` bags) & `MOP_kg = (Target_K2O / 60) * 100` (`50 kg` bags). Arecanut `555 palms/ac` (`100:40:140 g/palm/yr` full, `1/3` Yr 1, `2/3` Yr 2). DAP + Zinc incompatibility alert. |
| **2** | `pesticide.ts` | Strict 2-Mode Gate (Verified SKU label OR physical bottle rate). `DosePerL = DosePerAcre / WaterLPerAcre`; `DosePerTank = DosePerL * TankL`; `TotalProduct = DosePerL * TotalWaterL`. Optimal retail pack breakdown + Toxicity Diamond + PHI + Mixing Order (`WP/WG -> SC -> EC -> SL -> Sticker`) + S.O. 4294(E)/5234(E) cross-check. |
| **3** | `seed.ts` | Crop & sowing method norms (`Ragi Drill 8 vs Broadcast 20 kg/ac`, `Paddy Inbred 15 vs Hybrid 7 vs SRI 2 kg/ac`, `Maize 6 kg/ac`, `Bt Cotton 0.9 kg/ac`). `RealValue = (Purity * Germination) / 100`; `AdjustedRate = (BaseRate / RealValue) * 100`; `<75%` rejection alert. |
| **4** | `area.ts` | `Acres_total = Acres + Guntas / 40`. Constants: `1 ac = 40 guntas = 100 cents = 43,560 sq ft = 4,046.86 sq m = 0.404686 ha`; `1 gunta = 1,089 sq ft = 2.5 cents`. Emits RTC trap alert when Guntas entered (`2A 15G = 2.375 ac != 2.15 ac`) + Bigha state-variance warning. |
| **5** | `spray.ts` | Presets (`120-200 L/ac` field crops, `200-300 L/ac` mature arecanut) OR `10m x 10m` calibration (`WaterPerAcre = (WaterUsed / PlotSqm) * 4047`). `TotalWater = WaterPerAcre * Acres`; `FullTanks = floor(TotalWater / TankL)`; `RemainderL = TotalWater - FullTanks * TankL`. |
| **6** | `cost.ts` | `ExactCost = sum((ExactKg / BagKg) * BagPrice)`; `WholeBagCost = sum(CeilBags * BagPrice)`; side-by-side DAP (`₹1,350`) vs SSP (`₹500`) vs 20:20:0:13 (`₹1,250`) cost + bonus Sulphur kg readout; statutory MRP footnote. |
| **7** | `shc.ts` | Evaluates `pH < 5.5` (Lime/Dolomite), `pH > 8.5` (Gypsum + Zn/Fe EDTA lockout), `EC > 4.0` (salinity drainage). Converts `P2O5 = P * 2.29`, `K2O = K * 1.20`. Applies KSDA/UAS `±25%` (`1.25 / 1.00 / 0.75`) or National `±30%` (`1.30 / 1.00 / 0.70`) LMH multiplier. |

---

## 5. Persistence & Staff Stock Update API (`/admin/stock`, `/api/stock`)

- **Database**: SQLite (`data/store.db`) via `better-sqlite3` (with automatic JSON seed initialization from `src/data/stock-seed.json` and zero-config resilience in serverless/test environments).
- **Endpoints**:
  - `GET /api/stock`: Returns current effective stock views (computing 24h staleness dynamically).
  - `POST /api/stock`: Protected by HTTP Basic / PIN session (`ADMIN_STOCK_PIN` env var, default dev PIN documented in `.env.example`), updates `manualStatus`, `quantityNote`, `lastUpdatedIso`, and `updatedBy` in SQLite.
  - `GET /api/health`: Healthcheck endpoint.

---

## 6. Bilingual Search & Voice Input Contract (`src/core/search.ts`)

- Normalizes queries across Unicode Kannada, lowercase English, and phonetic Kanglish (`ph -> f`, `j -> z`, vowel stretching, common tokens like `korajen -> coragen`, `yuria -> urea`, `bavistin -> carbendazim`, `koleroga -> copper oxychloride`).
- Returns grouped matches across 4 buckets (`products`, `activeIngredients`, `crops`, `problems`).
- Client search component attaches Web Speech API (`SpeechRecognition || webkitSpeechRecognition`) with `lang = locale === 'kn' ? 'kn-IN' : 'en-IN'` when supported, hiding or gracefully falling back to OS Gboard dictation when absent.
