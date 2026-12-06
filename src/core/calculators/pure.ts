import type {
  CalcError,
  CalculatorCompatibilityOption,
  CalculatorCropOption,
  CalculatorPackSizeOption,
  CalculatorPesticideOption,
  CropProfile,
  FertilizerCalcInput,
  FertilizerCalcOutput,
  FertilizerLineResult,
  LocalizedText,
  PackMixRecommendation,
  PackVariant,
  PCarrierChoice,
  PesticideCalcInput,
  PesticideCalcOutput,
  ProductRecord,
  ShcCalcInput,
  ShcCalcOutput,
  ShcRating,
  ToxicityCategory,
} from '../../contracts';
import {
  filterCompliantProducts,
  isBannedActive,
  isCropAllowedForProduct,
  validateProductCompliance,
} from '../compliance';

export { checkTankMixCompatibilityWithCatalog, STANDARD_WALES_MIXING_ORDER } from './compatibilityPure';

interface CarrierSpec {
  readonly slug: string;
  readonly label: LocalizedText;
  readonly nPct: number;
  readonly pPct: number;
  readonly kPct: number;
  readonly sPct: number;
  readonly bagKg: number;
  readonly mrpInr: number;
}

export const P_CARRIER_SPECS: Record<PCarrierChoice, CarrierSpec> = {
  DAP_18_46_0: {
    slug: 'mcf-mangala-dap-18-46-0',
    label: { en: 'DAP (18:46:0)', kn: 'ಡಿ.ಎ.ಪಿ (18:46:0)' },
    nPct: 18,
    pPct: 46,
    kPct: 0,
    sPct: 0,
    bagKg: 50,
    mrpInr: 1350,
  },
  SSP_0_16_0: {
    slug: 'coromandel-ssp-0-16-0',
    label: { en: 'SSP (0:16:0 + 11% S)', kn: 'ಎಸ್.ಎಸ್.ಪಿ (0:16:0 + 11% ಗಂಧಕ)' },
    nPct: 0,
    pPct: 16,
    kPct: 0,
    sPct: 11,
    bagKg: 50,
    mrpInr: 500,
  },
  APS_20_20_0_13: {
    slug: 'gromor-20-20-0-13',
    label: { en: 'Complex 20:20:0:13', kn: 'ಕಾಂಪ್ಲೆಕ್ಸ್ 20:20:0:13' },
    nPct: 20,
    pPct: 20,
    kPct: 0,
    sPct: 13,
    bagKg: 50,
    mrpInr: 1250,
  },
  NPK_12_32_16: {
    slug: 'npk-12-32-16',
    label: { en: 'NPK 12:32:16', kn: 'ಎನ್.ಪಿ.ಕೆ 12:32:16' },
    nPct: 12,
    pPct: 32,
    kPct: 16,
    sPct: 0,
    bagKg: 50,
    mrpInr: 1470,
  },
  NPK_10_26_26: {
    slug: 'npk-10-26-26',
    label: { en: 'NPK 10:26:26', kn: 'ಎನ್.ಪಿ.ಕೆ 10:26:26' },
    nPct: 10,
    pPct: 26,
    kPct: 26,
    sPct: 0,
    bagKg: 50,
    mrpInr: 1470,
  },
};

const UREA_MRP = 266.5;
const MOP_MRP = 1650;
const ROUND2 = (n: number): number => Math.round(n * 100) / 100;

interface PalmNorm {
  readonly defaultPalmsPerAcre: number;
  readonly palmRdfPerYrKg: { readonly n: number; readonly p2o5: number; readonly k2o: number };
  readonly fymKgPerPalm: number;
  readonly greenLeafKgPerPalm: number;
}

const PALM_DEFAULTS: Record<string, PalmNorm> = {
  coconut: {
    defaultPalmsPerAcre: 70,
    palmRdfPerYrKg: { n: 0.5, p2o5: 0.32, k2o: 1.2 },
    fymKgPerPalm: 50,
    greenLeafKgPerPalm: 0,
  },
  arecanut: {
    defaultPalmsPerAcre: 555,
    palmRdfPerYrKg: { n: 0.1, p2o5: 0.04, k2o: 0.14 },
    fymKgPerPalm: 12,
    greenLeafKgPerPalm: 12,
  },
};

const STANDARD_MIXING_ORDER: readonly LocalizedText[] = [
  { en: '1. WP / WG powders & granules (make smooth slurry first)', kn: '1. WP / WG ಪುಡಿ ಮತ್ತು ಕಾಳುಗಳು (ಮೊದಲು ಪೇಸ್ಟ್ ಮಾಡಿ)' },
  { en: '2. SC suspension concentrates (shake bottle well)', kn: '2. SC ದ್ರಾವಣಗಳು (ಬಾಟಲಿ ಚೆನ್ನಾಗಿ ಅಲ್ಲಾಡಿಸಿ)' },
  { en: '3. EC emulsifiable concentrates', kn: '3. EC ಎಣ್ಣೆ ಆಧಾರಿತ ದ್ರಾವಣಗಳು' },
  { en: '4. SL soluble liquids & water-soluble nutrients', kn: '4. SL ಕರಗುವ ದ್ರಾವಣಗಳು' },
  { en: '5. Non-ionic sticker / spreader last (fill tank to 100%)', kn: '5. ಕೊನೆಯಲ್ಲಿ ಸ್ಟಿಕ್ಕರ್ ಸೇರಿಸಿ ಟ್ಯಾಂಕ್ ತುಂಬಿಸಿ' },
];

