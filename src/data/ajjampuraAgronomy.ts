import type { LocalizedText } from '../contracts';

export type AjjampuraSoilId = 'kempu_mannu' | 'kappu_mannu' | 'mishra_mannu';

export type AjjampuraGapId =
  | 'gap-zinc-sulphur'
  | 'gap-alkaline-correctors'
  | 'gap-drip-wsf'
  | 'gap-orchard-micro'
  | 'gap-bulk-basal';

export type AjjampuraSeasonKey = 'kharif' | 'rabi' | 'summer';

export interface AjjampuraSoilProfile {
  readonly id: AjjampuraSoilId;
  readonly name: LocalizedText;
  readonly localTerm: LocalizedText;
  readonly beltLocation: LocalizedText;
  readonly phReality: LocalizedText;
  readonly criticalWarning: LocalizedText;
  readonly dosageAdjustment: LocalizedText;
  readonly recommendedProductIds: readonly string[];
}

export interface ShcMatcherRule {
  readonly id: string;
  readonly question: LocalizedText;
  readonly threshold: LocalizedText;
  readonly actionAdvice: LocalizedText;
  readonly avoidNote: LocalizedText;
  readonly productIds: readonly string[];
}

export interface AjjampuraGapCollection {
  readonly id: AjjampuraGapId;
  readonly badge: LocalizedText;
  readonly name: LocalizedText;
  readonly gapReason: LocalizedText;
  readonly cropMapping: LocalizedText;
  readonly productIds: readonly string[];
}

export interface AjjampuraSeasonalBanner {
  readonly id: AjjampuraSeasonKey;
  readonly monthsLabel: LocalizedText;
  readonly rainfallShare: LocalizedText;
  readonly headline: LocalizedText;
  readonly actionSummary: LocalizedText;
  readonly priorityInputs: readonly { readonly productId: string; readonly label: LocalizedText }[];
  readonly advisoryTip: LocalizedText;
}

