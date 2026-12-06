import type { CalcError, LandAreaInput, LandConversionResult } from '../../contracts';

const SQ_FT_PER_ACRE = 43560;
const SQ_M_PER_ACRE = 4046.8564224;
const HECTARES_PER_ACRE = 0.40468564224;
const ARES_PER_ACRE = 40.468564224;
const SQ_YARD_PER_ACRE = 4840;

const ROUND4 = (n: number): number => Math.round(n * 10000) / 10000;
const ROUND2 = (n: number): number => Math.round(n * 100) / 100;

/**
 * Converts Karnataka RTC Compound (Acres + Guntas) and standard single-unit land
 * measurements using fixed revenue constants (1 Acre = 40 Guntas = 100 Cents).
 */
export function convertLandArea(input: LandAreaInput): LandConversionResult | CalcError {
  let totalAcres = 0;

  if (input.mode === 'RTC_COMPOUND') {
    const ac = input.acres ?? 0;
    const gun = input.guntas ?? 0;
    if (ac < 0 || gun < 0 || (ac === 0 && gun === 0)) {
      return {
        ok: false,
        code: 'INVALID_AREA',
        message: { en: 'Enter a positive Acres or Guntas value.', kn: 'ಸರಿಯಾದ ಎಕರೆ ಅಥವಾ ಗುಂಟೆ ಅಳತೆಯನ್ನು ನಮೂದಿಸಿ.' },
      };
    }
    totalAcres = ac + gun / 40;
  } else {
    const val = input.value ?? 0;
    if (val <= 0 || !input.unit) {
      return {
        ok: false,
        code: 'INVALID_AREA',
        message: { en: 'Enter a positive land area value.', kn: 'ಸರಿಯಾದ ಭೂಮಿ ವಿಸ್ತೀರ್ಣವನ್ನು ನಮೂದಿಸಿ.' },
      };
    }
    const factorsToAcre: Record<NonNullable<LandAreaInput['unit']>, number> = {
      ACRE: 1,
      GUNTA: 1 / 40,
      CENT: 1 / 100,
      HECTARE: 1 / HECTARES_PER_ACRE,
      ARE: 1 / ARES_PER_ACRE,
      SQ_FT: 1 / SQ_FT_PER_ACRE,
      SQ_M: 1 / SQ_M_PER_ACRE,
      SQ_YARD: 1 / SQ_YARD_PER_ACRE,
    };
    totalAcres = val * factorsToAcre[input.unit];
  }

  const totalGuntas = ROUND4(totalAcres * 40);
  const compoundAcresPart = Math.floor(totalAcres + 1e-9);
  const compoundGuntasPart = ROUND2((totalAcres - compoundAcresPart) * 40);

  return {
    ok: true,
    acres: ROUND4(totalAcres),
    guntas: totalGuntas,
    cents: ROUND2(totalAcres * 100),
    hectares: ROUND4(totalAcres * HECTARES_PER_ACRE),
    ares: ROUND2(totalAcres * ARES_PER_ACRE),
    sqFt: ROUND2(totalAcres * SQ_FT_PER_ACRE),
    sqM: ROUND2(totalAcres * SQ_M_PER_ACRE),
    sqYard: ROUND2(totalAcres * SQ_YARD_PER_ACRE),
    compoundAcresPart,
    compoundGuntasPart,
    rtcPitfallNote: {
      en: `RTC Guardrail: 2 Acres 15 Guntas = 2.375 Acres (95 Guntas), NOT 2.15 Acres (current: ${ROUND4(totalAcres)} Acres).`,
      kn: `ಪಹಣಿ (RTC) ಎಚ್ಚರಿಕೆ: 2 ಎಕರೆ 15 ಗುಂಟೆ ಎಂದರೆ 2.375 ಎಕರೆ (95 ಗುಂಟೆ), 2.15 ಎಕರೆ ಅಲ್ಲ (ಪ್ರಸ್ತುತ: ${ROUND4(totalAcres)} ಎಕರೆ).`,
    },
    bighaWarning: {
      en: 'Note: Bigha varies widely across Indian states and should not be used for Karnataka input dosing.',
      kn: 'ಸೂಚನೆ: ಬಿಘಾ ಅಳತೆ ರಾಜ್ಯದಿಂದ ರಾಜ್ಯಕ್ಕೆ ಬದಲಾಗುತ್ತದೆ; ಕರ್ನಾಟಕದ ಲೆಕ್ಕಾಚಾರಕ್ಕೆ ಎಕರೆ-ಗುಂಟೆ ಮಾತ್ರ ಬಳಸಿ.',
    },
  };
}