function getPalmNormForCrop(crop: CropProfile | CalculatorCropOption): PalmNorm {
  if ('defaultPalmsPerAcre' in crop && crop.defaultPalmsPerAcre && crop.palmRdfPerYrKg) {
    return {
      defaultPalmsPerAcre: crop.defaultPalmsPerAcre,
      palmRdfPerYrKg: crop.palmRdfPerYrKg,
      fymKgPerPalm: crop.fymKgPerPalm ?? 12,
      greenLeafKgPerPalm: crop.greenLeafKgPerPalm ?? 0,
    };
  }
  return PALM_DEFAULTS[crop.id] ?? PALM_DEFAULTS.arecanut;
}

function getCropRdf(
  crop: CropProfile | CalculatorCropOption,
  isHybrid: boolean
): { n: number; p2o5: number; k2o: number } {
  if ('rdfPerAcre' in crop) {
    return isHybrid && crop.hybridRdfPerAcre ? crop.hybridRdfPerAcre : crop.rdfPerAcre;
  }
  if (isHybrid && crop.hybridRdfN !== undefined && crop.hybridRdfP !== undefined && crop.hybridRdfK !== undefined) {
    return { n: crop.hybridRdfN, p2o5: crop.hybridRdfP, k2o: crop.hybridRdfK };
  }
  return { n: crop.rdfN, p2o5: crop.rdfP, k2o: crop.rdfK };
}

/** Projects full `CropProfile` records into slim client-safe options for calculator islands. */
export function buildCalculatorCropOptions(crops: readonly CropProfile[]): CalculatorCropOption[] {
  return crops.map((c) => {
    const palmNorm = c.isPlantationPalm ? getPalmNormForCrop(c) : undefined;
    return {
      id: c.id,
      name: c.name,
      stageLabels: c.stages.map((s) => ({ stageId: s.stageId, name: s.name })),
      rdfN: c.rdfPerAcre.n,
      rdfP: c.rdfPerAcre.p2o5,
      rdfK: c.rdfPerAcre.k2o,
      hybridRdfN: c.hybridRdfPerAcre?.n,
      hybridRdfP: c.hybridRdfPerAcre?.p2o5,
      hybridRdfK: c.hybridRdfPerAcre?.k2o,
      isPlantationPalm: c.isPlantationPalm,
      defaultPalmsPerAcre: palmNorm?.defaultPalmsPerAcre,
      palmRdfPerYrKg: palmNorm?.palmRdfPerYrKg,
      fymKgPerPalm: palmNorm?.fymKgPerPalm,
      greenLeafKgPerPalm: palmNorm?.greenLeafKgPerPalm,
    };
  });
}

function toSizeInMlOrG(variant: PackVariant): number {
  if (variant.netUnit === 'ml' || variant.netUnit === 'g') return variant.netQty;
  if (variant.netUnit === 'L' || variant.netUnit === 'kg') return variant.netQty * 1000;
  return 0;
}

/** Projects compliant CIB&RC products with label dosages into slim client-safe options. */
export function buildCalculatorPesticideOptions(
  products: readonly ProductRecord[]
): CalculatorPesticideOption[] {
  return filterCompliantProducts(products)
    .filter((p) => p.framework === 'CIBRC' && (p.labelDosages?.length ?? 0) > 0)
    .map((p) => ({
      id: p.id,
      name: p.name,
      activeKey: p.activeKey,
      formulationCode: p.formulation.code,
      toxicityCategory: p.toxicityCategory,
      phiDays: p.phiDays,
      sericultureWarning: p.sericultureWarning,
      excludedCropIds: p.excludedCropIds,
      bannedStateCodes: p.bannedStateCodes,
      labelDosages: p.labelDosages ?? [],
      packSizesMlOrG: p.packVariants.map((v) => ({
        skuId: v.skuId,
        packLabel: v.packLabel,
        netQty: v.netQty,
        netUnit: v.netUnit,
        sizeInMlOrG: toSizeInMlOrG(v),
        indicativePriceInr: v.indicativePriceInr,
      })),
    }));
}

/** Projects compliant agricultural chemical/fertilizer/bio products into slim tank-mix options. */
export function buildCalculatorCompatibilityOptions(
  products: readonly ProductRecord[]
): CalculatorCompatibilityOption[] {
  return filterCompliantProducts(products)
    .filter((p) => p.subcategory !== 'seeds' && p.subcategory !== 'accessories')
    .map((p) => ({
      id: p.id,
      name: p.name,
      activeKey: p.activeKey,
      subcategory: p.subcategory,
      formulationCode: p.formulation.code,
      nutrientGrade: p.nutrientGrade,
    }));
}

function getStageShares(stageId: string): { n: number; p: number; k: number } {
  if (stageId === 'basal_sowing') return { n: 0.5, p: 1.0, k: 0.5 };
  if (stageId === 'active_tillering' || stageId === 'vegetative') return { n: 0.25, p: 0, k: 0 };
  if (stageId === 'panicle_initiation' || stageId === 'flowering') return { n: 0.25, p: 0, k: 0.5 };
  return { n: 1, p: 1, k: 1 };
}

