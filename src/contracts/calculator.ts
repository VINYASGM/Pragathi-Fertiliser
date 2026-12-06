import type {
  FormulationCode,
  LabelDosageRow,
  LocalizedText,
  SubcategoryId,
  ToxicityCategory,
} from './product';

export type AreaUnit =
  | 'ACRE_GUNTA'
  | 'ACRE'
  | 'GUNTA'
  | 'CENT'
  | 'HECTARE'
  | 'ARE'
  | 'SQ_FT'
  | 'SQ_M'
  | 'SQ_YARD';

export interface LandAreaInput {
  readonly mode: 'RTC_COMPOUND' | 'SINGLE_UNIT';
  readonly acres?: number;
  readonly guntas?: number;
  readonly value?: number;
  readonly unit?: Exclude<AreaUnit, 'ACRE_GUNTA'>;
}

export interface LandConversionResult {
  readonly ok: true;
  readonly acres: number;
  readonly guntas: number;
  readonly cents: number;
  readonly hectares: number;
  readonly ares: number;
  readonly sqFt: number;
  readonly sqM: number;
  readonly sqYard: number;
  readonly compoundAcresPart: number;
  readonly compoundGuntasPart: number;
  readonly rtcPitfallNote: LocalizedText;
  readonly bighaWarning: LocalizedText;
}

export interface CalcError {
  readonly ok: false;
  readonly code: string;
  readonly message: LocalizedText;
}

export type PCarrierChoice = 'DAP_18_46_0' | 'SSP_0_16_0' | 'APS_20_20_0_13' | 'NPK_12_32_16' | 'NPK_10_26_26';

export type FarmingCondition = 'IRRIGATED' | 'RAINFED' | 'HYBRID' | 'DRIP';

export type ShcRating = 'LOW' | 'MEDIUM' | 'HIGH';

export interface FertilizerCalcInput {
  readonly cropId: string;
  readonly condition: FarmingCondition;
  readonly stageId: string; // 'FULL_SEASON' | stage id
  readonly areaAcres: number;
  readonly palmCount?: number;
  readonly palmAgeYears?: 1 | 2 | 3;
  readonly pCarrier: PCarrierChoice;
  readonly shcRatings?: {
    readonly n: ShcRating;
    readonly p: ShcRating;
    readonly k: ShcRating;
  };
  readonly shcStandard?: 'KARNATAKA_25' | 'NATIONAL_30';
}

export interface FertilizerLineResult {
  readonly skuSlug: string;
  readonly productLabel: LocalizedText;
  readonly bagWeightKg: number;
  readonly exactKg: number;
  readonly exactBags: number;
  readonly wholeBags: number;
  readonly leftoverKg: number;
  readonly indicativeBagMrpInr: number;
  readonly proRataCostInr: number;
  readonly wholeBagCostInr: number;
}

export interface FertilizerCalcOutput {
  readonly ok: true;
  readonly cropId: string;
  readonly stageId: string;
  readonly areaAcres: number;
  readonly targetNkg: number;
  readonly targetP2O5kg: number;
  readonly targetK2Okg: number;
  readonly lines: readonly FertilizerLineResult[];
  readonly totalProRataCostInr: number;
  readonly totalWholeBagCostInr: number;
  readonly bonusSulphurKg: number;
  readonly fymKgPerPalm?: number;
  readonly greenLeafKgPerPalm?: number;
  readonly alerts: readonly LocalizedText[];
  readonly splitTimetable: readonly {
    readonly stageLabel: LocalizedText;
    readonly timingNote: LocalizedText;
    readonly ureaKg: number;
    readonly pProductKg: number;
    readonly mopKg: number;
  }[];
}

export type PesticideMode = 'REGISTERED_SKU' | 'PHYSICAL_LABEL';

export interface PesticideCalcInput {
  readonly mode: PesticideMode;
  readonly productId?: string;
  readonly cropId?: string;
  readonly targetProblemId?: string;
  readonly labelDosePerAcre?: number;
  readonly labelDosePerLiter?: number;
  readonly doseUnit: 'ml' | 'g';
  readonly areaAcres: number;
  readonly tankCapacityL: number;
  readonly waterVolumePerAcreL: number;
}

export interface PackMixRecommendation {
  readonly packLabel: string;
  readonly netQty: number;
  readonly count: number;
  readonly unitPriceInr: number;
}

