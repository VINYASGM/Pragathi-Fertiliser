import type {
  CalcError,
  CalculatorCompatibilityOption,
  CompatibilityCheckInput,
  CompatibilityCheckResult,
} from '../../contracts';
import { PRODUCTS } from '../../data/products';
import {
  buildCalculatorCompatibilityOptions,
  checkTankMixCompatibilityWithCatalog,
} from './pure';

export { checkTankMixCompatibilityWithCatalog };

/**
 * Checks tank-mix & FCO/CIB&RC chemical compatibility across products or input classes
 * and returns the bilingual 5-step WALES mixing sequence.
 */
export function checkTankMixCompatibility(
  input: CompatibilityCheckInput,
  catalog: readonly CalculatorCompatibilityOption[] = buildCalculatorCompatibilityOptions(PRODUCTS)
): CompatibilityCheckResult | CalcError {
  return checkTankMixCompatibilityWithCatalog(input, catalog);
}
