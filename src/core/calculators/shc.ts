import type {
  CalcError,
  CalculatorCropOption,
  CropProfile,
  ShcCalcInput,
  ShcCalcOutput,
} from '../../contracts';
import { CROPS } from '../../data/crops';
import { calculateShcWithCrops } from './pure';

/**
 * Evaluates Soil Health Card (SHC) pH, EC, elemental-to-oxide conversion
 * (P2O5 = P * 2.29; K2O = K * 1.20), and KSDA ±25% or National ±30% dose adjustments.
 */
export function calculateShcNutrients(
  input: ShcCalcInput,
  crops: readonly (CropProfile | CalculatorCropOption)[] = CROPS
): ShcCalcOutput | CalcError {
  return calculateShcWithCrops(input, crops);
}
