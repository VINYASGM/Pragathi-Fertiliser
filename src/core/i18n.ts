import type { Locale, LocalizedText } from '../contracts';

export function getLocaleFromCookieOrUrl(url: URL, cookieHeader?: string | null): Locale {
  const param = url.searchParams.get('lang');
  if (param === 'kn' || param === 'en') return param;
  const cleanPath = url.pathname.replace(/^\/Pragathi-Fertiliser(?=\/|$)/, '') || '/';
  if (/^\/en(?:\/|$)/.test(cleanPath)) return 'en';
  if (cookieHeader) {
    const match = cookieHeader.match(/(?:^|;\s*)pg_locale=(kn|en)/);
    if (match) return match[1] as Locale;
  }
  return 'kn'; // Default Kannada-first for rural Karnataka farmers, instant toggle to EN
}

export function t(text: LocalizedText, locale: Locale): string {
  return locale === 'kn' ? text.kn : text.en;
}

export const UI_LABELS = {
  nav: {
    home: { en: 'Home', kn: 'ಮುಖಪುಟ' },
    products: { en: 'Products', kn: 'ಉತ್ಪನ್ನಗಳು' },
    crops: { en: 'Crops', kn: 'ಬೆಳೆಗಳು' },
    problems: { en: 'Problems', kn: 'ಸಮಸ್ಯೆಗಳು' },
    calculators: { en: 'Calculators', kn: 'ಗಣಕಯಂತ್ರ' },
    stockCheck: { en: 'Check Stock', kn: 'ದಾಸ್ತಾನು' },
    stockAndVisit: { en: 'Stock & Visit', kn: 'ದಾಸ್ತಾನು / ವಿಳಾಸ' },
    visitContact: { en: 'Visit & Contact', kn: 'ವಿಳಾಸ ಮತ್ತು ಸಂಪರ್ಕ' },
    about: { en: 'About', kn: 'ನಮ್ಮ ಬಗ್ಗೆ' },
  },
  actions: {
    callStore: { en: 'Call Store', kn: 'ಅಂಗಡಿಗೆ ಕರೆ ಮಾಡಿ' },
    getDirections: { en: 'Get Directions', kn: 'ದಾರಿ ತೋರಿಸಿ' },
    whatsappConfirm: { en: 'Confirm on WhatsApp', kn: 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಖಚಿತಪಡಿಸಿ' },
    searchPlaceholder: {
      en: 'Search Coragen, DAP, koleroga, paddy...',
      kn: 'ಕೊರಾಜೆನ್, ಡಿಎಪಿ, ಕೊಳೆರೋಗ, ಭತ್ತ ಹುಡುಕಿ...',
    },
    searchSubmit: { en: 'Search', kn: 'ಹುಡುಕಿ' },
    viewDetails: { en: 'View Details & Stock', kn: 'ವಿವರ ಮತ್ತು ದಾಸ್ತಾನು ನೋಡಿ' },
    viewAll: { en: 'View All', kn: 'ಎಲ್ಲವನ್ನೂ ನೋಡಿ' },
  },
  stock: {
    IN_STOCK: { en: 'In Stock', kn: 'ದಾಸ್ತಾನು ಲಭ್ಯವಿದೆ' },
    LIMITED_STOCK: { en: 'Limited Stock', kn: 'ಕಡಿಮೆ ದಾಸ್ತಾನು' },
    OUT_OF_STOCK: { en: 'Out of Stock', kn: 'ದಾಸ್ತಾನು ಮುಗಿದಿದೆ' },
    CONFIRMATION_REQUIRED: { en: 'Confirmation Required', kn: 'ಕರೆ ಮಾಡಿ ಖಚಿತಪಡಿಸಿ' },
  },
} as const;
