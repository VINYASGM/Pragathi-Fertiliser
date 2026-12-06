import type { BrandRecord, StoreProfile } from '../contracts';

export const STORE_PROFILE: StoreProfile = {
  name: {
    en: 'Pragathi Fertiliser & Agri Inputs',
    kn: 'ಪ್ರಗತಿ ಫರ್ಟಿಲೈಸರ್ ಮತ್ತು ಕೃಷಿ ಸಾಮಗ್ರಿ ಮಳಿಗೆ',
  },
  tagline: {
    en: 'Licensed Offline Agri-Input Store · Genuine Sealed Packs · Verified Agronomic Guidance',
    kn: 'ಅಧಿಕೃತ ಕೃಷಿ ಸಾಮಗ್ರಿ ಮಳಿಗೆ · ಅಸಲಿ ಸೀಲ್ಡ್ ಪ್ಯಾಕ್‌ಗಳು · ದೃಢೀಕೃತ ಕೃಷಿ ಮಾರ್ಗದರ್ಶನ',
  },
  shortAddress: {
    en: 'Opp. APMC Main Gate, M.C. Road, Mandya, Karnataka',
    kn: 'ಎಪಿಎಂಸಿ ಮುಖ್ಯ ದ್ವಾರದ ಎದುರು, ಎಂ.ಸಿ. ರಸ್ತೆ, ಮಂಡ್ಯ, ಕರ್ನಾಟಕ',
  },
  fullAddress: {
    en: 'Shop No. 14, Ground Floor, Opp. APMC Main Gate, Mysore–Bengaluru M.C. Road, Mandya – 571401, Karnataka',
    kn: 'ಅಂಗಡಿ ಸಂಖ್ಯೆ 14, ನೆಲ ಮಹಡಿ, ಎಪಿಎಂಸಿ ಮುಖ್ಯ ದ್ವಾರದ ಎದುರು, ಮೈಸೂರು–ಬೆಂಗಳೂರು ಎಂ.ಸಿ. ರಸ್ತೆ, ಮಂಡ್ಯ – 571401, ಕರ್ನಾಟಕ',
  },
  landmarks: [
    {
      en: 'Opposite APMC Main Gate (200 m from KSRTC Bus Stand)',
      kn: 'ಎಪಿಎಂಸಿ ಮುಖ್ಯ ದ್ವಾರದ ಎದುರು (ಕೆ.ಎಸ್.ಆರ್.ಟಿ.ಸಿ ಬಸ್ ನಿಲ್ದಾಣದಿಂದ 200 ಮೀಟರ್)',
    },
    {
      en: 'Tractor & Mini-Truck Loading Bay Available in Front',
      kn: 'ಮುಂಭಾಗದಲ್ಲಿ ಟ್ರ್ಯಾಕ್ಟರ್ ಮತ್ತು ಮಿನಿ ಲಾರಿ ಲೋಡಿಂಗ್ ಸ್ಥಳ ಲಭ್ಯವಿದೆ',
    },
  ],
  plusCode: 'GVPX+4X Mandya, Karnataka',
  lat: 12.5218,
  lng: 76.8951,
  placeId: 'ChIJPragathiMandyaAPMCPlaceholder',
  phoneDisplay: '+91 98450 00000',
  phoneE164: '+919845000000',
  whatsappDigits: '919845000000',
  openHoursText: {
    en: 'Mon – Sat: 8:00 AM – 7:30 PM',
    kn: 'ಸೋಮವಾರ – ಶನಿವಾರ: ಬೆಳಿಗ್ಗೆ 8:00 – ಸಂಜೆ 7:30',
  },
  weeklyHoliday: {
    en: 'Sunday: Closed (Emergency pest calls attended till 12:00 PM)',
    kn: 'ಭಾನುವಾರ: ರಜೆ (ತುರ್ತು ಕೀಟ ಬಾಧೆ ಕರೆಗಳಿಗೆ ಮಧ್ಯಾಹ್ನ 12 ರವರೆಗೆ ಸಹಾಯ)',
  },
  openHour24: 8,
  closeHour24: 19.5,
  closedDayIndex: 0,
  establishedYear: 2011,
  daesiCredential: {
    en: 'DAESI Diploma Holder (MANAGE / SAMETI South, UAS Bengaluru)',
    kn: 'ಡಿ.ಎ.ಇ.ಎಸ್.ಐ (DAESI) ಡಿಪ್ಲೊಮಾ ಪ್ರಮಾಣಿತ ಸಲಹೆಗಾರರು (ಮ್ಯಾನೇಜ್ / ಯು.ಎ.ಎಸ್ ಬೆಂಗಳೂರು)',
  },
  licences: [
    {
      title: { en: 'Fertilizer Retail Authorization (Form O-1)', kn: 'ರಸಗೊಬ್ಬರ ಮಾರಾಟ ಪರವಾನಗಿ (ಫಾರ್ಮ್ O-1)' },
      number: 'FCO/MDY/2026/0142',
      authority: { en: 'Joint Director of Agriculture, Mandya', kn: 'ಜಂಟಿ ಕೃಷಿ ನಿರ್ದೇಶಕರು, ಮಂಡ್ಯ' },
    },
    {
      title: { en: 'Insecticide Retail Sale Licence', kn: 'ಕೀಟನಾಶಕ ಮಾರಾಟ ಪರವಾನಗಿ' },
      number: 'INSECT/KA/MDY/0891',
      authority: { en: 'Dept. of Agriculture, Govt. of Karnataka', kn: 'ಕೃಷಿ ಇಲಾಖೆ, ಕರ್ನಾಟಕ ಸರ್ಕಾರ' },
    },
    {
      title: { en: 'Seeds Retail Sale Licence', kn: 'ಬಿತ್ತನೆ ಬೀಜ ಮಾರಾಟ ಪರವಾನಗಿ' },
      number: 'SEED/MDY/2025/0319',
      authority: { en: 'State Seed Licensing Authority, Karnataka', kn: 'ರಾಜ್ಯ ಬೀಜ ಪರವಾನಗಿ ಪ್ರಾಧಿಕಾರ, ಕರ್ನಾಟಕ' },
    },
  ],
  gstin: '29AABFP1234K1Z5',
  mapFacadeSrc: '/images/map-facade.svg',
};

