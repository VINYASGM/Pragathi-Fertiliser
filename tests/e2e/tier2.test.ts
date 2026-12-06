import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import {
  assertNoGreenwash,
  assertNoThirdPartyTrackers,
  assertSafeExternalLinks,
  assertZeroEcommerce,
  extractAnchors,
  extractHtmlLang,
  extractIslandProps,
  extractIslands,
  extractMainHtml,
  measureRouteBundleGz,
  REPO_ROOT,
  startIsolatedServer,
  STORE_CONSTANTS,
  stripHtmlTags,
  type IsolatedServer,
} from './harness.ts';

interface StockApiItem {
  skuId: string;
  productId: string;
  effectiveStatus: string;
  manualStatus: string;
  isStaleOver24h: boolean;
  lastUpdatedIso: string;
}

interface SearchIslandProps {
  products: Array<{
    id: string;
    slug: string;
    subcategory: string;
    framework: string;
    activeKey: string;
    activeIngredients: { en: string; kn: string };
    excludedCropIds?: string[];
    bannedStateCodes?: string[];
    seedMeta?: { isBtCotton?: boolean };
    packVariants: Array<{
      skuId: string;
      packLabel: string;
      indicativePriceInr: number;
      printedMrpInr: number;
      statutoryCeilingInr?: number;
    }>;
  }>;
  crops: Array<{ id: string; slug: string }>;
}

let server: IsolatedServer;

before(async () => {
  server = await startIsolatedServer();
});

after(async () => {
  await server.stop();
});

// ============================================================================
// Area 1: Bilingual KN/EN & Typography Boundaries (6 tests)
// ============================================================================
describe('Tier 2 — Area 1: Bilingual KN/EN & Typography Boundaries', () => {
  it('T2-A1: Invalid ?lang=fr and ?lang=ta safely fall back to Kannada (kn)', async () => {
    for (const q of ['/?lang=fr', '/products?lang=ta']) {
      const res = await server.fetchHtml(q);
      assert.equal(res.status, 200);
      const { lang, dataLocale } = extractHtmlLang(res.html);
      assert.equal(lang, 'kn', `Expected fallback to "kn" for ${q}`);
      assert.equal(dataLocale, 'kn');
    }
  });

  it('T2-A2: Explicit ?lang=kn query overrides stale pg_locale=en cookie', async () => {
    const res = await server.fetchHtml('/?lang=kn', { cookie: 'pg_locale=en' });
    assert.equal(res.status, 200);
    const { lang, dataLocale } = extractHtmlLang(res.html);
    assert.equal(lang, 'kn');
    assert.equal(dataLocale, 'kn');
  });

  it('T2-A3: Language toggle preserves existing query filters (brand & instock)', async () => {
    const res = await server.fetchHtml('/products/all?brand=iffco&instock=1&lang=kn');
    assert.equal(res.status, 200);
    const anchors = extractAnchors(res.html);
    const toggle = anchors.find((a) => a.text.includes('EN') && a.href.includes('lang=en'));
    assert.ok(toggle, 'Expected language toggle link');
    assert.ok(toggle.href.includes('brand=iffco'), 'Toggle must preserve brand=iffco');
    assert.ok(toggle.href.includes('instock=1'), 'Toggle must preserve instock=1');
  });

  it('T2-A4: Mobile viewport meta & responsive overflow-safe containers in Kannada', async () => {
    for (const route of [
      '/?lang=kn',
      '/products/insecticides/fmc-coragen-chlorantraniliprole?lang=kn',
      '/calculators/fertilizer?lang=kn',
    ]) {
      const res = await server.fetchHtml(route);
      assert.equal(res.status, 200);
      assert.ok(
        res.html.includes('name="viewport"') && res.html.includes('width=device-width'),
        `Missing responsive viewport meta on ${route}`
      );
      assert.ok(res.html.includes('overflow-x-auto') || res.html.includes('min-w-0'));
    }
  });

  it('T2-A5: Fluid CTA buttons (.btn-fluid) include wrapping/line-height rules preventing Kannada clipping', async () => {
    for (const route of ['/visit-contact?lang=kn', '/stock-check?lang=kn']) {
      const res = await server.fetchHtml(route);
      assert.equal(res.status, 200);
      assert.ok(res.html.includes('btn-fluid'), `Expected .btn-fluid touch-safe buttons on ${route}`);
      // Ensure no fixed h-8/h-6 truncation classes on primary .btn-fluid CTAs
      const fixedTinyBtn = /class="[^"]*\bbtn-fluid\b[^"]*\b(?:h-6|h-7|h-8|truncate)\b/i.test(
        res.html
      );
      assert.equal(fixedTinyBtn, false, `Found clipping class on .btn-fluid in ${route}`);
    }
  });

  it('T2-A6: Duplicate conflicting ?lang=kn&lang=en params resolve deterministically without 500', async () => {
    const res = await server.fetchHtml('/crops?lang=kn&lang=en');
    assert.equal(res.status, 200);
    const { lang, dataLocale } = extractHtmlLang(res.html);
    assert.ok(lang === 'kn' || lang === 'en');
    assert.equal(lang, dataLocale);
  });
});