function buildLine(
  skuSlug: string,
  productLabel: LocalizedText,
  exactKg: number,
  bagWeightKg: number,
  indicativeBagMrpInr: number
): FertilizerLineResult {
  const safeKg = Math.max(0, exactKg);
  const exactBags = ROUND2(safeKg / bagWeightKg);
  const wholeBags = safeKg > 0.01 ? Math.ceil(safeKg / bagWeightKg) : 0;
  const leftoverKg = ROUND2(Math.max(0, wholeBags * bagWeightKg - safeKg));
  return {
    skuSlug,
    productLabel,
    bagWeightKg,
    exactKg: ROUND2(safeKg),
    exactBags,
    wholeBags,
    leftoverKg,
    indicativeBagMrpInr,
    proRataCostInr: ROUND2((safeKg / bagWeightKg) * indicativeBagMrpInr),
    wholeBagCostInr: ROUND2(wholeBags * indicativeBagMrpInr),
  };
}

function buildPalmSplitTimetable(
  fullUrea: number,
  fullPProd: number,
  fullMop: number,
  fymKg: number,
  greenLeafKg: number
): FertilizerCalcOutput['splitTimetable'] {
  const organicSuffixEn = greenLeafKg > 0 ? ` + ${fymKg} kg FYM + ${greenLeafKg} kg green leaf/palm` : ` + ${fymKg} kg FYM/palm`;
  const organicSuffixKn = ` + ${fymKg} ಕೆ.ಜಿ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ`;
  return [
    {
      stageLabel: { en: 'Split 1: Post-Monsoon (Sep–Oct)', kn: 'ಕಂತು 1: ಮಳೆಗಾಲದ ನಂತರ (ಸೆಪ್ಟೆಂಬರ್–ಅಕ್ಟೋಬರ್)' },
      timingNote: { en: `50% annual NPK${organicSuffixEn}`, kn: `50% ವಾರ್ಷಿಕ NPK${organicSuffixKn}` },
      ureaKg: ROUND2(fullUrea * 0.5),
      pProductKg: ROUND2(fullPProd * 0.5),
      mopKg: ROUND2(fullMop * 0.5),
    },
    {
      stageLabel: { en: 'Split 2: Pre-Summer (Feb–Apr)', kn: 'ಕಂತು 2: ಬೇಸಿಗೆ ಪೂರ್ವ (ಫೆಬ್ರವರಿ–ಏಪ್ರಿಲ್)' },
      timingNote: { en: 'Remaining 50% annual NPK under irrigation', kn: 'ನೀರಾವರಿ ಅಡಿಯಲ್ಲಿ ಉಳಿದ 50% NPK' },
      ureaKg: ROUND2(fullUrea * 0.5),
      pProductKg: ROUND2(fullPProd * 0.5),
      mopKg: ROUND2(fullMop * 0.5),
    },
  ];
}

function buildFieldCropSplitTimetable(
  fullUrea: number,
  fullPProd: number,
  fullMop: number
): FertilizerCalcOutput['splitTimetable'] {
  return [
    {
      stageLabel: { en: 'Basal (Transplanting / Sowing)', kn: 'ಮೂಲ ಗೊಬ್ಬರ (ನಾಟಿ / ಬಿತ್ತನೆ)' },
      timingNote: { en: '50% N + 100% P₂O₅ + 50% K₂O', kn: '50% N + 100% P₂O₅ + 50% K₂O' },
      ureaKg: ROUND2(fullUrea * 0.5),
      pProductKg: ROUND2(fullPProd),
      mopKg: ROUND2(fullMop * 0.5),
    },
    {
      stageLabel: { en: 'Vegetative / Active Tillering', kn: 'ಮರಿ ಒಡೆಯುವ ಹಂತ' },
      timingNote: { en: '25% N (25–30 days after planting)', kn: '25% N (25–30 ದಿನಕ್ಕೆ)' },
      ureaKg: ROUND2(fullUrea * 0.25),
      pProductKg: 0,
      mopKg: 0,
    },
    {
      stageLabel: { en: 'Panicle Initiation / Flowering', kn: 'ತೆನೆ ಕಟ್ಟುವ / ಹೂವಿನ ಹಂತ' },
      timingNote: { en: '25% N + 50% K₂O (45–55 days)', kn: '25% N + 50% K₂O (45–55 ದಿನಕ್ಕೆ)' },
      ureaKg: ROUND2(fullUrea * 0.25),
      pProductKg: 0,
      mopKg: ROUND2(fullMop * 0.5),
    },
  ];
}

function buildFertilizerLines(
  pProductKg: number,
  ureaKg: number,
  mopKg: number,
  carrier: CarrierSpec
): FertilizerLineResult[] {
  const lines: FertilizerLineResult[] = [];
  if (pProductKg > 0.05) {
    lines.push(buildLine(carrier.slug, carrier.label, pProductKg, carrier.bagKg, carrier.mrpInr));
  }
  if (ureaKg > 0.05) {
    lines.push(
      buildLine(
        'iffco-neem-coated-urea',
        { en: 'Neem Coated Urea (46% N)', kn: 'ಬೇವು ಲೇಪಿತ ಯೂರಿಯಾ (46% N)' },
        ureaKg,
        45,
        UREA_MRP
      )
    );
  }
  if (mopKg > 0.05) {
    lines.push(
      buildLine(
        'iffco-mop-0-0-60',
        { en: 'MOP — Muriate of Potash (0:0:60)', kn: 'ಎಂ.ಒ.ಪಿ ಪೊಟ್ಯಾಶ್ (0:0:60)' },
        mopKg,
        50,
        MOP_MRP
      )
    );
  }
  return lines;
}

