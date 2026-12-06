import type { CalcError, LocalizedText, SeedCalcInput, SeedCalcOutput } from '../../contracts';

export interface SeedRateSpec {
  readonly baseRateKgPerAcre: number;
  readonly packetSizeKg: number;
  readonly packetPriceInr: number;
  readonly methodLabel: LocalizedText;
}

export interface SeedCropOption {
  readonly cropId: string;
  readonly name: LocalizedText;
  readonly methods: readonly { readonly id: string; readonly label: LocalizedText }[];
}

export const SEED_NORMS: Record<string, Record<string, SeedRateSpec>> = {
  ragi: {
    drill: {
      baseRateKgPerAcre: 8,
      packetSizeKg: 4,
      packetPriceInr: 240,
      methodLabel: { en: 'Seed Drill (8 kg/ac)', kn: 'ಕೂರಿಗೆ ಬಿತ್ತನೆ (8 ಕೆ.ಜಿ/ಎಕರೆ)' },
    },
    broadcast: {
      baseRateKgPerAcre: 20,
      packetSizeKg: 4,
      packetPriceInr: 240,
      methodLabel: { en: 'Broadcast (20 kg/ac)', kn: 'ಹರಡುವ ಬಿತ್ತನೆ (20 ಕೆ.ಜಿ/ಎಕರೆ)' },
    },
  },
  paddy: {
    inbred: {
      baseRateKgPerAcre: 15,
      packetSizeKg: 25,
      packetPriceInr: 1200,
      methodLabel: { en: 'Inbred Transplanting (15 kg/ac)', kn: 'ಸಾಮಾನ್ಯ ನಾಟಿ (15 ಕೆ.ಜಿ/ಎಕರೆ)' },
    },
    hybrid: {
      baseRateKgPerAcre: 7,
      packetSizeKg: 5,
      packetPriceInr: 1650,
      methodLabel: { en: 'Hybrid Transplanting (7 kg/ac)', kn: 'ಹೈಬ್ರಿಡ್ ನಾಟಿ (7 ಕೆ.ಜಿ/ಎಕರೆ)' },
    },
    sri: {
      baseRateKgPerAcre: 2,
      packetSizeKg: 5,
      packetPriceInr: 400,
      methodLabel: { en: 'SRI Method (2 kg/ac)', kn: 'ಶ್ರೀ ಪದ್ಧತಿ (2 ಕೆ.ಜಿ/ಎಕರೆ)' },
    },
  },
  maize: {
    hybrid: {
      baseRateKgPerAcre: 6,
      packetSizeKg: 4,
      packetPriceInr: 1150,
      methodLabel: { en: 'Hybrid Line Sowing (6 kg/ac)', kn: 'ಹೈಬ್ರಿಡ್ ಸಾಲು ಬಿತ್ತನೆ (6 ಕೆ.ಜಿ/ಎಕರೆ)' },
    },
  },
  bt_cotton: {
    bg2: {
      baseRateKgPerAcre: 0.9,
      packetSizeKg: 0.45,
      packetPriceInr: 864,
      methodLabel: { en: 'BG-II Dibbling (900 g/ac)', kn: 'ಬಿಜಿ-II ನಾಟಿ (900 ಗ್ರಾಂ/ಎಕರೆ)' },
    },
  },
  tur: {
    line: {
      baseRateKgPerAcre: 6,
      packetSizeKg: 4,
      packetPriceInr: 680,
      methodLabel: { en: 'Sole Line Sowing (6 kg/ac)', kn: 'ಏಕ ಬೆಳೆ ಸಾಲು ಬಿತ್ತನೆ (6 ಕೆ.ಜಿ/ಎಕರೆ)' },
    },
    intercrop: {
      baseRateKgPerAcre: 3,
      packetSizeKg: 4,
      packetPriceInr: 680,
      methodLabel: { en: 'Intercrop Rows (3 kg/ac)', kn: 'ಮಿಶ್ರಬೆಳೆ ಸಾಲು (3 ಕೆ.ಜಿ/ಎಕರೆ)' },
    },
  },
  groundnut: {
    pods: {
      baseRateKgPerAcre: 45,
      packetSizeKg: 25,
      packetPriceInr: 2800,
      methodLabel: { en: 'Unshelled Pods (45 kg/ac)', kn: 'ಸಿಪ್ಪೆ ಕಾಯಿ (45 ಕೆ.ಜಿ/ಎಕರೆ)' },
    },
    kernels: {
      baseRateKgPerAcre: 35,
      packetSizeKg: 25,
      packetPriceInr: 2800,
      methodLabel: { en: 'Shelled Kernels (35 kg/ac)', kn: 'ಸಿಪ್ಪೆ ತೆಗೆದ ಬೀಜ (35 ಕೆ.ಜಿ/ಎಕರೆ)' },
    },
  },
  chilli: {
    nursery: {
      baseRateKgPerAcre: 0.1,
      packetSizeKg: 0.01,
      packetPriceInr: 380,
      methodLabel: { en: 'Pro-Tray Nursery (100 g/ac)', kn: 'ಪ್ರೋ-ಟ್ರೇ ಸಸಿಮಡಿ (100 ಗ್ರಾಂ/ಎಕರೆ)' },
    },
  },
  tomato: {
    nursery: {
      baseRateKgPerAcre: 0.05,
      packetSizeKg: 0.01,
      packetPriceInr: 410,
      methodLabel: { en: 'Pro-Tray Nursery (50 g/ac)', kn: 'ಪ್ರೋ-ಟ್ರೇ ಸಸಿಮಡಿ (50 ಗ್ರಾಂ/ಎಕರೆ)' },
    },
  },
  onion: {
    nursery: {
      baseRateKgPerAcre: 3,
      packetSizeKg: 0.5,
      packetPriceInr: 780,
      methodLabel: { en: 'Nursery Transplanting (3 kg/ac)', kn: 'ಸಸಿಮಡಿ ನಾಟಿ (3 ಕೆ.ಜಿ/ಎಕರೆ)' },
    },
    direct: {
      baseRateKgPerAcre: 5,
      packetSizeKg: 0.5,
      packetPriceInr: 780,
      methodLabel: { en: 'Direct Line Sowing (5 kg/ac)', kn: 'ನೇರ ಸಾಲು ಬಿತ್ತನೆ (5 ಕೆ.ಜಿ/ಎಕರೆ)' },
    },
  },
};

