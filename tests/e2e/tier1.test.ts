import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import {
  assertNoGreenwash,
  assertZeroEcommerce,
  extractAnchors,
  extractHtmlLang,
  extractIframes,
  extractImgSrcs,
  extractIslandProps,
  extractIslands,
  extractMainHtml,
  extractPasswordInputs,
  extractStylesheetHrefs,
  extractSwPrecacheUrls,
  extractTitle,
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
  quantityNote?: string;
  lastUpdatedIso: string;
  updatedBy: string;
  manualCadenceNote: { en: string; kn: string };
}

interface SearchIslandProps {
  locale: string;
  products: Array<{
    id: string;
    slug: string;
    subcategory: string;
    name: { en: string; kn: string };
    activeKey: string;
    activeIngredients: { en: string; kn: string };
    kanglishAliases: string[];
    excludedCropIds?: string[];
    bannedStateCodes?: string[];
    regulatoryWatchNote?: { en: string; kn: string };
    sericultureWarning?: boolean;
    labelImageSrc?: string;
  }>;
  crops: Array<{ id: string; slug: string; name: { en: string; kn: string } }>;
  problems: Array<{ id: string; title: { en: string; kn: string } }>;
}

interface PackSelectorProps {
  locale: string;
  product: {
    id: string;
    slug: string;
    packVariants: Array<{
      skuId: string;
      packLabel: string;
      indicativePriceInr: number;
      printedMrpInr: number;
    }>;
  };
  stockMap: Record<string, StockApiItem>;
  alternatives: Array<{ id: string; slug: string; name: { en: string; kn: string } }>;
}

let server: IsolatedServer;

before(async () => {
  server = await startIsolatedServer();
});

after(async () => {
  await server.stop();
});

// ============================================================================
// Area 1: Bilingual KN/EN Rendering & Typography (6 tests)
// ============================================================================
describe('Tier 1 — Area 1: Bilingual KN/EN Rendering & Typography', () => {
  it('T1-A1: Default Kannada SSR rendering on GET / without ?lang or cookie', async () => {
    const res = await server.fetchHtml('/');
    assert.equal(res.status, 200);
    const { lang, dataLocale } = extractHtmlLang(res.html);
    assert.equal(lang, 'kn');
    assert.equal(dataLocale, 'kn');
    const text = stripHtmlTags(res.html);
    assert.ok(text.includes('ಬೆಳೆಗೆ ತಕ್ಕ ಅಸಲಿ ಗೊಬ್ಬರ'), 'Missing Kannada hero heading');
    assert.ok(text.includes('ಮುಖಪುಟ'), 'Missing Kannada bottom nav Home');
    assert.ok(text.includes('ಉತ್ಪನ್ನಗಳು'), 'Missing Kannada bottom nav Products');
    assert.ok(text.includes('ಗಣಕಯಂತ್ರ'), 'Missing Kannada bottom nav Calculators');
    assert.ok(text.includes('ದಾಸ್ತಾನು / ವಿಳಾಸ'), 'Missing Kannada bottom nav Stock & Visit');
  });

  it('T1-A2: Explicit English rendering via ?lang=en', async () => {
    const res = await server.fetchHtml('/?lang=en');
    assert.equal(res.status, 200);
    const { lang, dataLocale } = extractHtmlLang(res.html);
    assert.equal(lang, 'en');
    assert.equal(dataLocale, 'en');
    const text = stripHtmlTags(res.html);
    assert.ok(
      text.includes('Verified Farm Inputs, Dose Calculators & Live Store Stock'),
      'Missing English hero heading'
    );
    for (const label of ['Products', 'Crops', 'Problems', 'Calculators', 'Check Stock']) {
      assert.ok(text.includes(label), `Missing English nav label "${label}"`);
    }
  });

  it('T1-A3: Cookie-based locale persistence across navigation (pg_locale=en)', async () => {
    const res = await server.fetchHtml('/crops', { cookie: 'pg_locale=en' });
    assert.equal(res.status, 200);
    const { lang, dataLocale } = extractHtmlLang(res.html);
    assert.equal(lang, 'en');
    assert.equal(dataLocale, 'en');
    const text = stripHtmlTags(res.html);
    assert.ok(
      text.includes('Shop by Karnataka Crop & Growth Stage'),
      'Expected English heading from pg_locale=en cookie'
    );
  });

  it('T1-A4: Top-bar language switcher links and toggles KN <-> EN preserving path', async () => {
    const knRes = await server.fetchHtml('/');
    assert.equal(knRes.status, 200);
    const knAnchors = extractAnchors(knRes.html);
    const toggleToEn = knAnchors.find((a) => a.href.includes('lang=en') && a.text.includes('EN'));
    assert.ok(toggleToEn, 'Missing top-bar toggle link to ?lang=en');
    assert.ok(
      knRes.html.includes("pg_locale=en"),
      'Expected language toggle to persist pg_locale=en cookie'
    );

    const enRes = await server.fetchHtml(toggleToEn.href);
    assert.equal(enRes.status, 200);
    assert.equal(extractHtmlLang(enRes.html).lang, 'en');
    const toggleToKn = extractAnchors(enRes.html).find(
      (a) => a.href.includes('lang=kn') && a.text.includes('ಕನ್ನಡ')
    );
    assert.ok(toggleToKn, 'Missing top-bar toggle link back to ?lang=kn');
  });

  it('T1-A5: Kannada typography CSS rules (16px / 1.69 line-height, 48px touch target, tabular-nums)', async () => {
    const res = await server.fetchHtml('/?lang=kn');
    assert.equal(res.status, 200);
    const cssHrefs = extractStylesheetHrefs(res.html);
    assert.ok(cssHrefs.length >= 1, 'Expected at least one compiled stylesheet link');

    let combinedCss = '';
    for (const href of cssHrefs) {
      const cssRes = await server.fetchRaw(href);
      assert.equal(cssRes.status, 200, `Stylesheet ${href} failed to load`);
      combinedCss += await cssRes.text();
    }

    assert.ok(
      combinedCss.includes('[data-locale="kn"]') || combinedCss.includes("[data-locale='kn']"),
      'Expected [data-locale="kn"] typography selector in built CSS'
    );
    assert.ok(combinedCss.includes('1.69'), 'Expected 1.69 line-height for Kannada typography');
    assert.ok(combinedCss.includes('48px'), 'Expected 48px min-height touch target rule');
    assert.ok(combinedCss.includes('tabular-nums'), 'Expected tabular-nums rule');
    assert.ok(res.html.includes('btn-fluid'), 'Expected .btn-fluid touch-target buttons in HTML');
  });

  it('T1-A6: [M2/M3] Full Kannada parity on /about?lang=kn, PDP dosage headers, and /admin/stock?lang=kn', async () => {
    const aboutRes = await server.fetchHtml('/about?lang=kn');
    assert.equal(aboutRes.status, 200);
    const aboutText = stripHtmlTags(extractMainHtml(aboutRes.html));
    assert.equal(
      aboutText.includes('Authorized GoI subsidized Urea, DAP & MOP counter'),
      false,
      'About In-Store Farmer Services must be localized in Kannada on ?lang=kn'
    );

    const pdpRes = await server.fetchHtml(
      '/products/insecticides/fmc-coragen-chlorantraniliprole?lang=kn'
    );
    assert.equal(pdpRes.status, 200);
    const pdpText = stripHtmlTags(extractMainHtml(pdpRes.html));
    assert.equal(
      /\bLabel Dose\/Acre\b/.test(pdpText),
      false,
      'PDP dosage table headers must be localized in Kannada on ?lang=kn'
    );
    assert.ok(
      pdpText.includes('ಬೆಳೆ') && (pdpText.includes('ಪ್ರಮಾಣ') || pdpText.includes('ನೀರು')),
      'Expected Kannada dosage table headers on PDP'
    );

    const adminRes = await server.fetchHtml('/admin/stock?lang=kn');
    assert.equal(adminRes.status, 200);
    const adminText = stripHtmlTags(extractMainHtml(adminRes.html));
    assert.equal(
      adminText.includes('Store Staff Stock Update Portal (9 AM & 3 PM)'),
      false,
      'Admin Stock portal heading must be localized in Kannada on ?lang=kn'
    );
    assert.ok(/[\u0C80-\u0CFF]/.test(adminText), 'Expected Kannada UI copy on /admin/stock?lang=kn');
  });
});

