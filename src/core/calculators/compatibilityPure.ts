import type {
  CalcError,
  CalculatorCompatibilityOption,
  CompatibilityCheckInput,
  CompatibilityCheckResult,
  CompatibilityChemClass,
  CompatibilitySeverity,
  FormulationCode,
  LocalizedText,
} from '../../contracts';

export const STANDARD_WALES_MIXING_ORDER: readonly LocalizedText[] = [
  {
    en: '1. WP / WG / WDG / SP / SG powders & granules (make smooth slurry in bucket first)',
    kn: '1. WP / WG / WDG / SP / SG ಪುಡಿ ಮತ್ತು ಕಾಳುಗಳು (ಮೊದಲು ಸಣ್ಣ ಬಕೆಟ್‌ನಲ್ಲಿ ಪೇಸ್ಟ್ ಮಾಡಿ)',
  },
  {
    en: '2. SC / ZC / FS suspension concentrates (shake bottle well, stir continuously)',
    kn: '2. SC / ZC / FS ದ್ರಾವಣಗಳು (ಬಾಟಲಿ ಚೆನ್ನಾಗಿ ಅಲ್ಲಾಡಿಸಿ)',
  },
  {
    en: '3. EC / OD emulsifiable concentrates (emulsify slowly into agitated tank)',
    kn: '3. EC / OD ಎಣ್ಣೆ ಆಧಾರಿತ ದ್ರಾವಣಗಳು',
  },
  {
    en: '4. SL / WSF / LIQUID soluble liquids & water-soluble nutrients',
    kn: '4. SL / WSF / LIQUID ಕರಗುವ ದ್ರಾವಣಗಳು ಮತ್ತು ಪೋಷಕಾಂಶಗಳು',
  },
  {
    en: '5. Non-ionic Adjuvant / Sticker last, then top up tank to 100% water',
    kn: '5. ಕೊನೆಯಲ್ಲಿ ಅಡ್ಜುವೆಂಟ್ / ಸ್ಟಿಕ್ಕರ್ ಸೇರಿಸಿ ಟ್ಯಾಂಕ್ ಪೂರ್ಣ ತುಂಬಿಸಿ',
  },
];

const CHEM_CLASS_LABELS: Record<CompatibilityChemClass, LocalizedText> = {
  DAP: { en: 'DAP (18:46:0)', kn: 'ಡಿ.ಎ.ಪಿ (18:46:0)' },
  ZINC_SULPHATE: { en: 'Zinc Sulphate (ZnSO₄)', kn: 'ಜಿಂಕ್ ಸಲ್ಫೇಟ್' },
  ZINC_EDTA: { en: 'Chelated Zn-EDTA', kn: 'ಕಿಲೇಟೆಡ್ Zn-EDTA' },
  CALCIUM_NITRATE: { en: 'Calcium Nitrate', kn: 'ಕ್ಯಾಲ್ಸಿಯಂ ನೈಟ್ರೇಟ್' },
  PHOSPHATE_WSF: { en: 'Phosphate WSF / Complex (19:19:19, 12:61:0, 0:52:34, SSP)', kn: 'ರಂಜಕ WSF / ಸಂಯುಕ್ತ ಗೊಬ್ಬರ' },
  SULPHATE_FERTILIZER: { en: 'Sulphate Fertilizer (SOP / MgSO₄ / Gypsum / AS)', kn: 'ಸಲ್ಫೇಟ್ ಗೊಬ್ಬರ' },
  COPPER: { en: 'Copper Fungicide (COC / Bordeaux)', kn: 'ತಾಮ್ರದ ಶಿಲೀಂಧ್ರನಾಶಕ' },
  SULPHUR: { en: 'Wettable / Bentonite Sulphur', kn: 'ಗಂಧಕ (Sulphur)' },
  BORON: { en: 'Boron 20% (Solubor)', kn: 'ಬೋರಾನ್ 20%' },
  ALKALINE_LIME_BORDEAUX: { en: 'Alkaline Lime / Dolomite / Bordeaux', kn: 'ಕೃಷಿ ಸುಣ್ಣ / ಬೋರ್ಡೋ' },
  BIO_INOCULANT: { en: 'Bio-Inoculant / Biopesticide (Trichoderma / PSB / Beauveria)', kn: 'ಜೈವಿಕ ಗೊಬ್ಬರ / ಜೈವಿಕ ನಾಶಕ' },
  CHEMICAL_FUNGICIDE_BACTERICIDE: { en: 'Chemical Fungicide / Bactericide', kn: 'ರಾಸಾಯನಿಕ ಶಿಲೀಂಧ್ರನಾಶಕ' },
  HERBICIDE: { en: 'Herbicide', kn: 'ಕಳೆನಾಶಕ' },
  UREA: { en: 'Urea / Nano Urea', kn: 'ಯೂರಿಯಾ / ನ್ಯಾನೋ ಯೂರಿಯಾ' },
  POTASH_MOP: { en: 'MOP (0:0:60)', kn: 'ಎಂ.ಒ.ಪಿ ಪೊಟ್ಯಾಶ್' },
  INSECTICIDE: { en: 'Insecticide / Acaricide', kn: 'ಕೀಟ / ನುಸಿ ನಾಶಕ' },
  ADJUVANT: { en: 'Non-Ionic Sticker / Adjuvant', kn: 'ಸ್ಟಿಕ್ಕರ್ / ಅಡ್ಜುವೆಂಟ್' },
};