/**
 * Pure zero-data Fertilizer Calculator accepting either full `CropProfile[]` or slim `CalculatorCropOption[]`.
 */
export function calculateFertilizerWithCrops(
  input: FertilizerCalcInput,
  crops: readonly (CropProfile | CalculatorCropOption)[]
): FertilizerCalcOutput | CalcError {
  if (input.areaAcres <= 0 && (!input.palmCount || input.palmCount <= 0)) {
    return {
      ok: false,
      code: 'INVALID_AREA',
      message: { en: 'Land area or palm count must be greater than zero.', kn: 'ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ ಅಥವಾ ಮರಗಳ ಸಂಖ್ಯೆ ಸೊನ್ನೆಗಿಂತ ಹೆಚ್ಚಿರಬೇಕು.' },
    };
  }
  const crop = crops.find((c) => c.id === input.cropId) ?? crops[0];
  if (!crop) {
    return {
      ok: false,
      code: 'UNKNOWN_CROP',
      message: { en: 'No crop data available for calculation.', kn: 'ಬೆಳೆ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.' },
    };
  }

  const shcStep = input.shcStandard === 'NATIONAL_30' ? 0.3 : 0.25;
  const ratingMult = (r?: ShcRating): number =>
    r === 'LOW' ? 1 + shcStep : r === 'HIGH' ? 1 - shcStep : 1;

  let fullN = 0;
  let fullP = 0;
  let fullK = 0;
  let fymKgPerPalm: number | undefined;
  let greenLeafKgPerPalm: number | undefined;

  if (crop.isPlantationPalm) {
    const norm = getPalmNormForCrop(crop);
    const palms = input.palmCount && input.palmCount > 0
      ? input.palmCount
      : Math.round(input.areaAcres * norm.defaultPalmsPerAcre);
    const ageFactor = input.palmAgeYears === 1 ? 1 / 3 : input.palmAgeYears === 2 ? 2 / 3 : 1;
    fullN = palms * norm.palmRdfPerYrKg.n * ageFactor;
    fullP = palms * norm.palmRdfPerYrKg.p2o5 * ageFactor;
    fullK = palms * norm.palmRdfPerYrKg.k2o * ageFactor;
    fymKgPerPalm = norm.fymKgPerPalm;
    greenLeafKgPerPalm = norm.greenLeafKgPerPalm;
  } else {
    const baseRdf = getCropRdf(crop, input.condition === 'HYBRID');
    const rainfedFactor = input.condition === 'RAINFED' ? 0.75 : 1;
    fullN = baseRdf.n * input.areaAcres * rainfedFactor;
    fullP = baseRdf.p2o5 * input.areaAcres * rainfedFactor;
    fullK = baseRdf.k2o * input.areaAcres * rainfedFactor;
  }

  fullN *= ratingMult(input.shcRatings?.n);
  fullP *= ratingMult(input.shcRatings?.p);
  fullK *= ratingMult(input.shcRatings?.k);

  const share = getStageShares(input.stageId);
  const targetNkg = ROUND2(fullN * share.n);
  const targetP2O5kg = ROUND2(fullP * share.p);
  const targetK2Okg = ROUND2(fullK * share.k);

  const carrier = P_CARRIER_SPECS[input.pCarrier];
  const pProductKg = targetP2O5kg > 0 ? (targetP2O5kg / carrier.pPct) * 100 : 0;
  const bonusNFromP = (pProductKg * carrier.nPct) / 100;
  const bonusKFromP = (pProductKg * carrier.kPct) / 100;
  const bonusSulphurKg = ROUND2((pProductKg * carrier.sPct) / 100);

  const ureaKg = (Math.max(0, targetNkg - bonusNFromP) / 46) * 100;
  const mopKg = (Math.max(0, targetK2Okg - bonusKFromP) / 60) * 100;
  const lines = buildFertilizerLines(pProductKg, ureaKg, mopKg, carrier);

  const alerts: LocalizedText[] = [];
  if (input.pCarrier === 'DAP_18_46_0' && targetP2O5kg > 0) {
    alerts.push({
      en: 'DAP + Zinc Alert: Never mix DAP directly with Zinc Sulphate; apply Zinc 5–7 days separately.',
      kn: 'ಡಿಎಪಿ + ಜಿಂಕ್ ಎಚ್ಚರಿಕೆ: ಡಿಎಪಿಯನ್ನು ಜಿಂಕ್ ಸಲ್ಫೇಟ್ ಜೊತೆ ನೇರವಾಗಿ ಬೆರೆಸಬೇಡಿ; 5–7 ದಿನ ಪ್ರತ್ಯೇಕವಾಗಿ ಹಾಕಿ.',
    });
  }
  if (bonusNFromP > targetNkg + 2) {
    alerts.push({
      en: 'Note: Selected P/Complex carrier supplies more Nitrogen than this stage target; skip Urea.',
      kn: 'ಸೂಚನೆ: ಆಯ್ದ ರಂಜಕ ಗೊಬ್ಬರದಿಂದಲೇ ಬೇಕಾದಷ್ಟು ಸಾರಜನಕ ಸಿಗುತ್ತದೆ; ಯೂರಿಯಾ ಹಾಕಬೇಡಿ.',
    });
  }

  const fullPProd = fullP > 0 ? (fullP / carrier.pPct) * 100 : 0;
  const fullUrea = Math.max(0, ((fullN - (fullPProd * carrier.nPct) / 100) / 46) * 100);
  const fullMop = Math.max(0, ((fullK - (fullPProd * carrier.kPct) / 100) / 60) * 100);

  const splitTimetable = crop.isPlantationPalm
    ? buildPalmSplitTimetable(fullUrea, fullPProd, fullMop, fymKgPerPalm ?? 12, greenLeafKgPerPalm ?? 0)
    : buildFieldCropSplitTimetable(fullUrea, fullPProd, fullMop);

  return {
    ok: true,
    cropId: crop.id,
    stageId: input.stageId,
    areaAcres: input.areaAcres,
    targetNkg,
    targetP2O5kg,
    targetK2Okg,
    lines,
    totalProRataCostInr: ROUND2(lines.reduce((s, l) => s + l.proRataCostInr, 0)),
    totalWholeBagCostInr: ROUND2(lines.reduce((s, l) => s + l.wholeBagCostInr, 0)),
    bonusSulphurKg,
    fymKgPerPalm,
    greenLeafKgPerPalm,
    alerts,
    splitTimetable,
  };
}