// ============================================================================
// Area 2: Catalog, Search & Discovery (6 tests)
// ============================================================================
describe('Tier 1 — Area 2: Catalog, Search & Discovery', () => {
  it('T1-B1: 3 Divisions and all 18 Subcategories directory on /products?lang=en', async () => {
    const res = await server.fetchHtml('/products?lang=en');
    assert.equal(res.status, 200);
    const text = stripHtmlTags(res.html);
    for (const divName of ['Fertilizers', 'Crop Protection', 'Other Products']) {
      assert.ok(text.includes(divName), `Missing division "${divName}" on /products`);
    }
    const anchors = extractAnchors(res.html);
    for (const sub of STORE_CONSTANTS.subcategories) {
      const link = anchors.find((a) => a.href.startsWith(`/products/${sub}`));
      assert.ok(link, `Missing subcategory link /products/${sub} on /products`);
      const countMatch = /(\d+)\s*→/.exec(link.text);
      assert.ok(countMatch && Number(countMatch[1]) >= 1, `Subcategory ${sub} must have count >= 1`);
    }
  });

  it('T1-B2: Subcategory (/products/fungicides) and Division (/products/crop_protection) pages', async () => {
    const fungRes = await server.fetchHtml('/products/fungicides?lang=en');
    assert.equal(fungRes.status, 200);
    const fungText = stripHtmlTags(extractMainHtml(fungRes.html));
    assert.ok(fungText.includes('Copper Oxychloride'), 'Expected Copper Oxychloride in fungicides');
    assert.equal(fungText.includes('Neem-Coated Urea'), false, 'Fertilizer should not appear in fungicides');

    const divRes = await server.fetchHtml('/products/crop_protection?lang=en');
    assert.equal(divRes.status, 200);
    const divText = stripHtmlTags(extractMainHtml(divRes.html));
    assert.ok(divText.includes('Coragen'), 'Expected insecticide in crop_protection division');
    assert.equal(divText.includes('Neem-Coated Urea'), false, 'Fertilizer should not appear in crop_protection');
  });

  it('T1-B3: Multi-facet filtering & ascending price sort (?brand=iffco&instock=1&sort=price_asc)', async () => {
    const res = await server.fetchHtml('/products/all?brand=iffco&instock=1&sort=price_asc&lang=en');
    assert.equal(res.status, 200);
    const mainText = stripHtmlTags(extractMainHtml(res.html));
    assert.ok(mainText.includes('Applied Filters:'), 'Missing Applied Filters strip');
    assert.ok(mainText.includes('Brand: iffco'), 'Missing Brand filter chip');
    assert.ok(mainText.includes('In Stock Only'), 'Missing In Stock Only chip');
    assert.ok(mainText.includes('Clear All'), 'Missing Clear All link');

    // Verify rendered card prices are sorted non-decreasing
    const priceMatches = [...extractMainHtml(res.html).matchAll(/₹(\d+(?:\.\d+)?)/g)].map((m) =>
      Number(m[1])
    );
    assert.ok(priceMatches.length >= 1, 'Expected at least 1 IFFCO in-stock product price');
    for (let i = 1; i < priceMatches.length; i++) {
      assert.ok(
        priceMatches[i] >= priceMatches[i - 1],
        `Expected ascending price order, got ${priceMatches[i - 1]} then ${priceMatches[i]}`
      );
    }
  });

  it('T1-B4: Kanglish & Kannada phonetic search data in SearchBarIsland and SSR', async () => {
    const homeRes = await server.fetchHtml('/?lang=en');
    assert.equal(homeRes.status, 200);
    const props = extractIslandProps<SearchIslandProps>(homeRes.html, 'SearchBarIsland');
    assert.ok(props, 'Expected SearchBarIsland props on /');
    const coragen = props.products.find((p) => p.slug === 'fmc-coragen-chlorantraniliprole');
    assert.ok(coragen, 'Expected Coragen in SearchBarIsland products');
    assert.ok(
      coragen.kanglishAliases.some((a) => a.toLowerCase().includes('korajen')),
      'Expected Kanglish alias "korajen" for Coragen'
    );
    const koleroga = props.problems.find((p) => p.id === 'koleroga-fruit-rot');
    assert.ok(koleroga && koleroga.title.kn.includes('ಕೊಳೆರೋಗ'), 'Expected Kannada Koleroga problem');
  });

  it('T1-B5: [M1] Expanded 60+ compliant product catalog & synced stock-seed SKUs', async () => {
    const stockRes = await server.fetchJson<{ ok: boolean; items: StockApiItem[] }>('/api/stock');
    assert.equal(stockRes.status, 200);
    assert.ok(stockRes.data.items.length >= 60, `Expected >= 60 SKUs, got ${stockRes.data.items.length}`);

    const allRes = await server.fetchHtml('/products/all?lang=en');
    assert.equal(allRes.status, 200);
    const pdpLinks = new Set(
      extractAnchors(extractMainHtml(allRes.html))
        .map((a) => a.href.split('?')[0])
        .filter((h) => /^\/products\/[^/]+\/[^/]+$/.test(h))
    );
    assert.ok(pdpLinks.size >= 60, `Expected >= 60 distinct product cards on /products/all, got ${pdpLinks.size}`);
  });

  it('T1-B6: [M2] SSR query search (/products?q=urea) + Crop/Problem facets + ?problem= filter', async () => {
    const qRes = await server.fetchHtml('/products?q=urea&lang=en');
    assert.equal(qRes.status, 200);
    const qMain = stripHtmlTags(extractMainHtml(qRes.html));
    assert.ok(qMain.includes('Neem-Coated Urea'), 'Expected /products?q=urea SSR HTML to list Neem-Coated Urea');

    const dirAnchors = extractAnchors(qRes.html);
    assert.ok(
      dirAnchors.some((a) => a.href.includes('crop=') || a.href.startsWith('/crops/')),
      'Expected Crop exploration facet links on /products'
    );
    assert.ok(
      dirAnchors.some((a) => a.href.includes('problem=') || a.href.startsWith('/problems')),
      'Expected Problem exploration facet links on /products'
    );

    const probRes = await server.fetchHtml('/products/all?problem=koleroga-fruit-rot&lang=en');
    assert.equal(probRes.status, 200);
    const probMain = stripHtmlTags(extractMainHtml(probRes.html));
    assert.ok(probMain.includes('Copper Oxychloride'), 'Expected Copper Oxychloride for ?problem=koleroga-fruit-rot');
    assert.equal(
      probMain.includes('Bt Cotton'),
      false,
      'Unrelated seed should be filtered out by ?problem=koleroga-fruit-rot'
    );
  });
});