// ============================================================================
// Area 2: Catalog, Search & Discovery Boundaries (6 tests)
// ============================================================================
describe('Tier 2 — Area 2: Catalog, Search & Discovery Boundaries', () => {
  it('T2-B1: [M2] Unknown category route /products/nonexistent-category returns 404', async () => {
    const res = await server.fetchHtml('/products/nonexistent-category?lang=en');
    assert.equal(res.status, 404, 'Unknown product category must return HTTP 404');
  });

  it('T2-B2: Nationally banned actives absent from catalog, /api/stock, SearchBarIsland & /products?q=', async () => {
    const allRes = await server.fetchHtml('/products/all?lang=en');
    assert.equal(allRes.status, 200);
    const allLower = stripHtmlTags(extractMainHtml(allRes.html)).toLowerCase();

    const homeRes = await server.fetchHtml('/?lang=en');
    const searchProps = extractIslandProps<SearchIslandProps>(homeRes.html, 'SearchBarIsland');
    assert.ok(searchProps);
    const serializedActives = searchProps.products
      .map((p) => `${p.activeKey} ${p.activeIngredients.en}`.toLowerCase())
      .join(' | ');

    for (const banned of STORE_CONSTANTS.bannedActives) {
      const re = new RegExp(`\\b${banned.replace(/\s+/g, '\\s+')}\\b`, 'i');
      assert.equal(re.test(allLower), false, `Banned active "${banned}" leaked into /products/all`);
      assert.equal(re.test(serializedActives), false, `Banned active "${banned}" leaked into SearchBarIsland`);
    }

    const qBanned = await server.fetchHtml('/products?q=paraquat&lang=en');
    assert.equal(qBanned.status, 200);
    assert.equal(
      /\/products\/[^/]+\/[^"]*paraquat/i.test(qBanned.html),
      false,
      'Banned active paraquat must never appear in /products?q= results'
    );
  });

  it('T2-B3: XSS payload & zero-results query escaped safely in SSR HTML', async () => {
    const xss = '"><script>alert(1)</script>';
    const res = await server.fetchHtml(`/products?q=${encodeURIComponent(xss)}&lang=en`);
    assert.equal(res.status, 200);
    assert.equal(
      res.html.includes('<script>alert(1)</script>'),
      false,
      'Raw XSS script tag must never be echoed unescaped'
    );

    const emptyQ = await server.fetchHtml('/products?q=xyznonexistent999&lang=en');
    assert.equal(emptyQ.status, 200);
    assert.ok(emptyQ.html.includes(`wa.me/${STORE_CONSTANTS.whatsappDigits}`));
  });

  it('T2-B4: Empty-state filter combination (/products/herbicides?brand=iffco) renders recovery CTA', async () => {
    const res = await server.fetchHtml('/products/herbicides?brand=iffco&lang=en');
    assert.equal(res.status, 200);
    const text = stripHtmlTags(extractMainHtml(res.html));
    assert.ok(text.includes('No products match the selected filters.'));
    assert.ok(text.includes('View All Products'));
    assert.ok(text.includes('Brand: iffco'));
  });

  it('T2-B5: Whitespace-only search query (/products?q=%20%20) handles gracefully with 200', async () => {
    const res = await server.fetchHtml('/products?q=%20%20&lang=en');
    assert.equal(res.status, 200);
    assertZeroEcommerce(res.html, '/products?q=%20%20');
  });

  it('T2-B6: Unknown ?brand and ?sort params render empty-state cleanly without 500', async () => {
    const res = await server.fetchHtml('/products/all?brand=unknown_brand&sort=invalid_sort&lang=en');
    assert.equal(res.status, 200);
    assert.ok(stripHtmlTags(extractMainHtml(res.html)).includes('No products match the selected filters.'));
  });
});

// ============================================================================
// Area 3: PDP Statutory Boundaries (6 tests)
// ============================================================================
describe('Tier 2 — Area 3: PDP Statutory Boundaries', () => {
  it('T2-C1: [M2] Unknown product slug returns HTTP 404 (not 302 redirect)', async () => {
    const res = await server.fetchHtml('/products/insecticides/does-not-exist?lang=en');
    assert.equal(res.status, 404, 'Unknown product slug must return HTTP 404');
  });

  it('T2-C2: [M2] Mismatched category for valid slug returns HTTP 404', async () => {
    const res = await server.fetchHtml('/products/seeds/iffco-neem-coated-urea?lang=en');
    assert.equal(res.status, 404, 'Mismatched category/slug pair must return HTTP 404');
  });

  it('T2-C3: Zero Rule 19(8) EN/KN greenwash claims on any CIB&RC product PDP', async () => {
    const homeRes = await server.fetchHtml('/?lang=en');
    const props = extractIslandProps<SearchIslandProps>(homeRes.html, 'SearchBarIsland');
    assert.ok(props);
    const cibrcProducts = props.products.filter((p) => p.framework === 'CIBRC');
    assert.ok(cibrcProducts.length >= 10);

    for (const p of cibrcProducts) {
      for (const lang of ['en', 'kn']) {
        const pdp = await server.fetchHtml(`/products/${p.subcategory}/${p.slug}?lang=${lang}`);
        assert.equal(pdp.status, 200);
        assertNoGreenwash(pdp.html, `${p.slug}?lang=${lang}`);
      }
    }
  });

  it('T2-C4: Indicative price never exceeds printed MRP or statutory ceiling (Urea 45 kg & Bt Cotton)', async () => {
    const homeRes = await server.fetchHtml('/?lang=en');
    const props = extractIslandProps<SearchIslandProps>(homeRes.html, 'SearchBarIsland');
    assert.ok(props);

    for (const p of props.products) {
      for (const v of p.packVariants) {
        assert.ok(
          v.indicativePriceInr <= v.printedMrpInr,
          `SKU ${v.skuId}: indicative ₹${v.indicativePriceInr} > MRP ₹${v.printedMrpInr}`
        );
        if (v.statutoryCeilingInr !== undefined) {
          assert.ok(
            v.indicativePriceInr <= v.statutoryCeilingInr,
            `SKU ${v.skuId}: indicative ₹${v.indicativePriceInr} > ceiling ₹${v.statutoryCeilingInr}`
          );
        }
      }
    }

    const ureaPdp = await server.fetchHtml('/products/nitrogenous/iffco-neem-coated-urea?lang=en');
    assert.equal(ureaPdp.status, 200);
    assert.ok(stripHtmlTags(ureaPdp.html).includes('266.5'));
  });

  it('T2-C5: Stale (>24h) pack variant on PDP degrades to CONFIRMATION_REQUIRED blue badge', async () => {
    const staleServer = await startIsolatedServer();
    try {
      await staleServer.seedStaleSku('sku-urea-45kg', 25 * 3600 * 1000, 'IN_STOCK');
      const pdp = await staleServer.fetchHtml('/products/nitrogenous/iffco-neem-coated-urea?lang=en');
      assert.equal(pdp.status, 200);
      assert.ok(pdp.html.includes('bg-[#DBEAFE]'), 'Expected blue confirmation badge on stale SKU PDP');
      assert.ok(stripHtmlTags(pdp.html).includes('Availability Confirmation Required'));
      assert.equal(stripHtmlTags(pdp.html).includes('In Stock'), false);
    } finally {
      await staleServer.stop();
    }
  });

  it('T2-C6: Out-of-stock PDP with zero active equivalents omits Alternatives box cleanly', async () => {
    const isolated = await startIsolatedServer();
    try {
      // Set both Coragen and Shenzi (same activeKey chlorantraniliprole) to OUT_OF_STOCK
      for (const skuId of ['sku-coragen-30ml', 'sku-coragen-60ml', 'sku-coragen-150ml', 'sku-shenzi-150ml']) {
        await isolated.fetchJson('/api/stock', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-admin-pin': isolated.adminPin },
          body: JSON.stringify({ skuId, manualStatus: 'OUT_OF_STOCK', updatedBy: 'E2E' }),
        });
      }
      const pdp = await isolated.fetchHtml('/products/insecticides/fmc-coragen-chlorantraniliprole?lang=en');
      assert.equal(pdp.status, 200);
      const text = stripHtmlTags(pdp.html);
      assert.ok(text.includes('Out of Stock'));
      assert.equal(
        text.includes('Available In-Stock Equivalent Alternatives:'),
        false,
        'Empty alternatives container must not render when zero active equivalents are in stock'
      );
    } finally {
      await isolated.stop();
    }
  });
});