interface PackCandidate {
  readonly skuId: string;
  readonly packLabel: string;
  readonly netQty: number;
  readonly unitPriceInr: number;
  readonly sizeInTargetUnit: number;
}

function toPackCandidates(
  product: ProductRecord | CalculatorPesticideOption,
  doseUnit: 'ml' | 'g'
): PackCandidate[] {
  if ('packVariants' in product) {
    return product.packVariants
      .map((v) => {
        const size =
          doseUnit === 'ml'
            ? v.netUnit === 'ml'
              ? v.netQty
              : v.netUnit === 'L'
                ? v.netQty * 1000
                : 0
            : v.netUnit === 'g'
              ? v.netQty
              : v.netUnit === 'kg'
                ? v.netQty * 1000
                : 0;
        return {
          skuId: v.skuId,
          packLabel: v.packLabel,
          netQty: v.netQty,
          unitPriceInr: v.indicativePriceInr,
          sizeInTargetUnit: size,
        };
      })
      .filter((x) => x.sizeInTargetUnit > 0);
  }
  return product.packSizesMlOrG
    .filter((v) => (doseUnit === 'ml' ? v.netUnit === 'ml' || v.netUnit === 'L' : v.netUnit === 'g' || v.netUnit === 'kg'))
    .map((v) => ({
      skuId: v.skuId,
      packLabel: v.packLabel,
      netQty: v.netQty,
      unitPriceInr: v.indicativePriceInr,
      sizeInTargetUnit: v.sizeInMlOrG,
    }))
    .filter((x) => x.sizeInTargetUnit > 0);
}

function optimizePacksFromCandidates(
  candidates: readonly PackCandidate[],
  totalNeeded: number
): PackMixRecommendation[] {
  const sized = [...candidates].sort((a, b) => b.sizeInTargetUnit - a.sizeInTargetUnit);
  if (sized.length === 0 || totalNeeded <= 0) return [];

  let remaining = totalNeeded;
  const counts = new Map<string, { item: PackCandidate; count: number }>();

  for (let i = 0; i < sized.length; i++) {
    const item = sized[i];
    const isSmallest = i === sized.length - 1;
    if (remaining >= item.sizeInTargetUnit) {
      const n = Math.floor(remaining / item.sizeInTargetUnit);
      counts.set(item.skuId, { item, count: n });
      remaining -= n * item.sizeInTargetUnit;
    }
    if (isSmallest && remaining > 0.01) {
      const prev = counts.get(item.skuId);
      counts.set(item.skuId, { item, count: (prev?.count ?? 0) + 1 });
      remaining = 0;
    }
  }

  return Array.from(counts.values()).map(({ item, count }) => ({
    packLabel: item.packLabel,
    netQty: item.netQty,
    count,
    unitPriceInr: item.unitPriceInr,
  }));
}

function isSlimOptionAllowedForCrop(opt: CalculatorPesticideOption, cropId: string): boolean {
  if (opt.bannedStateCodes?.some((s) => s.trim().toUpperCase() === 'KA')) return false;
  const normCrop = cropId.trim().toLowerCase();
  if (opt.excludedCropIds?.some((c) => c.trim().toLowerCase() === normCrop)) return false;
  const key = opt.activeKey.toLowerCase();
  if (key.includes('mancozeb') && ['guava', 'jowar', 'tapioca'].includes(normCrop)) return false;
  if (key.includes('chlorpyrifos') && ['ber', 'citrus', 'tobacco', 'coffee'].includes(normCrop)) return false;
  if (key.includes('malathion') && ['sorghum', 'jowar', 'pea', 'peas', 'soybean', 'soyabean'].includes(normCrop)) return false;
  return true;
}

function isRegisteredProductValid(item: ProductRecord | CalculatorPesticideOption): boolean {
  if ('framework' in item) {
    return validateProductCompliance(item).valid;
  }
  return !isBannedActive(item.activeKey);
}

function isRegisteredProductAllowedForCrop(
  item: ProductRecord | CalculatorPesticideOption,
  cropId: string
): boolean {
  if ('framework' in item) {
    return isCropAllowedForProduct(item, cropId);
  }
  return isSlimOptionAllowedForCrop(item, cropId);
}

/**
 * Pure zero-data Label-Locked Pesticide Dosage Calculator accepting full `ProductRecord[]`
 * or slim `CalculatorPesticideOption[]`.
 */
