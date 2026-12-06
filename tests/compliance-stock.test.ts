import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  NATIONAL_BANNED_ACTIVES,
  isBannedActive,
  validateProductCompliance,
  isCropAllowedForProduct,
} from '../src/core/compliance.ts';
import { resolveEffectiveStock } from '../src/core/stockFreshness.ts';
import {
  bulkUpdatePackStock,
  createFarmerEnquiry,
  exportStockSnapshot,
  getAllEffectiveStock,
  getStockAuditLog,
  isValidAdminPin,
  listFarmerEnquiries,
  updateFarmerEnquiryStatus,
  updatePackStock,
} from '../src/server/stockRepository.ts';
import seedData from '../src/data/stock-seed.json';
import type { ProductRecord, PackStockRecord } from '../src/contracts/index.ts';

const baseProduct: ProductRecord = {
  id: 'prod-coragen',
  slug: 'coragen-chlorantraniliprole',
  name: { en: 'Coragen 18.5% SC', kn: 'ಕೊರಾಜೆನ್ 18.5% ಎಸ್.ಸಿ' },
  brandId: 'fmc',
  brandName: { en: 'FMC', kn: 'ಎಫ್.ಎಂ.ಸಿ' },
  division: 'crop_protection',
  subcategory: 'insecticides',
  activeIngredients: { en: 'Chlorantraniliprole 18.5% SC', kn: 'ಕ್ಲೋರಾಂಟ್ರಾನಿಲಿಪ್ರೋಲ್ 18.5% SC' },
  activeKey: 'chlorantraniliprole-18.5-sc',
  formulation: {
    code: 'SC',
    mixingCue: { en: 'Shake well before pouring; keep tank stirred.', kn: 'ಬಳಸುವ ಮೊದಲು ಚೆನ್ನಾಗಿ ಅಲ್ಲಾಡಿಸಿ.' },
  },
  framework: 'CIBRC',
  cibrcRegNo: 'CIR-1234/2018-Chlorantraniliprole(SC)',
  toxicityCategory: 'CAT_4_GREEN',
  antidoteNote: { en: 'No specific antidote; treat symptomatically.', kn: 'ನಿರ್ದಿಷ್ಟ ಪ್ರತಿವಿಷವಿಲ್ಲ; ಲಕ್ಷಣಗಳಿಗೆ ತಕ್ಕಂತೆ ಚಿಕಿತ್ಸೆ ನೀಡಿ.' },
  phiDays: 22,
  recommendedCropIds: ['paddy', 'chilli', 'sugarcane'],
  targetProblemIds: ['stem-borer', 'pod-borer'],
  applicationMethod: { en: 'Foliar spray', kn: 'ಎಲೆಗಳ ಮೇಲೆ ಸಿಂಪಡಣೆ' },
  dosageInstructions: { en: '60 ml per acre in 200 L water', kn: 'ಪ್ರತಿ ಎಕರೆಗೆ 60 ಮಿ.ಲೀ (200 ಲೀ ನೀರಿನಲ್ಲಿ)' },
  labelDosages: [
    {
      cropId: 'paddy',
      targetProblemId: 'stem-borer',
      dosePerAcreMin: 60,
      dosePerAcreMax: 60,
      doseUnit: 'ml',
      waterVolumePerAcreL: 200,
      phiDays: 22,
      approvedStages: ['active_tillering'],
    },
  ],
  safetyPrecautions: { en: 'Wear PPE gloves and mask.', kn: 'ಸುರಕ್ಷತಾ ಕವಚ, ಕೈಗವಸು ಮತ್ತು ಮಾಸ್ಕ್ ಧರಿಸಿ.' },
  incompatibilityAlerts: [],
  ppeRequired: ['GLOVES', 'MASK'],
  manufacturerInfo: { en: 'FMC India Pvt. Ltd.', kn: 'ಎಫ್.ಎಂ.ಸಿ ಇಂಡಿಯಾ ಪ್ರೈ. ಲಿ.' },
  kanglishAliases: ['korajen', 'corajen'],
  searchKeywords: ['stem borer', 'ಕಾಂಡ ಕೊರಕ'],
  packVariants: [
    {
      skuId: 'sku-coragen-150ml',
      productId: 'prod-coragen',
      packLabel: '150 ml',
      netQty: 150,
      netUnit: 'ml',
      printedMrpInr: 1850,
      indicativePriceInr: 1524,
    },
  ],
  packImageSrc: '/images/products/coragen.svg',
};

