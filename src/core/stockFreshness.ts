import type { EffectiveStockView, LocalizedText, PackStockRecord, StockStatus } from '../contracts';

export const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export const MANUAL_CADENCE_NOTE: LocalizedText = {
  en: 'Updated manually at 9 AM & 3 PM (not live stock)',
  kn: 'ಬೆಳಿಗ್ಗೆ 9 ಮತ್ತು ಮಧ್ಯಾಹ್ನ 3 ಗಂಟೆಗೆ ಕೈಯಾರೆ ನವೀಕರಿಸಲಾಗುತ್ತದೆ (ನೇರ ದಾಸ್ತಾನು ಅಲ್ಲ)',
};

/**
 * Resolves effective stock badge, automatically degrading any record older than
 * 24 hours to CONFIRMATION_REQUIRED so farmers never trust stale peak-season stock.
 */
export function resolveEffectiveStock(
  record: PackStockRecord,
  nowMs: number = Date.now()
): EffectiveStockView {
  const updatedMs = Date.parse(record.lastUpdatedIso);
  const isInvalidDate = Number.isNaN(updatedMs);
  const isStaleOver24h = isInvalidDate || nowMs - updatedMs > TWENTY_FOUR_HOURS_MS;

  const effectiveStatus: StockStatus = isStaleOver24h
    ? 'CONFIRMATION_REQUIRED'
    : record.manualStatus;

  return {
    skuId: record.skuId,
    productId: record.productId,
    effectiveStatus,
    manualStatus: record.manualStatus,
    isStaleOver24h,
    quantityNote: record.quantityNote,
    lastUpdatedIso: record.lastUpdatedIso,
    updatedBy: record.updatedBy,
    manualCadenceNote: MANUAL_CADENCE_NOTE,
  };
}

/** Formats an ISO timestamp into a concise bilingual store-checked label. */
export function formatFreshnessTimestamp(iso: string, locale: 'en' | 'kn'): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return locale === 'kn' ? 'ಸಮಯ ಲಭ್ಯವಿಲ್ಲ' : 'Timestamp unavailable';
  }
  const formatted = parsed.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return locale === 'kn'
    ? `ಕೊನೆಯದಾಗಿ ಪರಿಶೀಲಿಸಿದ್ದು: ${formatted}`
    : `Last checked at store: ${formatted}`;
}
