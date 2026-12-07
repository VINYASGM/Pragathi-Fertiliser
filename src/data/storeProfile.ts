import type { BrandRecord, StoreProfile } from '../contracts';

export const STORE_PROFILE: StoreProfile = {
  name: {
    en: 'Pragati Fertilizers',
    kn: 'ಪ್ರಗತಿ ಫರ್ಟಿಲೈಜರ್ಸ್',
  },
  tagline: {
    en: 'Licensed Offline Agri-Input Store · Genuine Sealed Packs · Dedicated Service Since 1973',
    kn: 'ಎಲ್ಲಾ ಕಂಪನಿಗಳ ರಸಗೊಬ್ಬರಗಳ ಅಧಿಕೃತ ಮಾರಾಟಗಾರರು · ಅಸಲಿ ಸೀಲ್ಡ್ ಪ್ಯಾಕ್‌ಗಳು · 1973 ರಿಂದ ರೈತರ ಸೇವೆಯಲ್ಲಿ',
  },
  shortAddress: {
    en: 'T.M.C. Road, Near Bus Stand, Ajjampur, Karnataka',
    kn: 'ಟಿ. ಎಂ. ಸಿ ರಸ್ತೆ, ಬಸ್ ನಿಲ್ದಾಣ ಹತ್ತಿರ, ಅಜ್ಜಂಪುರ, ಕರ್ನಾಟಕ',
  },
  fullAddress: {
    en: '"Pragati Nilaya", T.M.C. Road, Near Bus Stand, Ajjampur – 577547, Chikkamagaluru, Karnataka',
    kn: '"ಪ್ರಗತಿ ನಿಲಯ", ಟಿ. ಎಂ. ಸಿ ರಸ್ತೆ, ಬಸ್ ನಿಲ್ದಾಣ ಹತ್ತಿರ, ಅಜ್ಜಂಪುರ – 577547, ಚಿಕ್ಕಮಗಳೂರು, ಕರ್ನಾಟಕ',
  },
  landmarks: [
    {
      en: 'T.M.C. Road, Near Bus Stand, Ajjampur – 577547',
      kn: 'ಟಿ. ಎಂ. ಸಿ ರಸ್ತೆ, ಬಸ್ ನಿಲ್ದಾಣ ಹತ್ತಿರ, ಅಜ್ಜಂಪುರ – 577547',
    },
    {
      en: '"Pragati Nilaya" Building (Golden Jubilee Service Since 1973)',
      kn: '"ಪ್ರಗತಿ ನಿಲಯ" ಕಟ್ಟಡ (1973 ರಿಂದ 50+ ವರ್ಷಗಳ ಸಾರ್ಥಕ ಸೇವೆ)',
    },
    {
      en: 'Direct bus & tractor access from Bukkambudi, Shivani, Sollapura, Beguru, Sokke & Baggavalli',
      kn: 'ಬುಕ್ಕಾಂಬುದಿ, ಶಿವನಿ, ಸೊಲ್ಲಾಪುರ, ಬೇಗೂರು, ಸೊಕ್ಕೆ ಮತ್ತು ಬಗ್ಗವಳ್ಳಿ ರೈತರಿಗೆ ನೇರ ಬಸ್ ನಿಲ್ದಾಣ ಸಂಪರ್ಕ',
    },
  ],
  // Approximate Ajjampura Bus Stand / T.M.C. Road coordinates (13.7330° N, 76.0085° E)
  plusCode: 'PPMP+6C Ajjampura, Karnataka',
  lat: 13.733,
  lng: 76.0085,
  placeId: 'ChIJPragathiAjjampuraBusStandPlaceholder',
  phoneDisplay: '+91 98450 00000',
  phoneE164: '+919845000000',
  whatsappDigits: '919845000000',
  openHoursText: {
    en: 'Mon – Sat: 8:00 AM – 7:30 PM',
    kn: 'ಸೋಮವಾರ – ಶನಿವಾರ: ಬೆಳಿಗ್ಗೆ 8:00 – ಸಂಜೆ 7:30',
  },
  weeklyHoliday: {
    en: 'Sunday: Closed',
    kn: 'ಭಾನುವಾರ: ರಜೆ',
  },
  openHour24: 8,
  closeHour24: 19.5,
  closedDayIndex: 0,
  establishedYear: 1973,
  daesiCredential: {
    en: 'DAESI Diploma Holder · Guided by UAHS Shivamogga / UAS Bengaluru Package of Practices',
    kn: 'ಡಿ.ಎ.ಇ.ಎಸ್.ಐ (DAESI) ಡಿಪ್ಲೊಮಾ · ಯು.ಎ.ಹೆಚ್.ಎಸ್ ಶಿವಮೊಗ್ಗ / ಯು.ಎ.ಎಸ್ ಬೆಂಗಳೂರು ಶಿಫಾರಸು ಮಾರ್ಗದರ್ಶನ',
  },
  licences: [
    {
      title: { en: 'Fertilizer Dealer Licence (Form O-1)', kn: 'ರಸಗೊಬ್ಬರ ಮಾರಾಟ ಪರವಾನಗಿ (ಫಾರ್ಮ್ O-1)' },
      number: 'FCO/CKM/2026/0142',
      authority: { en: 'Joint Director of Agriculture, Chikkamagaluru', kn: 'ಜಂಟಿ ಕೃಷಿ ನಿರ್ದೇಶಕರು, ಚಿಕ್ಕಮಗಳೂರು' },
    },
    {
      title: { en: 'Insecticide Retail Sale Licence', kn: 'ಕೀಟನಾಶಕ ಮಾರಾಟ ಪರವಾನಗಿ' },
      number: 'INSECT/KA/CKM/0891',
      authority: { en: 'Dept. of Agriculture, Govt. of Karnataka', kn: 'ಕೃಷಿ ಇಲಾಖೆ, ಕರ್ನಾಟಕ ಸರ್ಕಾರ' },
    },
  ],
  // TODO: Replace remaining placeholders (phone, exact Plus Code, licences, and exact 15-char GSTIN starting 29AA... from owner records)
  gstin: '29AABFP1234K1Z5',
  mapFacadeSrc: '/images/map-facade.svg',
};

