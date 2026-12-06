# Product Requirements Document (PRD): Pragathi Fertiliser — Bilingual Offline-First Agricultural Input Store & Agronomic Platform

**Version:** 3.0.0  
**Status:** Approved Scope & Stack (Astro SSR/SSG + Preact Islands + Tailwind CSS + SQLite/JSON + PWA)  
**Target Region:** Karnataka & South Indian Agricultural Belts (10 NARP Agro-Climatic Zones + Statutory Pan-India Baseline)  
**Languages:** Kannada (`KN`) & English (`EN`) First-Class Bilingual Parity + Phonetic "Kanglish" Search  

---

## 1. Executive Summary & Product Vision

**Pragathi Fertiliser** is a mobile-first, bilingual (Kannada and English), offline-resilient retail discovery, agronomic education, and physical store-visit platform for a licensed agricultural input store in Karnataka.

### 1.1 Explicit Non-Goals (Zero E-Commerce Policy)
Built strictly around how South Indian farmers evaluate and purchase farm inputs—where subsidized fertilizers require physical Aadhaar-biometric iPOS billing and acute pest outbreaks require same-day local pickup and trusted counter advice—the platform **strictly excludes all e-commerce transaction workflows**:
- **No** shopping cart or "Add to Cart" buttons
- **No** online checkout, payment gateway, or UPI/card collection
- **No** online order placement, home delivery flow, or courier shipment tracking
- **No** customer login walls or order management portal

### 1.2 Six Operational Farmer Objectives
Every screen, calculator, and statutory badge advances six concrete objectives:
1. **Discover agricultural products** across 3 divisions, 18 subcategories, and 6 discovery pathways (including Kannada & Kanglish phonetic search).
2. **Understand crop, growth-stage, and symptom suitability** grounded in Karnataka zones and institutional agronomy (UAS Bengaluru, UAS Dharwad, ICAR-CPCRI, Coffee Board CCRI, ICAR-IIHR).
3. **Calculate verified input quantities** for exact Karnataka RTC land holdings (`Acres + Guntas`), tank volumes, seed rates, whole-bag costs, and Soil Health Card (SHC) targets.
4. **Check transparent store availability** by exact pack size before travelling, backed by explicit manual update timestamps and 24-hour staleness protection.
5. **Locate and navigate to the physical store** with one-tap Google Maps two-wheeler/tractor directions, spoken rural landmarks, offline Plus Code, and a lightweight Static WebP Map Facade.
6. **Contact store staff immediately** by phone (`tel:`) or context-pre-filled WhatsApp (`wa.me`) for stock confirmation, leaf-photo diagnostics, and counter advice.

---

## 2. Target Farmer Archetypes & Empirical Design Drivers

Grounded in Karnataka rural ICT studies (Bagalkot, Mysuru, Haveri, Gadag, Belagavi; UAS Dharwad) and budget Android benchmarks (4.7-inch screens, 2 GB RAM, variable 3G/4G):

| Archetype | Primary Intent | Key Pain Points Resolved |
| :--- | :--- | :--- |
| **1. Small-Scale Farmer (1–3 acres)** | Small packs (100 ml, 1–2 urea bags) across Mungaru & Hingaru | RTC `2A 15G` entered as `2.15` instead of `2.375` ac; bottle-cap dosing; wasted trips when stock finishes |
| **2. Medium & Large Farmer (5–25+ acres)** | Bulk carriers (DAP vs SSP vs 20:20:0:13), drip WSFs, perennial schedules | Multi-bag tallies, SHC LMH adjustments, plantation per-palm math, bulk-lot WhatsApp confirmation |
| **3. Limited Digital Literacy / Leapfrog User** | Voice calls, WhatsApp voice notes, visual recognition | Flat 4-tab thumb-zone bar (no hamburger drawer), static flat illustrations, `kn-IN` voice search, 1-tap Call/WhatsApp |
| **4. Product-Familiar Farmer** | Searches trade name (`Coragen`, `Amistar Top`) or active molecule | Phonetic Kanglish aliases (`korajen`, `bavistin`, `yuria`, `koleroga`) + explicit Search submit button |
| **5. Crop-Problem Aware, Solution Unaware** | Yellowing leaves, curled chilli flowers, arecanut Koleroga | Visual `Crop → Stage → Symptom` diagnostic explorer separating deficiencies vs pests vs diseases, IPM first |
| **6. Pre-Visit Stock Checker** | Preparing bike/tractor trip during narrow spray/sowing window | Pack-size Availability Checker, manual update timestamps (9 AM & 3 PM), 24h auto-staleness guard, in-stock substitutes |