export const AJJAMPURA_SOIL_PROFILES: readonly AjjampuraSoilProfile[] = [
  {
    id: 'kempu_mannu',
    name: { en: 'Red Sandy / Clay Loam', kn: 'ಕೆಂಪು ಮಣ್ಣು (Kempu Mannu)' },
    localTerm: { en: 'Kempu Mannu — Uplands & Gentle Slopes', kn: 'ಎತ್ತರದ ಭೂಮಿ ಮತ್ತು ಇಳಿಜಾರು ಕೆಂಪು ಮಣ್ಣು' },
    beltLocation: {
      en: 'Hebburu & Beguru uplands; well-drained, iron-rich (94% Fe sufficient), low organic carbon & Nitrogen.',
      kn: 'ಹೆಬ್ಬೂರು ಮತ್ತು ಬೇಗೂರು ಭಾಗದ ಎತ್ತರದ ಪ್ರದೇಶ; ನೀರು ಬಸಿಯುವ ಮಣ್ಣು, ಸಾವಯವ ಇಂಗಾಲ ಮತ್ತು ಸಾರಜನಕ ಕಡಿಮೆ.',
    },
    phReality: {
      en: 'Neutral to slightly acidic (isolated patches pH < 6.5). Fast nutrient leaching.',
      kn: 'ತಟಸ್ಥದಿಂದ ಸ್ವಲ್ಪ ಆಮ್ಲೀಯ (ಕೆಲವು ಪ್ಲಾಟ್‌ಗಳಲ್ಲಿ ಮಾತ್ರ pH < 6.5). ಗೊಬ್ಬರ ಬೇಗ ತೊಳೆದುಹೋಗುತ್ತದೆ.',
    },
    criticalWarning: {
      en: 'Split Nitrogen doses and add FYM, Vermicompost, Neem Cake, or Humic granules to hold moisture. Use Ag Lime ONLY if SHC shows pH < 6.5.',
      kn: 'ಪ್ರತಿ ಎಕರೆಗೆ ಸಾರಜನಕವನ್ನು ಕಂತುಗಳಲ್ಲಿ ನೀಡಿ; ತೇವಾಂಶ ಹಿಡಿಯಲು ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ/ಬೇವಿನ ಹಿಂಡಿ/ಹ್ಯೂಮಿಕ್ ಸೇರಿಸಿ. ಮಣ್ಣು ಪರೀಕ್ಷೆಯಲ್ಲಿ pH < 6.5 ಇದ್ದರೆ ಮಾತ್ರ ಸುಣ್ಣ ಹಾಕಿ.',
    },
    dosageAdjustment: {
      en: 'Use Zinc Sulphate 21% + SSP / Bentonite Sulphur + split Urea/Ammonium Sulphate.',
      kn: 'ಪ್ರತಿ ಎಕರೆಗೆ ಜಿಂಕ್ ಸಲ್ಫೇಟ್ 21% + ಎಸ್.ಎಸ್.ಪಿ / ಬೆಂಟೋನೈಟ್ ಗಂಧಕ + ಕಂತುಗಳಲ್ಲಿ ಯೂರಿಯಾ/ಅಮೋನಿಯಂ ಸಲ್ಫೇಟ್ ಬಳಸಿ.',
    },
    recommendedProductIds: [
      'prod-zinc-sulphate',
      'prod-bentonite-sulphur',
      'prod-ssp',
      'prod-neem-cake',
      'prod-humic-granules',
      'prod-aps-20-20',
    ],
  },
  {
    id: 'kappu_mannu',
    name: { en: 'Medium-to-Deep Black Soil', kn: 'ಕಪ್ಪು ಮಣ್ಣು (Kappu Mannu)' },
    localTerm: { en: 'Kappu Mannu — Valleys, Tank Lows & Kadur–Shivani Stretch', kn: 'ತಗ್ಗು ಪ್ರದೇಶ, ಕೆರೆ ಅಚ್ಚುಕಟ್ಟು, ಕಡೂರು–ಶಿವನಿ ಕಪ್ಪು ಮಣ್ಣು' },
    beltLocation: {
      en: 'High clay water retention (sticky wet, cracks dry); >65% of Tamatadahalli tested moderately to strongly alkaline (up to pH 9.27).',
      kn: 'ತಮ್ಮಟದಹಳ್ಳಿ ಭಾಗದ 65%+ ಮಣ್ಣು ಕ್ಷಾರಯುತವಾಗಿದೆ (pH 7.5–9.27). ತೇವಾಂಶ ಹಿಡಿಯುವ ಕಪ್ಪು ಮಣ್ಣು.',
    },
    phReality: {
      en: 'Alkaline (pH > 7.5): locks up Phosphorus, Zinc, and Iron causing leaf yellowing (chlorosis).',
      kn: 'ಕ್ಷಾರ ಮಣ್ಣು (pH > 7.5): ರಂಜಕ, ಜಿಂಕ್ ಮತ್ತು ಕಬ್ಬಿಣವನ್ನು ಕಟ್ಟಿಹಾಕಿ ಎಲೆ ಹಳದಿಯಾಗಿಸುತ್ತದೆ.',
    },
    criticalWarning: {
      en: 'NEVER apply Agricultural Lime on Kappu Mannu! Blanket Malnad lime advice damages alkaline black soils. Use Agricultural Gypsum or Bentonite Sulphur instead.',
      kn: 'ಎಚ್ಚರಿಕೆ: ಕಪ್ಪು ಮಣ್ಣಿಗೆ ಸುಣ್ಣ (Lime) ಹಾಕಬೇಡಿ! ಸುಣ್ಣ ಹಾಕಿದರೆ ಮಣ್ಣು ಇನ್ನಷ್ಟು ಹಾಳಾಗುತ್ತದೆ. ಬದಲಾಗಿ ಕೃಷಿ ಜಿಪ್ಸಂ ಅಥವಾ ಬೆಂಟೋನೈಟ್ ಗಂಧಕ ಬಳಸಿ.',
    },
    dosageAdjustment: {
      en: 'Switch from plain ZnSO₄ to Chelated Zn-EDTA & Fe-EDTA (drip/foliar), and pair DAP/SSP with PSB + VAM Mycorrhiza to unlock fixed Phosphorus.',
      kn: 'ಕಪ್ಪು ಮಣ್ಣಿನಲ್ಲಿ ಕಿಲೇಟೆಡ್ Zn-EDTA ಮತ್ತು Fe-EDTA ಬಳಸಿ; ರಂಜಕ ಬಿಡುಗಡೆಗೆ DAP/SSP ಜೊತೆ PSB ಮತ್ತು VAM ಜೈವಿಕ ಗೊಬ್ಬರ ಸೇರಿಸಿ.',
    },
    recommendedProductIds: [
      'prod-gypsum',
      'prod-bentonite-sulphur',
      'prod-zinc-edta',
      'prod-iron-edta',
      'prod-psb-liquid',
      'prod-vam-mycorrhiza',
    ],
  },
  {
    id: 'mishra_mannu',
    name: { en: 'Mixed Red-and-Black / Gravelly Soil', kn: 'ಮಿಶ್ರ / ಗರಸು ಮಣ್ಣು (Mishra Mannu)' },
    localTerm: { en: 'Mishra / Garsu Mannu — Transitional Ridges & Drylands', kn: 'ಏರಿಳಿತದ ಒಣ ಭೂಮಿ ಮತ್ತು ಮಿಶ್ರ ಗರಸು ಮಣ್ಣು' },
    beltLocation: {
      en: 'Patchy soil depth between red uplands and black valleys; medium fertility, severely low Sulphur & Zinc.',
      kn: 'ಕೆಂಪು ಮತ್ತು ಕಪ್ಪು ಮಣ್ಣಿನ ನಡುವಿನ ಮಿಶ್ರ ಭೂಮಿ; ಗಂಧಕ ಮತ್ತು ಜಿಂಕ್ ತೀವ್ರ ಕೊರತೆ ಸಾಮಾನ್ಯ.',
    },
    phReality: {
      en: 'Variable pH (6.5–7.8). Avoid heavy basal MOP on rainfed staples; potash parent rock is medium–high.',
      kn: 'pH 6.5–7.8. ಮಳೆಯಾಶ್ರಿತ ರಾಗಿ/ಜೋಳಕ್ಕೆ ಭಾರಿ basal MOP ಬೇಡ; ಈರುಳ್ಳಿ/ತೋಟಕ್ಕೆ ಹಂತ ಹಂತವಾಗಿ ಕೊಡಿ.',
    },
    criticalWarning: {
      en: 'Prioritize Sulphur + Zinc correction and moisture-holding organic inputs before increasing NPK dose.',
      kn: 'NPK ಹೆಚ್ಚಿಸುವ ಮೊದಲು ಪ್ರತಿ ಎಕರೆಗೆ ಗಂಧಕ + ಜಿಂಕ್ ಮತ್ತು ಸಾವಯವ ಗೊಬ್ಬರ ಸರಿಪಡಿಸಿ.',
    },
    dosageAdjustment: {
      en: 'Use Complex 20:20:0:13 (APS — adds 13% S) + Zinc Sulphate / Bentonite Sulphur + Humic/Vermicompost.',
      kn: '20:20:0:13 (13% ಗಂಧಕ ಸಹಿತ) + ಜಿಂಕ್ ಸಲ್ಫೇಟ್ / ಬೆಂಟೋನೈಟ್ ಗಂಧಕ + ಎರೆಹುಳು/ಹ್ಯೂಮಿಕ್ ಗೊಬ್ಬರ ಬಳಸಿ.',
    },
    recommendedProductIds: [
      'prod-aps-20-20',
      'prod-zinc-sulphate',
      'prod-bentonite-sulphur',
      'prod-vermicompost',
      'prod-psb-liquid',
      'prod-boron-20',
    ],
  },
];

