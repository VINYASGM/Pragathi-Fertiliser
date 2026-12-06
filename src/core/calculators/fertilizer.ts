import type {
  CalcError,
  CalculatorCropOption,
  CropProfile,
  FertilizerCalcInput,
  FertilizerCalcOutput,
} from '../../contracts';
import { CROPS } from '../../data/crops';
import { calculateFertilizerWithCrops, P_CARRIER_SPECS } from './pure';

export { P_CARRIER_SPECS };

/**
 * Computes P-source first (deducting bonus N & K) before Urea (45 kg) and MOP (50 kg),
 * with support for Karnataka crops, SHC LMH adjustments, and Arecanut/Coconut per-palm schedules.
 */
export function calculateFertilizerRequirement(
  input: FertilizerCalcInput,
  crops: readonly (CropProfile | CalculatorCropOption)[] = CROPS
): FertilizerCalcOutput | CalcError {
  return calculateFertilizerWithCrops(input, crops);
}