---

## 3. Information Architecture & 13 Priority Screens (+ Staff Stock Portal)

Maximum 3-level shallow navigation with visible breadcrumbs and `"View All"` links at every tier. Mobile uses a 56 px sticky top bar (`Logo`, `ಕನ್ನಡ | EN`, `Call`) + 64 px 4-tab bottom thumb-zone bar (`Home / ಮುಖಪುಟ`, `Products / ಉತ್ಪನ್ನಗಳು`, `Calculators / ಗಣಕಯಂತ್ರ`, `Stock & Visit / ದಾಸ್ತಾನು / ವಿಳಾಸ`).

| Screen | Route | Core Role |
| :--- | :--- | :--- |
| **A. Homepage** | `/` | Open status strip, Voice+Text Search, 2×2 Quick Bento, 6-tile Categories, Karnataka Crop Strip, 4-card Problem Explorer, Inline Stock Checker, Calculator Spotlight, Mungaru/Hingaru Advisory, Popular Products, Authorized Brands, Static Map + Contact Card |
| **B. Product Catalogue** | `/products` | 3 expandable Division Cards (18 subcategories) with "View All", 6 exploration facets (Category, Brand, Name, Active, Crop, Problem), Popular In-Stock showcase |
| **C. Category Listing** | `/products/[category]` | Breadcrumbs, sticky Filter/In-Stock/Sort toolbar, mandatory Applied Filters Overview chips, mobile full-height filter sheet, 1–3 col cards |
| **D. Product Detail Page (PDP)** | `/products/[category]/[slug]` | All 14 mandatory attributes, 1:1 pack + label zoom photos, interactive Pack-Size stock pills, statutory panel (Toxicity Diamond / FCO Grade / Seeds Tag), Mixing & Incompatibility alerts, Dosage table + "Calculate Exact Dose", sticky Call/Directions/WhatsApp dock |
| **E. Shop by Crop** | `/crops` | Crop search, seasonal filter pills (All, Mungaru, Hingaru, Plantations, Vegetables), illustrated crop tiles with Karnataka zone notes |
| **F. Crop Detail Page** | `/crops/[crop]` | Local Karnataka varieties (`GPU-28`, `Arka Samrat`), calculator shortcuts, interactive Growing Stage Timeline filtering Stage Nutrient Needs, Deficiencies, Pests/Diseases, and Verified Store Inputs |
| **G. Problem Discovery** | `/problems` | Two-step symptom matcher (`Crop → Visual Symptom Bucket`), contrast verification cards, Cultural IPM → Biological/Organic → Chemical stack, WhatsApp leaf-photo CTA |
| **H. Fertilizer Calculator** | `/calculators/fertilizer` | Tool 1: Crop, Condition, Stage, Compound `Acre + Gunta` (or Arecanut/Coffee Palm Count), P-Carrier (`DAP/SSP/20:20:0:13`), optional SHC drawer |
| **I. Pesticide Calculator** | `/calculators/pesticide` | Tool 2: Strictly label-locked 2-mode gate (Registered Store SKU OR Physical Pack Label Dose), Tank size, Area, Spray water / 10×10 m calibration |
| **J. Additional Calculators & Results** | `/calculators/[tool]` & `/calculators/results` | Tools 3–7 (`seed`, `area`, `spray`, `cost`, `shc`) + unified offline-cached Results sheet with whole-bag carryover, tank mixing order, in-stock SKU links, WhatsApp plan share & print view |
| **K. Availability Checker** | `/stock-check` | Voice/text search, high-velocity quick chips, Freshness Disclosure Bar (9 AM & 3 PM manual updates), Pack-Size Stock Matrix, In-Stock Substitutes, WhatsApp/Call/Directions |
| **L. Store Locator & Contact** | `/visit-contact` | Live Open/Closed status, Action Triad (Call, WhatsApp, Directions), Static WebP Map Facade (`<35 KB`) + lazy live map, `dir_action=navigate` links, spoken landmarks, offline Plus Code, 3-field localStorage-persisted enquiry form |
| **M. About the Store** | `/about` | Store story, DAESI / agronomic credentials, verified Govt licences (Form O-1 / FCO, Insecticide, Seed, GSTIN), Authorized Brand Wall, Aadhaar iPOS & SHC services, genuine sealed stock pledge, authentic store gallery |
| **N. Staff Stock Update Portal** | `/admin/stock` | Protected lightweight staff console for twice-daily (9 AM & 3 PM) pack-size stock status & timestamp updates |

