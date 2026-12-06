# Context & Workspace Environment: Pragathi Fertiliser

## 1. Environment Specifications
- **Operating System**: Windows 11 (AMD64)
- **Shell**: PowerShell / cmd.exe (Hooks dispatched via `cmd /c` on Windows)
- **Project Root**: `c:\Users\Vinyas G M\OneDrive\Desktop\Pragathi Fertiliser`
- **Antigravity Customization Root**: `.antigravity/` (mirrored in `.agents/`)
- **Node.js**: v22.20.0
- **Python**: 3.13.7 (with `graphifyy` library installed)
- **Git**: 2.52.0.windows.1 (Active branch: `feature/offline-store-platform`; `main` protected by `branch-guard`)

---

## 2. Active Application Context: Pragathi Fertiliser (Offline Store Platform)

- **Core Mission**: Strictly offline-first retail discovery, agronomic education, and store-visit platform for Karnataka & South Indian farmers. **Zero e-commerce** (no cart, checkout, payment gateway, online orders, or shipping).
- **Target Stack**: Astro 5 (SSR/SSG) + TypeScript + Preact Islands + Tailwind CSS + SQLite (`better-sqlite3`) + Service Worker PWA (`<80 KB` gzipped initial JS).
- **Languages**: Kannada (`KN`) & English (`EN`) first-class bilingual data + phonetic Kanglish aliases + Web Speech API (`kn-IN` / `en-IN`).
- **3 Product Divisions / 18 Subcategories**: Fertilizers (8), Crop Protection (6), Other Products (4).
- **7 Offline-Capable Calculators**:
  1. Fertilizer Requirement (UASB/ICAR/CPCRI RDF + Arecanut palm mode + whole-bag carryover)
  2. Label-Locked Pesticide Dosage (Verified SKU label OR physical bottle rate; zero guessing)
  3. Seed Requirement (UASB/APSSCA norms + Real Value `(Purity × Germ)/100`)
  4. Karnataka Land Area Converter (Compound `Acre + Gunta/40` default preventing `2A 15G = 2.15` trap)
  5. Spray Solution & Calibration (`15L/16L/20L/200L` + `10m × 10m` field calibration)
  6. Fertilizer Cost Estimation (GoI MRPs + DAP vs SSP vs 20:20:0:13 + Pro-Rata vs Whole-Bag)
  7. Nutrient Requirement & SHC (`P₂O₅ = P×2.29`, `K₂O = K×1.20`, `pH/EC` alerts, `±25%`/`±30%` toggle)
- **4-State Manual Stock Model**: `IN_STOCK`, `LIMITED_STOCK`, `OUT_OF_STOCK`, `CONFIRMATION_REQUIRED` (auto-degraded after `>24h`), updated twice daily (9 AM & 3 PM) via protected `/admin/stock`.
- **Non-Negotiable Statutory Invariants**:
  - **Insecticides Act 1968**: Toxicity Diamond (Rules 19(3)–(5)), zero `"safe"/"non-poisonous"/"harmless"` claims (Rule 19(8)), hard-block Paraquat (S.O. 5234(E)) + Dicofol/Dinocap/Methomyl (S.O. 4294(E)) + Monocrotophos 36% SL, watch Carbosulfan (S.O. 4649(E)), crop/state exclusions, Zone 5 silkworm warnings.
  - **FCO 1985**: Urea `45 kg @ ₹266.50`, DAP `50 kg @ ₹1,350`, Aadhaar-biometric iPOS billing reminder, S.O. 2106(E) anti-bundling, DAP+Zn / Ca(NO₃)₂+P/S incompatibility alerts.
  - **Seeds Act 1966**: Azure Blue Certified (9-mo validity) / Opal Green TL tags, min germination/purity %, Bt Cotton price caps (`₹635`/`₹901`).

---

## 3. Workspace Guardrails, Memory Substrate & Behavioral Skills (Active)
- **Planning Docs**: [PRD.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Pragathi%20Fertiliser/PRD.md), [TRD.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Pragathi%20Fertiliser/TRD.md), [Architecture.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Pragathi%20Fertiliser/Architecture.md), [ToDo.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Pragathi%20Fertiliser/ToDo.md), [State.md](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Pragathi%20Fertiliser/State.md).
- **Memory Substrate**: [.antigravity/graph.json](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Pragathi%20Fertiliser/.antigravity/graph.json), [docs/adr/](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Pragathi%20Fertiliser/docs/adr/), [docs/architecture/](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Pragathi%20Fertiliser/docs/architecture/).
- **Safety Hooks**: [.antigravity/hooks.json](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Pragathi%20Fertiliser/.antigravity/hooks.json).
- **Behavioral Skills**: [.agents/skills/](file:///c:/Users/Vinyas%20G%20M/OneDrive/Desktop/Pragathi%20Fertiliser/.agents/skills/).
