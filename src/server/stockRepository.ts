import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import type {
  EffectiveStockView,
  FarmerEnquiry,
  FarmerEnquiryCreateResult,
  FarmerEnquiryInput,
  FarmerEnquiryListResult,
  FarmerEnquiryStatus,
  FarmerEnquiryUpdateResult,
  PackStockRecord,
  StockAuditEntry,
  StockBulkUpdateItem,
  StockBulkUpdateResult,
  StockStatus,
  StockUpdateInput,
  StockUpdateResult,
} from '../contracts';
import { PRODUCTS } from '../data/products';
import seedData from '../data/stock-seed.json';
import { resolveEffectiveStock } from '../core/stockFreshness';

const VALID_STATUSES: readonly StockStatus[] = [
  'IN_STOCK',
  'LIMITED_STOCK',
  'OUT_OF_STOCK',
  'CONFIRMATION_REQUIRED',
];

const VALID_ENQUIRY_STATUSES: readonly FarmerEnquiryStatus[] = ['NEW', 'FOLLOWED_UP'];

let dbInstance: Database.Database | null = null;

interface PackStockRow {
  sku_id: string;
  product_id: string;
  manual_status: string;
  quantity_note: string | null;
  last_updated_iso: string;
  updated_by: string;
}

interface StockAuditRow {
  id: number;
  sku_id: string;
  product_id: string;
  old_status: string | null;
  new_status: string;
  quantity_note: string;
  updated_by: string;
  updated_at_iso: string;
}

interface FarmerEnquiryRow {
  id: number;
  farmer_name: string;
  phone: string;
  village: string | null;
  message: string;
  status: string;
  created_at_iso: string;
}

function getDbPath(): string {
  const dir = path.resolve(process.cwd(), 'data');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return path.join(dir, 'store.db');
}

function syncSeedSkus(db: Database.Database): void {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO pack_stock (
      sku_id, product_id, manual_status, quantity_note, last_updated_iso, updated_by
    ) VALUES (@skuId, @productId, @manualStatus, @quantityNote, @lastUpdatedIso, @updatedBy)
  `);
  const tx = db.transaction((rows: PackStockRecord[]) => {
    const validSkuIds = new Set(rows.map((r) => r.skuId));
    const existingRows = db.prepare('SELECT sku_id FROM pack_stock').all() as { sku_id: string }[];
    const del = db.prepare('DELETE FROM pack_stock WHERE sku_id = ?');
    for (const existing of existingRows) {
      if (!validSkuIds.has(existing.sku_id)) {
        del.run(existing.sku_id);
      }
    }
    const seedIso = new Date().toISOString();
    for (const row of rows) {
      insert.run({
        skuId: row.skuId,
        productId: row.productId,
        manualStatus: row.manualStatus,
        quantityNote: row.quantityNote ?? null,
        lastUpdatedIso: seedIso,
        updatedBy: row.updatedBy,
      });
    }
  });
  tx(seedData as PackStockRecord[]);
}

function getDb(): Database.Database {
  if (dbInstance) return dbInstance;
  const db = new Database(getDbPath());
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS pack_stock (
      sku_id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      manual_status TEXT NOT NULL,
      quantity_note TEXT,
      last_updated_iso TEXT NOT NULL,
      updated_by TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS stock_audit (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sku_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      old_status TEXT,
      new_status TEXT NOT NULL,
      quantity_note TEXT NOT NULL DEFAULT '',
      updated_by TEXT NOT NULL,
      updated_at_iso TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS farmer_enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farmer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      village TEXT,
      message TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'NEW',
      created_at_iso TEXT NOT NULL
    );
  `);

  syncSeedSkus(db);
  dbInstance = db;
  return db;
}

function rowToRecord(row: PackStockRow): PackStockRecord {
  return {
    skuId: row.sku_id,
    productId: row.product_id,
    manualStatus: row.manual_status as StockStatus,
    quantityNote: row.quantity_note ?? undefined,
    lastUpdatedIso: row.last_updated_iso,
    updatedBy: row.updated_by,
  };
}

function rowToAuditEntry(row: StockAuditRow): StockAuditEntry {
  return {
    id: row.id,
    skuId: row.sku_id,
    productId: row.product_id,
    oldStatus: row.old_status,
    newStatus: row.new_status as StockStatus,
    quantityNote: row.quantity_note,
    updatedBy: row.updated_by,
    updatedAtIso: row.updated_at_iso,
  };
}

function rowToEnquiry(row: FarmerEnquiryRow): FarmerEnquiry {
  return {
    id: row.id,
    farmerName: row.farmer_name,
    phone: row.phone,
    village: row.village ?? undefined,
    message: row.message,
    status: row.status as FarmerEnquiryStatus,
    createdAtIso: row.created_at_iso,
  };
}