const PHOSPHATE_TOKENS = [
  '19-19-19',
  '12-61-0',
  '0-52-34',
  '12-32-16',
  '10-26-26',
  '17-17-17',
  '20-20-0-13',
  'ssp',
];

const SULPHATE_TOKENS = [
  'sop',
  '0-0-50',
  'mgso4',
  'magnesium-sulphate',
  'gypsum',
  'ammonium-sulphate',
];

const BIO_TOKENS = [
  'trichoderma',
  'pseudomonas',
  'beauveria',
  'metarhizium',
  'azospirillum',
  'rhizobium',
  'psb',
  'hanpv',
  'paecilomyces',
];

function classifyFertilizerOrConditioner(
  key: string,
  sub: CalculatorCompatibilityOption['subcategory']
): CompatibilityChemClass {
  if (key.includes('edta')) return 'ZINC_EDTA';
  if (key.includes('zinc-sulphate') || key.includes('znso4')) return 'ZINC_SULPHATE';
  if (key.includes('calcium-nitrate')) return 'CALCIUM_NITRATE';
  if (key.includes('nano-dap') || (key.includes('dap') && key.includes('18-46-0'))) return 'DAP';
  if (key.includes('boron')) return 'BORON';
  if (key.includes('lime') || key.includes('dolomite') || key.includes('bordeaux')) return 'ALKALINE_LIME_BORDEAUX';
  if (key.includes('urea')) return 'UREA';
  if (key.includes('mop') || key.includes('0-0-60')) return 'POTASH_MOP';
  if (PHOSPHATE_TOKENS.some((t) => key.includes(t))) return 'PHOSPHATE_WSF';
  if (SULPHATE_TOKENS.some((t) => key.includes(t))) return 'SULPHATE_FERTILIZER';
  if (sub === 'biofertilizers') return 'BIO_INOCULANT';
  return 'ADJUVANT';
}

function classifyProduct(item: CalculatorCompatibilityOption): CompatibilityChemClass {
  const key = `${item.id} ${item.activeKey} ${item.nutrientGrade ?? ''}`.toLowerCase();
  if (key.includes('copper')) return 'COPPER';
  if (key.includes('wettable-sulphur') || (item.subcategory === 'acaricides' && key.includes('sulphur'))) {
    return 'SULPHUR';
  }
  if (
    item.subcategory === 'biofertilizers' ||
    item.subcategory === 'biopesticides' ||
    item.subcategory === 'nematicides' ||
    BIO_TOKENS.some((t) => key.includes(t))
  ) {
    return 'BIO_INOCULANT';
  }
  if (item.subcategory === 'herbicides') return 'HERBICIDE';
  if (item.subcategory === 'fungicides') return 'CHEMICAL_FUNGICIDE_BACTERICIDE';
  if (item.subcategory === 'insecticides' || item.subcategory === 'acaricides') return 'INSECTICIDE';
  return classifyFertilizerOrConditioner(key, item.subcategory);
}

function getWalesBucket(code?: FormulationCode, chemClass?: CompatibilityChemClass): number {
  if (chemClass === 'ADJUVANT') return 5;
  if (code === 'WP' || code === 'WG' || code === 'WDG' || code === 'SP' || code === 'SG') return 1;
  if (code === 'SC' || code === 'ZC' || code === 'FS') return 2;
  if (code === 'EC' || code === 'OD') return 3;
  return 4;
}

interface CompatibilityRule {
  readonly severity: 'INCOMPATIBLE' | 'CAUTION';
  readonly matches: (
    classes: ReadonlySet<CompatibilityChemClass>,
    counts: Map<CompatibilityChemClass, number>
  ) => boolean;
  readonly warning: LocalizedText;
}

