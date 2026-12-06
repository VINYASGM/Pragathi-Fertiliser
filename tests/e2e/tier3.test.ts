import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import {
  assertZeroEcommerce,
  extractAnchors,
  extractHtmlLang,
  extractIslandProps,
  extractMainHtml,
  extractSwPrecacheUrls,
  measureRouteBundleGz,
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
  quantityNote?: string;
  lastUpdatedIso: string;
}

interface SearchIslandProps {
  products: Array<{
    id: string;
    slug: string;
    subcategory: string;
    activeKey: string;
    activeIngredients: { en: string; kn: string };
    excludedCropIds?: string[];
    bannedStateCodes?: string[];
  }>;
  crops: Array<{ id: string; slug: string }>;
  problems: Array<{ id: string; title: { en: string; kn: string } }>;
}

let server: IsolatedServer;

before(async () => {
  server = await startIsolatedServer();
});

after(async () => {
  await server.stop();
});

describe('Tier 3 — Cross-Feature Pairwise Combination Tests (14 Tests)', () => {
  it('T3-01: Locale (?lang=kn) x Search index (ಕೊಳೆರೋಗ) x Copper Oxychloride PDP navigation', async () => {
    const home = await server.fetchHtml('/?lang=kn');
    assert.equal(home.status, 200);
    assert.equal(extractHtmlLang(home.html).lang, 'kn');

    const props = extractIslandProps<SearchIslandProps>(home.html, 'SearchBarIsland');
    assert.ok(props);
    const koleroga = props.problems.find((p) => p.id === 'koleroga-fruit-rot');
    assert.ok(koleroga && koleroga.title.kn.includes('ಕೊಳೆರೋಗ'));

    const pdp = await server.fetchHtml('/products/fungicides/rallis-blitox-copper-oxychloride?lang=kn');
    assert.equal(pdp.status, 200);
    assert.equal(extractHtmlLang(pdp.html).lang, 'kn');
    const text = stripHtmlTags(extractMainHtml(pdp.html));
    assert.ok(text.includes('ಕಾಪರ್ ಆಕ್ಸಿಕ್ಲೋರೈಡ್'));
    assert.ok(text.includes('ಮಧ್ಯಮ ವಿಷಕಾರಿ'));
  });

  it('T3-02: [Baseline/M2] Problem Explorer (?problem=black-thrips) x Category Filter x Spinosad PDP', async () => {
    const probRes = await server.fetchHtml('/problems?problem=black-thrips&lang=en');
    assert.equal(probRes.status, 200);
    const anchors = extractAnchors(extractMainHtml(probRes.html));
    const spinosadLink = anchors.find((a) => a.href.includes('spinosad'));
    assert.ok(spinosadLink, 'Expected Spinosad PDP link on Black Thrips problem card');

    const pdpRes = await server.fetchHtml(spinosadLink.href);
    assert.equal(pdpRes.status, 200);
    assert.ok(stripHtmlTags(extractMainHtml(pdpRes.html)).toLowerCase().includes('black thrips'));

    const filteredRes = await server.fetchHtml('/products/all?problem=black-thrips&lang=en');
    assert.equal(filteredRes.status, 200);
    const filteredText = stripHtmlTags(extractMainHtml(filteredRes.html));
    assert.ok(filteredText.includes('Spinosad') || filteredText.includes('Blue Sticky'));
  });

  it('T3-03: [Baseline/M2] Crop Detail Stage x Crop Exclusion x Pesticide Calculator link', async () => {
    const cropRes = await server.fetchHtml('/crops/paddy?stage=active_tillering&lang=en');
    assert.equal(cropRes.status, 200);
    const coragenLink = extractAnchors(extractMainHtml(cropRes.html)).find((a) =>
      a.href.includes('fmc-coragen-chlorantraniliprole')
    );
    assert.ok(coragenLink, 'Expected Coragen in Paddy Active Tillering stage');

    const pdpRes = await server.fetchHtml(coragenLink.href);
    assert.equal(pdpRes.status, 200);
    const calcLink = extractAnchors(extractMainHtml(pdpRes.html)).find((a) =>
      a.href.includes('/calculators/pesticide?lang=en')
    );
    assert.ok(calcLink, 'Expected Pesticide Calculator link from CIB&RC PDP');

    const calcRes = await server.fetchHtml(calcLink.href);
    assert.equal(calcRes.status, 200);
    assert.ok(stripHtmlTags(extractMainHtml(calcRes.html)).includes('4.8 ml'));
  });

  it('T3-04: Area Converter x Fertilizer Calc x Cost Calc x Unified Results route chain', async () => {
    for (const route of [
      '/calculators/area?lang=en',
      '/calculators/fertilizer?lang=en',
      '/calculators/cost?lang=en',
      '/calculators/results?lang=en',
    ]) {
      const res = await server.fetchHtml(route);
      assert.equal(res.status, 200);
      assertZeroEcommerce(res.html, route);
    }

    const fertRes = await server.fetchHtml('/calculators/fertilizer?lang=en');
    const fertText = stripHtmlTags(extractMainHtml(fertRes.html));
    assert.ok(fertText.includes('65.22 kg') && fertText.includes('24.78 kg'));

    const costRes = await server.fetchHtml('/calculators/cost?lang=en');
    const costText = stripHtmlTags(extractMainHtml(costRes.html));
    assert.ok(costText.includes('Import Exact Kg from Fertilizer Calculator'));
  });

  it('T3-05: SHC Lab Numeric (pH < 5.5 Lime) x Soil Conditioners discovery (/products/soil_conditioners)', async () => {
    const shcRes = await server.fetchHtml('/calculators/shc?lang=en');
    assert.equal(shcRes.status, 200);
    const soilRes = await server.fetchHtml('/products/soil_conditioners?lang=en');
    assert.equal(soilRes.status, 200);
    const text = stripHtmlTags(extractMainHtml(soilRes.html));
    assert.ok(text.includes('Lime') || text.includes('Dolomite'));
  });

  it('T3-06: [M2] Compatibility Checker (/calculators/compatibility) x PDP Incompatibility Alert', async () => {
    const compatRes = await server.fetchHtml('/calculators/compatibility?lang=en');
    assert.equal(compatRes.status, 200);
    assert.ok(
      stripHtmlTags(extractMainHtml(compatRes.html)).toLowerCase().includes('compatibility')
    );

    const znPdp = await server.fetchHtml('/products/micronutrients/multiplex-zinc-sulphate-21?lang=en');
    assert.equal(znPdp.status, 200);
    assert.ok(stripHtmlTags(extractMainHtml(znPdp.html)).includes('DAP'));

    const dapPdp = await server.fetchHtml('/products/phosphatic/mcf-mangala-dap-18-46-0?lang=en');
    assert.equal(dapPdp.status, 200);
    assert.ok(stripHtmlTags(extractMainHtml(dapPdp.html)).includes('Zinc'));
  });

  it('T3-07: Admin single-SKU update x Public /stock-check x PDP PackStockSelectorIsland reflection', async () => {
    const isolated = await startIsolatedServer();
    try {
      const update = await isolated.fetchJson('/api/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': isolated.adminPin },
        body: JSON.stringify({
          skuId: 'sku-dap-50kg',
          manualStatus: 'OUT_OF_STOCK',
          quantityNote: 'Sold out at 3 PM, new truck tomorrow',
          updatedBy: 'Ramesh',
        }),
      });
      assert.equal(update.status, 200);

      const stockPage = await isolated.fetchHtml('/stock-check?lang=en');
      assert.ok(stripHtmlTags(stockPage.html).includes('Sold out at 3 PM, new truck tomorrow'));

      const dapPdp = await isolated.fetchHtml('/products/phosphatic/mcf-mangala-dap-18-46-0?lang=en');
      const pdpText = stripHtmlTags(extractMainHtml(dapPdp.html));
      assert.ok(pdpText.includes('Out of Stock'));
      assert.ok(pdpText.includes('Sold out at 3 PM, new truck tomorrow'));
    } finally {
      await isolated.stop();
    }
  });

  it('T3-08: [M3] Admin bulk refresh x 24h stale recovery x Audit Log x CSV Export', async () => {
    const isolated = await startIsolatedServer();
    try {
      await isolated.seedStaleSku('sku-urea-45kg', 25 * 3600 * 1000, 'IN_STOCK');
      await isolated.seedStaleSku('sku-mop-50kg', 26 * 3600 * 1000, 'LIMITED_STOCK');

      // Confirm stale before bulk refresh
      const before = await isolated.fetchJson<{ items: StockApiItem[] }>('/api/stock');
      assert.equal(
        before.data.items.find((i) => i.skuId === 'sku-urea-45kg')?.effectiveStatus,
        'CONFIRMATION_REQUIRED'
      );

      const bulk = await isolated.fetchJson<{ ok: boolean; updatedCount: number }>('/api/stock/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': isolated.adminPin },
        body: JSON.stringify({
          items: [
            { skuId: 'sku-urea-45kg', manualStatus: 'IN_STOCK', quantityNote: '9 AM verified', updatedBy: 'Ramesh' },
            { skuId: 'sku-mop-50kg', manualStatus: 'IN_STOCK', quantityNote: '9 AM verified', updatedBy: 'Ramesh' },
          ],
        }),
      });
      assert.equal(bulk.status, 200);
      assert.equal(bulk.data.updatedCount, 2);

      const afterRes = await isolated.fetchJson<{ items: StockApiItem[] }>('/api/stock');
      assert.equal(
        afterRes.data.items.find((i) => i.skuId === 'sku-urea-45kg')?.isStaleOver24h,
        false
      );
      assert.equal(
        afterRes.data.items.find((i) => i.skuId === 'sku-mop-50kg')?.effectiveStatus,
        'IN_STOCK'
      );

      const audit = await isolated.fetchJson<{ ok: boolean; entries: Array<{ skuId: string }> }>(
        '/api/stock/audit?limit=10',
        { headers: { 'x-admin-pin': isolated.adminPin } }
      );
      assert.equal(audit.status, 200);
      assert.ok(audit.data.entries.some((e) => e.skuId === 'sku-urea-45kg'));
      assert.ok(audit.data.entries.some((e) => e.skuId === 'sku-mop-50kg'));

      const csv = await isolated.fetchRaw('/api/stock/export?format=csv', {
        headers: { 'x-admin-pin': isolated.adminPin },
      });
      assert.equal(csv.status, 200);
      assert.ok((await csv.text()).includes('9 AM verified'));
    } finally {
      await isolated.stop();
    }
  });

  it('T3-09: [M2/M3] Visit-Contact enquiry x Staff Enquiry Inbox x PATCH FOLLOWED_UP persistence', async () => {
    const isolated = await startIsolatedServer();
    try {
      const visit = await isolated.fetchHtml('/visit-contact?lang=kn');
      assert.equal(visit.status, 200);
      assert.ok(visit.html.includes('EnquiryFormIsland'));

      const post = await isolated.fetchJson<{
        ok: boolean;
        enquiry: { id: number; status: string };
      }>('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Basavaraj',
          phone: '9845112233',
          village: 'Mandya',
          message: 'Need 3 bags DAP tomorrow morning',
        }),
      });
      assert.equal(post.status, 201);
      assert.equal(post.data.enquiry.status, 'NEW');

      const patch = await isolated.fetchJson<{ ok: boolean; enquiry: { status: string } }>(
        '/api/enquiry',
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'x-admin-pin': isolated.adminPin },
          body: JSON.stringify({ id: post.data.enquiry.id, status: 'FOLLOWED_UP' }),
        }
      );
      assert.equal(patch.status, 200);
      assert.equal(patch.data.enquiry.status, 'FOLLOWED_UP');

      const list = await isolated.fetchJson<{
        ok: boolean;
        enquiries: Array<{ id: number; status: string }>;
      }>('/api/enquiry', { headers: { 'x-admin-pin': isolated.adminPin } });
      assert.equal(
        list.data.enquiries.find((e) => e.id === post.data.enquiry.id)?.status,
        'FOLLOWED_UP'
      );
    } finally {
      await isolated.stop();
    }
  });

  it('T3-10: Offline PWA precache x Kannada locale x Pesticide & Results calculators', async () => {
    const swText = await (await server.fetchRaw('/sw.js')).text();
    const precache = extractSwPrecacheUrls(swText);
    assert.ok(precache.includes('/calculators/pesticide'));
    assert.ok(precache.includes('/calculators/results'));

    for (const route of ['/calculators/pesticide?lang=kn', '/calculators/results?lang=kn']) {
      const res = await server.fetchHtml(route);
      assert.equal(res.status, 200);
      assert.equal(extractHtmlLang(res.html).lang, 'kn');
      assert.ok(res.html.includes('id="pg-offline-banner"'));
      assert.ok(res.html.includes('ಆಫ್‌ಲೈನ್ ಮೋಡ್'));
    }
  });

  it('T3-11: Compliance Banned Actives x Search x Category x Stock API x Pesticide Calculator', async () => {
    const pestCalc = await server.fetchHtml('/calculators/pesticide?lang=en');
    const allProducts = await server.fetchHtml('/products/all?lang=en');
    const stockApi = await server.fetchJson('/api/stock');
    const qParaquat = await server.fetchHtml('/products?q=paraquat&lang=en');

    for (const banned of ['paraquat', 'dicofol', 'monocrotophos']) {
      assert.equal(pestCalc.html.toLowerCase().includes(banned), false);
      assert.equal(allProducts.html.toLowerCase().includes(banned), false);
      assert.equal(stockApi.rawText.toLowerCase().includes(banned), false);
      assert.equal(
        extractAnchors(extractMainHtml(qParaquat.html)).some((a) => a.href.includes(banned)),
        false
      );
    }
  });

  it('T3-12: PDP "Calculate Exact Dose" routing x Framework (FCO -> fertilizer vs CIBRC -> pesticide) in KN', async () => {
    const ureaPdp = await server.fetchHtml('/products/nitrogenous/iffco-neem-coated-urea?lang=kn');
    assert.equal(ureaPdp.status, 200);
    assert.ok(
      extractAnchors(extractMainHtml(ureaPdp.html)).some(
        (a) => a.href === '/calculators/fertilizer?lang=kn'
      ),
      'FCO PDP must link to /calculators/fertilizer?lang=kn'
    );

    const coragenPdp = await server.fetchHtml(
      '/products/insecticides/fmc-coragen-chlorantraniliprole?lang=kn'
    );
    assert.equal(coragenPdp.status, 200);
    assert.ok(
      extractAnchors(extractMainHtml(coragenPdp.html)).some(
        (a) => a.href === '/calculators/pesticide?lang=kn'
      ),
      'CIBRC PDP must link to /calculators/pesticide?lang=kn'
    );
  });

  it('T3-13: [Baseline/M2] Bundle budget (< 80 KB gz) x Zero-E-Commerce across new M2/M3 routes', async () => {
    for (const route of ['/calculators/compatibility', '/products?q=urea', '/admin/stock']) {
      const res = await server.fetchHtml(route);
      assert.equal(res.status, 200, `Expected 200 on ${route}`);
      assertZeroEcommerce(res.html, route);
      const { totalGzBytes } = measureRouteBundleGz(res.html);
      assert.ok(
        totalGzBytes < STORE_CONSTANTS.maxBundleGzBytes,
        `Route ${route} exceeded 80 KB gz budget: ${totalGzBytes} B`
      );
    }
  });

  it('T3-14: Price-Sort x Brand Filter x Stock Filter Applied-Chip removal URLs preserve remaining params', async () => {
    const res = await server.fetchHtml(
      '/products/all?brand=multiplex&instock=1&sort=price_asc&lang=en'
    );
    assert.equal(res.status, 200);
    const anchors = extractAnchors(extractMainHtml(res.html));
    const removeInStock = anchors.find((a) => a.text.includes('In Stock Only'));
    assert.ok(removeInStock, 'Missing Applied Filters "In Stock Only ×" removal chip');
    assert.ok(
      removeInStock.href.includes('brand=multiplex'),
      'Removing instock chip must preserve brand=multiplex'
    );
    assert.ok(
      removeInStock.href.includes('sort=price_asc'),
      'Removing instock chip must preserve sort=price_asc'
    );
    assert.equal(
      removeInStock.href.includes('instock=1'),
      false,
      'Removing instock chip must clear instock=1'
    );
  });
});
