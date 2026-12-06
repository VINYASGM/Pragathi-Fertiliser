import type { LocalizedText, ProductRecord, SubcategoryId } from '../contracts';

/**
 * Nationally banned or phased-out pesticide actives (Insecticides Act 1968,
 * S.O. 4294(E) Oct 2023, S.O. 5234(E) Sep 2026, and legacy Gazette bans).
 */
export const NATIONAL_BANNED_ACTIVES: readonly string[] = [
  // Existing 23 preserved verbatim
  'paraquat',
  'dicofol',
  'dinocap',
  'methomyl',
  'monocrotophos',
  'endosulfan',
  'phorate',
  'triazophos',
  'phosphamidon',
  'tridemorph',
  'benomyl',
  'carbaryl',
  'diazinon',
  'fenitrothion',
  'fenthion',
  'linuron',
  'methyl parathion',
  'sodium cyanide',
  'thiometon',
  'trichlorfon',
  'chlorfenvinphos',
  'alachlor',
  'aldicarb',
  // Additional 30+ GoI CIB&RC banned/phased-out molecules
  'aldrin',
  'benzene hexachloride',
  'calcium cyanide',
  'captafol',
  'chlordane',
  'chlorobenzilate',
  'copper acetoarsenite',
  'dibromochloropropane',
  'dieldrin',
  'edifenphos',
  'ethyl mercury chloride',
  'ethyl parathion',
  'fenarimol',
  'ferbam',
  'formothion',
  'heptachlor',
  'iprobenfos',
  'lindane',
  'maleic hydrazide',
  'menazon',
  'methoxy ethyl mercury chloride',
  'metoxuron',
  'nicotine sulfate',
  'nicotine sulphate',
  'nitrofen',
  'parathion',
  'pentachloronitrobenzene',
  'pentachlorophenol',
  'phenyl mercury acetate',
  'simazine',
  'sodium methane arsonate',
  'tetradifon',
  'toxaphene',
  'trichloroacetic acid',
];