const COMPATIBILITY_RULES: readonly CompatibilityRule[] = [
  {
    severity: 'INCOMPATIBLE',
    matches: (s) => (s.has('DAP') || s.has('PHOSPHATE_WSF')) && s.has('ZINC_SULPHATE'),
    warning: {
      en: 'INCOMPATIBLE: DAP / Phosphate fertilizers react with Zinc Sulphate to form insoluble Zinc Phosphate. Apply 5–7 days separately or use Chelated Zn-EDTA.',
      kn: 'ಬೆರೆಸಬೇಡಿ: ಡಿಎಪಿ / ರಂಜಕ ಗೊಬ್ಬರವನ್ನು ಜಿಂಕ್ ಸಲ್ಫೇಟ್ ಜೊತೆ ಬೆರೆಸಿದರೆ ಗಟ್ಟಿಯಾಗುತ್ತದೆ. 5–7 ದಿನ ಅಂತರದಲ್ಲಿ ಹಾಕಿ ಅಥವಾ Zn-EDTA ಬಳಸಿ.',
    },
  },
  {
    severity: 'INCOMPATIBLE',
    matches: (s) =>
      s.has('CALCIUM_NITRATE') &&
      (s.has('PHOSPHATE_WSF') || s.has('DAP') || s.has('SULPHATE_FERTILIZER') || s.has('ZINC_SULPHATE')),
    warning: {
      en: 'INCOMPATIBLE: Calcium Nitrate precipitates with Phosphates (19:19:19, 12:61:0, 0:52:34, DAP) and Sulphates (SOP, MgSO₄, ZnSO₄), clogging drip emitters. Run in separate Tank A / Tank B or on separate days.',
      kn: 'ಬೆರೆಸಬೇಡಿ: ಕ್ಯಾಲ್ಸಿಯಂ ನೈಟ್ರೇಟ್ ಅನ್ನು ರಂಜಕ ಅಥವಾ ಸಲ್ಫೇಟ್ ಗೊಬ್ಬರಗಳೊಂದಿಗೆ ಬೆರೆಸಿದರೆ ಡ್ರಿಪ್ ಕಟ್ಟಿಕೊಳ್ಳುತ್ತದೆ. ಪ್ರತ್ಯೇಕ ಟ್ಯಾಂಕ್-A / ಟ್ಯಾಂಕ್-B ನಲ್ಲಿ ನೀಡಿ.',
    },
  },
  {
    severity: 'INCOMPATIBLE',
    matches: (s) => s.has('COPPER') && s.has('SULPHUR'),
    warning: {
      en: 'INCOMPATIBLE: Copper fungicides mixed with Wettable Sulphur form phytotoxic copper sulphide and scorch foliage. Keep a 7–10 day gap.',
      kn: 'ಬೆರೆಸಬೇಡಿ: ತಾಮ್ರದ ಔಷಧಿ ಮತ್ತು ಗಂಧಕ ಬೆರೆಸಿದರೆ ಎಲೆ ಸುಡುತ್ತದೆ. 7–10 ದಿನ ಅಂತರ ಇಡಿ.',
    },
  },
  {
    severity: 'INCOMPATIBLE',
    matches: (s) => s.has('BORON') && (s.has('ALKALINE_LIME_BORDEAUX') || s.has('CALCIUM_NITRATE')),
    warning: {
      en: 'INCOMPATIBLE: Boron precipitates with Calcium Nitrate and alkaline Lime/Bordeaux. Apply separately.',
      kn: 'ಬೆರೆಸಬೇಡಿ: ಬೋರಾನ್ ಅನ್ನು ಕ್ಯಾಲ್ಸಿಯಂ ನೈಟ್ರೇಟ್ ಅಥವಾ ಸುಣ್ಣ/ಬೋರ್ಡೋ ಜೊತೆ ಬೆರೆಸಬೇಡಿ.',
    },
  },
  {
    severity: 'INCOMPATIBLE',
    matches: (s) =>
      s.has('ALKALINE_LIME_BORDEAUX') &&
      (s.has('UREA') ||
        s.has('SULPHATE_FERTILIZER') ||
        s.has('INSECTICIDE') ||
        s.has('CHEMICAL_FUNGICIDE_BACTERICIDE')),
    warning: {
      en: 'INCOMPATIBLE: Alkaline Lime/Bordeaux triggers ammonia loss from Urea/Ammonium Sulphate and alkaline hydrolysis of pesticides.',
      kn: 'ಬೆರೆಸಬೇಡಿ: ಸುಣ್ಣ/ಬೋರ್ಡೋ ದ್ರಾವಣವು ಯೂರಿಯಾ ಮತ್ತು ಕೀಟನಾಶಕಗಳ ಶಕ್ತಿಯನ್ನು ನಾಶಪಡಿಸುತ್ತದೆ.',
    },
  },
  {
    severity: 'INCOMPATIBLE',
    matches: (s) =>
      s.has('BIO_INOCULANT') &&
      (s.has('CHEMICAL_FUNGICIDE_BACTERICIDE') || s.has('COPPER') || s.has('ALKALINE_LIME_BORDEAUX')),
    warning: {
      en: 'INCOMPATIBLE: Chemical fungicides / Copper kill live beneficial microbes (Trichoderma, Pseudomonas, PSB, Rhizobium). Keep a 5–7 day separation.',
      kn: 'ಬೆರೆಸಬೇಡಿ: ರಾಸಾಯನಿಕ ಶಿಲೀಂಧ್ರನಾಶಕ/ತಾಮ್ರವು ಜೈವಿಕ ಸೂಕ್ಷ್ಮಜೀವಿಗಳನ್ನು (ಟ್ರೈಕೋಡರ್ಮಾ/ರೈಜೋಬಿಯಂ) ಕೊಲ್ಲುತ್ತದೆ. 5–7 ದಿನ ಅಂತರ ಇಡಿ.',
    },
  },
  {
    severity: 'INCOMPATIBLE',
    matches: (s) =>
      s.has('HERBICIDE') &&
      (s.has('INSECTICIDE') ||
        s.has('CHEMICAL_FUNGICIDE_BACTERICIDE') ||
        s.has('COPPER') ||
        s.has('PHOSPHATE_WSF') ||
        s.has('UREA')),
    warning: {
      en: 'INCOMPATIBLE: Use a dedicated herbicide tank ONLY — never tank-mix herbicides with insecticides, fungicides, or foliar fertilizers.',
      kn: 'ಬೆರೆಸಬೇಡಿ: ಕಳೆನಾಶಕವನ್ನು ಪ್ರತ್ಯೇಕ ಟ್ಯಾಂಕ್‌ನಲ್ಲಿ ಮಾತ್ರ ಸಿಂಪಡಿಸಿ — ಇತರ ಔಷಧಿ/ಗೊಬ್ಬರಗಳೊಂದಿಗೆ ಬೆರೆಸಬೇಡಿ.',
    },
  },
  {
    severity: 'CAUTION',
    matches: (_s, counts) => (counts.get('INSECTICIDE') ?? 0) >= 2,
    warning: {
      en: 'CAUTION: Avoid mixing 2+ synthetic insecticides in one tank — increases pest resistance and phytotoxicity risk. Rotate IRAC groups instead.',
      kn: 'ಎಚ್ಚರಿಕೆ: ಎರಡು ಕೀಟನಾಶಕಗಳನ್ನು ಒಟ್ಟಿಗೆ ಬೆರೆಸಬೇಡಿ — ಕೀಟ ಪ್ರತಿರೋಧ ಮತ್ತು ಎಲೆ ಸುಡುವ ಅಪಾಯವಿದೆ.',
    },
  },
];

