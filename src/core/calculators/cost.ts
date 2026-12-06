import type {
  CalcError,
  CostCalcInput,
  CostCalcOutput,
  CostCarrierComparisonRow,
  LocalizedText,
  PCarrierChoice,
} from '../../contracts';
import { P_CARRIER_SPECS } from './pure';

const STATUTORY_BENCHMARKS = {
  UREA_45KG: 266.5,
  DAP_50KG: 1350,
  SSP_50KG: 500,
  APS_50KG: 1250,
  MOP_50KG: 1650,
};

const ROUND2 = (n: number): number => Math.round(n * 100) / 100;

/**
 * Estimates exact pro-rata crop cost vs whole-bag cash outlay at store counter,
 * plus side-by-side DAP vs SSP vs 20:20:0:13 carrier cost & Sulphur comparison.
 */
export function calculateFertilizerCost(input: CostCalcInput): CostCalcOutput | CalcError {
  if (input.ureaExactKg < 0 || input.pProductExactKg < 0 || input.mopExactKg < 0) {
    return {
      ok: false,
      code: 'NEGATIVE_KG',
      message: { en: 'Fertilizer weights cannot be negative.', kn: 'ಗೊಬ್ಬರದ ಪ್ರಮಾಣ ಋಣಾತ್ಮಕವಾಗಿರಬಾರದು.' },
    };
  }

  const ureaPrice = input.customPrices?.UREA ?? STATUTORY_BENCHMARKS.UREA_45KG;
  const dapPrice = input.customPrices?.DAP ?? STATUTORY_BENCHMARKS.DAP_50KG;
  const sspPrice = input.customPrices?.SSP ?? STATUTORY_BENCHMARKS.SSP_50KG;
  const apsPrice = input.customPrices?.APS ?? STATUTORY_BENCHMARKS.APS_50KG;
  const mopPrice = input.customPrices?.MOP ?? STATUTORY_BENCHMARKS.MOP_50KG;

  const selectedSpec = P_CARRIER_SPECS[input.pCarrier];
  const carrierPrice =
    input.pCarrier === 'DAP_18_46_0'
      ? dapPrice
      : input.pCarrier === 'SSP_0_16_0'
        ? sspPrice
        : input.pCarrier === 'APS_20_20_0_13'
          ? apsPrice
          : selectedSpec.mrpInr;

  const ureaExactCost = (input.ureaExactKg / 45) * ureaPrice;
  const pExactCost = (input.pProductExactKg / 50) * carrierPrice;
  const mopExactCost = (input.mopExactKg / 50) * mopPrice;

  const ureaWholeBags = input.ureaExactKg > 0.01 ? Math.ceil(input.ureaExactKg / 45) : 0;
  const pWholeBags = input.pProductExactKg > 0.01 ? Math.ceil(input.pProductExactKg / 50) : 0;
  const mopWholeBags = input.mopExactKg > 0.01 ? Math.ceil(input.mopExactKg / 50) : 0;

  const exactProRataTotalInr = ROUND2(ureaExactCost + pExactCost + mopExactCost);
  const wholeBagCashTotalInr = ROUND2(
    ureaWholeBags * ureaPrice + pWholeBags * carrierPrice + mopWholeBags * mopPrice
  );

  // Convert P product kg back to target P2O5 + N from selected carrier so comparison is equivalent
  const targetP2O5 = (input.pProductExactKg * selectedSpec.pPct) / 100;
  const totalNSupplied = (input.ureaExactKg * 46) / 100 + (input.pProductExactKg * selectedSpec.nPct) / 100;
  const totalKSupplied = (input.mopExactKg * 60) / 100 + (input.pProductExactKg * selectedSpec.kPct) / 100;

  const compareCarriers: PCarrierChoice[] = ['DAP_18_46_0', 'SSP_0_16_0', 'APS_20_20_0_13'];
  const carrierComparison: CostCarrierComparisonRow[] = compareCarriers.map((choice) => {
    const spec = P_CARRIER_SPECS[choice];
    const pKg = targetP2O5 > 0 ? (targetP2O5 / spec.pPct) * 100 : 0;
    const remN = Math.max(0, totalNSupplied - (pKg * spec.nPct) / 100);
    const uKg = (remN / 46) * 100;
    const mKg = (totalKSupplied / 60) * 100;
    const pBags = pKg > 0.01 ? Math.ceil(pKg / 50) : 0;
    const uBags = uKg > 0.01 ? Math.ceil(uKg / 45) : 0;
    const mBags = mKg > 0.01 ? Math.ceil(mKg / 50) : 0;
    const price = choice === 'DAP_18_46_0' ? dapPrice : choice === 'SSP_0_16_0' ? sspPrice : apsPrice;

    return {
      carrier: choice,
      label: spec.label,
      pBagsNeeded: pBags,
      ureaBagsNeeded: uBags,
      mopBagsNeeded: mBags,
      wholeBagTotalInr: ROUND2(pBags * price + uBags * ureaPrice + mBags * mopPrice),
      proRataTotalInr: ROUND2((pKg / 50) * price + (uKg / 45) * ureaPrice + (mKg / 50) * mopPrice),
      bonusSulphurKg: ROUND2((pKg * spec.sPct) / 100),
    };
  });

  const mrpAlerts: LocalizedText[] = [];
  if (ureaPrice > STATUTORY_BENCHMARKS.UREA_45KG) {
    mrpAlerts.push({
      en: `Price Alert: Urea 45 kg statutory MRP is ₹${STATUTORY_BENCHMARKS.UREA_45KG}. Verify printed bag MRP and Aadhaar iPOS receipt.`,
      kn: `ಬೆಲೆ ಎಚ್ಚರಿಕೆ: 45 ಕೆ.ಜಿ ಯೂರಿಯಾ ಸರ್ಕಾರಿ MRP ₹${STATUTORY_BENCHMARKS.UREA_45KG}. ಆಧಾರ್ ಐಪೋಸ್ ಬಿಲ್ ಪರಿಶೀಲಿಸಿ.`,
    });
  }

  return {
    ok: true,
    exactProRataTotalInr,
    wholeBagCashTotalInr,
    carrierComparison,
    mrpAlerts,
    statutoryFootnote: {
      en: 'Indicative MRP (includes 5% GST where applicable) — Final price confirmed on store Aadhaar iPOS / GST receipt.',
      kn: 'ಅಂದಾಜು MRP ಬೆಲೆ — ಅಂತಿಮ ದರ ಅಂಗಡಿಯ ಆಧಾರ್ ಐಪೋಸ್ / GST ರಸೀದಿಯಲ್ಲಿ ದೃಢೀಕರಿಸಲಾಗುತ್ತದೆ.',
    },
  };
}