export const AJJAMPURA_CATCHMENT_VILLAGES: readonly string[] = [
  'Ajjampura',
  'Bukkambudi',
  'Shivani',
  'Sollapura',
  'Beguru',
  'Sokke',
  'Baggavalli',
  'Hebburu',
  'Tamatadahalli',
];

export const AUTHORIZED_BRANDS: readonly BrandRecord[] = [
  { id: 'iffco', name: { en: 'IFFCO', kn: 'ಇಫ್ಕೋ (IFFCO)' }, authorizationType: 'Form O-1 Authorized', tagline: { en: 'Cooperative Subsidized & Nano Nutrients', kn: 'ಸಹಕಾರಿ ರಸಗೊಬ್ಬರ ಮತ್ತು ನ್ಯಾನೋ ಪೋಷಕಾಂಶ' } },
  { id: 'mcf', name: { en: 'MCF Mangala', kn: 'ಎಂ.ಸಿ.ಎಫ್ ಮಂಗಳ' }, authorizationType: 'Form O-1 Authorized', tagline: { en: 'Karnataka Heritage Complex & Soil Inputs', kn: 'ಕರ್ನಾಟಕದ ಹೆಮ್ಮೆಯ ಸಂಯುಕ್ತ ರಸಗೊಬ್ಬರಗಳು' } },
  { id: 'coromandel', name: { en: 'Coromandel Gromor', kn: 'ಕೊರಮಂಡಲ್ ಗ್ರೋಮೋರ್' }, authorizationType: 'Form O-1 Authorized', tagline: { en: 'Phosphatics, WSF & Crop Nutrition', kn: 'ರಂಜಕ ಮತ್ತು ನೀರಿನಲ್ಲಿ ಕರಗುವ ಗೊಬ್ಬರಗಳು' } },
  { id: 'multiplex', name: { en: 'Multiplex', kn: 'ಮಲ್ಟಿಪ್ಲೆಕ್ಸ್' }, authorizationType: 'Karnataka Form F', tagline: { en: 'State-Notified Micronutrients & Bio-Inputs', kn: 'ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶ ಮತ್ತು ಜೈವಿಕ ಉತ್ಪನ್ನಗಳು' } },
  { id: 'fmc', name: { en: 'FMC', kn: 'ಎಫ್.ಎಂ.ಸಿ' }, authorizationType: 'Principal Certificate', tagline: { en: 'Diamide & Specialty Crop Protection', kn: 'ವಿಶೇಷ ಕೀಟ ಮತ್ತು ಬೆಳೆ ಸಂರಕ್ಷಣೆ' } },
  { id: 'syngenta', name: { en: 'Syngenta', kn: 'ಸಿಂಜೆಂಟಾ' }, authorizationType: 'Principal Certificate', tagline: { en: 'Fungicides & Insecticides', kn: 'ಶಿಲೀಂಧ್ರನಾಶಕ ಮತ್ತು ಕೀಟನಾಶಕಗಳು' } },
  { id: 'bayer', name: { en: 'Bayer', kn: 'ಬೇಯರ್' }, authorizationType: 'Principal Certificate', tagline: { en: 'Research Crop Protection & PGR', kn: 'ಸಂಶೋಧಿತ ಬೆಳೆ ಸಂರಕ್ಷಣೆ ಮತ್ತು ಪಿ.ಜಿ.ಆರ್' } },
  { id: 'upl', name: { en: 'UPL', kn: 'ಯು.ಪಿ.ಎಲ್' }, authorizationType: 'Principal Certificate', tagline: { en: 'Sustainable Crop Protection & Biostimulants', kn: 'ಸಮಗ್ರ ಬೆಳೆ ಸಂರಕ್ಷಣೆ ಮತ್ತು ಜೈವಿಕ ಪರಿಹಾರ' } },
  { id: 'rallis', name: { en: 'Tata Rallis', kn: 'ಟಾಟಾ ರ‍್ಯಾಲಿಸ್' }, authorizationType: 'Principal Certificate', tagline: { en: 'Trusted Indian Crop Protection', kn: 'ಭರವಸೆಯ ಭಾರತೀಯ ಬೆಳೆ ಸಂರಕ್ಷಣೆ' } },
  { id: 'dhanuka', name: { en: 'Dhanuka', kn: 'ಧನುಕಾ' }, authorizationType: 'Principal Certificate', tagline: { en: 'Field-Tested Insecticides & Herbicides', kn: 'ರೈತ ಸ್ನೇಹಿ ಕೀಟ ಮತ್ತು ಕಳೆನಾಶಕಗಳು' } },
  { id: 'mahadhan', name: { en: 'Mahadhan', kn: 'ಮಹಾಧನ್' }, authorizationType: 'Form O-1 Authorized', tagline: { en: 'Drip Fertigation & Complex Grades', kn: 'ಹನಿ ನೀರಾವರಿ ಗೊಬ್ಬರಗಳು' } },
  { id: 'zuari', name: { en: 'Zuari (Jai Kisaan)', kn: 'ಜುವಾರಿ (ಜೈ ಕಿಸಾನ್)' }, authorizationType: 'Form O-1 Authorized', tagline: { en: 'Official Zuari Jai Kisaan Fertilizer Dealer', kn: 'ಅಧಿಕೃತ ಜುವಾರಿ ಜೈ ಕಿಸಾನ್ ರಸಗೊಬ್ಬರ ವಿತರಕರು' } },
  { id: 'fact', name: { en: 'FACT (Travancore)', kn: 'ಫ್ಯಾಕ್ಟ್ (FACT)' }, authorizationType: 'Form O-1 Authorized', tagline: { en: 'Fertilisers and Chemicals Travancore Limited', kn: 'ಫ್ಯಾಕ್ಟಂಫಾಸ್ ಮತ್ತು ಸಂಯುಕ್ತ ರಸಗೊಬ್ಬರಗಳು' } },
  { id: 'iihr', name: { en: 'ICAR-IIHR / UAS', kn: 'ಐ.ಸಿ.ಎ.ಆರ್-ಐ.ಐ.ಹೆಚ್.ಆರ್ / ಯು.ಎ.ಎಸ್' }, authorizationType: 'Speciality Stockist', tagline: { en: 'Arka Speciality Micronutrients & Bio-Inputs', kn: 'ಅರ್ಕಾ ವಿಶೇಷ ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶ ಮತ್ತು ಜೈವಿಕ ಉತ್ಪನ್ನಗಳು' } },
];

export function buildWhatsappUrl(message: string): string {
  return `https://wa.me/${STORE_PROFILE.whatsappDigits}?text=${encodeURIComponent(message)}`;
}

export function buildDirectionsUrl(mode: 'two-wheeler' | 'driving' = 'two-wheeler'): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${STORE_PROFILE.lat},${STORE_PROFILE.lng}&travelmode=${mode}&dir_action=navigate`;
}
