import type { LocalizedText } from './product';

export type KarnatakaZoneNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface AgroClimaticZone {
  readonly zoneNumber: KarnatakaZoneNumber;
  readonly name: LocalizedText;
  readonly districts: readonly string[];
  readonly rainfallMm: string;
  readonly dominantSoils: LocalizedText;
  readonly guardrails: readonly LocalizedText[];
}

export type CropGroupId =
  | 'cereals_millets'
  | 'pulses'
  | 'oilseeds'
  | 'commercial'
  | 'plantations'
  | 'vegetables_fruits';

export type SeasonId = 'MUNGARU' | 'HINGARU' | 'SUMMER' | 'PERENNIAL';

export type ProblemCategory = 'NUTRIENT_DEFICIENCY' | 'INSECT_PEST' | 'DISEASE' | 'WEED';

export interface CropStageGuide {
  readonly stageId: string;
  readonly name: LocalizedText;
  readonly dayWindow: LocalizedText;
  readonly nutrientNeeds: LocalizedText;
  readonly problemIds: readonly string[];
  readonly recommendedProductIds: readonly string[];
}

export interface CropProfile {
  readonly id: string;
  readonly slug: string;
  readonly group: CropGroupId;
  readonly name: LocalizedText;
  readonly seasons: readonly SeasonId[];
  readonly zones: readonly KarnatakaZoneNumber[];
  readonly popularVarieties: readonly string[];
  readonly isPlantationPalm?: boolean;
  readonly rdfPerAcre: { readonly n: number; readonly p2o5: number; readonly k2o: number };
  readonly hybridRdfPerAcre?: { readonly n: number; readonly p2o5: number; readonly k2o: number };
  readonly seasonalConsiderations: LocalizedText;
  readonly stages: readonly CropStageGuide[];
  readonly iconId: string;
}

export interface ProblemCard {
  readonly id: string;
  readonly category: ProblemCategory;
  readonly title: LocalizedText;
  readonly cropIds: readonly string[];
  readonly stageIds: readonly string[];
  readonly symptomCue: LocalizedText;
  readonly differentiatingRule: LocalizedText;
  readonly culturalIpmSteps: readonly LocalizedText[];
  readonly bioOrganicProductIds: readonly string[];
  readonly chemicalProductIds: readonly string[];
  readonly kanglishKeywords: readonly string[];
}