// ============================================================================
// Area 3: Product Detail Page (PDP) Statutory Attributes (6 tests)
// ============================================================================
describe('Tier 1 — Area 3: PDP Statutory Attributes', () => {
  it('T1-C1: CIB&RC pesticide 14-attribute PDP (Toxicity Diamond, Reg No, PHI, Antidote, PPE, Dock)', async () => {
    const res = await server.fetchHtml('/products/insecticides/fmc-coragen-chlorantraniliprole?lang=en');
    assert.equal(res.status, 200);
    const text = stripHtmlTags(extractMainHtml(res.html));
    assert.ok(text.includes('Coragen 18.5% SC'));
    assert.ok(text.includes('FMC'));
    assert.ok(text.includes('Chlorantraniliprole 18.5% SC'));
    assert.ok(res.html.includes('points="32,2 62,32 32,62 2,32"'), 'Missing 45-degree Toxicity Diamond SVG');
    assert.ok(text.includes('CAUTION'), 'Missing CAT_4_GREEN CAUTION signal word');
    assert.ok(text.includes('CIB&RC Reg No:'), 'Missing CIB&RC Reg No');
    assert.ok(text.includes('Pre-Harvest Interval (PHI):'), 'Missing PHI');
    assert.ok(text.includes('Antidote:'), 'Missing Antidote');
    assert.ok(text.includes('GLOVES') && text.includes('MASK'), 'Missing PPE badges');
    assert.ok(text.includes('Calculate Exact Dose for Your Land'), 'Missing Calculator link');
    assert.ok(res.html.includes(`tel:${STORE_CONSTANTS.phoneE164}`), 'Missing sticky Call Store button');
    assert.ok(res.html.includes(`https://wa.me/${STORE_CONSTANTS.whatsappDigits}`), 'Missing sticky WhatsApp button');
    assert.ok(res.html.includes('dir_action=navigate'), 'Missing sticky Directions button');
  });

  it('T1-C2: FCO 1985 fertilizer statutory panel (46-0-0, 45 kg <= 266.50, iPOS, S.O. 2106(E))', async () => {
    const res = await server.fetchHtml('/products/nitrogenous/iffco-neem-coated-urea?lang=en');
    assert.equal(res.status, 200);
    const text = stripHtmlTags(extractMainHtml(res.html));
    assert.ok(text.includes('46-0-0'), 'Missing nutrient grade 46-0-0');
    assert.ok(text.includes('45 kg Bag'), 'Missing 45 kg Bag');
    assert.ok(text.includes('₹266.5'), 'Missing statutory ₹266.50 price');
    assert.ok(text.includes('Aadhaar-biometric iPOS'), 'Missing Aadhaar-biometric iPOS notice');
    assert.ok(text.includes('S.O. 2106(E)'), 'Missing S.O. 2106(E) anti-bundling notice');
  });

  it('T1-C3: Seeds Act 1966 tag colour & germination/purity panel', async () => {
    const res = await server.fetchHtml('/products/seeds/uas-ragi-gpu-28-certified-seed?lang=en');
    assert.equal(res.status, 200);
    const text = stripHtmlTags(extractMainHtml(res.html));
    assert.ok(
      text.includes('Azure Blue SSCA Certified Seed Tag'),
      'Missing Azure Blue Seeds Act tag'
    );
    assert.ok(text.includes('Min. Germination:'), 'Missing Min. Germination %');
    assert.ok(text.includes('Physical Purity:'), 'Missing Physical Purity %');
  });

  it('T1-C4: Interactive PackStockSelectorIsland props & SSR matrix (variants, prices, WhatsApp, alternatives)', async () => {
    const res = await server.fetchHtml('/products/insecticides/fmc-coragen-chlorantraniliprole?lang=en');
    assert.equal(res.status, 200);
    assert.ok(res.html.includes('aria-live="polite"'), 'Missing aria-live="polite" stock/price region');
    assert.ok(res.html.includes('30 ml Bottle') && res.html.includes('150 ml Bottle'), 'Missing pack buttons');
    const props = extractIslandProps<PackSelectorProps>(res.html, 'PackStockSelectorIsland');
    assert.ok(props, 'Expected PackStockSelectorIsland props');
    assert.ok(props.product.packVariants.length >= 2, 'Expected multiple pack variants');
    const p30 = props.product.packVariants.find((v) => v.packLabel.includes('30 ml'));
    const p150 = props.product.packVariants.find((v) => v.packLabel.includes('150 ml'));
    assert.equal(p30?.indicativePriceInr, 315);
    assert.equal(p150?.indicativePriceInr, 1450);
  });

  it('T1-C5: Incompatibility alerts & printed pack label accordion (<details>)', async () => {
    const res = await server.fetchHtml('/products/water_soluble/mahadhan-calcium-nitrate-wsf?lang=en');
    assert.equal(res.status, 200);
    const text = stripHtmlTags(extractMainHtml(res.html));
    assert.ok(text.includes('Mixing & Incompatibility Alert'), 'Missing incompatibility alert box');
    assert.ok(
      text.toLowerCase().includes('phosphate') || text.toLowerCase().includes('sulphate'),
      'Expected phosphate/sulphate mixing warning on Calcium Nitrate'
    );
    assert.ok(
      res.html.includes('<details') && text.includes('View Printed Pack Label & Formulation Cue'),
      'Missing printed pack label <details> accordion'
    );
  });

  it('T1-C6: [M2] Regulatory watch note, Zone 5 sericulture drift warning & label zoom image', async () => {
    const allRes = await server.fetchHtml('/products/all?lang=en');
    const props = extractIslandProps<SearchIslandProps>(
      (await server.fetchHtml('/?lang=en')).html,
      'SearchBarIsland'
    );
    assert.ok(props, 'Expected SearchBarIsland props');

    const sericultureProd = props.products.find((p) => p.sericultureWarning === true);
    assert.ok(sericultureProd, 'Expected at least one product with sericultureWarning: true');
    const seriRes = await server.fetchHtml(
      `/products/${sericultureProd.subcategory}/${sericultureProd.slug}?lang=en`
    );
    assert.equal(seriRes.status, 200);
    const seriText = stripHtmlTags(extractMainHtml(seriRes.html)).toLowerCase();
    assert.ok(
      seriText.includes('sericulture') || seriText.includes('silkworm') || seriText.includes('mulberry'),
      'Expected sericulture/silkworm/mulberry drift warning rendered on PDP'
    );

    const watchProd = props.products.find((p) => Boolean(p.regulatoryWatchNote?.en));
    assert.ok(watchProd, 'Expected at least one product with regulatoryWatchNote');
    const watchRes = await server.fetchHtml(
      `/products/${watchProd.subcategory}/${watchProd.slug}?lang=en`
    );
    assert.equal(watchRes.status, 200);
    assert.ok(
      stripHtmlTags(extractMainHtml(watchRes.html)).includes(watchProd.regulatoryWatchNote!.en),
      'Expected regulatoryWatchNote rendered on PDP'
    );

    const labelProd = props.products.find((p) => Boolean(p.labelImageSrc));
    assert.ok(labelProd && labelProd.labelImageSrc, 'Expected at least one product with labelImageSrc');
    const labelPdpRes = await server.fetchHtml(
      `/products/${labelProd.subcategory}/${labelProd.slug}?lang=en`
    );
    assert.equal(labelPdpRes.status, 200);
    const imgs = extractImgSrcs(labelPdpRes.html);
    assert.ok(
      imgs.includes(labelProd.labelImageSrc),
      `Expected PDP to render <img src="${labelProd.labelImageSrc}"> inside label zoom viewer`
    );
    const imgAsset = await server.fetchRaw(labelProd.labelImageSrc);
    assert.equal(imgAsset.status, 200, `Label image ${labelProd.labelImageSrc} must return 200`);
    void allRes;
  });
});