// ============================================================================
// Area 4: Crop & Problem-Diagnostic Boundaries (6 tests)
// ============================================================================
describe('Tier 2 — Area 4: Crop & Problem-Diagnostic Boundaries', () => {
  it('T2-D1: [M2] Unknown crop slug (/crops/nonexistent-crop-xyz) returns HTTP 404', async () => {
    const res = await server.fetchHtml('/crops/nonexistent-crop-xyz?lang=en');
    assert.equal(res.status, 404, 'Unknown crop slug must return HTTP 404');
  });

  it('T2-D2: Unknown ?stage= on valid crop falls back safely to first stage with 200', async () => {
    const res = await server.fetchHtml('/crops/paddy?stage=invalid_stage&lang=en');
    assert.equal(res.status, 200);
    assert.ok(stripHtmlTags(extractMainHtml(res.html)).includes('Nursery'));
  });

  it('T2-D3: Unknown ?season=WINTER on /crops renders 0 crop cards cleanly + zone guide', async () => {
    const res = await server.fetchHtml('/crops?season=WINTER&lang=en');
    assert.equal(res.status, 200);
    const cropLinks = extractAnchors(extractMainHtml(res.html)).filter((a) =>
      /^\/crops\/[^/?]+/.test(a.href)
    );
    assert.equal(cropLinks.length, 0);
    assert.ok(stripHtmlTags(res.html).includes('Karnataka 10 Agro-Climatic Zones Guardrails'));
  });

  it('T2-D4: Unknown ?problem= on /problems renders 0 problem cards cleanly & retains WhatsApp CTA', async () => {
    const res = await server.fetchHtml('/problems?problem=nonexistent-problem&lang=en');
    assert.equal(res.status, 200);
    const articles = extractMainHtml(res.html).match(/<article\b/gi) ?? [];
    assert.equal(articles.length, 0);
    assert.ok(res.html.includes(`wa.me/${STORE_CONSTANTS.whatsappDigits}`));
  });

  it('T2-D5: Zero-match Crop x Symptom Bucket on /problems handles cleanly with 200', async () => {
    const res = await server.fetchHtml('/problems?crop=arecanut&cat=WEED&lang=en');
    assert.equal(res.status, 200);
    assertZeroEcommerce(res.html, '/problems');
  });

  it('T2-D6: [M2] Banned state (KA) and crop exclusion guard enforced across all /crops/[crop] pages', async () => {
    const homeRes = await server.fetchHtml('/?lang=en');
    const props = extractIslandProps<SearchIslandProps>(homeRes.html, 'SearchBarIsland');
    assert.ok(props);

    const bySlug = new Map(props.products.map((p) => [p.slug, p]));
    for (const crop of props.crops) {
      const cRes = await server.fetchHtml(`/crops/${crop.slug}?lang=en`);
      assert.equal(cRes.status, 200);
      const renderedSlugs = extractAnchors(extractMainHtml(cRes.html))
        .map((a) => /^\/products\/[^/]+\/([^/?]+)/.exec(a.href)?.[1])
        .filter((s): s is string => Boolean(s));

      for (const slug of renderedSlugs) {
        const prod = bySlug.get(slug);
        if (!prod) continue;
        assert.equal(
          prod.bannedStateCodes?.includes('KA') ?? false,
          false,
          `KA-banned product ${slug} rendered on /crops/${crop.slug}`
        );
        assert.equal(
          prod.excludedCropIds?.includes(crop.id) ?? false,
          false,
          `Crop-excluded product ${slug} rendered on /crops/${crop.slug}`
        );
      }
    }
  });
});