const SEED_CROP_NAMES: Record<string, LocalizedText> = {
  ragi: { en: 'Ragi (Finger Millet)', kn: 'ರಾಗಿ' },
  paddy: { en: 'Paddy (Rice)', kn: 'ಭತ್ತ' },
  maize: { en: 'Maize', kn: 'ಮೆಕ್ಕೆಜೋಳ' },
  bt_cotton: { en: 'Bt Cotton (BG-II)', kn: 'ಬಿ.ಟಿ ಹತ್ತಿ' },
  tur: { en: 'Redgram / Tur', kn: 'ತೊಗರಿ' },
  groundnut: { en: 'Groundnut', kn: 'ನೆಲಗಡಲೆ' },
  chilli: { en: 'Chilli', kn: 'ಮೆಣಸಿನಕಾಯಿ' },
  tomato: { en: 'Tomato', kn: 'ಟೊಮೆಟೊ' },
  onion: { en: 'Onion', kn: 'ಈರುಳ್ಳಿ' },
};

const VEGETATIVE_PROPAGATION_CROPS: Record<string, LocalizedText> = {
  arecanut: {
    en: 'Arecanut is planted via seedlings (~555 palms/acre at 2.7m × 2.7m), not seed weight.',
    kn: 'ಅಡಿಕೆಯನ್ನು ಬೀಜದ ತೂಕದಿಂದಲ್ಲ, ಸಸಿಗಳಿಂದ (ಎಕರೆಗೆ ~555 ಸಸಿ) ನಾಟಿ ಮಾಡಲಾಗುತ್ತದೆ.',
  },
  coconut: {
    en: 'Coconut is planted via nursery seedlings (~70 palms/acre at 7.5m × 7.5m), not seed weight.',
    kn: 'ತೆಂಗನ್ನು ಬೀಜದ ತೂಕದಿಂದಲ್ಲ, ಸಸಿಗಳಿಂದ (ಎಕರೆಗೆ ~70 ಸಸಿ) ನಾಟಿ ಮಾಡಲಾಗುತ್ತದೆ.',
  },
  banana: {
    en: 'Banana uses tissue-culture plants or suckers (~1,000–1,200 plants/acre), not seed weight.',
    kn: 'ಬಾಳೆಯನ್ನು ಟಿಶ್ಯೂ ಕಲ್ಚರ್ ಸಸಿ ಅಥವಾ ಕಂದುಗಳಿಂದ (ಎಕರೆಗೆ ~1,000 ಸಸಿ) ನಾಟಿ ಮಾಡಲಾಗುತ್ತದೆ.',
  },
  black_pepper: {
    en: 'Black Pepper is propagated via rooted runner cuttings (~560 standards/acre), not seed weight.',
    kn: 'ಕಾಳುಮೆಣಸನ್ನು ಬೇರುಬಿಟ್ಟ ಬಳ್ಳಿ ಕಟಿಂಗ್‌ಗಳಿಂದ (ಎಕರೆಗೆ ~560) ನಾಟಿ ಮಾಡಲಾಗುತ್ತದೆ.',
  },
  coffee: {
    en: 'Coffee is transplanted via nursery seedlings (~900–1,200 plants/acre), not seed weight.',
    kn: 'ಕಾಫಿಯನ್ನು ನರ್ಸರಿ ಸಸಿಗಳಿಂದ (ಎಕರೆಗೆ ~900–1,200 ಸಸಿ) ನಾಟಿ ಮಾಡಲಾಗುತ್ತದೆ.',
  },
  sugarcane: {
    en: 'Sugarcane is planted via 2-budded/3-budded setts (~15,000–20,000 setts/acre), not seed weight.',
    kn: 'ಕಬ್ಬನ್ನು ತುಂಡುಗಳ (Setts) ಮೂಲಕ (ಎಕರೆಗೆ ~15,000–20,000 ತುಂಡುಗಳು) ನಾಟಿ ಮಾಡಲಾಗುತ್ತದೆ.',
  },
};

