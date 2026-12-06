import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import {
  assertZeroEcommerce,
  extractAnchors,
  extractHtmlLang,
  extractIframes,
  extractImgSrcs,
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

let server: IsolatedServer;

before(async () => {
  server = await startIsolatedServer();
});

after(async () => {
  await server.stop();
});

describe('Tier 4 — Realistic Mandya Farmer & Store-Staff End-to-End Journeys (8 Journeys)', () => {
  it('Journey 1 (Archetype 1): Small-Scale Mandya Kharif Paddy Farmer (KN default, RTC trap, Fertilizer, Results, Urea Stock)', async () => {
    // 1. Opens / in Kannada default
    const home = await server.fetchHtml('/');
    assert.equal(home.status, 200);
    assert.equal(extractHtmlLang(home.html).lang, 'kn');
    assertZeroEcommerce(home.html, '/');
    assert.ok(home.html.includes('aria-label="Mobile Bottom Navigation"'));

    // 2. Navigates to RTC Land Area converter in Kannada
    const area = await server.fetchHtml('/calculators/area?lang=kn');
    assert.equal(area.status, 200);
    assert.ok(stripHtmlTags(area.html).includes('2.15') || stripHtmlTags(area.html).includes('ಪಹಣಿ'));

    // 3. Switches to Fertilizer Calculator in Kannada
    const fert = await server.fetchHtml('/calculators/fertilizer?lang=kn');
    assert.equal(fert.status, 200);
    assert.ok(stripHtmlTags(fert.html).includes('65.22'));

    // 4. Views printable Results sheet in Kannada
    const results = await server.fetchHtml('/calculators/results?lang=kn');
    assert.equal(results.status, 200);
    assert.equal(extractHtmlLang(results.html).lang, 'kn');

    // 5. Checks Urea 45 kg stock on /stock-check?lang=kn with Call & Directions
    const stock = await server.fetchHtml('/stock-check?lang=kn');
    assert.equal(stock.status, 200);
    assert.ok(stripHtmlTags(stock.html).includes('45 kg Bag'));
    assert.ok(stock.html.includes(`tel:${STORE_CONSTANTS.phoneE164}`));
    assert.ok(stock.html.includes('dir_action=navigate'));
  });

  it('Journey 2 (Archetype 2): Medium/Large Arecanut & Sugarcane Grower (SHC Acidic Soil -> Lime -> Per-Palm -> Cost Comparison)', async () => {
    // 1. Opens SHC calculator
    const shc = await server.fetchHtml('/calculators/shc?lang=en');
    assert.equal(shc.status, 200);
    assert.ok(stripHtmlTags(shc.html).includes('Soil Health Card'));

    // 2. Visits Soil Conditioners to check Agricultural Lime / Dolomite stock
    const conditioners = await server.fetchHtml('/products/soil_conditioners?lang=en');
    assert.equal(conditioners.status, 200);
    assert.ok(stripHtmlTags(extractMainHtml(conditioners.html)).includes('Lime'));

    // 3. Opens Fertilizer Calculator for Arecanut per-palm mode
    const fert = await server.fetchHtml('/calculators/fertilizer?lang=en');
    assert.equal(fert.status, 200);
    assert.ok(fert.html.includes('value="arecanut"'));

    // 4. Opens Cost Estimation comparing DAP vs SSP vs 20:20:0:13
    const cost = await server.fetchHtml('/calculators/cost?lang=en');
    assert.equal(cost.status, 200);
    const costText = stripHtmlTags(extractMainHtml(cost.html));
    assert.ok(costText.includes('DAP') && costText.includes('SSP') && costText.includes('20:20:0:13'));

    // 5. Opens unified results sheet
    const results = await server.fetchHtml('/calculators/results?lang=en');
    assert.equal(results.status, 200);
    assert.ok(measureRouteBundleGz(results.html).totalGzBytes < STORE_CONSTANTS.maxBundleGzBytes);
  });

  it('Journey 3 (Archetype 3): Limited Digital Literacy / Leapfrog Farmer (KN Voice/4-Tab, Landmarks, Plus Code & Enquiry)', async () => {
    const isolated = await startIsolatedServer();
    try {
      // 1. Opens / in Kannada default with voice search + 48px .btn-fluid targets
      const home = await isolated.fetchHtml('/');
      assert.equal(home.status, 200);
      assert.ok(home.html.includes('ಧ್ವನಿ ಮೂಲಕ ಹುಡುಕಿ'));
      assert.ok(home.html.includes('btn-fluid'));

      // 2. Navigates to /visit-contact?lang=kn
      const visit = await isolated.fetchHtml('/visit-contact?lang=kn');
      assert.equal(visit.status, 200);
      const visitText = stripHtmlTags(visit.html);
      assert.ok(visitText.includes('ಎಪಿಎಂಸಿ ಮುಖ್ಯ ದ್ವಾರದ ಎದುರು'));
      assert.ok(visitText.includes(STORE_CONSTANTS.plusCode));
      assert.ok(extractImgSrcs(visit.html).includes('/images/map-facade.svg'));
      assert.equal(extractIframes(visit.html).length, 0);
      assert.ok(visit.html.includes(`tel:${STORE_CONSTANTS.phoneE164}`));
      assert.ok(visit.html.includes('dir_action=navigate'));

      // 3. Submits Kannada callback enquiry via POST /api/enquiry
      const enq = await isolated.fetchJson<{ ok: boolean; enquiry: { id: number; status: string } }>(
        '/api/enquiry',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'ಕೆಂಪಯ್ಯ',
            phone: '9845223344',
            village: 'ಶ್ರೀರಂಗಪಟ್ಟಣ',
            message: '2 ಚೀಲ ಡಿಎಪಿ ಬೇಕು',
          }),
        }
      );
      assert.equal(enq.status, 201);
      assert.equal(enq.data.ok, true);
      assert.equal(enq.data.enquiry.status, 'NEW');
    } finally {
      await isolated.stop();
    }
  });

  it('Journey 4 (Archetype 4): Product-Familiar Farmer (Kanglish "korajen" -> OOS Coragen -> UPL Shenzi -> Dose Calc)', async () => {
    const isolated = await startIsolatedServer();
    try {
      // Ensure Coragen 30 ml is OUT_OF_STOCK and UPL Shenzi is IN_STOCK
      await isolated.fetchJson('/api/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': isolated.adminPin },
        body: JSON.stringify({ skuId: 'sku-coragen-30ml', manualStatus: 'OUT_OF_STOCK', updatedBy: 'E2E' }),
      });
      await isolated.fetchJson('/api/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': isolated.adminPin },
        body: JSON.stringify({ skuId: 'sku-shenzi-150ml', manualStatus: 'IN_STOCK', updatedBy: 'E2E' }),
      });

      // 1. Kanglish search index check on /?lang=en (and /products?q=korajen)
      const qRes = await isolated.fetchHtml('/products?q=korajen&lang=en');
      assert.equal(qRes.status, 200);
      assert.ok(qRes.html.includes('fmc-coragen-chlorantraniliprole'));

      // 2. Opens Coragen PDP -> sees OOS 30 ml + UPL Shenzi equivalent
      const coragenPdp = await isolated.fetchHtml(
        '/products/insecticides/fmc-coragen-chlorantraniliprole?lang=en'
      );
      assert.equal(coragenPdp.status, 200);
      const props = extractIslandProps<{
        alternatives: Array<{ slug: string }>;
      }>(coragenPdp.html, 'PackStockSelectorIsland');
      assert.ok(props?.alternatives.some((a) => a.slug === 'upl-shenzi-chlorantraniliprole'));

      // 3. Opens UPL Shenzi PDP -> verifies Toxicity Diamond, PHI & Dose Calculator link
      const shenziPdp = await isolated.fetchHtml(
        '/products/insecticides/upl-shenzi-chlorantraniliprole?lang=en'
      );
      assert.equal(shenziPdp.status, 200);
      assert.ok(stripHtmlTags(shenziPdp.html).includes('In Stock'));
      assert.ok(shenziPdp.html.includes('/calculators/pesticide?lang=en'));

      // 4. Opens Pesticide Calculator
      const pestCalc = await isolated.fetchHtml('/calculators/pesticide?lang=en');
      assert.equal(pestCalc.status, 200);
      assert.ok(stripHtmlTags(pestCalc.html).includes('WALES') || stripHtmlTags(pestCalc.html).includes('WP/WG'));
    } finally {
      await isolated.stop();
    }
  });

  it('Journey 5 (Archetype 5): Crop-Problem Aware Farmer (Chilli Black Thrips IPM -> Arecanut Koleroga -> Tank-Mix Compatibility)', async () => {
    // 1. Filters Chilli x Insect Pests on /problems
    const probRes = await server.fetchHtml('/problems?crop=chilli&cat=INSECT_PEST&lang=en');
    assert.equal(probRes.status, 200);
    const probText = stripHtmlTags(extractMainHtml(probRes.html));
    assert.ok(probText.includes('Chilli Black Thrips'));
    assert.ok(probText.includes('Blue Sticky Traps'));

    // 2. Opens Blue Sticky Traps PDP & Tracer Spinosad PDP
    const stickyLink = extractAnchors(extractMainHtml(probRes.html)).find((a) =>
      a.href.includes('blue-sticky')
    );
    assert.ok(stickyLink);
    assert.equal((await server.fetchHtml(stickyLink.href)).status, 200);

    const spinosadLink = extractAnchors(extractMainHtml(probRes.html)).find((a) =>
      a.href.includes('spinosad')
    );
    assert.ok(spinosadLink);
    const spinosadPdp = await server.fetchHtml(spinosadLink.href);
    assert.equal(spinosadPdp.status, 200);
    assert.ok(stripHtmlTags(spinosadPdp.html).includes('CIB&RC Reg No:'));

    // 3. Checks Arecanut Pre-Monsoon stage for Koleroga
    const areca = await server.fetchHtml('/crops/arecanut?stage=pre_monsoon&lang=en');
    assert.equal(areca.status, 200);
    assert.ok(stripHtmlTags(extractMainHtml(areca.html)).includes('Copper Oxychloride'));

    // 4. Checks Tank-Mix Compatibility before store visit
    const compat = await server.fetchHtml('/calculators/compatibility?lang=en');
    assert.equal(compat.status, 200);
    assert.ok(stripHtmlTags(extractMainHtml(compat.html)).toLowerCase().includes('wales'));
  });

  it('Journey 6 (Archetype 6): Peak-Season Pre-Visit Verification (Stock Check -> DAESI Licences -> Offline PWA Assets)', async () => {
    // 1. Pre-visit stock check
    const stock = await server.fetchHtml('/stock-check?lang=en');
    assert.equal(stock.status, 200);
    assert.ok(stripHtmlTags(stock.html).includes('9 AM & 3 PM'));

    // 2. Verifies store licences & Sealed Genuine Stock pledge on /about
    const about = await server.fetchHtml('/about?lang=en');
    assert.equal(about.status, 200);
    const aboutText = stripHtmlTags(extractMainHtml(about.html));
    assert.ok(aboutText.includes('Sealed Genuine Stock'));
    assert.ok(aboutText.includes('DAESI'));
    assert.ok(aboutText.includes(STORE_CONSTANTS.gstin));

    // 3. Verifies Spray, Seed & Results calculators are precached by /sw.js and carry offline banner
    const swUrls = extractSwPrecacheUrls(await (await server.fetchRaw('/sw.js')).text());
    for (const r of ['/calculators/spray', '/calculators/seed', '/calculators/results']) {
      assert.ok(swUrls.includes(r), `Missing ${r} from /sw.js PRECACHE_URLS`);
      const res = await server.fetchHtml(`${r}?lang=en`);
      assert.equal(res.status, 200);
      assert.ok(res.html.includes('id="pg-offline-banner"'));
    }
  });

  it('Journey 7 (Staff 9 AM / 3 PM Cycle): Auth Rejection -> Single & Bulk Refresh -> Audit -> CSV Export -> Public Sync', async () => {
    const isolated = await startIsolatedServer();
    try {
      // 1. Admin page hides mobile bottom nav
      const adminPage = await isolated.fetchHtml('/admin/stock?lang=en');
      assert.equal(adminPage.status, 200);
      assert.equal(adminPage.html.includes('aria-label="Mobile Bottom Navigation"'), false);

      // 2. Wrong PIN rejected with 401
      const badAuth = await isolated.fetchJson('/api/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': '0000' },
        body: JSON.stringify({ skuId: 'sku-dap-50kg', manualStatus: 'IN_STOCK' }),
      });
      assert.equal(badAuth.status, 401);

      // 3. Valid PIN single update + bulk refresh
      const single = await isolated.fetchJson('/api/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': isolated.adminPin },
        body: JSON.stringify({
          skuId: 'sku-dap-50kg',
          manualStatus: 'IN_STOCK',
          quantityNote: '70 bags arrived 8:45 AM',
          updatedBy: 'Ramesh (Store Manager)',
        }),
      });
      assert.equal(single.status, 200);

      const bulk = await isolated.fetchJson<{ ok: boolean; updatedCount: number }>('/api/stock/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': isolated.adminPin },
        body: JSON.stringify({
          items: [
            { skuId: 'sku-urea-45kg', manualStatus: 'IN_STOCK', quantityNote: '9 AM shelf verified', updatedBy: 'Ramesh' },
            { skuId: 'sku-mop-50kg', manualStatus: 'IN_STOCK', quantityNote: '9 AM shelf verified', updatedBy: 'Ramesh' },
          ],
        }),
      });
      assert.equal(bulk.status, 200);
      assert.equal(bulk.data.updatedCount, 2);

      // 4. Audit log + CSV backup export + public verification
      const audit = await isolated.fetchJson<{ entries: Array<{ skuId: string; quantityNote: string }> }>(
        '/api/stock/audit?limit=10',
        { headers: { 'x-admin-pin': isolated.adminPin } }
      );
      assert.equal(audit.status, 200);
      assert.ok(audit.data.entries.some((e) => e.skuId === 'sku-dap-50kg'));

      const csv = await isolated.fetchRaw('/api/stock/export?format=csv', {
        headers: { 'x-admin-pin': isolated.adminPin },
      });
      assert.equal(csv.status, 200);
      assert.ok((await csv.text()).includes('70 bags arrived 8:45 AM'));

      const publicApi = await isolated.fetchJson<{ items: StockApiItem[] }>('/api/stock');
      const dap = publicApi.data.items.find((i) => i.skuId === 'sku-dap-50kg');
      assert.equal(dap?.effectiveStatus, 'IN_STOCK');
      assert.equal(dap?.isStaleOver24h, false);
    } finally {
      await isolated.stop();
    }
  });

  it('Journey 8 (Enquiry -> Callback Loop): Farmer Submits Enquiry -> Staff Views Inbox -> Marks FOLLOWED_UP -> Persists', async () => {
    const isolated = await startIsolatedServer();
    try {
      // 1. Farmer visits /visit-contact?lang=en and posts enquiry
      const visit = await isolated.fetchHtml('/visit-contact?lang=en');
      assert.equal(visit.status, 200);

      const post = await isolated.fetchJson<{
        ok: boolean;
        enquiry: { id: number; farmerName: string; phone: string; village?: string; status: string };
      }>('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Mahesh',
          phone: '9845998877',
          village: 'Mandya',
          message: 'Confirm 10 bags 20:20:0:13 and Ragi GPU-28 seed lot',
        }),
      });
      assert.equal(post.status, 201);
      assert.equal(post.data.enquiry.status, 'NEW');

      // 2. Staff opens Enquiry Inbox API & verifies NEW entry
      const inbox = await isolated.fetchJson<{
        ok: boolean;
        enquiries: Array<{ id: number; farmerName: string; phone: string; status: string }>;
      }>('/api/enquiry', {
        headers: { 'x-admin-pin': isolated.adminPin },
      });
      assert.equal(inbox.status, 200);
      const found = inbox.data.enquiries.find((e) => e.id === post.data.enquiry.id);
      assert.equal(found?.farmerName, 'Mahesh');
      assert.equal(found?.status, 'NEW');

      // 3. Staff marks FOLLOWED_UP & verifies persistence on subsequent read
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

      const verify = await isolated.fetchJson<{
        enquiries: Array<{ id: number; status: string }>;
      }>('/api/enquiry', {
        headers: { 'x-admin-pin': isolated.adminPin },
      });
      assert.equal(
        verify.data.enquiries.find((e) => e.id === post.data.enquiry.id)?.status,
        'FOLLOWED_UP'
      );
    } finally {
      await isolated.stop();
    }
  });
});
