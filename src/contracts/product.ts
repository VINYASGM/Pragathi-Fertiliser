export type Locale = 'en' | 'kn';

export interface LocalizedText {
  readonly en: string;
  readonly kn: string;
}

export type DivisionId = 'fertilizers' | 'crop_protection' | 'other_products';

export type SubcategoryId =
  | 'nitrogenous'
  | 'phosphatic'
  | 'potassic'
  | 'complex_fertilizers'
  | 'micronutrients'
  | 'organic_fertilizers'
  | 'biofertilizers'
  | 'water_soluble'
  | 'insecticides'
  | 'fungicides'
  | 'herbicides'
  | 'nematicides'
  | 'acaricides'
  | 'biopesticides'
  | 'seeds'
  | 'pgr'
  | 'soil_conditioners'
  | 'accessories';

export type RegulatoryFramework = 'CIBRC' | 'FCO' | 'SEEDS_ACT' | 'NON_REGULATED';

export type ToxicityCategory = 'CAT_1_RED' | 'CAT_2_YELLOW' | 'CAT_3_BLUE' | 'CAT_4_GREEN' | 'NONE';

export type SeedTagColor = 'AZURE_BLUE' | 'OPAL_GREEN' | 'WHITE' | 'GOLDEN_YELLOW';

export type FormulationCode =
  | 'EC'
  | 'SC'
  | 'WP'
  | 'WG'
  | 'WDG'
  | 'SL'
  | 'SP'
  | 'SG'
  | 'GR'
  | 'ZC'
  | 'OD'
  | 'FS'
  | 'PRILLED'
  | 'GRANULAR'
  | 'WSF'
  | 'LIQUID'
  | 'SEED'
  | 'HARDWARE';

export interface FormulationGuide {
  readonly code: FormulationCode;
  readonly mixingCue: LocalizedText;
}

export interface LabelDosageRow {
  readonly cropId: string;
  readonly targetProblemId: string;
  readonly dosePerAcreMin: number;
  readonly dosePerAcreMax: number;
  readonly dosePerLiter?: number;
  readonly doseUnit: 'ml' | 'g' | 'kg' | 'L';
  readonly waterVolumePerAcreL: number;
  readonly phiDays?: number;
  readonly approvedStages: readonly string[];
}

export interface PackVariant {
  readonly skuId: string;
  readonly productId: string;
  readonly packLabel: string;
  readonly netQty: number;
  readonly netUnit: 'ml' | 'L' | 'g' | 'kg' | 'unit';
  readonly printedMrpInr: number;
  readonly indicativePriceInr: number;
  readonly statutoryCeilingInr?: number;
  readonly isHighVelocityPeak?: boolean;
}

export type PpeItem = 'GLOVES' | 'MASK' | 'GOGGLES' | 'FULL_SLEEVES' | 'BOOTS';

export interface SeedMetadata {
  readonly tagColor: SeedTagColor;
  readonly minGerminationPct: number;
  readonly physicalPurityPct: number;
  readonly validityMonths: number;
  readonly isBtCotton?: boolean;
}

export interface ProductRecord {
  readonly id: string;
  readonly slug: string;
  readonly name: LocalizedText;
  readonly brandId: string;
  readonly brandName: LocalizedText;
  readonly division: DivisionId;
  readonly subcategory: SubcategoryId;
  readonly activeIngredients: LocalizedText;
  readonly activeKey: string;
  readonly nutrientGrade?: string;
  readonly formulation: FormulationGuide;
  readonly framework: RegulatoryFramework;
  readonly cibrcRegNo?: string;
  readonly toxicityCategory: ToxicityCategory;
  readonly antidoteNote?: LocalizedText;
  readonly phiDays?: number;
  readonly fcoAadhaarIposRequired?: boolean;
  readonly fcoNbsSubsidized?: boolean;
  readonly seedMeta?: SeedMetadata;
  readonly recommendedCropIds: readonly string[];
  readonly targetProblemIds: readonly string[];
  readonly applicationMethod: LocalizedText;
  readonly dosageInstructions: LocalizedText;
  readonly labelDosages?: readonly LabelDosageRow[];
  readonly safetyPrecautions: LocalizedText;
  readonly incompatibilityAlerts: readonly LocalizedText[];
  readonly ppeRequired: readonly PpeItem[];
  readonly manufacturerInfo: LocalizedText;
  readonly kanglishAliases: readonly string[];
  readonly searchKeywords: readonly string[];
  readonly bannedStateCodes?: readonly string[];
  readonly excludedCropIds?: readonly string[];
  readonly regulatoryWatchNote?: LocalizedText;
  readonly sericultureWarning?: boolean;
  readonly isPopular?: boolean;
  readonly packVariants: readonly PackVariant[];
  readonly packImageSrc: string;
  readonly labelImageSrc?: string;
}

export interface SubcategoryMeta {
  readonly id: SubcategoryId;
  readonly division: DivisionId;
  readonly name: LocalizedText;
  readonly shortDesc: LocalizedText;
  readonly iconId: string;
}

export interface BrandRecord {
  readonly id: string;
  readonly name: LocalizedText;
  readonly authorizationType: string;
  readonly tagline: LocalizedText;
}
