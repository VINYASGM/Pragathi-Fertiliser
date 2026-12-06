import type { LocalizedText } from './product';

export type StockStatus =
  | 'IN_STOCK'
  | 'LIMITED_STOCK'
  | 'OUT_OF_STOCK'
  | 'CONFIRMATION_REQUIRED';

export interface PackStockRecord {
  readonly skuId: string;
  readonly productId: string;
  readonly manualStatus: StockStatus;
  readonly quantityNote?: string;
  readonly lastUpdatedIso: string;
  readonly updatedBy: string;
}

export interface EffectiveStockView {
  readonly skuId: string;
  readonly productId: string;
  readonly effectiveStatus: StockStatus;
  readonly manualStatus: StockStatus;
  readonly isStaleOver24h: boolean;
  readonly quantityNote?: string;
  readonly lastUpdatedIso: string;
  readonly updatedBy: string;
  readonly manualCadenceNote: LocalizedText;
}

export interface StockUpdateInput {
  readonly skuId: string;
  readonly manualStatus: StockStatus;
  readonly quantityNote?: string;
  readonly updatedBy: string;
}

export type StockUpdateResult =
  | { readonly ok: true; readonly record: EffectiveStockView }
  | { readonly ok: false; readonly error: 'INVALID_STATUS' | 'UNKNOWN_SKU' | 'UNAUTHORIZED' };

export interface StockBulkUpdateItem {
  readonly skuId: string;
  readonly manualStatus: StockStatus;
  readonly quantityNote?: string;
  readonly updatedBy?: string;
}

export type StockBulkUpdateResult =
  | {
      readonly ok: true;
      readonly updatedCount: number;
      readonly items: readonly EffectiveStockView[];
    }
  | {
      readonly ok: false;
      readonly error: 'UNAUTHORIZED' | 'INVALID_STATUS' | 'UNKNOWN_SKU' | 'EMPTY_ITEMS';
    };

export interface StockAuditEntry {
  readonly id: number;
  readonly skuId: string;
  readonly productId: string;
  readonly oldStatus: string | null;
  readonly newStatus: StockStatus;
  readonly quantityNote: string;
  readonly updatedBy: string;
  readonly updatedAtIso: string;
}

export type FarmerEnquiryStatus = 'NEW' | 'FOLLOWED_UP';

export interface FarmerEnquiry {
  readonly id: number;
  readonly farmerName: string;
  readonly phone: string;
  readonly village?: string;
  readonly message: string;
  readonly status: FarmerEnquiryStatus;
  readonly createdAtIso: string;
}

export interface FarmerEnquiryInput {
  readonly farmerName?: string;
  readonly name?: string;
  readonly phone: string;
  readonly village?: string;
  readonly message?: string;
}

export type FarmerEnquiryCreateResult =
  | { readonly ok: true; readonly enquiry: FarmerEnquiry }
  | { readonly ok: false; readonly error: 'INVALID_INPUT' };

export type FarmerEnquiryListResult =
  | { readonly ok: true; readonly enquiries: readonly FarmerEnquiry[] }
  | { readonly ok: false; readonly error: 'UNAUTHORIZED' };

export type FarmerEnquiryUpdateResult =
  | { readonly ok: true; readonly enquiry: FarmerEnquiry }
  | { readonly ok: false; readonly error: 'UNAUTHORIZED' | 'INVALID_INPUT' | 'NOT_FOUND' };