export function calculatePesticideWithOptions(
  input: PesticideCalcInput,
  products: readonly (ProductRecord | CalculatorPesticideOption)[]
): PesticideCalcOutput | CalcError {
  if (input.areaAcres <= 0 || input.tankCapacityL <= 0 || input.waterVolumePerAcreL <= 0) {
    return {
      ok: false,
      code: 'INVALID_DIMENSIONS',
      message: {
        en: 'Area, sprayer tank capacity, and water volume per acre must all be positive.',
        kn: 'ವಿಸ್ತೀರ್ಣ, ಟ್ಯಾಂಕ್ ಸಾಮರ್ಥ್ಯ ಮತ್ತು ಎಕರೆ ನೀರಿನ ಪ್ರಮಾಣ ಸೊನ್ನೆಗಿಂತ ಹೆಚ್ಚಿರಬೇಕು.',
      },
    };
  }

  let dosePerAcre = 0;
  let doseUnit = input.doseUnit;
  let toxicityCategory: ToxicityCategory | undefined;
  let phiDays: number | undefined;
  let recommendedPacks: PackMixRecommendation[] = [];
  const safetyAlerts: LocalizedText[] = [];

  if (input.mode === 'REGISTERED_SKU') {
    const product = products.find((p) => p.id === input.productId);
    if (!product || !isRegisteredProductValid(product)) {
      return {
        ok: false,
        code: 'UNAVAILABLE_OR_BANNED_PRODUCT',
        message: {
          en: 'Selected product is unavailable or blocked under CIB&RC statutory compliance.',
          kn: 'ಆಯ್ದ ಉತ್ಪನ್ನವು ಸಿ.ಐ.ಬಿ & ಆರ್.ಸಿ ನಿಯಮದಡಿ ಲಭ್ಯವಿಲ್ಲ.',
        },
      };
    }

    if (!input.cropId || !isRegisteredProductAllowedForCrop(product, input.cropId)) {
      return {
        ok: false,
        code: 'CROP_RESTRICTED',
        message: {
          en: 'This product is restricted or excluded for the selected crop.',
          kn: 'ಈ ಬೆಳೆಗೆ ಆಯ್ದ ಉತ್ಪನ್ನವನ್ನು ಬಳಸಲು ಅನುಮತಿಯಿಲ್ಲ.',
        },
      };
    }

    const claim = (product.labelDosages ?? []).find(
      (d) => d.cropId === input.cropId && (!input.targetProblemId || d.targetProblemId === input.targetProblemId)
    );
    if (!claim) {
      return {
        ok: false,
        code: 'UNREGISTERED_CROP_PEST',
        message: {
          en: 'No verified CIB&RC label claim exists for this product on the selected crop/pest. Check physical leaflet or switch to physical bottle mode.',
          kn: 'ಈ ಬೆಳೆ ಮತ್ತು ಕೀಟಕ್ಕೆ ದೃಢೀಕೃತ ಸಿ.ಐ.ಬಿ & ಆರ್.ಸಿ ಲೇಬಲ್ ಶಿಫಾರಸು ಲಭ್ಯವಿಲ್ಲ.',
        },
      };
    }

    dosePerAcre = claim.dosePerAcreMin;
    doseUnit = claim.doseUnit === 'kg' ? 'g' : claim.doseUnit === 'L' ? 'ml' : claim.doseUnit;
    if (claim.doseUnit === 'kg' || claim.doseUnit === 'L') {
      dosePerAcre *= 1000;
    }
    toxicityCategory = product.toxicityCategory;
    phiDays = claim.phiDays ?? product.phiDays;
    recommendedPacks = optimizePacksFromCandidates(
      toPackCandidates(product, doseUnit),
      dosePerAcre * input.areaAcres
    );

    if (product.sericultureWarning) {
      safetyAlerts.push({
        en: 'Sericulture Caution: Avoid spray drift onto nearby mulberry gardens (Karnataka Zone 5).',
        kn: 'ರೇಷ್ಮೆ ಹುಳು ಎಚ್ಚರಿಕೆ: ಹಿಪ್ಪುನೇರಳೆ ತೋಟಗಳ ಹತ್ತಿರ ಗಾಳಿಯಲ್ಲಿ ಹಾರದಂತೆ ಎಚ್ಚರ ವಹಿಸಿ.',
      });
    }
  } else {
    if (input.labelDosePerAcre && input.labelDosePerAcre > 0) {
      dosePerAcre = input.labelDosePerAcre;
    } else if (input.labelDosePerLiter && input.labelDosePerLiter > 0) {
      dosePerAcre = input.labelDosePerLiter * input.waterVolumePerAcreL;
    } else {
      return {
        ok: false,
        code: 'MISSING_LABEL_DOSE',
        message: {
          en: 'Enter the exact dose printed on your product bottle/pouch label.',
          kn: 'ಬಾಟಲಿ ಅಥವಾ ಪೌಚ್ ಲೇಬಲ್ ಮೇಲೆ ಮುದ್ರಿತವಾದ ನಿಖರ ಪ್ರಮಾಣವನ್ನು ನಮೂದಿಸಿ.',
        },
      };
    }
  }

  const totalWaterL = ROUND2(input.waterVolumePerAcreL * input.areaAcres);
  const dosePerLiter = Math.round((dosePerAcre / input.waterVolumePerAcreL) * 1000) / 1000;
  const dosePerTank = ROUND2(dosePerLiter * input.tankCapacityL);
  const totalProductNeeded = ROUND2(dosePerLiter * totalWaterL);
  const fullTanks = Math.floor(totalWaterL / input.tankCapacityL);
  const remainderTankL = ROUND2(totalWaterL - fullTanks * input.tankCapacityL);
  const estimatedPackCostInr = ROUND2(
    recommendedPacks.reduce((sum, p) => sum + p.count * p.unitPriceInr, 0)
  );

  safetyAlerts.push({
    en: 'Always measure using a graduated measuring cylinder or syringe — never estimate with bottle caps.',
    kn: 'ಬಾಟಲಿ ಮುಚ್ಚಳದಿಂದ ಅಂದಾಜಿಸಬೇಡಿ — ಯಾವಾಗಲೂ ಅಳತೆ ಸಿಲಿಂಡರ್ ಅಥವಾ ಸಿರಿಂಜ್ ಬಳಸಿ.',
  });

  return {
    ok: true,
    dosePerLiter,
    dosePerTank,
    totalProductNeeded,
    doseUnit,
    totalWaterL,
    fullTanks,
    remainderTankL,
    recommendedPacks,
    estimatedPackCostInr,
    toxicityCategory,
    phiDays,
    mixingOrder: STANDARD_MIXING_ORDER,
    safetyAlerts,
  };
}