---

## 4. Three-Division, 18-Subcategory Taxonomy & Bilingual Search

All Kannada terminology is agriculturally reviewed (never raw machine translation).

1. **Fertilizers (`ರಸಗೊಬ್ಬರಗಳು` — 8 Subcategories)**:
   - Nitrogenous (`ಸಾರಜನಕ ಗೊಬ್ಬರಗಳು`): Neem-Coated Urea (45 kg @ ₹266.50), Nano Urea (500 ml @ ₹225), Ammonium Sulphate
   - Phosphatic (`ರಂಜಕ ಗೊಬ್ಬರಗಳು`): DAP 18:46:0 (50 kg @ ₹1,350), SSP 0:16:0+11S (50 kg @ ₹500), Rock Phosphate, Nano DAP
   - Potassic (`ಪೊಟ್ಯಾಶ್ ಗೊಬ್ಬರಗಳು`): MOP 0:0:60 (50 kg @ ₹1,650), SOP 0:0:50+17.5S
   - Complex Fertilizers (`ಸಂಯುಕ್ತ ರಸಗೊಬ್ಬರಗಳು`): NPK 10:26:26, 12:32:16, 20:20:0:13 (APS), 17:17:17, 19:19:19
   - Micronutrients (`ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳು`): Zinc Sulphate 21%/33%, Chelated Zn/Fe EDTA 12% (`pH > 7.5`), Boron 20%, MgSO₄, IIHR Banana & Vegetable Special
   - Organic Fertilizers (`ಸಾವಯವ ಗೊಬ್ಬರಗಳು`): Vermicompost, Neem Cake (`ಬೇವಿನ ಹಿಂಡಿ`), PROM, City Compost (FCO Apr 2025 `EC ≤ 4.0` guardrails)
   - Biofertilizers (`ಜೈವಿಕ ಗೊಬ್ಬರಗಳು`): Rhizobium, Azospirillum, PSB, KMB, VAM Granules (carrier pack compliance `200 g–1 kg`)
   - Water-Soluble Fertilizers (`ನೀರಿನಲ್ಲಿ ಕರಗುವ ಗೊಬ್ಬರಗಳು`): 100% WSF 19:19:19, 12:61:0 (MAP), 0:52:34 (MKP), 13:0:45 (KNO₃), Calcium Nitrate
2. **Crop Protection (`ಬೆಳೆ ಸಂರಕ್ಷಣೆ` — 6 Subcategories)**:
   - Insecticides (`ಕೀಟನಾಶಕಗಳು`): Chlorantraniliprole 18.5% SC, Imidacloprid 17.8% SL, Thiamethoxam 25% WG, Emamectin Benzoate 5% SG, Spinosad 45% SC
   - Fungicides (`ಶಿಲೀಂಧ್ರನಾಶಕಗಳು`): Copper Oxychloride 50% WP, Hexaconazole 5% EC/SC, Propiconazole 25% EC, Tricyclazole 75% WP, Azoxystrobin + Difenoconazole SC, Carbendazim + Mancozeb WP
   - Herbicides (`ಕಳೆನಾಶಕಗಳು`): Pendimethalin 30% EC / 38.7% CS, Pretilachlor, Bispyribac-Sodium, Atrazine 50% WP, 2,4-D Sodium Salt 80% WP, Glufosinate 13.5% SL
   - Nematicides (`ಜಂತುಹುಳು / ನೆಮಟೋಡ್ ನಾಶಕಗಳು`): Bio-nematicides, neem root-zone & registered nematicides
   - Acaricides / Miticides (`ನುಸಿ ನಾಶಕಗಳು`): Propargite 57% EC, Fenpyroximate 5% EC, Spiromesifen 22.9% SC, Wettable Sulphur 80% WP (`>32°C` caution)
   - Biopesticides (`ಜೈವಿಕ ಕೀಟ / ರೋಗ ನಾಶಕಗಳು`): Azadirachtin, *Trichoderma*, *Pseudomonas*, *Beauveria*, *Metarhizium*, HaNPV
