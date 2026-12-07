import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CROPS } from '../src/data/crops.ts';
import { PRODUCTS } from '../src/data/products.ts';
import { STORE_PROFILE } from '../src/data/storeProfile.ts';
import {
  AJJAMPURA_GAP_COLLECTIONS,
  AJJAMPURA_SEASONAL_BANNERS,
  AJJAMPURA_SOIL_PROFILES,
  SHC_MATCHER_RULES,
  getActiveAjjampuraSeason,
} from '../src/data/ajjampuraAgronomy.ts';
import { searchCatalog } from '../src/core/search.ts';

describe('Ajjampura Belt Agronomic Reality & Store Localization', () => {
  it('anchors store profile to Ajjampura Bus Stand, Chikkamagaluru (no Mandya placeholders)', () => {
    assert.ok(STORE_PROFILE.fullAddress.en.includes('Ajjampur'));
    assert.ok(STORE_PROFILE.plusCode.includes('Ajjampura'));
    assert.equal(STORE_PROFILE.plusCode.toLowerCase().includes('mandya'), false);
    assert.ok(
      STORE_PROFILE.licences.some((l) => l.authority.en.includes('Chikkamagaluru')),
      'Expected Chikkamagaluru licence authority'
    );
  });

  it('includes Ajjampura dominant crops and removes irrelevant Coffee / Cardamom', () => {
    const cropIds = new Set(CROPS.map((c) => c.id));
    assert.equal(cropIds.has('coffee'), false, 'Coffee should be removed');
    assert.equal(cropIds.has('cardamom'), false, 'Cardamom should be absent');
    for (const req of [
      'arecanut',
      'coconut',
      'onion',
      'chilli',
      'ragi',
      'maize',
      'banana',
      'pomegranate',
      'mango',
      'jowar',
      'bengal_gram',
      'groundnut',
    ]) {
      assert.ok(cropIds.has(req), `Missing Ajjampura crop "${req}"`);
    }
  });

  it('defines Kempu, Kappu, and Mishra soils with no-lime warning on alkaline Kappu Mannu', () => {
    assert.equal(AJJAMPURA_SOIL_PROFILES.length, 3);
    const kappu = AJJAMPURA_SOIL_PROFILES.find((s) => s.id === 'kappu_mannu');
    assert.ok(kappu);
    assert.ok(kappu.criticalWarning.en.toLowerCase().includes('never apply agricultural lime'));
    assert.ok(kappu.recommendedProductIds.includes('prod-gypsum'));
    assert.ok(kappu.recommendedProductIds.includes('prod-bentonite-sulphur'));
    assert.ok(kappu.recommendedProductIds.includes('prod-iron-edta'));
    assert.ok(kappu.recommendedProductIds.includes('prod-psb-liquid'));
  });

  it('resolves all product IDs in Gap Collections, SHC Matcher, and Seasonal Banners', () => {
    const prodIds = new Set(PRODUCTS.map((p) => p.id));
    assert.equal(AJJAMPURA_GAP_COLLECTIONS.length, 5);
    for (const gap of AJJAMPURA_GAP_COLLECTIONS) {
      assert.ok(gap.productIds.length >= 4, `Gap ${gap.id} needs >= 4 products`);
      for (const pid of gap.productIds) {
        assert.ok(prodIds.has(pid), `Gap ${gap.id} references unknown product ${pid}`);
      }
    }
    assert.ok(SHC_MATCHER_RULES.length >= 5);
    for (const rule of SHC_MATCHER_RULES) {
      for (const pid of rule.productIds) {
        assert.ok(prodIds.has(pid), `SHC rule ${rule.id} references unknown product ${pid}`);
      }
    }
    assert.equal(AJJAMPURA_SEASONAL_BANNERS.length, 3);
    for (const b of AJJAMPURA_SEASONAL_BANNERS) {
      for (const item of b.priorityInputs) {
        assert.ok(prodIds.has(item.productId), `Banner ${b.id} references unknown product ${item.productId}`);
      }
    }
  });

  it('maps Ajjampura rainfall calendar months accurately (May-Aug Kharif, Sep-Dec Rabi, Jan-Apr Summer)', () => {
    assert.equal(getActiveAjjampuraSeason(new Date('2026-06-15T10:00:00Z')), 'kharif');
    assert.equal(getActiveAjjampuraSeason(new Date('2026-10-15T10:00:00Z')), 'rabi');
    assert.equal(getActiveAjjampuraSeason(new Date('2026-03-15T10:00:00Z')), 'summer');
  });

  it('supports Kanglish search for newly added Ajjampura crops and inputs', () => {
    const pom = searchCatalog('dalimbe', { products: PRODUCTS, crops: CROPS, problems: [] });
    assert.ok(pom.crops.some((c) => c.id === 'pomegranate'));

    const bent = searchCatalog('bentonite', { products: PRODUCTS, crops: CROPS, problems: [] });
    assert.ok(bent.products.some((p) => p.id === 'prod-bentonite-sulphur'));

    const fe = searchCatalog('fe edta', { products: PRODUCTS, crops: CROPS, problems: [] });
    assert.ok(fe.products.some((p) => p.id === 'prod-iron-edta'));
  });

  it('keeps Zero E-Commerce invariant across new SeasonalBanner, SoilCropFinder, and TokenSlipWidget', () => {
    const files = [
      'src/components/SeasonalBanner.astro',
      'src/components/TokenSlipWidget.astro',
      'src/components/islands/SoilCropFinderIsland.tsx',
      'src/pages/soil-finder.astro',
    ];
    const forbidden = /\b(add to cart|buy now|shopping cart|payment gateway|checkout)\b/i;
    for (const rel of files) {
      const content = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
      assert.equal(forbidden.test(content), false, `Forbidden e-commerce term in ${rel}`);
    }
  });
});