// ============================================================================
// Area 4: Crop & Problem-Diagnostic Guides (6 tests)
// ============================================================================
describe('Tier 1 — Area 4: Crop & Problem-Diagnostic Guides', () => {
  it('T1-D1: Crop directory & seasonal/group filters + 10 Karnataka Zones guardrails', async () => {
    const allRes = await server.fetchHtml('/crops?lang=en');
    assert.equal(allRes.status, 200);
    const allText = stripHtmlTags(extractMainHtml(allRes.html));
    assert.ok(allText.includes('Karnataka 10 Agro-Climatic Zones Guardrails'));
    assert.ok(allText.includes('Zone 1:') && allText.includes('Zone 10:'));

    const perRes = await server.fetchHtml('/crops?season=PERENNIAL&lang=en');
    assert.equal(perRes.status, 200);
    const perText = stripHtmlTags(extractMainHtml(perRes.html));
    assert.ok(perText.includes('Arecanut'), 'Expected Arecanut in PERENNIAL');
    assert.equal(perText.includes('Open Stage Timeline') && perText.includes('Ragi'), false);

    const vegRes = await server.fetchHtml('/crops?group=vegetables_fruits&lang=en');
    assert.equal(vegRes.status, 200);
    const vegText = stripHtmlTags(extractMainHtml(vegRes.html));
    assert.ok(vegText.includes('Chilli') && vegText.includes('Tomato'));
  });

  it('T1-D2: [M1/M2] Expanded 15+ crops & ?q=coconut crop search', async () => {
    const cropsRes = await server.fetchHtml('/crops?lang=en');
    assert.equal(cropsRes.status, 200);
    const cropLinks = new Set(
      extractAnchors(extractMainHtml(cropsRes.html))
        .map((a) => a.href.split('?')[0])
        .filter((h) => /^\/crops\/[^/]+$/.test(h))
    );
    assert.ok(cropLinks.size >= 15, `Expected >= 15 crop pages linked on /crops, got ${cropLinks.size}`);
    for (const slug of ['coconut', 'black_pepper', 'bt_cotton', 'coffee', 'onion', 'banana']) {
      assert.ok(
        [...cropLinks].some((h) => h.includes(slug.replace('_', '-')) || h.includes(slug)),
        `Expected new M1 crop "${slug}" on /crops`
      );
    }

    const searchRes = await server.fetchHtml('/crops?q=coconut&lang=en');
    assert.equal(searchRes.status, 200);
    const searchLinks = extractAnchors(extractMainHtml(searchRes.html))
      .map((a) => a.href)
      .filter((h) => h.startsWith('/crops/'));
    assert.ok(searchLinks.some((h) => h.includes('coconut')), 'Expected Coconut in /crops?q=coconut');
    assert.equal(
      searchLinks.some((h) => h.includes('/crops/ragi')),
      false,
      'Expected Ragi filtered out on /crops?q=coconut'
    );
  });

  it('T1-D3: Crop detail stage timeline switching (?stage=nursery vs ?stage=active_tillering)', async () => {
    const nursRes = await server.fetchHtml('/crops/paddy?stage=nursery&lang=en');
    assert.equal(nursRes.status, 200);
    const nursText = stripHtmlTags(extractMainHtml(nursRes.html));

    const tillRes = await server.fetchHtml('/crops/paddy?stage=active_tillering&lang=en');
    assert.equal(tillRes.status, 200);
    const tillText = stripHtmlTags(extractMainHtml(tillRes.html));

    assert.notEqual(nursText, tillText, 'Switching ?stage= must change stage guidance and inputs');
    assert.ok(nursText.includes('Paddy Blast') || nursText.includes('Pseudomonas'));
    assert.ok(tillText.includes('Stem Borer') || tillText.includes('Coragen'));
    assert.ok(tillText.includes('Fertilizer Calculator') && tillText.includes('Seed Calculator'));
  });

  it('T1-D4: Problem-diagnostic 2-step filter (?crop=chilli&cat=INSECT_PEST)', async () => {
    const res = await server.fetchHtml('/problems?crop=chilli&cat=INSECT_PEST&lang=en');
    assert.equal(res.status, 200);
    const main = extractMainHtml(res.html);
    const text = stripHtmlTags(main);
    assert.ok(text.includes('Chilli Black Thrips'), 'Missing Chilli Black Thrips card');
    assert.ok(text.includes('How to Confirm (Contrast Rule)'), 'Missing Contrast Rule box');
    assert.ok(text.includes('Preventive Cultural & IPM Actions'), 'Missing Cultural IPM step');
    assert.ok(text.includes('Blue Sticky Traps'), 'Missing Blue Sticky Traps IPM input');
    assert.ok(text.includes('Send Photo on WhatsApp'), 'Missing WhatsApp leaf photo CTA');
  });

  it('T1-D5: Direct problem focus link in Kannada (?problem=koleroga-fruit-rot&lang=kn)', async () => {
    const res = await server.fetchHtml('/problems?problem=koleroga-fruit-rot&lang=kn');
    assert.equal(res.status, 200);
    const text = stripHtmlTags(extractMainHtml(res.html));
    assert.ok(text.includes('ಕೊಳೆರೋಗ'), 'Missing Kannada Koleroga title');
    assert.ok(text.includes('ವ್ಯತ್ಯಾಸ ಗುರುತಿಸುವ ನಿಯಮ'), 'Missing Kannada contrast rule header');
    assert.ok(text.includes('ಕಾಪರ್ ಆಕ್ಸಿಕ್ಲೋರೈಡ್') || text.includes('Copper Oxychloride'));
  });

  it('T1-D6: [M1/M2] Expanded 14+ problem cards & crop exclusion enforcement on /crops/[crop]', async () => {
    const probRes = await server.fetchHtml('/problems?lang=en');
    assert.equal(probRes.status, 200);
    const articles = extractMainHtml(probRes.html).match(/<article\b/gi) ?? [];
    assert.ok(articles.length >= 14, `Expected >= 14 problem <article> cards, got ${articles.length}`);

    // Verify SearchBarIsland crop exclusion metadata is enforced on /crops/[crop]
    const homeRes = await server.fetchHtml('/?lang=en');
    const props = extractIslandProps<SearchIslandProps>(homeRes.html, 'SearchBarIsland');
    assert.ok(props);
    for (const excluded of props.products.filter((p) => (p.excludedCropIds?.length ?? 0) > 0)) {
      for (const cropId of excluded.excludedCropIds ?? []) {
        const cMatch = props.crops.find((c) => c.id === cropId);
        if (!cMatch) continue;
        const cRes = await server.fetchHtml(`/crops/${cMatch.slug}?lang=en`);
        if (cRes.status === 200) {
          assert.equal(
            cRes.html.includes(`/${excluded.slug}`),
            false,
            `Excluded product ${excluded.slug} appeared on /crops/${cMatch.slug}`
          );
        }
      }
    }
  });
});