function rateN(nKgHa: number): ShcRating {
  if (nKgHa < 280) return 'LOW';
  if (nKgHa <= 560) return 'MEDIUM';
  return 'HIGH';
}

function rateP2O5(p2o5KgHa: number): ShcRating {
  if (p2o5KgHa < 22.9) return 'LOW';
  if (p2o5KgHa <= 57.25) return 'MEDIUM';
  return 'HIGH';
}

function rateK2O(k2oKgHa: number): ShcRating {
  if (k2oKgHa < 144) return 'LOW';
  if (k2oKgHa <= 336) return 'MEDIUM';
  return 'HIGH';
}

function buildShcAmendmentsAndAlerts(
  input: ShcCalcInput
): {
  amendmentRecommendations: ShcCalcOutput['amendmentRecommendations'][number][];
  alerts: LocalizedText[];
} {
  const alerts: LocalizedText[] = [];
  const amendmentRecommendations: ShcCalcOutput['amendmentRecommendations'][number][] = [];

  if (input.ph < 5.5) {
    amendmentRecommendations.push({
      title: { en: 'Agricultural Lime / Dolomite Required', kn: 'ಕೃಷಿ ಸುಣ್ಣ / ಡೋಲೋಮೈಟ್ ಅಗತ್ಯವಿದೆ' },
      reason: {
        en: `Acidic soil (pH ${input.ph}) locks Phosphorus & Calcium. Apply 200–400 kg/ac lime 3 weeks before fertilizing.`,
        kn: `ಆಮ್ಲೀಯ ಮಣ್ಣು (pH ${input.ph}) ರಂಜಕ ಹೀರುವಿಕೆಯನ್ನು ತಡೆಯುತ್ತದೆ. ಗೊಬ್ಬರಕ್ಕೂ 3 ವಾರ ಮುನ್ನ ಸುಣ್ಣ ಹಾಕಿ.`,
      },
      suggestedSubcategory: 'soil_conditioners',
    });
  }
  if (input.ph > 8.5) {
    amendmentRecommendations.push({
      title: { en: 'Agricultural Gypsum + Chelated Zn/Fe EDTA', kn: 'ಕೃಷಿ ಜಿಪ್ಸಂ + ಕಿಲೇಟೆಡ್ Zn/Fe EDTA' },
      reason: {
        en: `Sodic/alkaline soil (pH ${input.ph}) locks Zinc & Iron. Apply Gypsum with leaching and switch foliar sprays to EDTA chelates.`,
        kn: `ಕ್ಷಾರ ಮಣ್ಣು (pH ${input.ph}) ಜಿಂಕ್ ಮತ್ತು ಕಬ್ಬಿಣವನ್ನು ತಡೆಯುತ್ತದೆ. ಜಿಪ್ಸಂ ಮತ್ತು ಕಿಲೇಟೆಡ್ EDTA ಸಿಂಪಡಣೆ ಬಳಸಿ.`,
      },
      suggestedSubcategory: 'micronutrients',
    });
  }
  if (input.ecDsM > 4.0) {
    alerts.push({
      en: `High Salinity Alert (EC ${input.ecDsM} dS/m > 4.0): Prioritize field drainage and freshwater leaching before basal fertilizers.`,
      kn: `ಹೆಚ್ಚಿನ ಲವಣಾಂಶ ಎಚ್ಚರಿಕೆ (EC ${input.ecDsM} dS/m > 4.0): ಗೊಬ್ಬರ ಹಾಕುವ ಮೊದಲು ಬಸಿಕಾಲುವೆ ಮೂಲಕ ನೀರು ಬಸಿದು ತೊಳೆಯಿರಿ.`,
    });
  }
  if (input.znPpm !== undefined && input.znPpm < 0.6) {
    amendmentRecommendations.push({
      title: { en: 'Zinc Correction Required (Zn < 0.6 ppm)', kn: 'ಜಿಂಕ್ ಪೋಷಕಾಂಶದ ಕೊರತೆ (Zn < 0.6 ppm)' },
      reason: {
        en: 'Apply Zinc Sulphate 10 kg/ac (separate from DAP) or Zn-EDTA foliar spray if pH > 7.5.',
        kn: 'ಡಿಎಪಿಯಿಂದ ಪ್ರತ್ಯೇಕವಾಗಿ ಎಕರೆಗೆ 10 ಕೆ.ಜಿ ಜಿಂಕ್ ಸಲ್ಫೇಟ್ ಅಥವಾ pH > 7.5 ಇದ್ದರೆ Zn-EDTA ಸಿಂಪಡಿಸಿ.',
      },
      suggestedSubcategory: 'micronutrients',
    });
  }
  if (input.sPpm !== undefined && input.sPpm < 10) {
    amendmentRecommendations.push({
      title: { en: 'Sulphur Deficiency Correction (S < 10 ppm)', kn: 'ಗಂಧಕದ ಕೊರತೆ ಸರಿಪಡಿಸಿ (S < 10 ppm)' },
      reason: {
        en: 'Prefer SSP (11% S) or Complex 20:20:0:13 or Ammonium Sulphate (23% S) instead of DAP.',
        kn: 'ಡಿಎಪಿ ಬದಲು ಎಸ್.ಎಸ್.ಪಿ (11% S) ಅಥವಾ 20:20:0:13 ಅಥವಾ ಅಮೋನಿಯಂ ಸಲ್ಫೇಟ್ ಬಳಸಿ.',
      },
      suggestedSubcategory: 'phosphatic',
    });
  }
  if (input.bPpm !== undefined && input.bPpm < 0.5) {
    amendmentRecommendations.push({
      title: { en: 'Boron Correction Required (B < 0.5 ppm)', kn: 'ಬೋರಾನ್ ಕೊರತೆ ಸರಿಪಡಿಸಿ (B < 0.5 ppm)' },
      reason: {
        en: 'Apply Boron 20% at 2–4 kg/ac soil or 1 g/L foliar spray (never mix with Calcium Nitrate).',
        kn: 'ಮಣ್ಣಿಗೆ 2–4 ಕೆ.ಜಿ/ಎಕರೆ ಬೋರಾನ್ 20% ಅಥವಾ 1 ಗ್ರಾಂ/ಲೀ ಸಿಂಪಡಿಸಿ.',
      },
      suggestedSubcategory: 'micronutrients',
    });
  }

  return { amendmentRecommendations, alerts };
}