// ============================================================================
// Area 5: Calculators, Compatibility & Results Boundaries (6 tests)
// ============================================================================
describe('Tier 2 — Area 5: Calculators, Compatibility & Results Boundaries', () => {
  it('T2-E1: [M2] Unknown calculator tool (/calculators/invalid-tool) returns HTTP 404', async () => {
    const res = await server.fetchHtml('/calculators/invalid-tool?lang=en');
    assert.equal(res.status, 404, 'Unknown calculator tool must return HTTP 404');
  });

  it('T2-E2: Zero/negative area bounds enforced in Area/Fertilizer inputs & client bundle', async () => {
    const res = await server.fetchHtml('/calculators/area?lang=en');
    assert.equal(res.status, 200);
    assert.ok(res.html.includes('min="0"'), 'Expected min="0" on land area inputs');
    const isl = extractIslands(res.html).find((i) => i.componentUrl.includes('CalculatorSuiteIsland'));
    assert.ok(isl);
    const code = fs.readFileSync(
      path.join(REPO_ROOT, 'dist', 'client', isl.componentUrl.replace(/^\/+/, '')),
      'utf8'
    );
    assert.ok(code.includes('INVALID_AREA'), 'Expected INVALID_AREA validation guard in built calculator JS');
  });

  it('T2-E3: Pesticide Mode A unregistered (crop, pest) & crop-restriction guards in built bundle', async () => {
    const res = await server.fetchHtml('/calculators/pesticide?lang=en');
    assert.equal(res.status, 200);
    const isl = extractIslands(res.html).find((i) => i.componentUrl.includes('CalculatorSuiteIsland'));
    assert.ok(isl);
    const code = fs.readFileSync(
      path.join(REPO_ROOT, 'dist', 'client', isl.componentUrl.replace(/^\/+/, '')),
      'utf8'
    );
    assert.ok(
      code.includes('UNREGISTERED_CROP_PEST') && code.includes('CROP_RESTRICTED'),
      'Expected CIB&RC crop-pest & restriction error codes in built Pesticide Calculator'
    );
  });

  it('T2-E4: Seed Real Value < 75% quality rejection & > 100% bounds enforced', async () => {
    const res = await server.fetchHtml('/calculators/seed?lang=en');
    assert.equal(res.status, 200);
    const isl = extractIslands(res.html).find((i) => i.componentUrl.includes('CalculatorSuiteIsland'));
    assert.ok(isl);
    const code = fs.readFileSync(
      path.join(REPO_ROOT, 'dist', 'client', isl.componentUrl.replace(/^\/+/, '')),
      'utf8'
    );
    assert.ok(code.includes('INVALID_SEED_QUALITY'), 'Expected INVALID_SEED_QUALITY guard');
    assert.ok(code.includes('75%'), 'Expected < 75% Real Value warning threshold');
  });

  it('T2-E5: SHC pH < 5.5 Lime, pH > 8.5 Gypsum + EDTA, EC > 4.0 & pH > 11 bounds enforced', async () => {
    const res = await server.fetchHtml('/calculators/shc?lang=en');
    assert.equal(res.status, 200);
    const isl = extractIslands(res.html).find((i) => i.componentUrl.includes('CalculatorSuiteIsland'));
    assert.ok(isl);
    const code = fs.readFileSync(
      path.join(REPO_ROOT, 'dist', 'client', isl.componentUrl.replace(/^\/+/, '')),
      'utf8'
    );
    assert.ok(code.includes('INVALID_SOIL_PARAMS'), 'Expected pH/EC range bound error');
    assert.ok(code.includes('Gypsum') && code.includes('Lime'), 'Expected Lime & Gypsum amendment triggers');
    assert.ok(code.includes('4.0') || code.includes('Salinity'), 'Expected EC > 4.0 salinity trigger');
  });

  it('T2-E6: [Baseline/M2] /calculators/results empty-state fallback & /calculators/compatibility < 2 inputs guard', async () => {
    const resultsRes = await server.fetchHtml('/calculators/results?lang=en');
    assert.equal(resultsRes.status, 200);
    const resultsText = stripHtmlTags(extractMainHtml(resultsRes.html));
    assert.ok(resultsText.includes('No saved calculation found'));
    assert.ok(resultsText.includes('Open Fertilizer Calculator'));

    const compatRes = await server.fetchHtml('/calculators/compatibility?lang=en');
    assert.equal(compatRes.status, 200);
    const compatText = stripHtmlTags(extractMainHtml(compatRes.html)).toLowerCase();
    assert.ok(
      compatText.includes('select') || compatText.includes('at least 2') || compatText.includes('two'),
      'Expected < 2 inputs prompt on /calculators/compatibility'
    );
  });
});