3. **Other Products (`ಇತರ ಕೃಷಿ ಸಾಮಗ್ರಿಗಳು` — 4 Subcategories)**:
   - Seeds (`ಬಿತ್ತನೆ ಬೀಜಗಳು`): Paddy, Ragi (`GPU-28`, `MR-6`), Hybrid Maize, Tur (`TS 3 R`), Groundnut (`Dh 256`), Bt Cotton (`450 g` / `475 g` RIB), Tomato (`Arka Samrat`), Chilli (`Arka Yashasvi`), Onion
   - Plant Growth Regulators (`ಸಸ್ಯ ಬೆಳವಣಿಗೆ ನಿಯಂತ್ರಕಗಳು`): NAA, Triacontanol, Ethephon, Seaweed Extract, Humic/Fulvic, Amino Acids
   - Soil Conditioners (`ಮಣ್ಣು ಸುಧಾರಕಗಳು`): Agricultural Lime/Dolomite, Gypsum, Bentonite Sulphur, Humic Granules
   - Agricultural Accessories (`ಕೃಷಿ ಪರಿಕರಗಳು`): 15/16L Manual & Battery Sprayers, Nozzles, Measuring Cylinders, Sticky & Pheromone Traps, Mulching Film, PPE Safety Kits

### Search & Transliteration
4-layer SKU search index: English canonical name + Kannada script + Kanglish phonetic aliases (`korajen`, `bavistin`, `yuria`, `koleroga`, `bph`, `thrips`) + vernacular symptom/active molecule keywords, paired with Web Speech API (`kn-IN`/`en-IN`) + explicit Search submit button + zero-results 1-tap WhatsApp fallback.

---

## 5. Statutory Compliance & Agronomic Guardrails (Retained & Enforced)

Compliance runs as shared domain middleware—never UI decoration:
1. **Insecticides Act, 1968 & Rules, 1971**:
   - Mandatory 14-attribute PDP with **45° Toxicity Diamond** (Category I Red POISON + Skull, II Yellow POISON, III Blue DANGER, IV Green CAUTION), CIB&RC Registration No., PHI (days), Antidote, and formulation mixing cues (`EC`, `SC`, `WP`, `WG`, `SL`, `SG`, `GR`).
   - **Rule 19(8) & G.S.R. 368(E)**: Strictly forbid `"safe"`, `"non-poisonous"`, `"non-injurious"`, `"harmless"`.
   - **National Ban Hard-Block**: Automatically exclude `49+` banned actives including **Dicofol, Dinocap, Methomyl** (S.O. 4294(E) Oct 2023), **Paraquat Dichloride** (S.O. 5234(E) Sep 2026), and phased-out **Monocrotophos 36% SL** from catalogue, search, and calculators.
   - **Regulatory Watch & Crop/State Controls**: Surface watch banners for Carbosulfan (S.O. 4649(E)); block Dimethoate on raw-eaten produce; flag Glyphosate as PCO-restricted (banned in KL/TS); enforce Mancozeb (`Guava/Jowar/Tapioca`), Malathion (`Sorghum/Pea/Soybean`), Chlorpyrifos (`Ber/Citrus/Tobacco/Coffee`) crop exclusions; surface Karnataka Zone 5 silkworm/mulberry warnings.
2. **Fertilizer (Control) Order (FCO), 1985**:
   - Nutrient grade badge, NBS subsidy indicator, **Aadhaar-Biometric iPOS Billing Reminder** (physical store requirement), **S.O. 2106(E) Anti-Bundling Notice**, Urea strictly `45 kg` bag (`₹266.50` indicative statutory MRP), DAP `50 kg` (`₹1,350`), and **Chemical Incompatibility Alerts** (never mix DAP with Zinc Sulphate directly; never tank-mix Calcium Nitrate with phosphates/sulphates).
   - Indicative pricing carries footnote: *"Indicative MRP — Final price confirmed on store iPOS/GST receipt."*