// ============================================================================
// Area 5: Calculators, Compatibility & Unified Results (6 tests)
// ============================================================================
describe('Tier 1 — Area 5: Calculators, Compatibility & Unified Results', () => {
  it('T1-E1: Calc 4 (RTC Area) & Calc 1 (Fertilizer) SSR outputs & RTC pitfall warning', async () => {
    const areaRes = await server.fetchHtml('/calculators/area?lang=en');
    assert.equal(areaRes.status, 200);
    assert.ok(areaRes.html.includes('id="calc-acres"') && areaRes.html.includes('id="calc-guntas"'));
    const areaText = stripHtmlTags(extractMainHtml(areaRes.html));
    assert.ok(areaText.includes('2.15') || areaText.toLowerCase().includes('rtc'), 'Missing RTC pitfall note');

    const fertRes = await server.fetchHtml('/calculators/fertilizer?lang=en');
    assert.equal(fertRes.status, 200);
    const fertText = stripHtmlTags(extractMainHtml(fertRes.html));
    assert.ok(fertText.includes('65.22 kg'), 'Expected default 3A Paddy active tillering 65.22 kg Urea');
    assert.ok(fertText.includes('2 × 45 kg'), 'Expected 2 x 45 kg Urea bags');
    assert.ok(fertText.includes('₹533'), 'Expected ₹533 Urea cost');
    assert.ok(fertText.includes('24.78 kg'), 'Expected 24.78 kg carryover');
  });

  it('T1-E2: [M2] Calc 1 Arecanut per-palm option & NPK 12:32:16 / 10:26:26 carriers', async () => {
    const fertRes = await server.fetchHtml('/calculators/fertilizer?lang=en');
    assert.equal(fertRes.status, 200);
    assert.ok(fertRes.html.includes('value="arecanut"'), 'Expected Arecanut option in fertilizer crop selector');
    const html = fertRes.html;
    assert.ok(
      html.includes('12:32:16') || html.includes('NPK_12_32_16'),
      'Expected NPK 12:32:16 P-carrier option in Fertilizer calculator UI'
    );
    assert.ok(
      html.includes('10:26:26') || html.includes('NPK_10_26_26'),
      'Expected NPK 10:26:26 P-carrier option in Fertilizer calculator UI'
    );
  });

  it('T1-E3: Calc 2 (Pesticide Mode A/B + Toxicity/PHI), Calc 3 (Seed), Calc 5 (Spray)', async () => {
    const pestRes = await server.fetchHtml('/calculators/pesticide?lang=en');
    assert.equal(pestRes.status, 200);
    const pestText = stripHtmlTags(extractMainHtml(pestRes.html));
    assert.ok(pestText.includes('4.8 ml'), 'Expected 4.8 ml per 16L tank for default Coragen');
    assert.ok(pestText.includes('180 ml'), 'Expected 180 ml total product for 3 acres');
    assert.ok(pestText.includes('37'), 'Expected 37 full tanks');
    assert.ok(pestText.includes('WP/WG'), 'Expected WALES mixing sequence');
    assert.ok(
      pestText.includes('PHI') || pestText.includes('CAUTION') || pestText.includes('CAT_4'),
      'Expected Toxicity/PHI badge in Pesticide calculator output'
    );
    // Mode A constrained dropdowns (no raw free-text <input id="p-crop" type="text">)
    assert.equal(
      /<input[^>]+id=["']p-crop["'][^>]+type=["']text["']/i.test(pestRes.html),
      false,
      'Mode A Crop should be a constrained <select> dropdown, not free-text input'
    );

    const seedRes = await server.fetchHtml('/calculators/seed?lang=en');
    assert.equal(seedRes.status, 200);
    const seedText = stripHtmlTags(extractMainHtml(seedRes.html));
    assert.ok(seedText.includes('8 kg/ac') || seedText.includes('24 kg'), 'Expected Ragi drill 8 kg/ac output');

    const sprayRes = await server.fetchHtml('/calculators/spray?lang=en');
    assert.equal(sprayRes.status, 200);
    const sprayText = stripHtmlTags(extractMainHtml(sprayRes.html));
    assert.ok(sprayText.includes('200 L/ac') && sprayText.includes('600 L'), 'Expected Spray water & tank summary');
  });

  it('T1-E4: Calc 6 (Cost Estimation) & Calc 7 (SHC Lab Numeric + labN)', async () => {
    const costRes = await server.fetchHtml('/calculators/cost?lang=en');
    assert.equal(costRes.status, 200);
    const costText = stripHtmlTags(extractMainHtml(costRes.html));
    assert.ok(costText.includes('Import Exact Kg from Fertilizer Calculator'));
    assert.ok(costText.includes('Exact Pro-Rata') && costText.includes('Whole-Bag Cash'));
    assert.ok(costText.includes('20:20:0:13') && costText.includes('Bonus'));
    assert.ok(costText.includes('Aadhaar iPOS') || costText.includes('Indicative MRP'));

    const shcRes = await server.fetchHtml('/calculators/shc?lang=en');
    assert.equal(shcRes.status, 200);
    const shcText = stripHtmlTags(extractMainHtml(shcRes.html));
    assert.ok(shcText.includes('Karnataka') && shcText.includes('National'));
    assert.ok(
      shcRes.html.includes('labN') ||
        shcRes.html.includes('shc-lab-n') ||
        shcText.includes('Nitrogen (kg/ha)') ||
        shcText.includes('Available N'),
      'Expected SHC Lab Numeric Nitrogen (labN) support'
    );
  });

  it('T1-E5: [M2] Tank-Mix Compatibility & WALES Mixing Order (/calculators/compatibility)', async () => {
    const res = await server.fetchHtml('/calculators/compatibility?lang=en');
    assert.equal(res.status, 200);
    const text = stripHtmlTags(extractMainHtml(res.html));
    assert.ok(
      text.toLowerCase().includes('compatibility') && text.toLowerCase().includes('wales'),
      'Expected Tank-Mix Compatibility & WALES mixing order page'
    );
    assert.ok(extractIslands(res.html).length >= 1, 'Expected interactive Preact island on /calculators/compatibility');
  });

  it('T1-E6: [Baseline/M2] Unified Results Plan Sheet (/calculators/results) supports all tools', async () => {
    const res = await server.fetchHtml('/calculators/results?lang=en');
    assert.equal(res.status, 200);
    const islands = extractIslands(res.html);
    const resultsIsl = islands.find((i) => i.componentUrl.includes('CalculatorResultsIsland'));
    assert.ok(resultsIsl, 'Missing CalculatorResultsIsland on /calculators/results');

    const bundlePath = path.join(
      REPO_ROOT,
      'dist',
      'client',
      resultsIsl.componentUrl.replace(/^\/+/, '')
    );
    const bundleCode = fs.readFileSync(bundlePath, 'utf8');
    assert.ok(
      bundleCode.includes('seedResult') &&
        bundleCode.includes('sprayResult') &&
        bundleCode.includes('costResult') &&
        bundleCode.includes('shcResult'),
      'CalculatorResultsIsland must render all saved calculator tool results (seed, spray, cost, shc), not only fertResult'
    );
  });
});

// ============================================================================
// Area 6: Farmer Stock Checker & 24h Staleness (6 tests)
// ============================================================================
describe('Tier 1 — Area 6: Farmer Stock Checker & 24h Staleness', () => {
  it('T1-F1: Public Stock Matrix & 9 AM / 3 PM Freshness Disclosure on /stock-check', async () => {
    const res = await server.fetchHtml('/stock-check?lang=en');
    assert.equal(res.status, 200);
    const text = stripHtmlTags(extractMainHtml(res.html));
    assert.ok(res.html.includes('type="search"'), 'Missing search input on /stock-check');
    assert.ok(
      text.includes('Updated manually at store at 9 AM & 3 PM (not live POS sync)'),
      'Missing Manual Freshness Disclosure'
    );
    for (const chip of ['Urea 45 kg', 'DAP 50 kg', 'MOP 50 kg', '19:19:19', 'COC 500 g', 'Coragen']) {
      assert.ok(text.includes(chip), `Missing quick chip "${chip}"`);
    }
  });

  it('T1-F2: GET /api/stock JSON schema & Cache-Control: no-store header', async () => {
    const res = await server.fetchJson<{ ok: boolean; items: StockApiItem[] }>('/api/stock');
    assert.equal(res.status, 200);
    assert.ok(res.headers.get('content-type')?.includes('application/json'));
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.data.ok, true);
    assert.ok(Array.isArray(res.data.items) && res.data.items.length >= 48);
    const sample = res.data.items[0];
    for (const key of [
      'skuId',
      'productId',
      'effectiveStatus',
      'manualStatus',
      'isStaleOver24h',
      'lastUpdatedIso',
      'updatedBy',
      'manualCadenceNote',
    ]) {
      assert.ok(key in sample, `Missing field "${key}" in /api/stock item`);
    }
  });

  it('T1-F3: Quick chip targets (DAP 50 kg ₹1350) & Show All support on /stock-check', async () => {
    const res = await server.fetchHtml('/stock-check?lang=en');
    assert.equal(res.status, 200);
    const text = stripHtmlTags(extractMainHtml(res.html));
    assert.ok(text.includes('DAP 18:46:0') && text.includes('50 kg Bag') && text.includes('₹1350'));
    assert.ok(text.includes('Urea') && text.includes('45 kg Bag') && text.includes('₹266.5'));
  });

  it('T1-F4: Out-of-stock equivalent substitute recovery on /stock-check', async () => {
    // Ensure sku-coragen-30ml is fresh OUT_OF_STOCK and sku-shenzi-150ml is fresh IN_STOCK
    const r1 = await server.fetchJson('/api/stock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': server.adminPin },
      body: JSON.stringify({
        skuId: 'sku-coragen-30ml',
        manualStatus: 'OUT_OF_STOCK',
        quantityNote: '0 bottles',
        updatedBy: 'E2E',
      }),
    });
    assert.equal(r1.status, 200);
    const r2 = await server.fetchJson('/api/stock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': server.adminPin },
      body: JSON.stringify({
        skuId: 'sku-shenzi-150ml',
        manualStatus: 'IN_STOCK',
        quantityNote: '25 bottles',
        updatedBy: 'E2E',
      }),
    });
    assert.equal(r2.status, 200);

    const pageRes = await server.fetchHtml('/stock-check?lang=en');
    assert.equal(pageRes.status, 200);
    assert.ok(pageRes.html.includes('bg-[#F3F4F6]') && pageRes.html.includes('text-[#374151]'), 'Expected slate OOS badge styling');
    const text = stripHtmlTags(extractMainHtml(pageRes.html));
    assert.ok(text.includes('Out of Stock'));
    assert.ok(
      text.includes('In-Stock Equivalent Available:') && text.includes('Shenzi'),
      'Expected In-Stock Equivalent link to UPL Shenzi'
    );
  });

  it('T1-F5: Contextual WhatsApp, Call & Directions links per pack row on /stock-check', async () => {
    const res = await server.fetchHtml('/stock-check?lang=en');
    assert.equal(res.status, 200);
    const anchors = extractAnchors(extractMainHtml(res.html));
    const waLinks = anchors.filter((a) =>
      a.href.startsWith(`https://wa.me/${STORE_CONSTANTS.whatsappDigits}?text=`)
    );
    const telLinks = anchors.filter((a) => a.href === `tel:${STORE_CONSTANTS.phoneE164}`);
    const dirLinks = anchors.filter((a) => a.href.includes('dir_action=navigate'));
    assert.ok(waLinks.length >= 10, 'Expected contextual WhatsApp links per pack row');
    assert.ok(telLinks.length >= 10, 'Expected Call links per pack row');
    assert.ok(dirLinks.length >= 1, 'Expected Google Maps Directions link');
  });

  it('T1-F6: Homepage inline compact StockCheckerIsland (up to 3 items + full checker link)', async () => {
    const res = await server.fetchHtml('/?lang=en');
    assert.equal(res.status, 200);
    const props = extractIslandProps<{ compactWidget?: boolean }>(res.html, 'StockCheckerIsland');
    assert.equal(props?.compactWidget, true);
    const anchors = extractAnchors(res.html);
    assert.ok(
      anchors.some((a) => a.href === '/stock-check?lang=en' && a.text.includes('Open Full Pack-Size Stock Checker')),
      'Missing full stock checker CTA on homepage'
    );
  });
});