// ============================================================================
// Area 6: Farmer Stock Checker & 24h Staleness Boundaries (6 tests)
// ============================================================================
describe('Tier 2 — Area 6: Farmer Stock Checker & 24h Staleness Boundaries', () => {
  it('T2-F1: 24h + 5m staleness auto-degrades IN_STOCK to CONFIRMATION_REQUIRED', async () => {
    const isolated = await startIsolatedServer();
    try {
      await isolated.seedStaleSku('sku-urea-45kg', 24 * 3600 * 1000 + 300_000, 'IN_STOCK');
      const api = await isolated.fetchJson<{ ok: boolean; items: StockApiItem[] }>('/api/stock');
      assert.equal(api.status, 200);
      const urea = api.data.items.find((i) => i.skuId === 'sku-urea-45kg');
      assert.equal(urea?.manualStatus, 'IN_STOCK');
      assert.equal(urea?.effectiveStatus, 'CONFIRMATION_REQUIRED');
      assert.equal(urea?.isStaleOver24h, true);

      const page = await isolated.fetchHtml('/stock-check?lang=en');
      assert.ok(stripHtmlTags(page.html).includes('Confirmation Required'));
    } finally {
      await isolated.stop();
    }
  });

  it('T2-F2: 23h 55m fresh boundary preserves manualStatus (LIMITED_STOCK)', async () => {
    const isolated = await startIsolatedServer();
    try {
      await isolated.seedStaleSku('sku-dap-50kg', 23 * 3600 * 1000 + 55 * 60 * 1000, 'LIMITED_STOCK');
      const api = await isolated.fetchJson<{ ok: boolean; items: StockApiItem[] }>('/api/stock');
      const dap = api.data.items.find((i) => i.skuId === 'sku-dap-50kg');
      assert.equal(dap?.effectiveStatus, 'LIMITED_STOCK');
      assert.equal(dap?.isStaleOver24h, false);
    } finally {
      await isolated.stop();
    }
  });

  it('T2-F3: Corrupt / unparseable lastUpdatedIso in SQLite degrades safely without crash', async () => {
    const isolated = await startIsolatedServer();
    try {
      await isolated.seedCorruptTimestampSku('sku-mop-50kg', 'not-a-date', 'IN_STOCK');
      const api = await isolated.fetchJson<{ ok: boolean; items: StockApiItem[] }>('/api/stock');
      assert.equal(api.status, 200);
      const mop = api.data.items.find((i) => i.skuId === 'sku-mop-50kg');
      assert.equal(mop?.effectiveStatus, 'CONFIRMATION_REQUIRED');
      assert.equal(mop?.isStaleOver24h, true);

      const page = await isolated.fetchHtml('/stock-check?lang=en');
      assert.equal(page.status, 200);
      assert.ok(stripHtmlTags(page.html).includes('Timestamp unavailable'));
    } finally {
      await isolated.stop();
    }
  });

  it('T2-F4: /stock-check keeps Freshness Disclosure & Directions CTA even when items are OOS', async () => {
    const res = await server.fetchHtml('/stock-check?lang=en');
    assert.equal(res.status, 200);
    const text = stripHtmlTags(res.html);
    assert.ok(text.includes('Manual Freshness Disclosure'));
    assert.ok(text.includes('Get Google Maps Directions to Store'));
  });

  it('T2-F5: Unsupported HTTP methods (DELETE / PUT) on /api/stock rejected cleanly without DB write', async () => {
    const beforeRes = await server.fetchJson<{ items: StockApiItem[] }>('/api/stock');
    const delRes = await server.fetchRaw('/api/stock', { method: 'DELETE' });
    assert.notEqual(delRes.status, 200);
    const putRes = await server.fetchRaw('/api/stock', { method: 'PUT' });
    assert.notEqual(putRes.status, 200);
    const afterRes = await server.fetchJson<{ items: StockApiItem[] }>('/api/stock');
    assert.equal(afterRes.data.items.length, beforeRes.data.items.length);
  });

  it('T2-F6: Homepage compact StockCheckerIsland reflects >24h stale SKU as Confirmation Required', async () => {
    const isolated = await startIsolatedServer();
    try {
      await isolated.seedStaleSku('sku-urea-45kg', 25 * 3600 * 1000, 'IN_STOCK');
      const home = await isolated.fetchHtml('/?lang=en');
      assert.equal(home.status, 200);
      const props = extractIslandProps<{
        initialStockMap: Record<string, StockApiItem>;
      }>(home.html, 'StockCheckerIsland');
      assert.equal(props?.initialStockMap['sku-urea-45kg']?.effectiveStatus, 'CONFIRMATION_REQUIRED');
      assert.ok(stripHtmlTags(home.html).includes('Confirmation Required'));
    } finally {
      await isolated.stop();
    }
  });
});