3. **Seeds Act, 1966**:
   - Official certification tag colour (**Azure Blue** Certified 9-mo validity / **Opal Green** Truthfully Labelled), minimum germination %, physical purity %, and Bt Cotton price-cap disclosure (`₹635`/`₹901`).
4. **Karnataka Agro-Climatic & Institutional Agronomy**:
   - 10 Karnataka NARP Zones mapped to districts, soils, rainfall, and guardrails (Zone 5 sericulture, Zone 9/10 `pH < 5.5` liming).
   - Seasonal Mungaru (Jun–Sep), Hingaru (Oct–Dec), and Summer/Nakshatra shower context.

---

## 6. Seven Verified Offline-Capable Calculators

Every calculator follows a uniform 5-stage flow, works 100% offline in browser JS (`localStorage` draft persistence), defaults to Karnataka's **Compound `Acre + Gunta` (`Acres + Guntas/40`)** to prevent the `2A 15G -> 2.15` (9.5% under-dosing) trap, and outputs retail bags/packs + cost + store SKU links + WhatsApp/Call/Directions actions:

1. **Fertilizer Requirement (`ರಸಗೊಬ್ಬರ ಲೆಕ್ಕಾಚಾರ`)**: UASB/ICAR/CPCRI RDF; P-source first (`DAP`, `SSP`, `20:20:0:13`, `12:32:16`, `10:26:26`) deducting bonus N before `46%` Urea (`45 kg` bags) & `60%` MOP (`50 kg` bags); Arecanut/Coffee per-palm age scaling (`2.7 m × 2.7 m = 555 palms/ac`); whole-bag carryover guidance + DAP/Zn alert.
2. **Pesticide Dosage (`ಕೀಟ/ರೋಗ ಔಷಧಿ ಪ್ರಮಾಣ`)**: Strict two-mode gate — **(A)** Verified store SKU + CIB&RC registered `(Crop, Pest)` only, OR **(B)** Exact physical bottle label rate (`ml/L`, `g/L`, `ml/ac`, `g/ac`). Cross-checks prohibited/crop-restricted list; outputs dose/tank, total product, optimal retail pack combination, Toxicity Diamond, PHI, and Tank Mixing Order (`WP/WG → SC → EC → SL → Sticker`).
3. **Seed Requirement (`ಬಿತ್ತನೆ ಬೀಜದ ಪ್ರಮಾಣ`)**: UASB/APSSCA norms (`Ragi Drill 8 vs Broadcast 20 kg/ac`, `Paddy Inbred vs Hybrid vs SRI 2 kg/ac`, `Maize 6 kg/ac`, `Bt Cotton 2 × 450 g`); Real Value `% = (Purity × Germination)/100` with `<75%` rejection alert and seed-treatment add-on links.
4. **Karnataka Land Area Converter (`ಭೂಮಿ ಅಳತೆ ಪರಿವರ್ತಕ`)**: Compound `Acre + Gunta` ↔ `Hectare`, `Cent`, `Are`, `Sq. Ft`, `Sq. m`, `Sq. Yard`; explicit RTC Pitfall Guardrail (`2A 15G = 2.375 ac ≠ 2.15`) + Bigha state-variation warning; 1-tap transfer to Calcs 1, 3, 5.
5. **Spray Solution & Calibration (`ಸಿಂಪಡಣೆ ದ್ರಾವಣ ಮತ್ತು ಟ್ಯಾಂಕ್ ಲೆಕ್ಕ`)**: `15L/16L/20L/200L` sprayers; canopy presets or 10 m × 10 m (`100 m²`) field calibration (`Water/ac = (WaterUsed / PlotSqm) × 4047`); explicit partial-tank guidance (`37 full 16 L tanks + 1 half tank of 8 L`).
6. **Fertilizer Cost Estimation (`ರಸಗೊಬ್ಬರ ವೆಚ್ಚ ಅಂದಾಜು`)**: Imports Calc 1 or manual counts; GoI statutory benchmark MRPs (`Urea ₹266.50`, `DAP ₹1,350`, `MOP ₹1,650`, `SSP ₹500`, `20:20:0:13 ₹1,250`, `Nano Urea ₹225`); side-by-side DAP vs SSP vs 20:20:0:13 carrier cost & bonus Sulphur readout; Exact Pro-Rata vs Whole-Bag Cash view.
7. **Nutrient Requirement & SHC (`ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಪೋಷಕಾಂಶ ಲೆಕ್ಕ`)**: Quick LMH mode or Lab Numeric entry (`P₂O₅ = P × 2.29`, `K₂O = K × 1.20`); checks `pH < 5.5` (Lime), `pH > 8.5` (Gypsum + Zn/Fe EDTA lockout), `EC > 4.0` (salinity drainage); Karnataka `±25%` vs National `±30%` SHC toggle + 1-tap transfer to Calc 1.

