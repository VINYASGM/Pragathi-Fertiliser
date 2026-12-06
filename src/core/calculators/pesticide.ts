import type {
  CalcError,
  CalculatorPesticideOption,
  PesticideCalcInput,
  PesticideCalcOutput,
  ProductRecord,
} from '../../contracts';
import { PRODUCTS } from '../../data/products';
import { calculatePesticideWithOptions } from './pure';

/**
 * Label-locked Pesticide Dosage Calculator.
 * Mode A strictly requires a CIB&RC-registered (product, crop, target) row.
 * Mode B performs pure arithmetic from the farmer's physical bottle label rate.
 */
export function calculatePesticideDosage(
  input: PesticideCalcInput,
  products: readonly (ProductRecord | CalculatorPesticideOption)[] = PRODUCTS
): PesticideCalcOutput | CalcError {
  return calculatePesticideWithOptions(input, products);
}