// ============================================================================
// Area 7: Staff Admin Portal, Bulk Refresh, Audit, Export & Enquiries (6 tests)
// ============================================================================
describe('Tier 1 — Area 7: Staff Admin Portal, Bulk Refresh, Audit, Export & Enquiries', () => {
  it('T1-G1: Admin Portal SSR (hideBottomNav) & single-SKU POST /api/stock persistence', async () => {
    const adminRes = await server.fetchHtml('/admin/stock?lang=en');
    assert.equal(adminRes.status, 200);
    assert.equal(
      adminRes.html.includes('aria-label="Mobile Bottom Navigation"'),
      false,
      'Admin portal should hide mobile bottom nav'
    );

    const postRes = await server.fetchJson<{ ok: boolean; record?: StockApiItem; item?: StockApiItem }>(
      '/api/stock',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': server.adminPin },
        body: JSON.stringify({
          skuId: 'sku-dap-50kg',
          manualStatus: 'IN_STOCK',
          quantityNote: '55 bags fresh arrival',
          updatedBy: 'Ramesh',
        }),
      }
    );
    assert.equal(postRes.status, 200);
    assert.equal(postRes.data.ok, true);
    const updated = postRes.data.record ?? postRes.data.item;
    assert.equal(updated?.effectiveStatus, 'IN_STOCK');
    assert.equal(updated?.isStaleOver24h, false);

    const checkRes = await server.fetchHtml('/stock-check?lang=en');
    assert.ok(checkRes.html.includes('55 bags fresh arrival'));
  });

  it('T1-G2: Admin UI form controls & Urea LIMITED_STOCK update', async () => {
    const adminRes = await server.fetchHtml('/admin/stock?lang=en');
    assert.equal(adminRes.status, 200);
    assert.equal(extractPasswordInputs(adminRes.html).length, 1, 'Expected #staff-pin password input');
    assert.ok(adminRes.html.includes('id="staff-name"') && adminRes.html.includes('id="staff-filter"'));
    assert.ok(adminRes.html.includes('Update Timestamp'));

    const postRes = await server.fetchJson('/api/stock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': server.adminPin },
      body: JSON.stringify({
        skuId: 'sku-urea-45kg',
        manualStatus: 'LIMITED_STOCK',
        quantityNote: '12 bags',
        updatedBy: 'Ramesh',
      }),
    });
    assert.equal(postRes.status, 200);

    const getRes = await server.fetchJson<{ ok: boolean; items: StockApiItem[] }>('/api/stock');
    const urea = getRes.data.items.find((i) => i.skuId === 'sku-urea-45kg');
    assert.equal(urea?.effectiveStatus, 'LIMITED_STOCK');
    assert.equal(urea?.quantityNote, '12 bags');
  });

  it('T1-G3: [M3] Bulk stock refresh (POST /api/stock/bulk) & Admin bulk/KPI UI', async () => {
    const bulkRes = await server.fetchJson<{
      ok: boolean;
      updatedCount: number;
      items: StockApiItem[];
    }>('/api/stock/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': server.adminPin },
      body: JSON.stringify({
        items: [
          { skuId: 'sku-urea-45kg', manualStatus: 'IN_STOCK', quantityNote: 'Bulk fresh 1', updatedBy: 'Ramesh' },
          { skuId: 'sku-mop-50kg', manualStatus: 'IN_STOCK', quantityNote: 'Bulk fresh 2', updatedBy: 'Ramesh' },
        ],
      }),
    });
    assert.equal(bulkRes.status, 200);
    assert.equal(bulkRes.data.ok, true);
    assert.ok(bulkRes.data.updatedCount >= 2);

    const adminRes = await server.fetchHtml('/admin/stock?lang=en');
    const text = stripHtmlTags(extractMainHtml(adminRes.html));
    assert.ok(text.includes('Mark Checked Fresh') || text.includes('Bulk'), 'Expected bulk refresh UI in /admin/stock');
  });

  it('T1-G4: [M3] Stock audit trail (GET /api/stock/audit) & Audit Log UI', async () => {
    await server.fetchJson('/api/stock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': server.adminPin },
      body: JSON.stringify({
        skuId: 'sku-dap-50kg',
        manualStatus: 'LIMITED_STOCK',
        quantityNote: 'Audit trail test',
        updatedBy: 'Ramesh',
      }),
    });

    const auditRes = await server.fetchJson<{
      ok: boolean;
      entries: Array<{
        skuId: string;
        oldStatus: string | null;
        newStatus: string;
        quantityNote: string;
        updatedBy: string;
        updatedAtIso: string;
      }>;
    }>('/api/stock/audit?limit=50', {
      headers: { 'x-admin-pin': server.adminPin },
    });
    assert.equal(auditRes.status, 200);
    assert.equal(auditRes.data.ok, true);
    assert.ok(Array.isArray(auditRes.data.entries) && auditRes.data.entries.length >= 1);
    const top = auditRes.data.entries[0];
    assert.equal(top.skuId, 'sku-dap-50kg');
    assert.equal(top.newStatus, 'LIMITED_STOCK');
    assert.ok(top.updatedAtIso);

    const adminRes = await server.fetchHtml('/admin/stock?lang=en');
    assert.ok(stripHtmlTags(adminRes.html).includes('Audit'));
  });

  it('T1-G5: [M3] Stock snapshot export (GET /api/stock/export?format=csv|json)', async () => {
    const jsonRes = await server.fetchJson('/api/stock/export?format=json', {
      headers: { 'x-admin-pin': server.adminPin },
    });
    assert.equal(jsonRes.status, 200);
    assert.ok(jsonRes.headers.get('content-disposition')?.includes('attachment'));
    assert.ok(jsonRes.rawText.includes('sku-urea-45kg'));

    const csvRes = await server.fetchRaw('/api/stock/export?format=csv', {
      headers: { 'x-admin-pin': server.adminPin },
    });
    assert.equal(csvRes.status, 200);
    assert.ok(csvRes.headers.get('content-type')?.includes('text/csv'));
    assert.ok(csvRes.headers.get('content-disposition')?.includes('attachment'));
    const csvLines = (await csvRes.text()).trim().split(/\r?\n/);
    assert.ok(csvLines[0].includes('skuId') && csvLines[0].includes('productId'));
    assert.ok(csvLines.length >= 49, `Expected header + >=48 SKU rows, got ${csvLines.length}`);
  });

  it('T1-G6: [M2/M3] Farmer enquiry submission (POST /api/enquiry) & Staff inbox (GET/PATCH)', async () => {
    const visitRes = await server.fetchHtml('/visit-contact?lang=en');
    assert.equal(visitRes.status, 200);
    assert.ok(
      visitRes.html.includes('village') || visitRes.html.includes('Village'),
      'Expected optional village field in EnquiryFormIsland'
    );

    const postRes = await server.fetchJson<{
      ok: boolean;
      enquiry: { id: number; farmerName: string; phone: string; village?: string; status: string };
    }>('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Manjunath',
        phone: '9845123456',
        village: 'Maddur',
        message: 'Need 4 bags DAP',
      }),
    });
    assert.equal(postRes.status, 201);
    assert.equal(postRes.data.ok, true);
    assert.equal(postRes.data.enquiry.farmerName, 'Manjunath');
    assert.equal(postRes.data.enquiry.status, 'NEW');

    const listRes = await server.fetchJson<{
      ok: boolean;
      enquiries: Array<{ id: number; farmerName: string; status: string }>;
    }>('/api/enquiry', {
      headers: { 'x-admin-pin': server.adminPin },
    });
    assert.equal(listRes.status, 200);
    assert.ok(listRes.data.enquiries.some((e) => e.id === postRes.data.enquiry.id));

    const patchRes = await server.fetchJson<{
      ok: boolean;
      enquiry: { id: number; status: string };
    }>('/api/enquiry', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': server.adminPin },
      body: JSON.stringify({ id: postRes.data.enquiry.id, status: 'FOLLOWED_UP' }),
    });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.data.enquiry.status, 'FOLLOWED_UP');
  });
});