---

## 7. Four-State Manual-Freshness Stock System

Never implies real-time sync. Every SKU pack variant displays one of four accessible badges (colour + geometric icon + border) with a mandatory Freshness Stamp (`Updated manually at 9 AM & 3 PM`):
1. **In Stock (`ದಾಸ್ತಾನು ಲಭ್ಯವಿದೆ`)**: `#14532D` on `#DCFCE7` + Checkmark (`≥10` units / `≥20` bags verified `<24h`).
2. **Limited Stock (`ಕಡಿಮೆ ದಾಸ್ತಾನು`)**: `#78350F` on `#FEF3C7` + Alert Triangle (`<10` units / `<20` bags; `"Fast-moving — call before travelling"`).
3. **Out of Stock (`ದಾಸ್ತಾನು ಮುಗಿದಿದೆ`)**: `#374151` on `#F3F4F6` + Slash Circle (calm slate—never panic red; immediately surfaces **In-Stock Alternatives** sharing active/grade).
4. **Availability Confirmation Required (`ಕರೆ ಮಾಡಿ ಖಚಿತಪಡಿಸಿ`)**: `#1E3A8A` on `#DBEAFE` + Phone-Info icon (high-velocity peak items OR **auto-triggered whenever `lastUpdated > 24 hours`**).

Offline PWA mode transparently replaces the freshness stamp with: *"Offline mode — connect to internet or call store for today's stock."*

---

## 8. Design System, Performance & Validation Criteria

- **Outdoor Daylight Contrast**: `#FAF8F4` Sunlit Alabaster canvas, `#FFFFFF` cards, `#1C231F` Charcoal-Pine ink (`15.12:1–16.04:1` contrast), `#1F5137` Botanical Slate Green (`~15%` area), `#B5471E` Red-Soil Terracotta, `#C47D12` Harvest Ochre, `#126E3C` high-contrast WhatsApp CTA (`6.32:1`). Red (`#C81E1E`) reserved strictly for CIB&RC Category I Poison diamonds.
- **Kannada Typography**: System `Noto Sans Kannada` fallback + subsetted WOFF2 `Noto Sans Kannada UI` (`U+0C80-0CFF`) paired with `Inter`/`Noto Sans`, weights `400/500/600` only, `16 px` minimum body with `1.69×` leading (`27 px`) to prevent ottakshara clipping, Western Arabic `tabular-nums`, fluid `min-height: 48 px` touch targets, `Intl.Segmenter` grapheme-safe truncation.
- **Performance Budget**: SSR/SSG HTML, **<80 KB gzipped initial JS**, Service Worker offline cache (App Shell, 7 Calculators, Crops, Store Info), Static WebP/SVG Map Facade (`<35 KB`), zero third-party floating chat/analytics scripts, LCP `≤2.5 s`, INP `≤200 ms`, CLS `≤0.10`.
- **9-Criteria Success Gate**: Product lookup, crop/symptom discovery without knowing names, verified 7-calculator outputs, pack-size stock check, transparent freshness + 24h staleness guard, 1-tap Call/WhatsApp, effortless navigation (`dir_action=navigate` + Plus Code + landmarks), low-literacy usability, and mobile budget compliance.