export const SHC_MATCHER_RULES: readonly ShcMatcherRule[] = [
  {
    id: 'shc-high-ph',
    question: { en: 'Soil Health Card shows pH above 7.5 (Alkaline)?', kn: 'ಮಣ್ಣು ಆರೋಗ್ಯ ಕಾರ್ಡ್‌ನಲ್ಲಿ pH 7.5 ಕ್ಕಿಂತ ಹೆಚ್ಚಿದೆಯೇ?' },
    threshold: { en: 'pH > 7.5 (65%+ of Tamatadahalli plots)', kn: 'pH > 7.5 (ಕ್ಷಾರ ಮಣ್ಣು)' },
    actionAdvice: {
      en: 'Ask for Agricultural Gypsum or Bentonite Sulphur 90%, plus PSB + Chelated Zn-EDTA / Fe-EDTA.',
      kn: 'ಅಂಗಡಿಯಲ್ಲಿ ಕೃಷಿ ಜಿಪ್ಸಂ ಅಥವಾ ಬೆಂಟೋನೈಟ್ ಗಂಧಕ 90%, PSB ಮತ್ತು ಕಿಲೇಟೆಡ್ Zn-EDTA / Fe-EDTA ಕೇಳಿ.',
    },
    avoidNote: { en: 'Do NOT apply Lime / Dolomite!', kn: 'ಸುಣ್ಣ (Lime) ಹಾಕಬೇಡಿ!' },
    productIds: ['prod-gypsum', 'prod-bentonite-sulphur', 'prod-psb-liquid', 'prod-zinc-edta'],
  },
  {
    id: 'shc-low-ph',
    question: { en: 'Red upland plot shows pH below 6.5 (Acidic)?', kn: 'ಕೆಂಪು ಮಣ್ಣಿನ ತೋಟದಲ್ಲಿ pH 6.5 ಕ್ಕಿಂತ ಕಡಿಮೆ ಇದೆಯೇ?' },
    threshold: { en: 'pH < 6.5 (Isolated red patches)', kn: 'pH < 6.5 (ಆಮ್ಲೀಯ ಕೆಂಪು ಮಣ್ಣು)' },
    actionAdvice: {
      en: 'Apply Agricultural Dolomite / Lime 3 weeks before basal fertilizer (per SHC rate).',
      kn: 'ಗೊಬ್ಬರ ಹಾಕುವ 3 ವಾರ ಮೊದಲು ಪ್ರತಿ ಎಕರೆಗೆ ಶಿಫಾರಸಿನಂತೆ ಕೃಷಿ ಸುಣ್ಣ/ಡೋಲೋಮೈಟ್ ಹಾಕಿ.',
    },
    avoidNote: { en: 'Do not mix lime directly with Urea.', kn: 'ಯೂರಿಯಾ ಜೊತೆ ಸುಣ್ಣ ಬೆರೆಸಬೇಡಿ.' },
    productIds: ['prod-ag-lime', 'prod-vermicompost'],
  },
  {
    id: 'shc-low-zn',
    question: { en: 'Low Zinc (< 0.6 mg/kg) on SHC?', kn: 'ಜಿಂಕ್ (Zn) ಕೊರತೆ ಇದೆಯೇ (< 0.6 mg/kg)?' },
    threshold: { en: '78.85% of Beguru watershed is Zn-deficient (mean 0.46 mg/kg)', kn: 'ಬೇಗೂರು ಭಾಗದ 79% ಮಣ್ಣಿನಲ್ಲಿ ಜಿಂಕ್ ಕೊರತೆ ಇದೆ' },
    actionAdvice: {
      en: 'Ask for Zinc Sulphate 21% (10 kg/acre in red/neutral soil) or Chelated Zn-EDTA 12% (black alkaline soil).',
      kn: 'ಕೆಂಪು ಮಣ್ಣಿಗೆ ಜಿಂಕ್ ಸಲ್ಫೇಟ್ 21% (ಪ್ರತಿ ಎಕರೆಗೆ 10 ಕೆ.ಜಿ) ಅಥವಾ ಕಪ್ಪು ಮಣ್ಣಿಗೆ Zn-EDTA 12% ಬಳಸಿ.',
    },
    avoidNote: { en: 'Never mix Zinc Sulphate directly with DAP.', kn: 'ಜಿಂಕ್ ಅನ್ನು ಡಿಎಪಿ ಜೊತೆ ನೇರವಾಗಿ ಬೆರೆಸಬೇಡಿ.' },
    productIds: ['prod-zinc-sulphate', 'prod-zinc-edta'],
  },
  {
    id: 'shc-low-sulphur',
    question: { en: 'Low Sulphur (< 10 mg/kg) on SHC?', kn: 'ಗಂಧಕ (Sulphur) ಕೊರತೆ ಇದೆಯೇ (< 10 mg/kg)?' },
    threshold: { en: 'Hebburu watershed tested 0.26–9.51 mg/kg (Severely Low)', kn: 'ಹೆಬ್ಬೂರು ಭಾಗದಲ್ಲಿ ಗಂಧಕ ತೀವ್ರ ಕಡಿಮೆ (0.26–9.51 mg/kg)' },
    actionAdvice: {
      en: 'Ask for Bentonite Sulphur 90%, SSP, Ammonium Sulphate, or 20:20:0:13 APS — essential for Onion pungency & Chilli.',
      kn: 'ಈರುಳ್ಳಿ ಗಡ್ಡೆ ಗಾತ್ರ/ಖಾರ ಮತ್ತು ಮೆಣಸಿನಕಾಯಿಗೆ ಬೆಂಟೋನೈಟ್ ಗಂಧಕ, SSP, ಅಮೋನಿಯಂ ಸಲ್ಫೇಟ್ ಅಥವಾ 20:20:0:13 ಬಳಸಿ.',
    },
    avoidNote: { en: 'Avoid WDG Sulphur sprays above 32°C.', kn: '32°C ಗಿಂತ ಹೆಚ್ಚಿನ ಬಿಸಿಲಿನಲ್ಲಿ ಗಂಧಕ ಸಿಂಪಡಣೆ ಬೇಡ.' },
    productIds: ['prod-bentonite-sulphur', 'prod-aps-20-20', 'prod-ammonium-sulphate', 'prod-ssp', 'prod-wettable-sulphur'],
  },
  {
    id: 'shc-low-fe',
    question: { en: 'Leaf yellowing (chlorosis) in Black Soil Arecanut / Pomegranate / Banana?', kn: 'ಕಪ್ಪು ಮಣ್ಣಿನ ಅಡಿಕೆ, ದಾಳಿಂಬೆ, ಬಾಳೆ ಎಲೆ ಹಳದಿಯಾಗುತ್ತಿದೆಯೇ?' },
    threshold: { en: 'Alkaline Iron lockup (Tamatadahalli pockets)', kn: 'ಕ್ಷಾರ ಮಣ್ಣಿನಲ್ಲಿ ಕಬ್ಬಿಣ (Fe) ಕೊರತೆ' },
    actionAdvice: {
      en: 'Ask for Chelated Fe-EDTA 12% (foliar or drip) + Humic acid to unlock root uptake.',
      kn: 'ಕಿಲೇಟೆಡ್ ಕಬ್ಬಿಣ (Fe-EDTA 12%) ಸಿಂಪಡಣೆ ಅಥವಾ ಡ್ರಿಪ್ ಮೂಲಕ ನೀಡಿ + ಹ್ಯೂಮಿಕ್ ಬಳಸಿ.',
    },
    avoidNote: { en: 'Do NOT dump extra Urea for young-leaf yellowing.', kn: 'ಹೊಸ ಎಲೆ ಹಳದಿಯಾದಾಗ ಹೆಚ್ಚುವರಿ ಯೂರಿಯಾ ಹಾಕಬೇಡಿ.' },
    productIds: ['prod-iron-edta', 'prod-seaweed-extract', 'prod-humic-granules'],
  },
  {
    id: 'shc-low-boron',
    question: { en: 'Areca nut splitting, Coconut button drop, or Pomegranate cracking?', kn: 'ಅಡಿಕೆ ಕಾಯಿ ಸೀಳುವುದು, ತೆಂಗಿನ ಎಳೆಯ ಕಾಯಿ ಉದುರುವಿಕೆ, ದಾಳಿಂಬೆ ಒಡೆಯುತ್ತಿದೆಯೇ?' },
    threshold: { en: 'Boron deficiency risk in horticulture & palms', kn: 'ತೋಟಗಾರಿಕೆ ಬೆಳೆಗಳಲ್ಲಿ ಬೋರಾನ್ ಕೊರತೆ' },
    actionAdvice: {
      en: 'Ask for Boron 20% (Solubor) or Areca/Coconut Special Micronutrient grade.',
      kn: 'ಬೋರಾನ್ 20% (ಸೊಲ್ಯೂಬೋರ್) ಅಥವಾ ಅಡಿಕೆ/ತೆಂಗು ವಿಶೇಷ ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶ ಗ್ರೇಡ್ ಕೇಳಿ.',
    },
    avoidNote: { en: 'Never exceed recommended Boron dose; do not mix with Calcium Nitrate.', kn: 'ಶಿಫಾರಸು ಪ್ರಮಾಣ ಮೀರಬೇಡಿ; ಕ್ಯಾಲ್ಸಿಯಂ ನೈಟ್ರೇಟ್ ಜೊತೆ ಬೆರೆಸಬೇಡಿ.' },
    productIds: ['prod-boron-20', 'prod-areca-coconut-special'],
  },
];