function evaluateEnvironmentCautions(
  input: CompatibilityCheckInput,
  items: CompatibilityCheckResult['resolvedItems'],
  classSet: ReadonlySet<CompatibilityChemClass>,
  warnings: LocalizedText[],
  severity: CompatibilitySeverity
): CompatibilitySeverity {
  let next = severity;
  if (input.waterPh !== undefined && input.waterPh > 7.5) {
    if (classSet.has('BORON') || classSet.has('INSECTICIDE') || classSet.has('CHEMICAL_FUNGICIDE_BACTERICIDE')) {
      warnings.push({
        en: `CAUTION: Alkaline spray water (pH ${input.waterPh} > 7.5) causes pesticide hydrolysis / Boron precipitation. Use clean neutral-pH water.`,
        kn: `ಎಚ್ಚರಿಕೆ: ಕ್ಷಾರ ನೀರು (pH ${input.waterPh} > 7.5) ಔಷಧಿಯ ಶಕ್ತಿ ಕಡಿಮೆ ಮಾಡುತ್ತದೆ. ಶುದ್ಧ ತಟಸ್ಥ ನೀರು ಬಳಸಿ.`,
      });
      if (next === 'OK') next = 'CAUTION';
    }
  }
  const hasEcOrSulphur =
    classSet.has('SULPHUR') || items.some((i) => i.formulationCode === 'EC');
  if (input.ambientTempC !== undefined && input.ambientTempC > 32 && hasEcOrSulphur) {
    warnings.push({
      en: `CAUTION: High spray temperature (${input.ambientTempC}°C > 32°C) with Sulphur / EC formulation risks leaf scorch. Spray in cool morning or evening.`,
      kn: `ಎಚ್ಚರಿಕೆ: 32°C ಗಿಂತ ಹೆಚ್ಚು ಬಿಸಿಲಿನಲ್ಲಿ ಗಂಧಕ ಅಥವಾ EC ಸಿಂಪಡಿಸಿದರೆ ಎಲೆ ಸುಡಬಹುದು. ಬೆಳಗ್ಗೆ ಅಥವಾ ಸಂಜೆ ಸಿಂಪಡಿಸಿ.`,
    });
    if (next === 'OK') next = 'CAUTION';
  }
  return next;
}

