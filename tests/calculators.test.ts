import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { convertLandArea } from '../src/core/calculators/area.ts';
import { calculateFertilizerRequirement } from '../src/core/calculators/fertilizer.ts';
import { calculatePesticideDosage } from '../src/core/calculators/pesticide.ts';
import { calculateSeedRequirement, getSeedCropOptions } from '../src/core/calculators/seed.ts';
import { calculateSpraySolution } from '../src/core/calculators/spray.ts';
import { calculateFertilizerCost } from '../src/core/calculators/cost.ts';
import { calculateShcNutrients } from '../src/core/calculators/shc.ts';
import { checkTankMixCompatibility } from '../src/core/calculators/compatibility.ts';
import {
  buildCalculatorCompatibilityOptions,
  buildCalculatorCropOptions,
  buildCalculatorPesticideOptions,
  calculateFertilizerWithCrops,
  calculatePesticideWithOptions,
  calculateShcWithCrops,
} from '../src/core/calculators/pure.ts';
import { CROPS } from '../src/data/crops.ts';
import { PRODUCTS } from '../src/data/products.ts';

describe('All 7 Offline Agronomic Calculators', () => {
  it('Calc 4 (Land Area): converts 2 Acres + 15 Guntas to exactly 2.375 Acres (preventing 2.15 decimal trap)', () => {
    const res = convertLandArea({ mode: 'RTC_COMPOUND', acres: 2, guntas: 15 });
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.acres, 2.375);
      assert.equal(res.guntas, 95);
      assert.equal(res.cents, 237.5);
      assert.ok(Math.abs(res.sqFt - 2.375 * 43560) < 0.01);
      assert.ok(res.rtcPitfallNote.en.includes('2.375'));
    }
  });

  it('Calc 1 (Fertilizer): Paddy 3 acres Vegetative stage calculates 65.2 kg Urea, 2 whole 45 kg bags (₹533) & 24.8 kg carryover', () => {
    const res = calculateFertilizerRequirement({
      cropId: 'paddy',
      condition: 'IRRIGATED',
      stageId: 'active_tillering',
      areaAcres: 3,
      pCarrier: 'DAP_18_46_0',
    });
    assert.equal(res.ok, true);
    if (res.ok) {
      const ureaLine = res.lines.find((l) => l.skuSlug.includes('urea'));
      assert.ok(ureaLine);
      assert.ok(Math.abs(ureaLine.exactKg - 65.22) < 0.1);
      assert.equal(ureaLine.wholeBags, 2);
      assert.equal(ureaLine.wholeBagCostInr, 533);
      assert.ok(Math.abs(ureaLine.leftoverKg - 24.78) < 0.1);
    }
  });

  it('Calc 1 (Fertilizer): Arecanut 1 acre (555 mature palms) computes CPCRI 100:40:140 g/palm/yr (~48.3 DAP + 101.8 Urea + 129.5 MOP)', () => {
    const res = calculateFertilizerRequirement({
      cropId: 'arecanut',
      condition: 'IRRIGATED',
      stageId: 'FULL_SEASON',
      areaAcres: 1,
      palmCount: 555,
      palmAgeYears: 3,
      pCarrier: 'DAP_18_46_0',
    });
    assert.equal(res.ok, true);
    if (res.ok) {
      const dap = res.lines.find((l) => l.skuSlug.includes('dap'));
      const urea = res.lines.find((l) => l.skuSlug.includes('urea'));
      const mop = res.lines.find((l) => l.skuSlug.includes('mop'));
      assert.ok(dap && urea && mop);
      assert.ok(Math.abs(dap.exactKg - 48.26) < 0.5);
      assert.ok(Math.abs(urea.exactKg - 101.78) < 0.5);
      assert.ok(Math.abs(mop.exactKg - 129.5) < 0.5);
      assert.equal(res.fymKgPerPalm, 12);
      assert.equal(res.greenLeafKgPerPalm, 12);
    }
  });

  it('Calc 1 (Fertilizer Slim Projections): Coconut uses 70 palms/ac & 500:320:1200 g/palm/yr and matches slim options', () => {
    const cropOpts = buildCalculatorCropOptions(CROPS);
    const fullRes = calculateFertilizerRequirement({
      cropId: 'coconut',
      condition: 'IRRIGATED',
      stageId: 'FULL_SEASON',
      areaAcres: 1,
      pCarrier: 'DAP_18_46_0',
    });
    const slimRes = calculateFertilizerWithCrops(
      {
        cropId: 'coconut',
        condition: 'IRRIGATED',
        stageId: 'FULL_SEASON',
        areaAcres: 1,
        pCarrier: 'DAP_18_46_0',
      },
      cropOpts
    );
    assert.equal(fullRes.ok, true);
    assert.equal(slimRes.ok, true);
    if (fullRes.ok && slimRes.ok) {
      assert.equal(fullRes.targetNkg, 35);
      assert.equal(fullRes.targetP2O5kg, 22.4);
      assert.equal(fullRes.targetK2Okg, 84);
      assert.equal(fullRes.fymKgPerPalm, 50);
      assert.equal(slimRes.targetNkg, fullRes.targetNkg);
      assert.equal(slimRes.totalWholeBagCostInr, fullRes.totalWholeBagCostInr);
    }
  });

  it('Calc 2 (Pesticide): Label-locked 60 ml/ac across 3 ac in 200 L/ac with 16 L tank gives 4.8 ml/tank & 180 ml total', () => {
    const res = calculatePesticideDosage({
      mode: 'REGISTERED_SKU',
      productId: 'prod-coragen',
      cropId: 'paddy',
      targetProblemId: 'stem-borer',
      doseUnit: 'ml',
      areaAcres: 3,
      tankCapacityL: 16,
      waterVolumePerAcreL: 200,
    });
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.ok(Math.abs(res.dosePerLiter - 0.3) < 0.001);
      assert.ok(Math.abs(res.dosePerTank - 4.8) < 0.01);
      assert.ok(Math.abs(res.totalProductNeeded - 180) < 0.1);
      assert.equal(res.fullTanks, 37);
      assert.equal(res.remainderTankL, 8);
      assert.ok(res.mixingOrder.length >= 4);
    }

    const slimOpts = buildCalculatorPesticideOptions(PRODUCTS);
    const slimRes = calculatePesticideWithOptions(
      {
        mode: 'REGISTERED_SKU',
        productId: 'prod-coragen',
        cropId: 'paddy',
        targetProblemId: 'stem-borer',
        doseUnit: 'ml',
        areaAcres: 3,
        tankCapacityL: 16,
        waterVolumePerAcreL: 200,
      },
      slimOpts
    );
    assert.equal(slimRes.ok, true);
    if (res.ok && slimRes.ok) {
      assert.equal(slimRes.totalProductNeeded, res.totalProductNeeded);
      assert.equal(slimRes.estimatedPackCostInr, res.estimatedPackCostInr);
    }
  });

  it('Calc 2 (Pesticide): Rejects unregistered crop-pest combination and excluded crops in Mode A', () => {
    const res = calculatePesticideDosage({
      mode: 'REGISTERED_SKU',
      productId: 'prod-coragen',
      cropId: 'arecanut',
      targetProblemId: 'koleroga',
      doseUnit: 'ml',
      areaAcres: 1,
      tankCapacityL: 16,
      waterVolumePerAcreL: 200,
    });
    assert.equal(res.ok, false);

    const slimOpts = buildCalculatorPesticideOptions(PRODUCTS);
    const mancozebGuava = calculatePesticideWithOptions(
      {
        mode: 'REGISTERED_SKU',
        productId: 'prod-carbendazim-mancozeb',
        cropId: 'guava',
        doseUnit: 'g',
        areaAcres: 1,
        tankCapacityL: 16,
        waterVolumePerAcreL: 200,
      },
      slimOpts
    );
    assert.equal(mancozebGuava.ok, false);
    if (!mancozebGuava.ok) assert.equal(mancozebGuava.code, 'CROP_RESTRICTED');
  });

  it('Calc 3 (Seed): Applies Real Value adjustment, supports Chilli/Tomato/Onion, and rejects vegetative crops cleanly', () => {
    const res = calculateSeedRequirement({
      cropId: 'ragi',
      sowingMethod: 'drill',
      areaAcres: 2,
      purityPct: 90,
      germinationPct: 75, // RV = 67.5% (<75%)
    });
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.baseRateKgPerAcre, 8);
      assert.equal(res.realValuePct, 67.5);
      assert.ok(res.adjustedRateKgPerAcre > 11.8);
      assert.ok(res.alerts.some((a) => a.en.includes('75%')));
    }

    const onionRes = calculateSeedRequirement({ cropId: 'onion', sowingMethod: 'nursery', areaAcres: 1 });
    assert.equal(onionRes.ok, true);
    if (onionRes.ok) assert.equal(onionRes.baseRateKgPerAcre, 3);

    const tomatoRes = calculateSeedRequirement({ cropId: 'tomato', sowingMethod: 'nursery', areaAcres: 1 });
    assert.equal(tomatoRes.ok, true);
    if (tomatoRes.ok) assert.equal(tomatoRes.packetsNeeded, 6);

    const bananaErr = calculateSeedRequirement({ cropId: 'banana', sowingMethod: 'nursery', areaAcres: 1 });
    assert.equal(bananaErr.ok, false);
    if (!bananaErr.ok) assert.equal(bananaErr.code, 'VEGETATIVE_PROPAGATION');

    const unknownErr = calculateSeedRequirement({ cropId: 'nonexistent', sowingMethod: 'drill', areaAcres: 1 });
    assert.equal(unknownErr.ok, false);
    if (!unknownErr.ok) assert.equal(unknownErr.code, 'UNKNOWN_CROP');

    assert.ok(getSeedCropOptions().length >= 9);
  });

  it('Calc 5 (Spray): Computes 10m x 10m field calibration and exact partial tank', () => {
    const res = calculateSpraySolution({
      mode: 'CALIBRATION_10X10',
      sprayerTankL: 16,
      areaAcres: 3,
      testPlotWaterUsedL: 5,
      testPlotAreaSqM: 100,
    });
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.ok(Math.abs(res.waterPerAcreL - 202.35) < 0.1);
    }

    const preset = calculateSpraySolution({
      mode: 'PRESET',
      sprayerTankL: 16,
      areaAcres: 3,
      presetWaterPerAcreL: 200,
    });
    assert.equal(preset.ok, true);
    if (preset.ok) {
      assert.equal(preset.totalWaterL, 600);
      assert.equal(preset.fullTanks, 37);
      assert.equal(preset.remainderTankL, 8);
    }
  });

  it('Calc 6 (Cost): Computes pro-rata vs whole-bag cash and DAP vs SSP vs 20:20:0:13 comparison', () => {
    const res = calculateFertilizerCost({
      ureaExactKg: 65.22,
      pProductExactKg: 50,
      pCarrier: 'DAP_18_46_0',
      mopExactKg: 25,
    });
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.ok(res.exactProRataTotalInr < res.wholeBagCashTotalInr);
      assert.equal(res.carrierComparison.length, 3);
      assert.ok(res.statutoryFootnote.en.includes('Indicative MRP'));
    }
  });

  it('Calc 7 (SHC): Converts elemental P/K, handles S & B deficiencies, and matches slim crop options', () => {
    const acidRes = calculateShcNutrients({
      cropId: 'arecanut',
      areaAcres: 1,
      mode: 'LAB_NUMERIC',
      standard: 'KARNATAKA_25',
      nKgHa: 200,
      pValueKgHa: 12,
      pUnit: 'P',
      kValueKgHa: 150,
      kUnit: 'K',
      ph: 5.0,
      ecDsM: 0.8,
      sPpm: 6,
      bPpm: 0.2,
    });
    assert.equal(acidRes.ok, true);
    if (acidRes.ok) {
      assert.ok(Math.abs((acidRes.p2o5KgHaConverted ?? 0) - 27.48) < 0.1);
      assert.ok(Math.abs((acidRes.k2oKgHaConverted ?? 0) - 180) < 0.1);
      assert.ok(acidRes.amendmentRecommendations.some((r) => r.title.en.toLowerCase().includes('lime')));
      assert.ok(acidRes.amendmentRecommendations.some((r) => r.title.en.toLowerCase().includes('sulphur')));
      assert.ok(acidRes.amendmentRecommendations.some((r) => r.title.en.toLowerCase().includes('boron')));
    }

    const sodicRes = calculateShcNutrients({
      cropId: 'paddy',
      areaAcres: 2,
      mode: 'QUICK_LMH',
      standard: 'NATIONAL_30',
      nRating: 'LOW',
      pRating: 'MEDIUM',
      kRating: 'HIGH',
      ph: 8.8,
      ecDsM: 4.5,
    });
    assert.equal(sodicRes.ok, true);
    if (sodicRes.ok) {
      assert.ok(sodicRes.amendmentRecommendations.some((r) => r.title.en.toLowerCase().includes('gypsum')));
      assert.ok(sodicRes.alerts.some((a) => a.en.includes('EC')));
    }

    const slimCrops = buildCalculatorCropOptions(CROPS);
    const slimSodic = calculateShcWithCrops(
      {
        cropId: 'paddy',
        areaAcres: 2,
        mode: 'QUICK_LMH',
        standard: 'NATIONAL_30',
        nRating: 'LOW',
        pRating: 'MEDIUM',
        kRating: 'HIGH',
        ph: 8.8,
        ecDsM: 4.5,
      },
      slimCrops
    );
    assert.equal(slimSodic.ok, true);
    if (sodicRes.ok && slimSodic.ok) {
      assert.deepEqual(slimSodic.totalForArea, sodicRes.totalForArea);
    }
  });

  it('Calc 8 (Tank-Mix Compatibility): Flags FCO/CIBRC incompatibilities, cautions, compatible mixes & WALES mixing order', () => {
    const catalog = buildCalculatorCompatibilityOptions(PRODUCTS);

    const tooFew = checkTankMixCompatibility({ productIds: ['prod-dap'] }, catalog);
    assert.equal(tooFew.ok, false);
    if (!tooFew.ok) assert.equal(tooFew.code, 'INSUFFICIENT_INPUTS');

    const dapZn = checkTankMixCompatibility({ productIds: ['prod-dap', 'prod-zinc-sulphate'] }, catalog);
    assert.equal(dapZn.ok, true);
    if (dapZn.ok) {
      assert.equal(dapZn.compatible, false);
      assert.equal(dapZn.severity, 'INCOMPATIBLE');
    }

    const caWsf = checkTankMixCompatibility({ productIds: ['prod-calcium-nitrate', 'prod-wsf-19'] }, catalog);
    assert.equal(caWsf.ok, true);
    if (caWsf.ok) assert.equal(caWsf.severity, 'INCOMPATIBLE');

    const caSop = checkTankMixCompatibility({ productIds: ['prod-calcium-nitrate', 'prod-sop'] }, catalog);
    assert.equal(caSop.ok, true);
    if (caSop.ok) assert.equal(caSop.severity, 'INCOMPATIBLE');

    const cuS = checkTankMixCompatibility({ productIds: ['prod-coc-50', 'prod-wettable-sulphur'] }, catalog);
    assert.equal(cuS.ok, true);
    if (cuS.ok) assert.equal(cuS.severity, 'INCOMPATIBLE');

    const boronLime = checkTankMixCompatibility({ productIds: ['prod-boron-20', 'prod-ag-lime'] }, catalog);
    assert.equal(boronLime.ok, true);
    if (boronLime.ok) assert.equal(boronLime.severity, 'INCOMPATIBLE');

    const bioChem = checkTankMixCompatibility({ productIds: ['prod-trichoderma', 'prod-coc-50'] }, catalog);
    assert.equal(bioChem.ok, true);
    if (bioChem.ok) assert.equal(bioChem.severity, 'INCOMPATIBLE');

    const twoInsect = checkTankMixCompatibility({ productIds: ['prod-coragen', 'prod-imidacloprid'] }, catalog);
    assert.equal(twoInsect.ok, true);
    if (twoInsect.ok) {
      assert.equal(twoInsect.compatible, true);
      assert.equal(twoInsect.severity, 'CAUTION');
    }

    const okPair = checkTankMixCompatibility({ productIds: ['prod-wsf-19', 'prod-zinc-edta'] }, catalog);
    assert.equal(okPair.ok, true);
    if (okPair.ok) {
      assert.equal(okPair.compatible, true);
      assert.equal(okPair.severity, 'OK');
      assert.equal(okPair.mixingOrder.length, 5);
      assert.ok(okPair.mixingOrder[0].en.includes('WP / WG'));
    }
  });
});