export const AJJAMPURA_GAP_COLLECTIONS: readonly AjjampuraGapCollection[] = [
  {
    id: 'gap-zinc-sulphur',
    badge: { en: 'HIGH IMPACT · ~79% Zn & S DEFICIT', kn: 'ಅತಿ ಅಗತ್ಯ · 79% ಜಿಂಕ್ ಮತ್ತು ಗಂಧಕ ಕೊರತೆ' },
    name: { en: 'Zinc & Sulphur Boosters', kn: 'ಜಿಂಕ್ ಮತ್ತು ಗಂಧಕ ಪೂರಕಗಳು' },
    gapReason: {
      en: '78.85% of Beguru tested Zinc-deficient and Hebburu Sulphur is severely low (0.26–9.51 mg/kg).',
      kn: 'ಬೇಗೂರಿನಲ್ಲಿ 79% ಜಿಂಕ್ ಕೊರತೆ ಮತ್ತು ಹೆಬ್ಬೂರಿನಲ್ಲಿ ಗಂಧಕ ತೀವ್ರ ಕಡಿಮೆ ಇದೆ.',
    },
    cropMapping: {
      en: 'Onion bulb weight/pungency, Chilli, Ragi, Maize & Pulses.',
      kn: 'ಈರುಳ್ಳಿ ಗಡ್ಡೆ ತೂಕ/ಖಾರ, ಮೆಣಸಿನಕಾಯಿ, ರಾಗಿ, ಮೆಕ್ಕೆಜೋಳ ಮತ್ತು ಕಡಲೆ/ತೊಗರಿ.',
    },
    productIds: [
      'prod-zinc-sulphate',
      'prod-zinc-edta',
      'prod-bentonite-sulphur',
      'prod-wettable-sulphur',
      'prod-ammonium-sulphate',
      'prod-ssp',
    ],
  },
  {
    id: 'gap-alkaline-correctors',
    badge: { en: 'FOR KAPPU MANNU (pH > 7.5)', kn: 'ಕಪ್ಪು ಮಣ್ಣು (pH > 7.5) ಸುಧಾರಣೆ' },
    name: { en: 'Alkaline Soil Correctors', kn: 'ಕ್ಷಾರ ಮಣ್ಣು ಸುಧಾರಕಗಳು' },
    gapReason: {
      en: '>65% of Tamatadahalli black soils are alkaline, locking Phosphorus & Iron. Never apply lime here.',
      kn: 'ತಮ್ಮಟದಹಳ್ಳಿ ಕಪ್ಪು ಮಣ್ಣು ಕ್ಷಾರಯುತವಾಗಿದ್ದು ರಂಜಕ ಮತ್ತು ಕಬ್ಬಿಣವನ್ನು ತಡೆಯುತ್ತದೆ. ಇಲ್ಲಿ ಸುಣ್ಣ ಹಾಕಬೇಡಿ.',
    },
    cropMapping: {
      en: 'Black-soil Arecanut, Banana, Pomegranate, Onion & Bengal Gram.',
      kn: 'ಕಪ್ಪು ಮಣ್ಣಿನ ಅಡಿಕೆ, ಬಾಳೆ, ದಾಳಿಂಬೆ, ಈರುಳ್ಳಿ ಮತ್ತು ಕಡಲೆ.',
    },
    productIds: [
      'prod-gypsum',
      'prod-bentonite-sulphur',
      'prod-iron-edta',
      'prod-zinc-edta',
      'prod-psb-liquid',
      'prod-vam-mycorrhiza',
    ],
  },
  {
    id: 'gap-drip-wsf',
    badge: { en: 'UPPER BHADRA & BOREWELL DRIP', kn: 'ಭದ್ರಾ ಮೇಲ್ದಂಡೆ ಮತ್ತು ಹನಿ ನೀರಾವರಿ' },
    name: { en: 'Drip / Water-Soluble (WSF)', kn: 'ಡ್ರಿಪ್ / ನೀರಿನಲ್ಲಿ ಕರಗುವ ಗೊಬ್ಬರಗಳು' },
    gapReason: {
      en: 'Built for tight borewell schedules (11 m post-monsoon to 45.5 m summer) and micro-irrigation mandates.',
      kn: 'ಬೇಸಿಗೆಯಲ್ಲಿ ಕಡಿಮೆಯಾಗುವ ಬೋರ್‌ವೆಲ್ ನೀರಿನಲ್ಲಿ ಹನಿ ನೀರಾವರಿ ಪೋಷಣೆಗಾಗಿ.',
    },
    cropMapping: {
      en: 'Drip-irrigated Arecanut, Banana, Pomegranate, Chilli & Onion.',
      kn: 'ಹನಿ ನೀರಾವರಿ ಅಡಿಕೆ, ಬಾಳೆ, ದಾಳಿಂಬೆ, ಮೆಣಸಿನಕಾಯಿ ಮತ್ತು ಈರುಳ್ಳಿ.',
    },
    productIds: [
      'prod-wsf-19',
      'prod-wsf-12-61-0',
      'prod-wsf-13-0-45',
      'prod-wsf-0-52-34',
      'prod-sop',
      'prod-calcium-nitrate',
    ],
  },
  {
    id: 'gap-orchard-micro',
    badge: { en: 'ORCHARD & SUMMER ANTI-STRESS', kn: 'ತೋಟಗಾರಿಕೆ ಮತ್ತು ಬೇಸಿಗೆ ಒತ್ತಡ ತಡೆ' },
    name: { en: 'Orchard & Micronutrient Mixes', kn: 'ತೋಟದ ಬೆಳೆ ಮತ್ತು ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳು' },
    gapReason: {
      en: 'Stops Boron-driven nut splitting, button drop & fruit cracking; protects orchards during Jan–Apr heat.',
      kn: 'ಅಡಿಕೆ ಸೀಳುವುದು, ತೆಂಗಿನ ಎಳೆಯ ಕಾಯಿ ಉದುರುವುದು, ದಾಳಿಂಬೆ ಒಡೆಯುವುದು ಮತ್ತು ಬೇಸಿಗೆ ಒತ್ತಡ ತಡೆಯುತ್ತದೆ.',
    },
    cropMapping: {
      en: 'Arecanut, Coconut, Pomegranate, Mango & Banana.',
      kn: 'ಅಡಿಕೆ, ತೆಂಗು, ದಾಳಿಂಬೆ, ಮಾವು ಮತ್ತು ಬಾಳೆ.',
    },
    productIds: [
      'prod-boron-20',
      'prod-areca-coconut-special',
      'prod-seaweed-extract',
      'prod-humic-granules',
      'prod-mgso4',
    ],
  },
  {
    id: 'gap-bulk-basal',
    badge: { en: 'AADHAAR e-POS IN-STORE PICKUP', kn: 'ಆಧಾರ್ e-POS ಬಯೋಮೆಟ್ರಿಕ್ ಬಿಲ್ಲಿಂಗ್' },
    name: { en: 'Bulk / Subsidized Basal Fertilizers', kn: 'ಸಬ್ಸಿಡಿ ಮೂಲ ರಸಗೊಬ್ಬರ ಚೀಲಗಳು' },
    gapReason: {
      en: '20:20:0:13 (APS) adds 13% Sulphur; Urea/DAP/MOP/10:26:26 require in-store Aadhaar biometric verification.',
      kn: '20:20:0:13 ಗೊಬ್ಬರದಲ್ಲಿ 13% ಗಂಧಕ ಇದೆ; ಯೂರಿಯಾ/ಡಿಎಪಿ/ಎಂಒಪಿ ಖರೀದಿಗೆ ಅಂಗಡಿಯಲ್ಲಿ ಆಧಾರ್ ಬಯೋಮೆಟ್ರಿಕ್ ಕಡ್ಡಾಯ.',
    },
    cropMapping: {
      en: 'Basal & split dosing across Ragi, Maize, Jowar, Onion & Perennials.',
      kn: 'ರಾಗಿ, ಮೆಕ್ಕೆಜೋಳ, ಜೋಳ, ಈರುಳ್ಳಿ ಮತ್ತು ತೋಟದ ಬೆಳೆಗಳ ಮೂಲ/ಮೇಲು ಗೊಬ್ಬರ.',
    },
    productIds: [
      'prod-urea',
      'prod-dap',
      'prod-mop',
      'prod-npk-10-26-26',
      'prod-aps-20-20',
    ],
  },
];