/**
 * Pure zero-data Soil Health Card (SHC) calculator accepting full `CropProfile[]` or slim `CalculatorCropOption[]`.
 */
export function calculateShcWithCrops(
  input: ShcCalcInput,
  crops: readonly (CropProfile | CalculatorCropOption)[]
): ShcCalcOutput | CalcError {
  if (input.areaAcres <= 0 || input.ph < 2 || input.ph > 11 || input.ecDsM < 0) {
    return {
      ok: false,
      code: 'INVALID_SHC_INPUT',
      message: {
        en: 'Enter valid positive area, soil pH (2–11), and EC (dS/m >= 0).',
        kn: 'ಸರಿಯಾದ ವಿಸ್ತೀರ್ಣ, ಮಣ್ಣಿನ pH (2–11) ಮತ್ತು EC ನಮೂದಿಸಿ.',
      },
    };
  }

  const crop = crops.find((c) => c.id === input.cropId) ?? crops[0];
  if (!crop) {
    return {
      ok: false,
      code: 'UNKNOWN_CROP',
      message: { en: 'No crop data available for SHC calculation.', kn: 'ಬೆಳೆ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.' },
    };
  }

  let nRating: ShcRating = input.nRating ?? 'MEDIUM';
  let pRating: ShcRating = input.pRating ?? 'MEDIUM';
  let kRating: ShcRating = input.kRating ?? 'MEDIUM';
  let p2o5KgHaConverted: number | undefined;
  let k2oKgHaConverted: number | undefined;

  if (input.mode === 'LAB_NUMERIC') {
    if (input.nKgHa !== undefined) nRating = rateN(input.nKgHa);
    if (input.pValueKgHa !== undefined) {
      p2o5KgHaConverted = ROUND2(input.pUnit === 'P' ? input.pValueKgHa * 2.29 : input.pValueKgHa);
      pRating = rateP2O5(p2o5KgHaConverted);
    }
    if (input.kValueKgHa !== undefined) {
      k2oKgHaConverted = ROUND2(input.kUnit === 'K' ? input.kValueKgHa * 1.2 : input.kValueKgHa);
      kRating = rateK2O(k2oKgHaConverted);
    }
  }

  const step = input.standard === 'NATIONAL_30' ? 0.3 : 0.25;
  const mult = (r: ShcRating): number => (r === 'LOW' ? 1 + step : r === 'HIGH' ? 1 - step : 1);
  const rdf = getCropRdf(crop, false);

  const adjN = ROUND2(rdf.n * mult(nRating));
  const adjP = ROUND2(rdf.p2o5 * mult(pRating));
  const adjK = ROUND2(rdf.k2o * mult(kRating));
  const { amendmentRecommendations, alerts } = buildShcAmendmentsAndAlerts(input);

  return {
    ok: true,
    nRating,
    pRating,
    kRating,
    p2o5KgHaConverted,
    k2oKgHaConverted,
    adjustedPerAcre: { n: adjN, p2o5: adjP, k2o: adjK },
    totalForArea: {
      n: ROUND2(adjN * input.areaAcres),
      p2o5: ROUND2(adjP * input.areaAcres),
      k2o: ROUND2(adjK * input.areaAcres),
    },
    amendmentRecommendations,
    alerts,
  };
}