export interface PesticideCalcOutput {
  readonly ok: true;
  readonly dosePerLiter: number;
  readonly dosePerTank: number;
  readonly totalProductNeeded: number;
  readonly doseUnit: 'ml' | 'g';
  readonly totalWaterL: number;
  readonly fullTanks: number;
  readonly remainderTankL: number;
  readonly recommendedPacks: readonly PackMixRecommendation[];
  readonly estimatedPackCostInr: number;
  readonly toxicityCategory?: ToxicityCategory;
  readonly phiDays?: number;
  readonly mixingOrder: readonly LocalizedText[];
  readonly safetyAlerts: readonly LocalizedText[];
}

export interface SeedCalcInput {
  readonly cropId: string;
  readonly sowingMethod: string;
  readonly areaAcres: number;
  readonly purityPct?: number;
  readonly germinationPct?: number;
}

export interface SeedCalcOutput {
  readonly ok: true;
  readonly baseRateKgPerAcre: number;
  readonly adjustedRateKgPerAcre: number;
  readonly realValuePct: number;
  readonly totalSeedKg: number;
  readonly packetSizeKg: number;
  readonly packetsNeeded: number;
  readonly estimatedSeedCostInr: number;
  readonly alerts: readonly LocalizedText[];
}

export interface SprayCalcInput {
  readonly mode: 'PRESET' | 'CALIBRATION_10X10';
  readonly sprayerTankL: number;
  readonly areaAcres: number;
  readonly presetWaterPerAcreL?: number;
  readonly testPlotWaterUsedL?: number;
  readonly testPlotAreaSqM?: number;
}

export interface SprayCalcOutput {
  readonly ok: true;
  readonly waterPerAcreL: number;
  readonly totalWaterL: number;
  readonly areaCoveredPerTankAcres: number;
  readonly fullTanks: number;
  readonly remainderTankL: number;
  readonly tankSummaryText: LocalizedText;
}

export interface CostCarrierComparisonRow {
  readonly carrier: PCarrierChoice;
  readonly label: LocalizedText;
  readonly pBagsNeeded: number;
  readonly ureaBagsNeeded: number;
  readonly mopBagsNeeded: number;
  readonly wholeBagTotalInr: number;
  readonly proRataTotalInr: number;
  readonly bonusSulphurKg: number;
}

export interface CostCalcInput {
  readonly ureaExactKg: number;
  readonly pProductExactKg: number;
  readonly pCarrier: PCarrierChoice;
  readonly mopExactKg: number;
  readonly customPrices?: Partial<Record<'UREA' | 'DAP' | 'SSP' | 'APS' | 'MOP', number>>;
}

export interface CostCalcOutput {
  readonly ok: true;
  readonly exactProRataTotalInr: number;
  readonly wholeBagCashTotalInr: number;
  readonly carrierComparison: readonly CostCarrierComparisonRow[];
  readonly mrpAlerts: readonly LocalizedText[];
  readonly statutoryFootnote: LocalizedText;
}

export interface ShcCalcInput {
  readonly cropId: string;
  readonly areaAcres: number;
  readonly mode: 'QUICK_LMH' | 'LAB_NUMERIC';
  readonly standard: 'KARNATAKA_25' | 'NATIONAL_30';
  readonly nRating?: ShcRating;
  readonly pRating?: ShcRating;
  readonly kRating?: ShcRating;
  readonly nKgHa?: number;
  readonly pValueKgHa?: number;
  readonly pUnit?: 'P' | 'P2O5';
  readonly kValueKgHa?: number;
  readonly kUnit?: 'K' | 'K2O';
  readonly ph: number;
  readonly ecDsM: number;
  readonly organicCarbonPct?: number;
  readonly znPpm?: number;
  readonly sPpm?: number;
  readonly bPpm?: number;
}

export interface ShcCalcOutput {
  readonly ok: true;
  readonly nRating: ShcRating;
  readonly pRating: ShcRating;
  readonly kRating: ShcRating;
  readonly p2o5KgHaConverted?: number;
  readonly k2oKgHaConverted?: number;
  readonly adjustedPerAcre: { readonly n: number; readonly p2o5: number; readonly k2o: number };
  readonly totalForArea: { readonly n: number; readonly p2o5: number; readonly k2o: number };
  readonly amendmentRecommendations: readonly {
    readonly title: LocalizedText;
    readonly reason: LocalizedText;
    readonly suggestedSubcategory: string;
  }[];
  readonly alerts: readonly LocalizedText[];
}