const ROUND2 = (n: number): number => Math.round(n * 100) / 100;

/** Returns bilingual seed crop & sowing method options supported by the seed calculator. */
export function getSeedCropOptions(): SeedCropOption[] {
  return Object.entries(SEED_NORMS).map(([cropId, methods]) => ({
    cropId,
    name: SEED_CROP_NAMES[cropId] ?? { en: cropId, kn: cropId },
    methods: Object.entries(methods).map(([id, spec]) => ({
      id,
      label: spec.methodLabel,
    })),
  }));
}

/**
 * Calculates seed requirement using UASB/APSSCA/IIHR norms and optional Real Value
 * adjustment: Real Value % = (Purity * Germination) / 100.
 */
export function calculateSeedRequirement(input: SeedCalcInput): SeedCalcOutput | CalcError {
  if (input.areaAcres <= 0) {
    return {
      ok: false,
      code: 'INVALID_AREA',
      message: { en: 'Land area must be greater than zero.', kn: 'ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ ಸೊನ್ನೆಗಿಂತ ಹೆಚ್ಚಿರಬೇಕು.' },
    };
  }

  const vegMsg = VEGETATIVE_PROPAGATION_CROPS[input.cropId];
  if (vegMsg) {
    return {
      ok: false,
      code: 'VEGETATIVE_PROPAGATION',
      message: vegMsg,
    };
  }

  const cropTable = SEED_NORMS[input.cropId];
  if (!cropTable) {
    return {
      ok: false,
      code: 'UNKNOWN_CROP',
      message: {
        en: `No seed norm configured for crop "${input.cropId}".`,
        kn: `ಆಯ್ದ ಬೆಳೆಗೆ ("${input.cropId}") ಬಿತ್ತನೆ ಬೀಜ ಪ್ರಮಾಣ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.`,
      },
    };
  }

  const spec = cropTable[input.sowingMethod] ?? Object.values(cropTable)[0];
  const purity = input.purityPct ?? 98;
  const germination = input.germinationPct ?? 85;
  if (purity <= 0 || purity > 100 || germination <= 0 || germination > 100) {
    return {
      ok: false,
      code: 'INVALID_SEED_QUALITY',
      message: { en: 'Purity and germination % must be between 1 and 100.', kn: 'ಶುದ್ಧತೆ ಮತ್ತು ಮೊಳಕೆ ಶೇಕಡಾವಾರು 1–100 ರ ಒಳಗಿರಬೇಕು.' },
    };
  }

  const realValuePct = ROUND2((purity * germination) / 100);
  const adjustedRateKgPerAcre = ROUND2((spec.baseRateKgPerAcre / realValuePct) * 100);
  const totalSeedKg = ROUND2(adjustedRateKgPerAcre * input.areaAcres);
  const packetsNeeded = Math.ceil(Number((totalSeedKg / spec.packetSizeKg).toFixed(6)));
  const estimatedSeedCostInr = ROUND2(packetsNeeded * spec.packetPriceInr);

  const alerts: LocalizedText[] = [];
  if (realValuePct < 75) {
    alerts.push({
      en: `Quality Warning: Real Value is ${realValuePct}% (< 75% minimum threshold). Verify lot test date or replace seed lot before sowing.`,
      kn: `ಗುಣಮಟ್ಟದ ಎಚ್ಚರಿಕೆ: ಬೀಜದ ನೈಜ ಮೌಲ್ಯ ${realValuePct}% (75% ಕ್ಕಿಂತ ಕಡಿಮೆ ಇದೆ). ಬಿತ್ತನೆಗೂ ಮುನ್ನ ಬೀಜ ಬದಲಾಯಿಸಿ.`,
    });
  }
  if (input.cropId === 'ragi' && input.sowingMethod === 'drill') {
    alerts.push({
      en: 'Tractor/Seed-drill sowing (8 kg/ac) saves 12 kg/ac seed compared to broadcasting (20 kg/ac).',
      kn: 'ಕೂರಿಗೆ ಬಿತ್ತನೆ (ಎಕರೆಗೆ 8 ಕೆ.ಜಿ) ಹರಡುವ ವಿಧಾನಕ್ಕಿಂತ 12 ಕೆ.ಜಿ ಬೀಜ ಉಳಿಸುತ್ತದೆ.',
    });
  }

  return {
    ok: true,
    baseRateKgPerAcre: spec.baseRateKgPerAcre,
    adjustedRateKgPerAcre,
    realValuePct,
    totalSeedKg,
    packetSizeKg: spec.packetSizeKg,
    packetsNeeded,
    estimatedSeedCostInr,
    alerts,
  };
}
