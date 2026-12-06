import type { DivisionId, LocalizedText, SubcategoryMeta } from '../contracts';

export const DIVISIONS: readonly {
  readonly id: DivisionId;
  readonly name: LocalizedText;
  readonly description: LocalizedText;
}[] = [
  {
    id: 'fertilizers',
    name: { en: 'Fertilizers', kn: 'ರಸಗೊಬ್ಬರಗಳು' },
    description: {
      en: 'Subsidized Aadhaar-iPOS NPK bags, micronutrients, organic manures & drip water-soluble grades.',
      kn: 'ಆಧಾರ್-ಐಪೋಸ್ ಸಬ್ಸಿಡಿ ಗೊಬ್ಬರಗಳು, ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳು, ಸಾವಯವ ಮತ್ತು ಹನಿ ನೀರಾವರಿ ಗೊಬ್ಬರಗಳು.',
    },
  },
  {
    id: 'crop_protection',
    name: { en: 'Crop Protection', kn: 'ಬೆಳೆ ಸಂರಕ್ಷಣೆ' },
    description: {
      en: 'CIB&RC-registered insecticides, fungicides, herbicides, acaricides & biological solutions.',
      kn: 'ಸಿ.ಐ.ಬಿ & ಆರ್.ಸಿ ನೋಂದಾಯಿತ ಕೀಟನಾಶಕ, ಶಿಲೀಂಧ್ರನಾಶಕ, ಕಳೆನಾಶಕ, ನುಸಿ ನಾಶಕ ಮತ್ತು ಜೈವಿಕ ಉತ್ಪನ್ನಗಳು.',
    },
  },
  {
    id: 'other_products',
    name: { en: 'Other Products', kn: 'ಇತರ ಕೃಷಿ ಸಾಮಗ್ರಿಗಳು' },
    description: {
      en: 'Certified & TL seeds, growth regulators, soil conditioners, sprayers, traps & PPE kits.',
      kn: 'ಪ್ರಮಾಣೀಕೃತ ಬಿತ್ತನೆ ಬೀಜಗಳು, ಬೆಳವಣಿಗೆ ನಿಯಂತ್ರಕಗಳು, ಮಣ್ಣು ಸುಧಾರಕ, ಸ್ಪ್ರೇಯರ್ ಮತ್ತು ಸುರಕ್ಷತಾ ಕಿಟ್‌ಗಳು.',
    },
  },
];