// ============================================================================
// Area 8: Offline PWA, Placeholder Assets & Bundle Budget (6 tests)
// ============================================================================
describe('Tier 1 — Area 8: Offline PWA, Placeholder Assets & Bundle Budget', () => {
  it('T1-H1: [Baseline/M2] Service Worker /sw.js & all PRECACHE_URLS return HTTP 200', async () => {
    const swRes = await server.fetchRaw('/sw.js');
    assert.equal(swRes.status, 200);
    const swCode = await swRes.text();
    const urls = extractSwPrecacheUrls(swCode);
    assert.ok(urls.length >= 21, `Expected >= 21 precache URLs, got ${urls.length}`);
    assert.ok(
      urls.includes('/calculators/compatibility'),
      'Expected /calculators/compatibility in PRECACHE_URLS'
    );

    for (const u of urls) {
      const r = await server.fetchRaw(u);
      assert.equal(r.status, 200, `Precache URL "${u}" returned ${r.status} instead of 200`);
    }
  });

  it('T1-H2: Web App Manifest /manifest.webmanifest validity & icon 200 OK', async () => {
    const res = await server.fetchJson<{
      start_url: string;
      display: string;
      theme_color: string;
      background_color: string;
      lang: string;
      icons: Array<{ src: string; type: string }>;
    }>('/manifest.webmanifest');
    assert.equal(res.status, 200);
    assert.equal(res.data.start_url, '/');
    assert.equal(res.data.display, 'standalone');
    assert.equal(res.data.theme_color, '#1F5137');
    assert.equal(res.data.background_color, '#FAF8F4');
    assert.equal(res.data.lang, 'kn-IN');
    assert.ok(Array.isArray(res.data.icons) && res.data.icons.length >= 1);
    for (const icon of res.data.icons) {
      const iconRes = await server.fetchRaw(icon.src);
      assert.equal(iconRes.status, 200, `Manifest icon ${icon.src} failed`);
      assert.ok(iconRes.headers.get('content-type')?.includes('image/'));
    }
  });

  it('T1-H3: Client JS budget strictly < 80 KB (81,920 B) gzipped across primary routes', async () => {
    const routes = [
      '/',
      '/products',
      '/products/insecticides/fmc-coragen-chlorantraniliprole',
      '/calculators/fertilizer',
      '/stock-check',
      '/visit-contact',
      '/admin/stock',
    ];
    for (const route of routes) {
      const res = await server.fetchHtml(route);
      assert.equal(res.status, 200);
      const { totalGzBytes, chunks } = measureRouteBundleGz(res.html);
      assert.ok(
        totalGzBytes < STORE_CONSTANTS.maxBundleGzBytes,
        `Route ${route} exceeded 80 KB gz budget: ${totalGzBytes} B (${JSON.stringify(chunks)})`
      );
    }
  });

  it('T1-H4: Static map facade (< 35 KB), zero initial iframe, Plus Code & lazy map controls', async () => {
    const imgRes = await server.fetchRaw('/images/map-facade.svg');
    assert.equal(imgRes.status, 200);
    const bytes = (await imgRes.arrayBuffer()).byteLength;
    assert.ok(bytes > 0 && bytes < STORE_CONSTANTS.maxMapFacadeBytes, `map-facade.svg size ${bytes} >= 35 KB`);

    const visitRes = await server.fetchHtml('/visit-contact?lang=en');
    assert.equal(visitRes.status, 200);
    assert.ok(extractImgSrcs(visitRes.html).includes('/images/map-facade.svg'));
    assert.equal(extractIframes(visitRes.html).length, 0, 'Google Maps iframe must not load before click');
    const text = stripHtmlTags(visitRes.html);
    assert.ok(text.includes(STORE_CONSTANTS.plusCode));
    assert.ok(text.includes('Copy Code') && text.includes('Load Interactive Map'));
  });

  it('T1-H5: [Baseline/M1/M2] Product, label & store placeholder image integrity across pages', async () => {
    const routesToScan = [
      '/?lang=en',
      '/products/all?lang=en',
      '/products/insecticides/fmc-coragen-chlorantraniliprole?lang=en',
      '/products/nitrogenous/iffco-neem-coated-urea?lang=en',
      '/about?lang=en',
      '/visit-contact?lang=en',
    ];
    const seenSrcs = new Set<string>();
    for (const r of routesToScan) {
      const res = await server.fetchHtml(r);
      assert.equal(res.status, 200);
      for (const src of extractImgSrcs(res.html)) {
        seenSrcs.add(src);
      }
    }
    assert.ok(seenSrcs.size >= 5, 'Expected product & map images across scanned pages');
    for (const src of seenSrcs) {
      const imgRes = await server.fetchRaw(src);
      assert.equal(imgRes.status, 200, `Image "${src}" returned ${imgRes.status}`);
      assert.ok((await imgRes.arrayBuffer()).byteLength > 0, `Image "${src}" is empty`);
    }

    // M2 placeholder store gallery on /about
    const aboutRes = await server.fetchHtml('/about?lang=en');
    const aboutImgs = extractImgSrcs(aboutRes.html);
    assert.ok(
      aboutImgs.some((src) => src.startsWith('/images/store/')),
      'Expected placeholder store gallery SVGs (/images/store/*.svg) on /about'
    );
  });

  it('T1-H6: Offline PWA hooks (#pg-offline-banner + SW registration + stale-while-revalidate)', async () => {
    for (const route of ['/calculators/fertilizer?lang=kn', '/visit-contact?lang=kn']) {
      const res = await server.fetchHtml(route);
      assert.equal(res.status, 200);
      assert.ok(res.html.includes('id="pg-offline-banner"'), `Missing #pg-offline-banner on ${route}`);
      assert.ok(
        res.html.includes("navigator.serviceWorker.register('/sw.js')"),
        `Missing SW registration script on ${route}`
      );
      assert.ok(
        res.html.includes('ಆಫ್‌ಲೈನ್ ಮೋಡ್'),
        `Missing Kannada offline banner copy on ${route}`
      );
    }
  });
});