export interface CalculatorCropOption {
  readonly id: string;
  readonly name: LocalizedText;
  readonly stageLabels: readonly { readonly stageId: string; readonly name: LocalizedText }[];
  readonly rdfN: number;
  readonly rdfP: number;
  readonly rdfK: number;
  readonly hybridRdfN?: number;
  readonly hybridRdfP?: number;
  readonly hybridRdfK?: number;
  readonly isPlantationPalm?: boolean;
  readonly defaultPalmsPerAcre?: number;
  readonly palmRdfPerYrKg?: { readonly n: number; readonly p2o5: number; readonly k2o: number };
  readonly fymKgPerPalm?: number;
  readonly greenLeafKgPerPalm?: number;
}

export interface CalculatorPackSizeOption {
  readonly skuId: string;
  readonly packLabel: string;
  readonly netQty: number;
  readonly netUnit: 'ml' | 'L' | 'g' | 'kg' | 'unit';
  readonly sizeInMlOrG: number;
  readonly indicativePriceInr: number;
}

export interface CalculatorPesticideOption {
  readonly id: string;
  readonly name: LocalizedText;
  readonly activeKey: string;
  readonly formulationCode: FormulationCode;
  readonly toxicityCategory: ToxicityCategory;
  readonly phiDays?: number;
  readonly sericultureWarning?: boolean;
  readonly excludedCropIds?: readonly string[];
  readonly bannedStateCodes?: readonly string[];
  readonly labelDosages: readonly LabelDosageRow[];
  readonly packSizesMlOrG: readonly CalculatorPackSizeOption[];
}

export interface CalculatorCompatibilityOption {
  readonly id: string;
  readonly name: LocalizedText;
  readonly activeKey: string;
  readonly subcategory: SubcategoryId;
  readonly formulationCode: FormulationCode;
  readonly nutrientGrade?: string;
}

export type CompatibilitySeverity = 'OK' | 'CAUTION' | 'INCOMPATIBLE';

export type CompatibilityChemClass =
  | 'DAP'
  | 'ZINC_SULPHATE'
  | 'ZINC_EDTA'
  | 'CALCIUM_NITRATE'
  | 'PHOSPHATE_WSF'
  | 'SULPHATE_FERTILIZER'
  | 'COPPER'
  | 'SULPHUR'
  | 'BORON'
  | 'ALKALINE_LIME_BORDEAUX'
  | 'BIO_INOCULANT'
  | 'CHEMICAL_FUNGICIDE_BACTERICIDE'
  | 'HERBICIDE'
  | 'UREA'
  | 'POTASH_MOP'
  | 'INSECTICIDE'
  | 'ADJUVANT';

export interface CompatibilityCheckInput {
  readonly productIds?: readonly string[];
  readonly classes?: readonly CompatibilityChemClass[];
  readonly ambientTempC?: number;
  readonly waterPh?: number;
}

export interface CompatibilityCheckResult {
  readonly ok: true;
  readonly compatible: boolean;
  readonly severity: CompatibilitySeverity;
  readonly warnings: readonly LocalizedText[];
  readonly mixingOrder: readonly LocalizedText[];
  readonly resolvedItems: readonly {
    readonly id: string;
    readonly label: LocalizedText;
    readonly formulationCode?: FormulationCode;
    readonly chemClass: CompatibilityChemClass;
  }[];
}

export interface SharedCalculatorResultsState {
  readonly lastTool?: string;
  readonly acres?: number;
  readonly guntas?: number;
  readonly cropId?: string;
  readonly stageId?: string;
  readonly areaResult?: LandConversionResult;
  readonly fertResult?: FertilizerCalcOutput;
  readonly pestResult?: PesticideCalcOutput;
  readonly seedResult?: SeedCalcOutput;
  readonly sprayResult?: SprayCalcOutput;
  readonly costResult?: CostCalcOutput;
  readonly shcResult?: ShcCalcOutput;
  readonly compatResult?: CompatibilityCheckResult;
  readonly updatedAtIso?: string;
}