export const AJJAMPURA_SEASONAL_BANNERS: readonly AjjampuraSeasonalBanner[] = [
  {
    id: 'kharif',
    monthsLabel: { en: 'May – August · Kharif (Mungaru)', kn: 'ಮೇ – ಆಗಸ್ಟ್ · ಮುಂಗಾರು (ಖಾರಿಫ್)' },
    rainfallShare: { en: '~60% of annual rainfall', kn: 'ವಾರ್ಷಿಕ ಮಳೆಯ ~60% ಭಾಗ' },
    headline: {
      en: 'Onion Basal Sulphur, Ragi/Maize Zn Kits & Areca Monsoon Protection',
      kn: 'ಈರುಳ್ಳಿ ಗಂಧಕ, ರಾಗಿ/ಮೆಕ್ಕೆಜೋಳ ಜಿಂಕ್ ಕಿಟ್ ಮತ್ತು ಅಡಿಕೆ ಮಳೆಗಾಲದ ರಕ್ಷಣೆ',
    },
    actionSummary: {
      en: 'Pair Onion basal SSP / 20:20:0:13 + Bentonite Sulphur, add Zinc Sulphate on Ragi/Maize (avoid mixing with DAP), and spray preventive Copper for Arecanut Koleroga.',
      kn: 'ಈರುಳ್ಳಿಗೆ ಎಸ್.ಎಸ್.ಪಿ / 20:20:0:13 + ಬೆಂಟೋನೈಟ್ ಗಂಧಕ, ರಾಗಿ/ಮೆಕ್ಕೆಜೋಳಕ್ಕೆ ಜಿಂಕ್ ಸಲ್ಫೇಟ್ (ಡಿಎಪಿ ಜೊತೆ ಬೆರೆಸಬೇಡಿ) ಹಾಗೂ ಅಡಿಕೆ ಕೊಳೆರೋಗಕ್ಕೆ ತಾಮ್ರದ ಸಿಂಪಡಣೆ ಮಾಡಿ.',
    },
    priorityInputs: [
      { productId: 'prod-aps-20-20', label: { en: '20:20:0:13 (13% S)', kn: '20:20:0:13 (13% ಗಂಧಕ)' } },
      { productId: 'prod-zinc-sulphate', label: { en: 'Zinc Sulphate 21%', kn: 'ಜಿಂಕ್ ಸಲ್ಫೇಟ್ 21%' } },
      { productId: 'prod-coc-50', label: { en: 'COC 50% WP (Koleroga)', kn: 'ತಾಮ್ರದ ಆಕ್ಸಿಕ್ಲೋರೈಡ್' } },
    ],
    advisoryTip: {
      en: 'Check stock for Urea, DAP & 20:20:0:13 before boarding the bus to Ajjampura Bus Stand.',
      kn: 'ಅಜ್ಜಂಪುರ ಬಸ್ ನಿಲ್ದಾಣಕ್ಕೆ ಬರುವ ಮುನ್ನ ಯೂರಿಯಾ, ಡಿಎಪಿ ಮತ್ತು 20:20:0:13 ದಾಸ್ತಾನು ಪರಿಶೀಲಿಸಿ.',
    },
  },
  {
    id: 'rabi',
    monthsLabel: { en: 'September – December · Rabi (Hingaru)', kn: 'ಸೆಪ್ಟೆಂಬರ್ – ಡಿಸೆಂಬರ್ · ಹಿಂಗಾರು (ರಬಿ)' },
    rainfallShare: { en: '~33% of annual rainfall', kn: 'ವಾರ್ಷಿಕ ಮಳೆಯ ~33% ಭಾಗ' },
    headline: {
      en: 'Black-Soil Residual Moisture Pulses (Bengal Gram/Jowar) + Areca/Coconut 2nd Split & Boron',
      kn: 'ಕಪ್ಪು ಮಣ್ಣಿನ ಕಡಲೆ/ಜೋಳಕ್ಕೆ ಪೋಷಣೆ + ಅಡಿಕೆ/ತೆಂಗು 2ನೇ ಕಂತು ಮತ್ತು ಬೋರಾನ್',
    },
    actionSummary: {
      en: 'On Kappu Mannu residual moisture, pair Bengal Gram / Jowar basal nutrition with PSB + Bentonite Sulphur (NO Lime!). Apply 2nd NPK split + Boron 20% to stop Areca nut splitting.',
      kn: 'ಕಪ್ಪು ಮಣ್ಣಿನ ತೇವಾಂಶದಲ್ಲಿ ಕಡಲೆ/ಜೋಳಕ್ಕೆ PSB + ಬೆಂಟೋನೈಟ್ ಗಂಧಕ ನೀಡಿ (ಸುಣ್ಣ ಬೇಡ!). ಅಡಿಕೆ/ತೆಂಗಿಗೆ 2ನೇ ಕಂತಿನ ಗೊಬ್ಬರ ಮತ್ತು ಬೋರಾನ್ 20% ಹಾಕಿ.',
    },
    priorityInputs: [
      { productId: 'prod-psb-liquid', label: { en: 'PSB Biofertilizer', kn: 'ಪಿ.ಎಸ್.ಬಿ ಜೈವಿಕ ಗೊಬ್ಬರ' } },
      { productId: 'prod-boron-20', label: { en: 'Boron 20% (Solubor)', kn: 'ಬೋರಾನ್ 20%' } },
      { productId: 'prod-bentonite-sulphur', label: { en: 'Bentonite Sulphur 90%', kn: 'ಬೆಂಟೋನೈಟ್ ಗಂಧಕ 90%' } },
    ],
    advisoryTip: {
      en: 'Tamatadahalli & Kadur-road black soils lock Phosphorus & Zinc — use PSB + Zn-EDTA.',
      kn: 'ತಮ್ಮಟದಹಳ್ಳಿ–ಕಡೂರು ಕಪ್ಪು ಮಣ್ಣಿನಲ್ಲಿ ರಂಜಕ/ಜಿಂಕ್ ಅಂಟಿಕೊಳ್ಳುತ್ತದೆ — PSB + Zn-EDTA ಬಳಸಿ.',
    },
  },
  {
    id: 'summer',
    monthsLabel: { en: 'January – April · Summer Stress', kn: 'ಜನವರಿ – ಏಪ್ರಿಲ್ · ಬೇಸಿಗೆ ಮತ್ತು ಹನಿ ನೀರಾವರಿ' },
    rainfallShare: { en: '~6% of annual rainfall · Borewells ~45.5 m', kn: 'ಕೇವಲ ~6% ಮಳೆ · ಬೋರ್‌ವೆಲ್ ~45.5 ಮೀ ಆಳ' },
    headline: {
      en: 'Drip Fertigation Schedules, Potash/Humic Drought Defense & Mulching',
      kn: 'ಹನಿ ನೀರಾವರಿ ಗೊಬ್ಬರ ವೇಳಾಪಟ್ಟಿ, ಪೊಟ್ಯಾಶ್/ಹ್ಯೂಮಿಕ್ ಬರ ತಡೆ ಮತ್ತು ಮಲ್ಚಿಂಗ್',
    },
    actionSummary: {
      en: 'As Hebburu borewells drop from 11 m to ~45.5 m, shift orchards & vegetables to WSF drip schedules (13:0:45 / 0:0:50 SOP), Humic + Seaweed anti-stress sprays, and reflective mulch.',
      kn: 'ಬೇಸಿಗೆಯಲ್ಲಿ ಬೋರ್‌ವೆಲ್ ನೀರು ಕಡಿಮೆಯಾಗುವುದರಿಂದ 13:0:45 / 0:0:50 SOP ಡ್ರಿಪ್, ಹ್ಯೂಮಿಕ್/ಕಡಲಕಳೆ ಸಾರ ಸಿಂಪಡಣೆ ಮತ್ತು ಮಲ್ಚಿಂಗ್ ಮೂಲಕ ತೇವಾಂಶ ಉಳಿಸಿ.',
    },
    priorityInputs: [
      { productId: 'prod-wsf-13-0-45', label: { en: '13:0:45 Drip WSF', kn: '13:0:45 ಡ್ರಿಪ್ ಗೊಬ್ಬರ' } },
      { productId: 'prod-seaweed-extract', label: { en: 'Seaweed + Humic Anti-Stress', kn: 'ಕಡಲಕಳೆ + ಹ್ಯೂಮಿಕ್' } },
      { productId: 'prod-mulch-film', label: { en: 'Silver-Black Mulch Film', kn: 'ಮಲ್ಚಿಂಗ್ ಹಾಳೆ' } },
    ],
    advisoryTip: {
      en: 'Upper Bhadra micro-irrigation orchards: run Calcium Nitrate in Tank A on separate days from phosphates.',
      kn: 'ಡ್ರಿಪ್ ತೋಟಗಳಲ್ಲಿ ಕ್ಯಾಲ್ಸಿಯಂ ನೈಟ್ರೇಟ್ ಅನ್ನು ರಂಜಕ ಗೊಬ್ಬರಗಳಿಗಿಂತ ಪ್ರತ್ಯೇಕ ದಿನ ನೀಡಿ.',
    },
  },
];

export function getActiveAjjampuraSeason(date = new Date()): AjjampuraSeasonKey {
  const month = date.getMonth() + 1; // 1..12
  if (month >= 5 && month <= 8) return 'kharif';
  if (month >= 9 && month <= 12) return 'rabi';
  return 'summer';
}