/** Pure zero-data tank-mix & FCO/CIBRC compatibility checker with 5-step WALES mixing sequence. */
export function checkTankMixCompatibilityWithCatalog(
  input: CompatibilityCheckInput,
  catalog: readonly CalculatorCompatibilityOption[] = []
): CompatibilityCheckResult | CalcError {
  const rawItems: {
    id: string;
    label: LocalizedText;
    formulationCode?: FormulationCode;
    chemClass: CompatibilityChemClass;
  }[] = [];

  for (const pid of input.productIds ?? []) {
    const match = catalog.find((c) => c.id === pid);
    if (!match) continue;
    rawItems.push({
      id: match.id,
      label: match.name,
      formulationCode: match.formulationCode,
      chemClass: classifyProduct(match),
    });
  }
  for (const cls of input.classes ?? []) {
    rawItems.push({
      id: `class-${cls.toLowerCase()}`,
      label: CHEM_CLASS_LABELS[cls],
      chemClass: cls,
    });
  }

  if (rawItems.length < 2) {
    return {
      ok: false,
      code: 'INSUFFICIENT_INPUTS',
      message: {
        en: 'Select at least 2 products or input classes to check tank-mix compatibility.',
        kn: 'ಬೆರೆಸುವಿಕೆ ಪರಿಶೀಲಿಸಲು ಕನಿಷ್ಠ 2 ಉತ್ಪನ್ನಗಳು ಅಥವಾ ವರ್ಗಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
      },
    };
  }

  const classSet = new Set<CompatibilityChemClass>();
  const classCounts = new Map<CompatibilityChemClass, number>();
  for (const item of rawItems) {
    classSet.add(item.chemClass);
    classCounts.set(item.chemClass, (classCounts.get(item.chemClass) ?? 0) + 1);
  }

  const warnings: LocalizedText[] = [];
  let severity: CompatibilitySeverity = 'OK';

  for (const rule of COMPATIBILITY_RULES) {
    if (!rule.matches(classSet, classCounts)) continue;
    warnings.push(rule.warning);
    if (rule.severity === 'INCOMPATIBLE') {
      severity = 'INCOMPATIBLE';
    } else if (severity === 'OK') {
      severity = 'CAUTION';
    }
  }

  const sortedItems = [...rawItems].sort(
    (a, b) => getWalesBucket(a.formulationCode, a.chemClass) - getWalesBucket(b.formulationCode, b.chemClass)
  );

  severity = evaluateEnvironmentCautions(input, sortedItems, classSet, warnings, severity);

  if (severity === 'OK') {
    warnings.push({
      en: 'No known FCO/CIB&RC chemical conflict detected. Always run a small 1 L jar test for 15 minutes before filling the full tank.',
      kn: 'ಯಾವುದೇ ರಾಸಾಯನಿಕ ವಿರೋಧ ಕಂಡುಬಂದಿಲ್ಲ. ಪೂರ್ಣ ಟ್ಯಾಂಕ್ ತುಂಬಿಸುವ ಮೊದಲು 1 ಲೀ ಬಾಟಲಿಯಲ್ಲಿ 15 ನಿಮಿಷ ಪರೀಕ್ಷೆ ಮಾಡಿ.',
    });
  }

  return {
    ok: true,
    compatible: severity !== 'INCOMPATIBLE',
    severity,
    warnings,
    mixingOrder: STANDARD_WALES_MIXING_ORDER,
    resolvedItems: sortedItems,
  };
}