// ============================================================================
// Area 7: Staff Admin Portal, Bulk, Audit, Export & Enquiry Boundaries (6 tests)
// ============================================================================
describe('Tier 2 — Area 7: Staff Admin, Bulk, Audit, Export & Enquiry Boundaries', () => {
  it('T2-G1: [Baseline/M3] Missing or wrong x-admin-pin returns 401 across all protected APIs', async () => {
    const endpoints: Array<{ path: string; method: string; body?: string }> = [
      {
        path: '/api/stock',
        method: 'POST',
        body: JSON.stringify({ skuId: 'sku-urea-45kg', manualStatus: 'IN_STOCK' }),
      },
      {
        path: '/api/stock/bulk',
        method: 'POST',
        body: JSON.stringify({ items: [{ skuId: 'sku-urea-45kg', manualStatus: 'IN_STOCK' }] }),
      },
      { path: '/api/stock/audit', method: 'GET' },
      { path: '/api/stock/export?format=json', method: 'GET' },
      { path: '/api/enquiry', method: 'GET' },
      { path: '/api/enquiry', method: 'PATCH', body: JSON.stringify({ id: 1, status: 'FOLLOWED_UP' }) },
    ];

    for (const ep of endpoints) {
      for (const pin of ['', '0000']) {
        const headers: Record<string, string> = {};
        if (ep.body) headers['Content-Type'] = 'application/json';
        if (pin) headers['x-admin-pin'] = pin;
        const r = await server.fetchJson(ep.path, { method: ep.method, headers, body: ep.body });
        assert.equal(
          r.status,
          401,
          `Expected 401 on ${ep.method} ${ep.path} with pin="${pin}", got ${r.status}`
        );
      }
    }
  });

  it('T2-G2: POST /api/stock bad payloads (malformed JSON, missing fields, invalid status, unknown SKU) return 400', async () => {
    const badPayloads = [
      '{bad-json',
      JSON.stringify({ skuId: 'sku-urea-45kg' }),
      JSON.stringify({ skuId: 'sku-urea-45kg', manualStatus: 'INFINITE_STOCK' }),
      JSON.stringify({ skuId: 'sku-does-not-exist', manualStatus: 'IN_STOCK' }),
    ];
    for (const body of badPayloads) {
      const res = await server.fetchJson<{ ok: boolean }>('/api/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': server.adminPin },
        body,
      });
      assert.equal(res.status, 400, `Expected 400 for payload ${body}, got ${res.status}`);
      assert.equal(res.data.ok, false);
    }
  });

  it('T2-G3: [M3] POST /api/stock/bulk invalid/partial payload returns 400 with transactional rollback', async () => {
    // Set sku-urea-45kg to LIMITED_STOCK first
    await server.fetchJson('/api/stock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': server.adminPin },
      body: JSON.stringify({ skuId: 'sku-urea-45kg', manualStatus: 'LIMITED_STOCK', updatedBy: 'E2E' }),
    });

    const emptyBulk = await server.fetchJson('/api/stock/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': server.adminPin },
      body: JSON.stringify({ items: [] }),
    });
    assert.equal(emptyBulk.status, 400);

    // Partial invalid: valid sku-urea-45kg + unknown sku-fake-999 -> whole tx must roll back
    const partialBad = await server.fetchJson('/api/stock/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': server.adminPin },
      body: JSON.stringify({
        items: [
          { skuId: 'sku-urea-45kg', manualStatus: 'OUT_OF_STOCK' },
          { skuId: 'sku-fake-999', manualStatus: 'IN_STOCK' },
        ],
      }),
    });
    assert.equal(partialBad.status, 400);

    const verify = await server.fetchJson<{ items: StockApiItem[] }>('/api/stock');
    const urea = verify.data.items.find((i) => i.skuId === 'sku-urea-45kg');
    assert.equal(urea?.manualStatus, 'LIMITED_STOCK', 'Bulk failure must roll back valid item');
  });

  it('T2-G4: [M3] GET /api/stock/export?format=xlsx invalid format returns 400', async () => {
    const res = await server.fetchJson<{ ok: boolean }>('/api/stock/export?format=xlsx', {
      headers: { 'x-admin-pin': server.adminPin },
    });
    assert.equal(res.status, 400);
    assert.equal(res.data.ok, false);
  });

  it('T2-G5: [M3] POST /api/enquiry validation rejects empty name, invalid phone, empty message & bad JSON with 400', async () => {
    const invalidBodies = [
      '{bad-json',
      JSON.stringify({ name: '', phone: '9845000000', message: 'Need Urea' }),
      JSON.stringify({ name: 'Ravi', phone: '12345', message: 'Need Urea' }),
      JSON.stringify({ name: 'Ravi', phone: 'abcdefghij', message: 'Need Urea' }),
      JSON.stringify({ name: 'Ravi', phone: '9845000000', message: '   ' }),
    ];
    for (const body of invalidBodies) {
      const res = await server.fetchJson<{ ok: boolean }>('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      });
      assert.equal(res.status, 400, `Expected 400 for invalid enquiry ${body}, got ${res.status}`);
      assert.equal(res.data.ok, false);
    }
  });

  it('T2-G6: [M3] PATCH /api/enquiry invalid status (400) & unknown ID (404)', async () => {
    const badStatus = await server.fetchJson('/api/enquiry', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': server.adminPin },
      body: JSON.stringify({ id: 1, status: 'DELETED' }),
    });
    assert.equal(badStatus.status, 400);

    const missingId = await server.fetchJson('/api/enquiry', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': server.adminPin },
      body: JSON.stringify({ id: 999999, status: 'FOLLOWED_UP' }),
    });
    assert.ok(missingId.status === 404 || missingId.status === 400, `Expected 404/400, got ${missingId.status}`);
  });
});

