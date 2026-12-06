import type { CalcError, SprayCalcInput, SprayCalcOutput } from '../../contracts';

const ROUND2 = (n: number): number => Math.round(n * 100) / 100;

/**
 * Computes spray tank fills and optional 10 m x 10 m (100 m²) field calibration:
 * Water/acre (L) = (Water Used / Plot m²) * 4,047
 */
export function calculateSpraySolution(input: SprayCalcInput): SprayCalcOutput | CalcError {
  if (input.sprayerTankL <= 0 || input.areaAcres <= 0) {
    return {
      ok: false,
      code: 'INVALID_SPRAY_INPUT',
      message: {
        en: 'Sprayer tank size and land area must be greater than zero.',
        kn: 'ಟ್ಯಾಂಕ್ ಗಾತ್ರ ಮತ್ತು ಭೂಮಿ ವಿಸ್ತೀರ್ಣ ಸೊನ್ನೆಗಿಂತ ಹೆಚ್ಚಿರಬೇಕು.',
      },
    };
  }

  let waterPerAcreL = input.presetWaterPerAcreL ?? 200;
  if (input.mode === 'CALIBRATION_10X10') {
    const plotArea = input.testPlotAreaSqM ?? 100;
    const used = input.testPlotWaterUsedL ?? 0;
    if (plotArea <= 0 || used <= 0) {
      return {
        ok: false,
        code: 'INVALID_CALIBRATION',
        message: {
          en: 'Enter positive test-plot area (m²) and plain water used (L).',
          kn: 'ಪರೀಕ್ಷಾ ಜಾಗದ ಅಳತೆ (m²) ಮತ್ತು ಬಳಸಿದ ನೀರನ್ನು (ಲೀ) ನಮೂದಿಸಿ.',
        },
      };
    }
    waterPerAcreL = ROUND2((used / plotArea) * 4047);
  }

  if (waterPerAcreL <= 0) {
    return {
      ok: false,
      code: 'INVALID_WATER_VOLUME',
      message: { en: 'Water volume per acre must be positive.', kn: 'ಎಕರೆ ನೀರಿನ ಪ್ರಮಾಣ ಸೊನ್ನೆಗಿಂತ ಹೆಚ್ಚಿರಬೇಕು.' },
    };
  }

  const totalWaterL = ROUND2(waterPerAcreL * input.areaAcres);
  const areaCoveredPerTankAcres = Math.round((input.sprayerTankL / waterPerAcreL) * 1000) / 1000;
  const fullTanks = Math.floor(totalWaterL / input.sprayerTankL);
  const remainderTankL = ROUND2(totalWaterL - fullTanks * input.sprayerTankL);

  const remTextEn = remainderTankL > 0.1 ? ` + 1 partial tank of ${remainderTankL} L` : '';
  const remTextKn = remainderTankL > 0.1 ? ` + 1 ಭಾಗಶಃ ಟ್ಯಾಂಕ್ (${remainderTankL} ಲೀ)` : '';

  return {
    ok: true,
    waterPerAcreL,
    totalWaterL,
    areaCoveredPerTankAcres,
    fullTanks,
    remainderTankL,
    tankSummaryText: {
      en: `${fullTanks} full ${input.sprayerTankL} L tanks${remTextEn}`,
      kn: `${fullTanks} ಪೂರ್ಣ ${input.sprayerTankL} ಲೀ ಟ್ಯಾಂಕ್‌ಗಳು${remTextKn}`,
    },
  };
}