export const SUBCATEGORIES: readonly SubcategoryMeta[] = [
  // 1. Fertilizers (8)
  { id: 'nitrogenous', division: 'fertilizers', name: { en: 'Nitrogenous', kn: 'ಸಾರಜನಕ ಗೊಬ್ಬರಗಳು' }, shortDesc: { en: 'Neem Urea 45 kg, Nano Urea, Ammonium Sulphate', kn: 'ಬೇವು ಲೇಪಿತ ಯೂರಿಯಾ, ನ್ಯಾನೋ ಯೂರಿಯಾ' }, iconId: 'fertilizer' },
  { id: 'phosphatic', division: 'fertilizers', name: { en: 'Phosphatic', kn: 'ರಂಜಕ ಗೊಬ್ಬರಗಳು' }, shortDesc: { en: 'DAP 18:46:0, SSP 16% + S, Nano DAP', kn: 'ಡಿಎಪಿ, ಎಸ್.ಎಸ್.ಪಿ, ನ್ಯಾನೋ ಡಿಎಪಿ' }, iconId: 'fertilizer' },
  { id: 'potassic', division: 'fertilizers', name: { en: 'Potassic', kn: 'ಪೊಟ್ಯಾಶ್ ಗೊಬ್ಬರಗಳು' }, shortDesc: { en: 'MOP 0:0:60 & SOP 0:0:50+17.5S', kn: 'ಎಂಒಪಿ ಮತ್ತು ಎಸ್.ಒ.ಪಿ ಪೊಟ್ಯಾಶ್' }, iconId: 'fertilizer' },
  { id: 'complex_fertilizers', division: 'fertilizers', name: { en: 'Complex Fertilizers', kn: 'ಸಂಯುಕ್ತ ರಸಗೊಬ್ಬರಗಳು' }, shortDesc: { en: '20:20:0:13, 10:26:26, 12:32:16, 17:17:17', kn: '20:20:0:13, 10:26:26, 12:32:16' }, iconId: 'fertilizer' },
  { id: 'micronutrients', division: 'fertilizers', name: { en: 'Micronutrients', kn: 'ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳು' }, shortDesc: { en: 'Zinc Sulphate, Chelated EDTA, Boron, IIHR Special', kn: 'ಜಿಂಕ್, ಕಿಲೇಟೆಡ್ ಇಡಿಟಿಎ, ಬೋರಾನ್' }, iconId: 'micronutrient' },
  { id: 'organic_fertilizers', division: 'fertilizers', name: { en: 'Organic Fertilizers', kn: 'ಸಾವಯವ ಗೊಬ್ಬರಗಳು' }, shortDesc: { en: 'Vermicompost, Neem Cake, PROM, City Compost', kn: 'ಎರೆಹುಳು ಗೊಬ್ಬರ, ಬೇವಿನ ಹಿಂಡಿ, ಪ್ರೋಮ್' }, iconId: 'organic' },
  { id: 'biofertilizers', division: 'fertilizers', name: { en: 'Biofertilizers', kn: 'ಜೈವಿಕ ಗೊಬ್ಬರಗಳು' }, shortDesc: { en: 'Rhizobium, Azospirillum, PSB, KMB, VAM', kn: 'ರೈಜೋಬಿಯಂ, ಪಿ.ಎಸ್.ಬಿ, ವ್ಯಾಂ' }, iconId: 'bio' },
  { id: 'water_soluble', division: 'fertilizers', name: { en: 'Water-Soluble Fertilizers', kn: 'ನೀರಿನಲ್ಲಿ ಕರಗುವ ಗೊಬ್ಬರಗಳು' }, shortDesc: { en: '19:19:19, 12:61:0, 0:52:34, 13:0:45, Ca(NO₃)₂', kn: '19:19:19, 12:61:0, 0:52:34, 13:0:45' }, iconId: 'drip' },

  // 2. Crop Protection (6)
  { id: 'insecticides', division: 'crop_protection', name: { en: 'Insecticides', kn: 'ಕೀಟನಾಶಕಗಳು' }, shortDesc: { en: 'Stem borer, thrips & pod borer controls', kn: 'ಕಾಂಡ ಕೊರಕ, ನುಸಿ, ಹಸಿರು ಹುಳು ನಿಯಂತ್ರಣ' }, iconId: 'insecticide' },
  { id: 'fungicides', division: 'crop_protection', name: { en: 'Fungicides', kn: 'ಶಿಲೀಂಧ್ರನಾಶಕಗಳು' }, shortDesc: { en: 'Koleroga, blast, leaf spot & rust protection', kn: 'ಕೊಳೆರೋಗ, ಬೆಂಕಿ ರೋಗ, ಎಲೆ ಚುಕ್ಕೆ ನಿಯಂತ್ರಣ' }, iconId: 'fungicide' },
  { id: 'herbicides', division: 'crop_protection', name: { en: 'Herbicides', kn: 'ಕಳೆನಾಶಕಗಳು' }, shortDesc: { en: 'Pre-emergence & selective crop weed control', kn: 'ಮೊಳಕೆ ಪೂರ್ವ ಮತ್ತು ಆಯ್ದ ಕಳೆ ನಿಯಂತ್ರಣ' }, iconId: 'herbicide' },
  { id: 'nematicides', division: 'crop_protection', name: { en: 'Nematicides', kn: 'ಜಂತುಹುಳು / ನೆಮಟೋಡ್ ನಾಶಕಗಳು' }, shortDesc: { en: 'Root-knot nematode & soil root-zone care', kn: 'ಬೇರು ಗಂಟು ಹುಳು ಮತ್ತು ಬೇರು ರಕ್ಷಣೆ' }, iconId: 'nematicide' },
  { id: 'acaricides', division: 'crop_protection', name: { en: 'Acaricides / Miticides', kn: 'ನುಸಿ ನಾಶಕಗಳು' }, shortDesc: { en: 'Chilli murda mites, red spider & wettable sulphur', kn: 'ಮೆಣಸಿನಕಾಯಿ ಮುರುಟು ಮತ್ತು ಕೆಂಪು ನುಸಿ ನಾಶಕ' }, iconId: 'acaricide' },
  { id: 'biopesticides', division: 'crop_protection', name: { en: 'Biopesticides', kn: 'ಜೈವಿಕ ಕೀಟ / ರೋಗ ನಾಶಕಗಳು' }, shortDesc: { en: 'Azadirachtin, Trichoderma, Pseudomonas, Beauveria', kn: 'ಬೇವಿನ ಎಣ್ಣೆ, ಟ್ರೈಕೋಡರ್ಮಾ, ಸುಡೋಮೊನಾಸ್' }, iconId: 'bio' },

  // 3. Other Products (4)
  { id: 'seeds', division: 'other_products', name: { en: 'Seeds', kn: 'ಬಿತ್ತನೆ ಬೀಜಗಳು' }, shortDesc: { en: 'Ragi GPU-28, Paddy, Maize, Arka Vegetables, Bt Cotton', kn: 'ರಾಗಿ, ಭತ್ತ, ಮೆಕ್ಕೆಜೋಳ, ಅರ್ಕಾ ತರಕಾರಿ ಬೀಜಗಳು' }, iconId: 'seed' },
  { id: 'pgr', division: 'other_products', name: { en: 'Plant Growth Regulators', kn: 'ಸಸ್ಯ ಬೆಳವಣಿಗೆ ನಿಯಂತ್ರಕಗಳು' }, shortDesc: { en: 'NAA flower-drop control, Seaweed & Humic', kn: 'ಹೂವು ಉದುರುವಿಕೆ ತಡೆ, ಕಡಲಕಳೆ ಸಾರ' }, iconId: 'pgr' },
  { id: 'soil_conditioners', division: 'other_products', name: { en: 'Soil Conditioners', kn: 'ಮಣ್ಣು ಸುಧಾರಕಗಳು' }, shortDesc: { en: 'Ag Lime, Dolomite, Gypsum, Bentonite Sulphur', kn: 'ಕೃಷಿ ಸುಣ್ಣ, ಜಿಪ್ಸಂ, ಗಂಧಕ' }, iconId: 'soil' },
  { id: 'accessories', division: 'other_products', name: { en: 'Agricultural Accessories', kn: 'ಕೃಷಿ ಪರಿಕರಗಳು' }, shortDesc: { en: '16L Sprayers, Sticky Traps, Mulch Film, PPE Kits', kn: '16 ಲೀ ಸ್ಪ್ರೇಯರ್, ಅಂಟು ಬಲೆ, ಸುರಕ್ಷತಾ ಕಿಟ್' }, iconId: 'hardware' },
];