export const AUTHORIZED_BRANDS: readonly BrandRecord[] = [
  { id: 'iffco', name: { en: 'IFFCO', kn: 'ಇಫ್ಕೋ (IFFCO)' }, authorizationType: 'Form O-1 Authorized', tagline: { en: 'Cooperative Subsidized & Nano Nutrients', kn: 'ಸಹಕಾರಿ ರಸಗೊಬ್ಬರ ಮತ್ತು ನ್ಯಾನೋ ಪೋಷಕಾಂಶ' } },
  { id: 'mcf', name: { en: 'MCF Mangala', kn: 'ಎಂ.ಸಿ.ಎಫ್ ಮಂಗಳ' }, authorizationType: 'Form O-1 Authorized', tagline: { en: 'Karnataka Heritage Complex & Soil Inputs', kn: 'ಕರ್ನಾಟಕದ ಹೆಮ್ಮೆಯ ಸಂಯುಕ್ತ ರಸಗೊಬ್ಬರಗಳು' } },
  { id: 'coromandel', name: { en: 'Coromandel Gromor', kn: 'ಕೊರಮಂಡಲ್ ಗ್ರೋಮೋರ್' }, authorizationType: 'Form O-1 Authorized', tagline: { en: 'Phosphatics, WSF & Crop Nutrition', kn: 'ರಂಜಕ ಮತ್ತು ನೀರಿನಲ್ಲಿ ಕರಗುವ ಗೊಬ್ಬರಗಳು' } },
  { id: 'multiplex', name: { en: 'Multiplex', kn: 'ಮಲ್ಟಿಪ್ಲೆಕ್ಸ್' }, authorizationType: 'Karnataka Form F', tagline: { en: 'State-Notified Micronutrients & Bio-Inputs', kn: 'ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶ ಮತ್ತು ಜೈವಿಕ ಉತ್ಪನ್ನಗಳು' } },
  { id: 'fmc', name: { en: 'FMC', kn: 'ಎಫ್.ಎಂ.ಸಿ' }, authorizationType: 'Principal Certificate', tagline: { en: 'Diamide & Specialty Crop Protection', kn: 'ವಿಶೇಷ ಕೀಟ ಮತ್ತು ಬೆಳೆ ಸಂರಕ್ಷಣೆ' } },
  { id: 'syngenta', name: { en: 'Syngenta', kn: 'ಸಿಂಜೆಂಟಾ' }, authorizationType: 'Principal Certificate', tagline: { en: 'Fungicides, Insecticides & Hybrids', kn: 'ಶಿಲೀಂಧ್ರನಾಶಕ ಮತ್ತು ಹೈಬ್ರಿಡ್ ಬೀಜಗಳು' } },
  { id: 'bayer', name: { en: 'Bayer', kn: 'ಬೇಯರ್' }, authorizationType: 'Principal Certificate', tagline: { en: 'Research Crop Protection & Seeds', kn: 'ಸಂಶೋಧಿತ ಬೆಳೆ ಸಂರಕ್ಷಣೆ ಮತ್ತು ಬೀಜ' } },
  { id: 'upl', name: { en: 'UPL', kn: 'ಯು.ಪಿ.ಎಲ್' }, authorizationType: 'Principal Certificate', tagline: { en: 'Sustainable Crop Protection & Biostimulants', kn: 'ಸಮಗ್ರ ಬೆಳೆ ಸಂರಕ್ಷಣೆ ಮತ್ತು ಜೈವಿಕ ಪರಿಹಾರ' } },
  { id: 'rallis', name: { en: 'Tata Rallis', kn: 'ಟಾಟಾ ರ‍್ಯಾಲಿಸ್' }, authorizationType: 'Principal Certificate', tagline: { en: 'Trusted Indian Crop Protection & Seeds', kn: 'ಭರವಸೆಯ ಭಾರತೀಯ ಬೆಳೆ ಸಂರಕ್ಷಣೆ' } },
  { id: 'dhanuka', name: { en: 'Dhanuka', kn: 'ಧನುಕಾ' }, authorizationType: 'Principal Certificate', tagline: { en: 'Field-Tested Insecticides & Herbicides', kn: 'ರೈತ ಸ್ನೇಹಿ ಕೀಟ ಮತ್ತು ಕಳೆನಾಶಕಗಳು' } },
  { id: 'mahadhan', name: { en: 'Mahadhan', kn: 'ಮಹಾಧನ್' }, authorizationType: 'Form O-1 Authorized', tagline: { en: 'Drip Fertigation & Complex Grades', kn: 'ಹನಿ ನೀರಾವರಿ ಗೊಬ್ಬರಗಳು' } },
  { id: 'iihr', name: { en: 'ICAR-IIHR / UAS', kn: 'ಐ.ಸಿ.ಎ.ಆರ್-ಐ.ಐ.ಹೆಚ್.ಆರ್ / ಯು.ಎ.ಎಸ್' }, authorizationType: 'Seed & Speciality Stockist', tagline: { en: 'Arka Vegetables & Ragi Varieties', kn: 'ಅರ್ಕಾ ತರಕಾರಿ ಮತ್ತು ರಾಗಿ ತಳಿಗಳು' } },
];

export function buildWhatsappUrl(message: string): string {
  return `https://wa.me/${STORE_PROFILE.whatsappDigits}?text=${encodeURIComponent(message)}`;
}

export function buildDirectionsUrl(mode: 'two-wheeler' | 'driving' = 'two-wheeler'): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${STORE_PROFILE.lat},${STORE_PROFILE.lng}&travelmode=${mode}&dir_action=navigate`;
}