// ============================================================================
// Area 8: Offline PWA, Placeholder Assets & Bundle Budget Boundaries (6 tests)
// ============================================================================
describe('Tier 2 — Area 8: Offline PWA, Placeholder Assets & Bundle Budget Boundaries', () => {
  it('T2-H1: Map facade SVG strictly < 35 KB (35,840 B)', async () => {
    const res = await server.fetchRaw('/images/map-facade.svg');
    assert.equal(res.status, 200);
    const bytes = (await res.arrayBuffer()).byteLength;
    assert.ok(bytes < 35840, `Map facade exceeded 35 KB: ${bytes} B`);
  });

  it('T2-H2: Bundle budget (< 80 KB gz) enforced across heavy interactive routes & M2 compatibility', async () => {
    for (const route of [
      '/calculators/fertilizer',
      '/calculators/pesticide',
      '/calculators/compatibility',
      '/stock-check',
      '/admin/stock',
      '/',
      '/visit-contact',
    ]) {
      const res = await server.fetchHtml(route);
      assert.equal(res.status, 200, `Route ${route} failed to render`);
      const { totalGzBytes } = measureRouteBundleGz(res.html);
      assert.ok(
        totalGzBytes < STORE_CONSTANTS.maxBundleGzBytes,
        `Heavy route ${route} exceeded 80 KB gz budget: ${totalGzBytes} B`
      );
    }
  });

  it('T2-H3: Offline banner (#pg-offline-banner) present on /stock-check & SW keeps /api/ network-first', async () => {
    const stockRes = await server.fetchHtml('/stock-check?lang=en');
    assert.equal(stockRes.status, 200);
    assert.ok(stockRes.html.includes('id="pg-offline-banner"'));
    assert.ok(stockRes.html.includes('Offline mode'));

    const swCode = await (await server.fetchRaw('/sw.js')).text();
    assert.ok(
      swCode.includes("'/api/'") && swCode.includes("'/stock-check'") && swCode.includes("'/admin'"),
      'Service worker must isolate /api/, /stock-check, /admin under network-first handler'
    );
  });

  it('T2-H4: Zero third-party tracking scripts or external CDN scripts across core routes', async () => {
    for (const route of ['/', '/products', '/calculators/fertilizer', '/visit-contact']) {
      const res = await server.fetchHtml(`${route}?lang=en`);
      assert.equal(res.status, 200);
      assertNoThirdPartyTrackers(res.html, route);
    }
  });

  it('T2-H5: Missing image path (/images/products/nonexistent.svg) returns clean 404', async () => {
    const res = await server.fetchRaw('/images/products/nonexistent.svg');
    assert.equal(res.status, 404);
  });

  it('T2-H6: Service worker ignores non-GET requests (POST/PATCH mutations never cached)', async () => {
    const swCode = await (await server.fetchRaw('/sw.js')).text();
    assert.match(swCode, /req\.method\s*!==\s*['"]GET['"]/);
  });
});

// ============================================================================
// Area 9: Zero-E-Commerce & Health Invariant Boundaries (6 tests)
// ============================================================================
describe('Tier 2 — Area 9: Zero-E-Commerce & Health Invariant Boundaries', () => {
  it('T2-I1: Forbidden e-commerce & login routes return HTTP 404', async () => {
    for (const [method, pathUrl] of [
      ['GET', '/cart'],
      ['GET', '/checkout'],
      ['GET', '/orders'],
      ['GET', '/account'],
      ['GET', '/login'],
      ['GET', '/register'],
      ['POST', '/api/orders'],
      ['POST', '/api/checkout'],
    ] as const) {
      const res = await server.fetchRaw(pathUrl, { method });
      assert.equal(res.status, 404, `Forbidden route ${method} ${pathUrl} returned ${res.status}`);
    }
  });

  it('T2-I2: Zero payment SDKs or actionable e-commerce controls on any SSR route', async () => {
    for (const route of STORE_CONSTANTS.publicFarmerRoutes) {
      const res = await server.fetchHtml(`${route}?lang=en`);
      assert.equal(res.status, 200);
      assertZeroEcommerce(res.html, route);
    }
  });

  it('T2-I3: Indicative store pricing disclaimer present on price-bearing PDP & Cost Calc views', async () => {
    const pdp = await server.fetchHtml('/products/nitrogenous/iffco-neem-coated-urea?lang=en');
    assert.ok(stripHtmlTags(pdp.html).includes('Indicative Store Price'));

    const cost = await server.fetchHtml('/calculators/cost?lang=en');
    assert.ok(stripHtmlTags(cost.html).includes('Indicative MRP'));
  });

  it('T2-I4: Anti-forced-bundling S.O. 2106(E) notice present on subsidized FCO PDPs', async () => {
    for (const slugPath of [
      '/products/nitrogenous/iffco-neem-coated-urea?lang=en',
      '/products/phosphatic/mcf-mangala-dap-18-46-0?lang=en',
    ]) {
      const res = await server.fetchHtml(slugPath);
      assert.equal(res.status, 200);
      assert.ok(stripHtmlTags(res.html).includes('S.O. 2106(E)'));
    }
  });

  it('T2-I5: /api/health rejects POST/DELETE mutations while GET remains healthy', async () => {
    const postRes = await server.fetchRaw('/api/health', { method: 'POST' });
    assert.notEqual(postRes.status, 200);
    const getRes = await server.fetchJson<{ ok: boolean; ecommerce: boolean }>('/api/health');
    assert.equal(getRes.status, 200);
    assert.equal(getRes.data.ecommerce, false);
  });

  it('T2-I6: External WhatsApp & Google Maps target="_blank" links enforce rel="noopener noreferrer"', async () => {
    for (const route of ['/?lang=en', '/visit-contact?lang=en', '/stock-check?lang=en', '/about?lang=en']) {
      const res = await server.fetchHtml(route);
      assert.equal(res.status, 200);
      assertSafeExternalLinks(res.html, route);
    }
  });
});