const GREENWASH_EN_REGEX = /\b(safe|non-poisonous|non-injurious|harmless)\b/i;
const GREENWASH_KN_REGEX =
  /(?:^|[\s.,;:()'"“”‘’\-])(ಸುರಕ್ಷಿತ(?:ವಾಗಿದೆ|ವಾದ|ವಲ್ಲದ)?|ವಿಷರಹಿತ|ನಿರಪಾಯಕಾರಿ|ಹಾನಿರಹಿತ|ಹಾನಿಕಾರಕವಲ್ಲ)/u;
const DDT_REGEX = /\bddt\b/i;

const FCO_GRADE_REQUIRED_SUBCATEGORIES: ReadonlySet<SubcategoryId> = new Set([
  'nitrogenous',
  'phosphatic',
  'potassic',
  'complex_fertilizers',
  'water_soluble',
]);

interface BuiltinRestriction {
  readonly excludedCrops?: readonly string[];
  readonly bannedStates?: readonly string[];
}

const BUILTIN_ACTIVE_RESTRICTIONS: Record<string, BuiltinRestriction> = {
  dimethoate: {
    excludedCrops: [
      'tomato',
      'chilli',
      'onion',
      'banana',
      'guava',
      'grape',
      'grapes',
      'cucumber',
      'carrot',
      'radish',
      'cabbage',
      'cauliflower',
      'brinjal',
      'okra',
      'watermelon',
      'pomegranate',
      'papaya',
      'mango',
      'apple',
    ],
  },
  mancozeb: {
    excludedCrops: ['guava', 'jowar', 'tapioca'],
  },
  malathion: {
    excludedCrops: ['sorghum', 'jowar', 'pea', 'peas', 'soybean', 'soyabean'],
  },
  chlorpyrifos: {
    excludedCrops: ['ber', 'citrus', 'tobacco', 'coffee'],
  },
  glyphosate: {
    bannedStates: ['KL', 'TS', 'TG'],
  },
};

export interface ComplianceCheckResult {
  readonly valid: boolean;
  readonly violations: readonly string[];
}

/** Checks whether an active ingredient string matches any nationally banned molecule. */
export function isBannedActive(activeIngredientText: string): boolean {
  const lower = activeIngredientText.toLowerCase();
  if (DDT_REGEX.test(lower)) return true;
  return NATIONAL_BANNED_ACTIVES.some((banned) => lower.includes(banned));
}

function collectBilingualText(product: ProductRecord): { en: string; kn: string } {
  const localizedPairs: (LocalizedText | undefined)[] = [
    product.name,
    product.activeIngredients,
    product.applicationMethod,
    product.dosageInstructions,
    product.safetyPrecautions,
    product.formulation.mixingCue,
    product.antidoteNote,
    product.regulatoryWatchNote,
    ...product.incompatibilityAlerts,
  ];
  const enParts: string[] = [];
  const knParts: string[] = [];
  for (const pair of localizedPairs) {
    if (!pair) continue;
    if (pair.en) enParts.push(pair.en);
    if (pair.kn) knParts.push(pair.kn);
  }
  return { en: enParts.join(' '), kn: knParts.join(' ') };
}

function scanGreenwashViolations(product: ProductRecord, violations: string[]): void {
  const { en, kn } = collectBilingualText(product);
  if (GREENWASH_EN_REGEX.test(en) || GREENWASH_KN_REGEX.test(kn)) {
    violations.push(
      'Rule 19(8) violation: Prohibited safety claim ("safe", "non-poisonous", "harmless" / ಸುರಕ್ಷಿತ, ವಿಷರಹಿತ) on CIB&RC product.'
    );
  }
}

function validateCibrcProduct(product: ProductRecord, violations: string[]): void {
  if (!product.cibrcRegNo?.trim()) {
    violations.push('CIB&RC registration number is required for crop protection products.');
  }
  if (product.toxicityCategory === 'NONE') {
    violations.push('CIB&RC product must declare a valid toxicity diamond category.');
  }
  if (!product.antidoteNote?.en.trim() || !product.antidoteNote?.kn.trim()) {
    violations.push('CIB&RC product requires bilingual (EN/KN) antidote note.');
  }
  scanGreenwashViolations(product, violations);

  const activeText = `${product.activeKey} ${product.activeIngredients.en}`.toLowerCase();
  if (activeText.includes('glyphosate')) {
    const watch = product.regulatoryWatchNote?.en.toLowerCase() ?? '';
    if (!watch.includes('pco') && !watch.includes('pest control operator')) {
      violations.push('Glyphosate product requires regulatoryWatchNote specifying PCO-only restriction.');
    }
  }
}

function validateFcoProduct(product: ProductRecord, violations: string[]): void {
  if (FCO_GRADE_REQUIRED_SUBCATEGORIES.has(product.subcategory) && !product.nutrientGrade?.trim()) {
    violations.push(`FCO ${product.subcategory} product requires statutory nutrientGrade.`);
  }
  const isUrea46 =
    product.activeKey.toLowerCase().includes('urea-46') || product.nutrientGrade === '46-0-0';
  if (!isUrea46) return;

  for (const variant of product.packVariants) {
    if (variant.netUnit === 'kg' && variant.netQty === 45 && variant.indicativePriceInr > 266.5) {
      violations.push(
        `SKU ${variant.skuId}: 45 kg Urea exceeds statutory ceiling ₹266.50.`
      );
    }
  }
}

function validateSeedsActProduct(product: ProductRecord, violations: string[]): void {
  const meta = product.seedMeta;
  if (!meta) {
    violations.push('Seeds Act 1966 product requires seedMeta (tagColor, germination, purity, validity).');
    return;
  }
  if (meta.minGerminationPct <= 0 || meta.minGerminationPct > 100) {
    violations.push('Seed minGerminationPct must be within (0, 100].');
  }
  if (meta.physicalPurityPct <= 0 || meta.physicalPurityPct > 100) {
    violations.push('Seed physicalPurityPct must be within (0, 100].');
  }
  if (meta.validityMonths <= 0) {
    violations.push('Seed validityMonths must be greater than 0.');
  }
  validateBtCottonCaps(product, violations);
}

function validateBtCottonCaps(product: ProductRecord, violations: string[]): void {
  const isBt = Boolean(product.seedMeta?.isBtCotton || product.activeKey.toLowerCase().includes('bt-cotton'));
  if (!isBt) return;

  const descriptor = `${product.name.en} ${product.activeIngredients.en} ${product.activeKey}`.toLowerCase();
  const isBg1 = (descriptor.includes('bg-i') || descriptor.includes('bg1')) && !descriptor.includes('bg-ii') && !descriptor.includes('bg2');
  const cap = isBg1 ? 635 : 901;

  for (const variant of product.packVariants) {
    if (variant.indicativePriceInr > cap) {
      violations.push(
        `SKU ${variant.skuId}: Bt Cotton packet price ₹${variant.indicativePriceInr} exceeds statutory ceiling ₹${cap}.`
      );
    }
  }
}

function validatePackVariantPricing(product: ProductRecord, violations: string[]): void {
  if (product.packVariants.length === 0) {
    violations.push(`Product ${product.id} must define at least one pack variant.`);
    return;
  }
  for (const variant of product.packVariants) {
    if (variant.indicativePriceInr > variant.printedMrpInr) {
      violations.push(
        `SKU ${variant.skuId}: Indicative price ₹${variant.indicativePriceInr} exceeds printed MRP ₹${variant.printedMrpInr}.`
      );
    }
    if (variant.statutoryCeilingInr !== undefined && variant.indicativePriceInr > variant.statutoryCeilingInr) {
      violations.push(
        `SKU ${variant.skuId}: Indicative price ₹${variant.indicativePriceInr} exceeds statutory ceiling ₹${variant.statutoryCeilingInr}.`
      );
    }
  }
}

const FRAMEWORK_VALIDATORS: Partial<
  Record<ProductRecord['framework'], (product: ProductRecord, violations: string[]) => void>
> = {
  CIBRC: validateCibrcProduct,
  FCO: validateFcoProduct,
  SEEDS_ACT: validateSeedsActProduct,
};

/** Validates a product record against CIB&RC, FCO 1985, and Seeds Act 1966 invariants. */
export function validateProductCompliance(product: ProductRecord): ComplianceCheckResult {
  const violations: string[] = [];

  if (isBannedActive(product.activeIngredients.en) || isBannedActive(product.activeKey)) {
    violations.push(`Banned active ingredient detected: ${product.activeIngredients.en}`);
  }

  const frameworkValidator = FRAMEWORK_VALIDATORS[product.framework];
  if (frameworkValidator) {
    frameworkValidator(product, violations);
  }

  validatePackVariantPricing(product, violations);

  return { valid: violations.length === 0, violations };
}

function matchesBuiltinRestriction(
  activeText: string,
  normCrop: string,
  normState: string
): boolean {
  for (const [molecule, rule] of Object.entries(BUILTIN_ACTIVE_RESTRICTIONS)) {
    if (!activeText.includes(molecule)) continue;
    if (rule.bannedStates?.includes(normState)) return true;
    if (rule.excludedCrops?.includes(normCrop)) return true;
  }
  return false;
}

/** Checks whether a crop and state are permitted on a product's label and exclusion list. */
export function isCropAllowedForProduct(
  product: ProductRecord,
  cropId: string,
  stateCode = 'KA'
): boolean {
  const normState = stateCode.trim().toUpperCase();
  const normCrop = cropId.trim().toLowerCase();

  if (product.bannedStateCodes?.some((s) => s.trim().toUpperCase() === normState)) {
    return false;
  }
  if (product.excludedCropIds?.some((c) => c.trim().toLowerCase() === normCrop)) {
    return false;
  }

  const activeText = `${product.activeKey} ${product.activeIngredients.en} ${product.id}`.toLowerCase();
  return !matchesBuiltinRestriction(activeText, normCrop, normState);
}

/** Filters a list of products down to compliant, non-banned entries. */
export function filterCompliantProducts(products: readonly ProductRecord[]): ProductRecord[] {
  return products.filter((p) => validateProductCompliance(p).valid);
}