describe('Compliance Gate & Stock Freshness', () => {
  it('detects nationally banned actives including 49+ Gazette molecules, Paraquat S.O. 5234(E) & S.O. 4294(E)', () => {
    assert.ok(NATIONAL_BANNED_ACTIVES.length >= 49);
    assert.equal(isBannedActive('Paraquat Dichloride 24% SL'), true);
    assert.equal(isBannedActive('Dicofol 18.5% EC'), true);
    assert.equal(isBannedActive('Dinocap 48% EC'), true);
    assert.equal(isBannedActive('Methomyl 40% SP'), true);
    assert.equal(isBannedActive('Monocrotophos 36% SL'), true);
    assert.equal(isBannedActive('Aldrin 30% EC'), true);
    assert.equal(isBannedActive('Lindane 20% EC'), true);
    assert.equal(isBannedActive('DDT 50% WP'), true);
    assert.equal(isBannedActive('Chlorantraniliprole 18.5% SC'), false);
  });

  it('rejects greenwashing words in EN and KN across all text fields while allowing ಸುರಕ್ಷತಾ ಕವಚ', () => {
    assert.equal(validateProductCompliance(baseProduct).valid, true);

    const badEnProduct: ProductRecord = {
      ...baseProduct,
      safetyPrecautions: { en: 'This spray is safe and harmless for all users.', kn: 'ಕೈಗವಸು ಧರಿಸಿ.' },
    };
    const resEn = validateProductCompliance(badEnProduct);
    assert.equal(resEn.valid, false);
    assert.ok(resEn.violations.some((v) => v.includes('Rule 19(8)')));

    const badKnProduct: ProductRecord = {
      ...baseProduct,
      antidoteNote: { en: 'Treat symptomatically.', kn: 'ಇದು ಸಂಪೂರ್ಣ ಸುರಕ್ಷಿತ ಮತ್ತು ವಿಷರಹಿತ.' },
    };
    const resKn = validateProductCompliance(badKnProduct);
    assert.equal(resKn.valid, false);
    assert.ok(resKn.violations.some((v) => v.includes('Rule 19(8)')));
  });

  it('enforces FCO (nutrientGrade, Urea 45 kg ceiling), Seeds Act (seedMeta, Bt Cotton caps), and CIB&RC fields', () => {
    const overpricedUrea: ProductRecord = {
      ...baseProduct,
      id: 'prod-urea',
      subcategory: 'nitrogenous',
      nutrientGrade: '46-0-0',
      framework: 'FCO',
      toxicityCategory: 'NONE',
      cibrcRegNo: undefined,
      activeIngredients: { en: 'Neem Coated Urea 46% N', kn: 'ಬೇವು ಲೇಪಿತ ಯೂರಿಯಾ' },
      packVariants: [
        {
          skuId: 'sku-urea-45kg',
          productId: 'prod-urea',
          packLabel: '45 kg',
          netQty: 45,
          netUnit: 'kg',
          printedMrpInr: 266.5,
          indicativePriceInr: 295,
          statutoryCeilingInr: 266.5,
        },
      ],
    };
    const resUrea = validateProductCompliance(overpricedUrea);
    assert.equal(resUrea.valid, false);
    assert.ok(resUrea.violations.some((v) => v.toLowerCase().includes('ceiling') || v.toLowerCase().includes('mrp')));

    const missingGradeComplex: ProductRecord = {
      ...baseProduct,
      id: 'prod-bad-complex',
      subcategory: 'complex_fertilizers',
      framework: 'FCO',
      toxicityCategory: 'NONE',
      cibrcRegNo: undefined,
      nutrientGrade: undefined,
    };
    assert.equal(validateProductCompliance(missingGradeComplex).valid, false);

    const overpricedBtCotton: ProductRecord = {
      ...baseProduct,
      id: 'prod-bad-bt',
      subcategory: 'seeds',
      framework: 'SEEDS_ACT',
      toxicityCategory: 'NONE',
      cibrcRegNo: undefined,
      activeKey: 'bt-cotton-bg2',
      seedMeta: { tagColor: 'OPAL_GREEN', minGerminationPct: 75, physicalPurityPct: 98, validityMonths: 9, isBtCotton: true },
      packVariants: [
        { skuId: 'sku-bad-bt', productId: 'prod-bad-bt', packLabel: '450 g', netQty: 450, netUnit: 'g', printedMrpInr: 950, indicativePriceInr: 950 },
      ],
    };
    assert.equal(validateProductCompliance(overpricedBtCotton).valid, false);

    const missingAntidoteCibrc: ProductRecord = {
      ...baseProduct,
      antidoteNote: undefined,
    };
    assert.equal(validateProductCompliance(missingAntidoteCibrc).valid, false);
  });

  it('enforces built-in & explicit crop and state exclusions (Dimethoate, Mancozeb, Malathion, Chlorpyrifos, Glyphosate)', () => {
    const mancozeb: ProductRecord = {
      ...baseProduct,
      id: 'prod-mancozeb',
      activeKey: 'mancozeb-75-wp',
      activeIngredients: { en: 'Mancozeb 75% WP', kn: 'ಮ್ಯಾಂಕೋಜೆಬ್' },
    };
    assert.equal(isCropAllowedForProduct(mancozeb, 'guava'), false);
    assert.equal(isCropAllowedForProduct(mancozeb, 'jowar'), false);
    assert.equal(isCropAllowedForProduct(mancozeb, 'tapioca'), false);
    assert.equal(isCropAllowedForProduct(mancozeb, 'tomato'), true);

    const dimethoate: ProductRecord = {
      ...baseProduct,
      id: 'prod-dimethoate',
      activeKey: 'dimethoate-30-ec',
      activeIngredients: { en: 'Dimethoate 30% EC', kn: 'ಡೈಮೆಥೋಯೇಟ್' },
    };
    assert.equal(isCropAllowedForProduct(dimethoate, 'tomato'), false);
    assert.equal(isCropAllowedForProduct(dimethoate, 'chilli'), false);
    assert.equal(isCropAllowedForProduct(dimethoate, 'paddy'), true);

    const malathion: ProductRecord = {
      ...baseProduct,
      id: 'prod-malathion',
      activeKey: 'malathion-50-ec',
      activeIngredients: { en: 'Malathion 50% EC', kn: 'ಮ್ಯಾಲಥಿಯಾನ್' },
    };
    assert.equal(isCropAllowedForProduct(malathion, 'sorghum'), false);
    assert.equal(isCropAllowedForProduct(malathion, 'soybean'), false);

    const chlorpyrifos: ProductRecord = {
      ...baseProduct,
      id: 'prod-chlorpyrifos',
      activeKey: 'chlorpyrifos-20-ec',
      activeIngredients: { en: 'Chlorpyrifos 20% EC', kn: 'ಕ್ಲೋರ್‌ಪೈರಿಫಾಸ್' },
    };
    assert.equal(isCropAllowedForProduct(chlorpyrifos, 'coffee'), false);
    assert.equal(isCropAllowedForProduct(chlorpyrifos, 'citrus'), false);

    const glyphosate: ProductRecord = {
      ...baseProduct,
      id: 'prod-glyphosate',
      activeKey: 'glyphosate-41-sl',
      activeIngredients: { en: 'Glyphosate 41% SL', kn: 'ಗ್ಲೈಫೋಸೇಟ್' },
    };
    assert.equal(isCropAllowedForProduct(glyphosate, 'arecanut', 'KL'), false);
    assert.equal(isCropAllowedForProduct(glyphosate, 'arecanut', 'TS'), false);
    assert.equal(isCropAllowedForProduct(glyphosate, 'arecanut', 'KA'), true);
  });

  it('auto-degrades stock older than 24 hours to CONFIRMATION_REQUIRED', () => {
    const now = Date.parse('2026-12-06T12:00:00Z');
    const freshRecord: PackStockRecord = {
      skuId: 'sku-dap-50kg',
      productId: 'prod-dap',
      manualStatus: 'IN_STOCK',
      lastUpdatedIso: '2026-12-06T03:45:00Z', // 8h 15m old
      updatedBy: 'store-manager',
    };
    const staleRecord: PackStockRecord = {
      skuId: 'sku-dap-50kg',
      productId: 'prod-dap',
      manualStatus: 'IN_STOCK',
      lastUpdatedIso: '2026-12-05T10:00:00Z', // 26h old
      updatedBy: 'store-manager',
    };

    const freshView = resolveEffectiveStock(freshRecord, now);
    assert.equal(freshView.effectiveStatus, 'IN_STOCK');
    assert.equal(freshView.isStaleOver24h, false);

    const staleView = resolveEffectiveStock(staleRecord, now);
    assert.equal(staleView.effectiveStatus, 'CONFIRMATION_REQUIRED');
    assert.equal(staleView.isStaleOver24h, true);
  });

  it('syncs all seed SKUs, logs stock_audit on single/bulk updates, exports safe CSV/JSON, and manages farmer enquiries', () => {
    const pin = process.env.ADMIN_STOCK_PIN || '2468';
    assert.equal(isValidAdminPin(pin), true);
    assert.equal(isValidAdminPin('0000'), false);

    const allStock = getAllEffectiveStock();
    assert.ok(allStock.length >= (seedData as unknown[]).length);

    const bulkFail = bulkUpdatePackStock(
      [{ skuId: 'sku-sop-1kg', manualStatus: 'LIMITED_STOCK' }],
      'wrong-pin'
    );
    assert.equal(bulkFail.ok, false);

    const bulkOk = bulkUpdatePackStock(
      [
        {
          skuId: 'sku-sop-1kg',
          manualStatus: 'LIMITED_STOCK',
          quantityNote: '=SUM(A1:A2) test note',
          updatedBy: 'Audit Tester',
        },
      ],
      pin
    );
    assert.equal(bulkOk.ok, true);
    if (bulkOk.ok) {
      assert.equal(bulkOk.updatedCount, 1);
    }

    const auditEntries = getStockAuditLog(10);
    assert.ok(auditEntries.length >= 1);
    assert.ok(auditEntries.some((e) => e.skuId === 'sku-sop-1kg' && e.newStatus === 'LIMITED_STOCK'));

    const csv = exportStockSnapshot('csv');
    assert.ok(csv.startsWith('skuId,productId,effectiveStatus'));
    assert.ok(csv.includes("'=SUM(A1:A2) test note"));

    const json = exportStockSnapshot('json');
    const parsed = JSON.parse(json) as { count: number; items: unknown[] };
    assert.equal(parsed.count, allStock.length);

    // Restore sku-sop-1kg cleanly
    updatePackStock(
      { skuId: 'sku-sop-1kg', manualStatus: 'IN_STOCK', quantityNote: '46 pouches', updatedBy: 'Ramesh (Store Manager)' },
      pin
    );

    const badEnquiry = createFarmerEnquiry({ name: 'Raju', phone: '12345', message: 'Urea stock?' });
    assert.equal(badEnquiry.ok, false);

    const createdEnquiry = createFarmerEnquiry({
      name: 'Mahesh',
      phone: '9876543210',
      village: 'Maddur',
      message: 'Need 10 bags 12:32:16',
    });
    assert.equal(createdEnquiry.ok, true);
    if (createdEnquiry.ok) {
      const listUnauthorized = listFarmerEnquiries('0000');
      assert.equal(listUnauthorized.ok, false);

      const listOk = listFarmerEnquiries(pin);
      assert.equal(listOk.ok, true);
      if (listOk.ok) {
        assert.ok(listOk.enquiries.some((e) => e.id === createdEnquiry.enquiry.id));
      }

      const patchOk = updateFarmerEnquiryStatus(createdEnquiry.enquiry.id, 'FOLLOWED_UP', pin);
      assert.equal(patchOk.ok, true);
      if (patchOk.ok) {
        assert.equal(patchOk.enquiry.status, 'FOLLOWED_UP');
      }
    }
  });
});