function findProductIdForSku(skuId: string): string | undefined {
  const product = PRODUCTS.find((p) => p.packVariants.some((v) => v.skuId === skuId));
  return product?.id;
}

function upsertSkuAndAudit(
  db: Database.Database,
  item: {
    skuId: string;
    productId: string;
    manualStatus: StockStatus;
    quantityNote?: string;
    updatedBy: string;
  },
  nowIso: string
): EffectiveStockView {
  const existing = db
    .prepare('SELECT manual_status FROM pack_stock WHERE sku_id = ?')
    .get(item.skuId) as { manual_status: string } | undefined;

  const cleanNote = item.quantityNote?.trim() || null;
  const cleanBy = item.updatedBy.trim() || 'Store Staff';

  db.prepare(`
    INSERT INTO pack_stock (sku_id, product_id, manual_status, quantity_note, last_updated_iso, updated_by)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(sku_id) DO UPDATE SET
      manual_status = excluded.manual_status,
      quantity_note = excluded.quantity_note,
      last_updated_iso = excluded.last_updated_iso,
      updated_by = excluded.updated_by
  `).run(item.skuId, item.productId, item.manualStatus, cleanNote, nowIso, cleanBy);

  db.prepare(`
    INSERT INTO stock_audit (
      sku_id, product_id, old_status, new_status, quantity_note, updated_by, updated_at_iso
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    item.skuId,
    item.productId,
    existing?.manual_status ?? null,
    item.manualStatus,
    cleanNote ?? '',
    cleanBy,
    nowIso
  );

  const updated = db
    .prepare('SELECT * FROM pack_stock WHERE sku_id = ?')
    .get(item.skuId) as PackStockRow;
  return resolveEffectiveStock(rowToRecord(updated));
}

function escapeCsvCell(value: string): string {
  const neutralized = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  if (/[",\n\r]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

/** Validates staff admin PIN against configured environment variable or default dev PIN. */
export function isValidAdminPin(pin: string): boolean {
  const expectedPin = process.env.ADMIN_STOCK_PIN || '2468';
  return pin === expectedPin;
}

export function getAllEffectiveStock(nowMs: number = Date.now()): EffectiveStockView[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM pack_stock').all() as PackStockRow[];
  return rows.map((r) => resolveEffectiveStock(rowToRecord(r), nowMs));
}

export function getEffectiveStockMap(nowMs: number = Date.now()): Record<string, EffectiveStockView> {
  const map: Record<string, EffectiveStockView> = {};
  for (const item of getAllEffectiveStock(nowMs)) {
    map[item.skuId] = item;
  }
  return map;
}

export function getProductEffectiveStock(productId: string, nowMs: number = Date.now()): EffectiveStockView[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM pack_stock WHERE product_id = ?')
    .all(productId) as PackStockRow[];
  return rows.map((r) => resolveEffectiveStock(rowToRecord(r), nowMs));
}

export function updatePackStock(input: StockUpdateInput, pin: string): StockUpdateResult {
  if (!isValidAdminPin(pin)) {
    return { ok: false, error: 'UNAUTHORIZED' };
  }
  if (!VALID_STATUSES.includes(input.manualStatus)) {
    return { ok: false, error: 'INVALID_STATUS' };
  }

  const productId = findProductIdForSku(input.skuId);
  if (!productId) {
    return { ok: false, error: 'UNKNOWN_SKU' };
  }

  const nowIso = new Date().toISOString();
  const db = getDb();
  const tx = db.transaction(() =>
    upsertSkuAndAudit(
      db,
      {
        skuId: input.skuId,
        productId,
        manualStatus: input.manualStatus,
        quantityNote: input.quantityNote,
        updatedBy: input.updatedBy,
      },
      nowIso
    )
  );
  return { ok: true, record: tx() };
}

/** Updates multiple SKUs in a single SQLite transaction and records audit entries for each. */
export function bulkUpdatePackStock(
  items: readonly StockBulkUpdateItem[],
  pin: string,
  defaultUpdatedBy = 'Store Staff'
): StockBulkUpdateResult {
  if (!isValidAdminPin(pin)) {
    return { ok: false, error: 'UNAUTHORIZED' };
  }
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, error: 'EMPTY_ITEMS' };
  }

  const resolved: {
    skuId: string;
    productId: string;
    manualStatus: StockStatus;
    quantityNote?: string;
    updatedBy: string;
  }[] = [];

  for (const item of items) {
    if (!VALID_STATUSES.includes(item.manualStatus)) {
      return { ok: false, error: 'INVALID_STATUS' };
    }
    const productId = findProductIdForSku(item.skuId);
    if (!productId) {
      return { ok: false, error: 'UNKNOWN_SKU' };
    }
    resolved.push({
      skuId: item.skuId,
      productId,
      manualStatus: item.manualStatus,
      quantityNote: item.quantityNote,
      updatedBy: item.updatedBy ?? defaultUpdatedBy,
    });
  }

  const nowIso = new Date().toISOString();
  const db = getDb();
  const tx = db.transaction(() => resolved.map((item) => upsertSkuAndAudit(db, item, nowIso)));
  const updatedItems = tx();
  return { ok: true, updatedCount: updatedItems.length, items: updatedItems };
}

/** Returns recent staff stock change audit entries ordered newest-first. */
export function getStockAuditLog(limit = 50): StockAuditEntry[] {
  const safeLimit = Math.max(1, Math.min(500, Math.floor(limit) || 50));
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM stock_audit ORDER BY id DESC LIMIT ?')
    .all(safeLimit) as StockAuditRow[];
  return rows.map(rowToAuditEntry);
}

/** Exports current effective stock snapshot as RFC-4180 CSV (formula-safe) or JSON. */
export function exportStockSnapshot(format: 'json' | 'csv', nowMs: number = Date.now()): string {
  const items = getAllEffectiveStock(nowMs);
  if (format === 'json') {
    return JSON.stringify(
      { exportedAtIso: new Date(nowMs).toISOString(), count: items.length, items },
      null,
      2
    );
  }

  const header =
    'skuId,productId,effectiveStatus,manualStatus,isStaleOver24h,quantityNote,lastUpdatedIso,updatedBy';
  const rows = items.map((item) =>
    [
      escapeCsvCell(item.skuId),
      escapeCsvCell(item.productId),
      escapeCsvCell(item.effectiveStatus),
      escapeCsvCell(item.manualStatus),
      escapeCsvCell(String(item.isStaleOver24h)),
      escapeCsvCell(item.quantityNote ?? ''),
      escapeCsvCell(item.lastUpdatedIso),
      escapeCsvCell(item.updatedBy),
    ].join(',')
  );
  return [header, ...rows].join('\r\n');
}

/** Persists a farmer store enquiry without login or checkout barriers. */
export function createFarmerEnquiry(input: FarmerEnquiryInput): FarmerEnquiryCreateResult {
  const farmerName = (input.farmerName ?? input.name ?? '').trim();
  const phone = (input.phone ?? '').trim();
  const village = input.village?.trim() || null;
  const message = (input.message ?? '').trim();

  if (!farmerName || !/^\d{10}$/.test(phone) || !message) {
    return { ok: false, error: 'INVALID_INPUT' };
  }

  const nowIso = new Date().toISOString();
  const db = getDb();
  const info = db
    .prepare(`
      INSERT INTO farmer_enquiries (farmer_name, phone, village, message, status, created_at_iso)
      VALUES (?, ?, ?, ?, 'NEW', ?)
    `)
    .run(farmerName, phone, village, message, nowIso);

  const created = db
    .prepare('SELECT * FROM farmer_enquiries WHERE id = ?')
    .get(Number(info.lastInsertRowid)) as FarmerEnquiryRow;

  return { ok: true, enquiry: rowToEnquiry(created) };
}

/** Lists farmer enquiries for staff review (PIN-protected). */
export function listFarmerEnquiries(pin: string, limit = 50): FarmerEnquiryListResult {
  if (!isValidAdminPin(pin)) {
    return { ok: false, error: 'UNAUTHORIZED' };
  }
  const safeLimit = Math.max(1, Math.min(500, Math.floor(limit) || 50));
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM farmer_enquiries ORDER BY id DESC LIMIT ?')
    .all(safeLimit) as FarmerEnquiryRow[];
  return { ok: true, enquiries: rows.map(rowToEnquiry) };
}

/** Updates a farmer enquiry follow-up status (PIN-protected). */
export function updateFarmerEnquiryStatus(
  id: number,
  status: FarmerEnquiryStatus,
  pin: string
): FarmerEnquiryUpdateResult {
  if (!isValidAdminPin(pin)) {
    return { ok: false, error: 'UNAUTHORIZED' };
  }
  if (!Number.isInteger(id) || id <= 0 || !VALID_ENQUIRY_STATUSES.includes(status)) {
    return { ok: false, error: 'INVALID_INPUT' };
  }

  const db = getDb();
  const res = db
    .prepare('UPDATE farmer_enquiries SET status = ? WHERE id = ?')
    .run(status, id);
  if (res.changes === 0) {
    return { ok: false, error: 'NOT_FOUND' };
  }

  const updated = db
    .prepare('SELECT * FROM farmer_enquiries WHERE id = ?')
    .get(id) as FarmerEnquiryRow;
  return { ok: true, enquiry: rowToEnquiry(updated) };
}