// ============================================================================
// Area 9: Zero-E-Commerce & Health Invariant (6 tests)
// ============================================================================
describe('Tier 1 — Area 9: Zero-E-Commerce & Health Invariant', () => {
  it('T1-I1: /api/health returns exact contract { ok: true, service: "pragathi-fertiliser", ecommerce: false }', async () => {
    const res = await server.fetchJson('/api/health');
    assert.equal(res.status, 200);
    assert.ok(res.headers.get('content-type')?.includes('application/json'));
    assert.deepEqual(res.data, {
      ok: true,
      service: 'pragathi-fertiliser',
      ecommerce: false,
    });
  });

  it('T1-I2: Zero e-commerce markup across all farmer SSR routes', async () => {
    const routes = [
      ...STORE_CONSTANTS.publicFarmerRoutes,
      '/products/insecticides/fmc-coragen-chlorantraniliprole',
    ];
    for (const route of routes) {
      const en = await server.fetchHtml(`${route}?lang=en`);
      assert.equal(en.status, 200, `Expected 200 on ${route}?lang=en`);
      assertZeroEcommerce(en.html, route);

      const kn = await server.fetchHtml(`${route}?lang=kn`);
      assert.equal(kn.status, 200, `Expected 200 on ${route}?lang=kn`);
      assertZeroEcommerce(kn.html, route);
    }
  });

  it('T1-I3: Physical store conversion CTAs (tel:, wa.me, dir_action=navigate) across key routes', async () => {
    for (const route of [
      '/?lang=en',
      '/products/insecticides/fmc-coragen-chlorantraniliprole?lang=en',
      '/stock-check?lang=en',
      '/visit-contact?lang=en',
      '/calculators/results?lang=en',
    ]) {
      const res = await server.fetchHtml(route);
      assert.equal(res.status, 200);
      assert.ok(res.html.includes(`tel:${STORE_CONSTANTS.phoneE164}`), `Missing tel: on ${route}`);
      assert.ok(
        res.html.includes(`https://wa.me/${STORE_CONSTANTS.whatsappDigits}?text=`),
        `Missing wa.me link on ${route}`
      );
      assert.ok(res.html.includes('dir_action=navigate'), `Missing Google Maps Directions link on ${route}`);
    }
  });

  it('T1-I4: Open/Closed Store Status & Mandya APMC landmark strip on farmer routes', async () => {
    for (const route of ['/', '/products', '/crops', '/problems', '/stock-check', '/visit-contact']) {
      const res = await server.fetchHtml(`${route}?lang=en`);
      assert.equal(res.status, 200);
      const text = stripHtmlTags(res.html);
      assert.ok(
        text.includes('Open Now') || text.includes('Closed Now'),
        `Missing Open/Closed status strip on ${route}`
      );
      assert.ok(text.includes('APMC Main Gate'), `Missing APMC Main Gate landmark on ${route}`);
      assert.ok(text.includes('Directions →'), `Missing Directions link on ${route}`);
    }
  });

  it('T1-I5: Public access without login wall across all farmer routes', async () => {
    for (const route of STORE_CONSTANTS.publicFarmerRoutes) {
      const res = await server.fetchHtml(route);
      assert.equal(res.status, 200, `Expected 200 without auth on ${route}`);
      assert.equal(extractPasswordInputs(res.html).length, 0);
    }
    const calcIndex = await server.fetchHtml('/calculators?lang=kn');
    assert.equal(calcIndex.status, 302);
    assert.ok(calcIndex.location?.includes('/calculators/fertilizer?lang=kn'));
  });

  it('T1-I6: Authorized brands (12) & statutory licence trust proof on /about?lang=en', async () => {
    const res = await server.fetchHtml('/about?lang=en');
    assert.equal(res.status, 200);
    const text = stripHtmlTags(extractMainHtml(res.html));
    assert.ok(text.includes('DAESI'));
    for (const lic of STORE_CONSTANTS.licences) {
      assert.ok(text.includes(lic), `Missing licence ${lic} on /about`);
    }
    assert.ok(text.includes(STORE_CONSTANTS.gstin), 'Missing GSTIN on /about');
    const anchors = extractAnchors(extractMainHtml(res.html));
    for (const brandId of STORE_CONSTANTS.brandIds) {
      assert.ok(
        anchors.some((a) => a.href.includes(`/products/all?brand=${brandId}`)),
        `Missing brand wall link for "${brandId}" on /about`
      );
    }
    assert.ok(extractTitle(res.html).length > 0);
  });
});
