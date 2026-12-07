import { useState } from 'preact/hooks';
import type {
  EffectiveStockView,
  FarmerEnquiry,
  Locale,
  ProductRecord,
  StockAuditEntry,
  StockStatus,
} from '../../contracts';
import { formatFreshnessTimestamp } from '../../core/stockFreshness';
import { withBase } from '../../core/basePath';

interface Props {
  locale: Locale;
  products: readonly ProductRecord[];
  initialStockMap: Record<string, EffectiveStockView>;
}

const STATUSES: { value: StockStatus; label: string }[] = [
  { value: 'IN_STOCK', label: 'In Stock (≥10 / ≥20 bags)' },
  { value: 'LIMITED_STOCK', label: 'Limited Stock (<10 / <20 bags)' },
  { value: 'OUT_OF_STOCK', label: 'Out of Stock (0 units)' },
  { value: 'CONFIRMATION_REQUIRED', label: 'Confirmation Required' },
];

export default function AdminStockIsland({ locale, products, initialStockMap }: Props) {
  const [pin, setPin] = useState('');
  const [staffName, setStaffName] = useState('Ramesh (Store Manager)');
  const [stockMap, setStockMap] = useState<Record<string, EffectiveStockView>>(initialStockMap);
  const [savingSku, setSavingSku] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [filterText, setFilterText] = useState('');
  const [auditEntries, setAuditEntries] = useState<StockAuditEntry[]>([]);
  const [enquiries, setEnquiries] = useState<FarmerEnquiry[]>([]);

  const handleUpdate = async (skuId: string, manualStatus: StockStatus, quantityNote: string) => {
    if (!pin.trim()) {
      setStatusMessage(locale === 'kn' ? 'ದಯವಿಟ್ಟು ಸ್ಟಾಫ್ PIN ನಮೂದಿಸಿ.' : 'Enter Staff PIN first (dev default: 2468).');
      return;
    }
    setSavingSku(skuId);
    setStatusMessage(null);
    try {
      const res = await fetch(withBase('/api/stock'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin.trim() },
        body: JSON.stringify({ skuId, manualStatus, quantityNote, updatedBy: staffName }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setStatusMessage(`Error: ${json.error || 'Update failed'}`);
      } else {
        setStockMap((prev) => ({ ...prev, [skuId]: json.record }));
        setStatusMessage(`Updated ${skuId} → ${json.record.effectiveStatus} at ${new Date().toLocaleTimeString('en-IN')}`);
      }
    } catch {
      setStatusMessage('Network error updating stock.');
    } finally {
      setSavingSku(null);
    }
  };

  const filtered = products.filter((p) =>
    `${p.name.en} ${p.name.kn} ${p.activeKey}`.toLowerCase().includes(filterText.toLowerCase())
  );

  const handleBulkFresh = async () => {
    if (!pin.trim()) {
      setStatusMessage(locale === 'kn' ? 'ದಯವಿಟ್ಟು ಸ್ಟಾಫ್ PIN ನಮೂದಿಸಿ.' : 'Enter Staff PIN first.');
      return;
    }
    setBulkBusy(true);
    setStatusMessage(null);
    try {
      const items = filtered.flatMap((p) =>
        p.packVariants.map((v) => ({
          skuId: v.skuId,
          manualStatus: stockMap[v.skuId]?.manualStatus ?? ('IN_STOCK' as StockStatus),
          quantityNote: stockMap[v.skuId]?.quantityNote ?? '',
          updatedBy: staffName,
        }))
      );
      const res = await fetch(withBase('/api/stock/bulk'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin.trim() },
        body: JSON.stringify({ items, updatedBy: staffName }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setStatusMessage(`Error: ${json.error || 'Bulk update failed'}`);
      } else {
        const nextMap = { ...stockMap };
        for (const rec of json.items as EffectiveStockView[]) nextMap[rec.skuId] = rec;
        setStockMap(nextMap);
        setStatusMessage(`Bulk refreshed ${json.updatedCount} SKUs cleanly.`);
      }
    } catch {
      setStatusMessage('Network error in bulk refresh.');
    } finally {
      setBulkBusy(false);
    }
  };

  const loadAuditTrail = async () => {
    if (!pin.trim()) {
      setStatusMessage(locale === 'kn' ? 'ದಯವಿಟ್ಟು ಸ್ಟಾಫ್ PIN ನಮೂದಿಸಿ.' : 'Enter Staff PIN first.');
      return;
    }
    const res = await fetch(withBase('/api/stock/audit?limit=25'), { headers: { 'x-admin-pin': pin.trim() } });
    const json = await res.json();
    if (res.ok && json.ok) setAuditEntries(json.entries ?? []);
    else setStatusMessage(`Audit error: ${json.error || res.status}`);
  };

  const loadEnquiries = async () => {
    if (!pin.trim()) {
      setStatusMessage(locale === 'kn' ? 'ದಯವಿಟ್ಟು ಸ್ಟಾಫ್ PIN ನಮೂದಿಸಿ.' : 'Enter Staff PIN first.');
      return;
    }
    const res = await fetch(withBase('/api/enquiry?limit=25'), { headers: { 'x-admin-pin': pin.trim() } });
    const json = await res.json();
    if (res.ok && json.ok) setEnquiries(json.enquiries ?? []);
    else setStatusMessage(`Enquiry error: ${json.error || res.status}`);
  };

  const markFollowedUp = async (id: number) => {
    const res = await fetch(withBase('/api/enquiry'), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin.trim() },
      body: JSON.stringify({ id, status: 'FOLLOWED_UP' }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setEnquiries((prev) => prev.map((e) => (e.id === id ? json.enquiry : e)));
    }
  };

  const downloadExport = async (format: 'csv' | 'json') => {
    if (!pin.trim()) {
      setStatusMessage(locale === 'kn' ? 'ದಯವಿಟ್ಟು ಸ್ಟಾಫ್ PIN ನಮೂದಿಸಿ.' : 'Enter Staff PIN first.');
      return;
    }
    const res = await fetch(withBase(`/api/stock/export?format=${format}`), { headers: { 'x-admin-pin': pin.trim() } });
    if (!res.ok) {
      setStatusMessage(`Export error: ${res.status}`);
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pragathi-stock.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div class="space-y-4">
      <div class="bg-white border border-[#D8D2C5] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label for="staff-pin" class="block text-sm font-semibold mb-1">{locale === 'kn' ? 'ಸಿಬ್ಬಂದಿ PIN' : 'Staff PIN'}</label>
          <input
            id="staff-pin"
            type="password"
            value={pin}
            onInput={(e) => setPin((e.target as HTMLInputElement).value)}
            placeholder="PIN (e.g. 2468)"
            class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366]"
          />
        </div>
        <div>
          <label for="staff-name" class="block text-sm font-semibold mb-1">{locale === 'kn' ? 'ನವೀಕರಿಸಿದವರು' : 'Updated By'}</label>
          <input
            id="staff-name"
            type="text"
            value={staffName}
            onInput={(e) => setStaffName((e.target as HTMLInputElement).value)}
            class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366]"
          />
        </div>
        <div>
          <label for="staff-filter" class="block text-sm font-semibold mb-1">{locale === 'kn' ? 'SKU ಹುಡುಕಿ' : 'Filter SKU'}</label>
          <input
            id="staff-filter"
            type="search"
            value={filterText}
            onInput={(e) => setFilterText((e.target as HTMLInputElement).value)}
            placeholder="Filter Urea, DAP, Coragen..."
            class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366]"
          />
        </div>
      </div>

      {/* Bulk Refresh, Audit Trail, Export & Farmer Enquiry Controls */}
      <div class="bg-white border border-[#D8D2C5] rounded-xl p-4 flex flex-wrap gap-2.5 items-center">
        <button
          type="button"
          disabled={bulkBusy}
          onClick={handleBulkFresh}
          class="min-h-[44px] px-4 rounded-lg bg-[#1F5137] text-white text-xs sm:text-sm font-semibold disabled:opacity-50"
        >
          {locale === 'kn' ? 'ಎಲ್ಲಾ ದಾಸ್ತಾನು ತಾಜಾ ಎಂದು ಗುರುತಿಸಿ (Mark Checked Fresh)' : 'Mark Checked Fresh (Bulk Refresh)'}
        </button>
        <button
          type="button"
          onClick={loadAuditTrail}
          class="min-h-[44px] px-4 rounded-lg border border-[#1F5137] text-[#1F5137] text-xs sm:text-sm font-semibold bg-[#FAF8F4]"
        >
          {locale === 'kn' ? 'ದಾಸ್ತಾನು ಬದಲಾವಣೆ ಇತಿಹಾಸ (Audit Log)' : 'Load Audit Log'}
        </button>
        <button
          type="button"
          onClick={() => downloadExport('csv')}
          class="min-h-[44px] px-4 rounded-lg border border-[#7A7366] text-xs sm:text-sm font-semibold bg-white"
        >
          {locale === 'kn' ? 'CSV ರಫ್ತು' : 'Export CSV'}
        </button>
        <button
          type="button"
          onClick={loadEnquiries}
          class="min-h-[44px] px-4 rounded-lg border border-[#B5471E] text-[#B5471E] text-xs sm:text-sm font-semibold bg-[#FDF3E3]"
        >
          {locale === 'kn' ? 'ರೈತರ ವಿಚಾರಣೆಗಳು (Inbox)' : 'Load Enquiry Inbox'}
        </button>
      </div>

      {auditEntries.length > 0 && (
        <section class="bg-white border border-[#D8D2C5] rounded-xl p-4 space-y-2">
          <h2 class="text-base font-semibold text-[#1C231F]">Recent Audit Log</h2>
          <div class="max-h-56 overflow-y-auto divide-y divide-[#EFECE4] text-xs tabular-nums">
            {auditEntries.map((a) => (
              <div key={a.id} class="py-1.5 flex flex-wrap justify-between gap-2">
                <span><strong>{a.skuId}</strong>: {a.oldStatus ?? 'INIT'} → {a.newStatus} ({a.quantityNote || '-'})</span>
                <span class="text-[#434B46]">{a.updatedBy} · {a.updatedAtIso}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {enquiries.length > 0 && (
        <section class="bg-white border border-[#D8D2C5] rounded-xl p-4 space-y-2">
          <h2 class="text-base font-semibold text-[#1C231F]">Farmer Callback Enquiry Inbox</h2>
          <div class="divide-y divide-[#EFECE4] text-xs sm:text-sm">
            {enquiries.map((q) => (
              <div key={q.id} class="py-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <strong>{q.farmerName}</strong> ({q.phone}) {q.village ? `· ${q.village}` : ''} — {q.message}
                </div>
                {q.status === 'NEW' ? (
                  <button type="button" onClick={() => markFollowedUp(q.id)} class="px-3 py-1 rounded bg-[#1F5137] text-white text-xs font-semibold">
                    Mark Followed Up
                  </button>
                ) : (
                  <span class="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] text-xs font-semibold">FOLLOWED_UP</span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {statusMessage && (
        <div role="status" class="p-3 rounded-lg bg-[#FDF3E3] border border-[#C47D12] text-sm font-semibold text-[#1C231F]">
          {statusMessage}
        </div>
      )}

      <div class="space-y-3">
        {filtered.map((product) => (
          <div key={product.id} class="bg-white border border-[#D8D2C5] rounded-xl p-4 space-y-2">
            <div class="font-semibold text-[#1C231F]">{product.name.en}</div>
            <div class="space-y-2">
              {product.packVariants.map((variant) => {
                const current = stockMap[variant.skuId];
                return (
                  <StockRowEditor
                    key={variant.skuId}
                    skuId={variant.skuId}
                    packLabel={variant.packLabel}
                    current={current}
                    saving={savingSku === variant.skuId}
                    onSave={handleUpdate}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StockRowEditor({
  skuId,
  packLabel,
  current,
  saving,
  onSave,
}: {
  skuId: string;
  packLabel: string;
  current?: EffectiveStockView;
  saving: boolean;
  onSave: (skuId: string, status: StockStatus, note: string) => void;
}) {
  const [status, setStatus] = useState<StockStatus>(current?.manualStatus ?? 'IN_STOCK');
  const [note, setNote] = useState(current?.quantityNote ?? '');

  return (
    <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#E6E0D4] flex flex-col lg:flex-row lg:items-center gap-2.5">
      <div class="min-w-[150px]">
        <div class="font-semibold text-sm">{packLabel}</div>
        <div class="text-xs text-[#434B46] tabular-nums">
          {current ? formatFreshnessTimestamp(current.lastUpdatedIso, 'en') : 'Unset'}
        </div>
      </div>

      <select
        value={status}
        onChange={(e) => setStatus((e.target as HTMLSelectElement).value as StockStatus)}
        aria-label={`Stock status for ${packLabel}`}
        class="min-h-[44px] px-3 rounded-lg border border-[#7A7366] bg-white text-sm"
      >
        {STATUSES.map((s) => (
          <option key={s.value} value={s.value}>{s.label}</option>
        ))}
      </select>

      <input
        type="text"
        value={note}
        onInput={(e) => setNote((e.target as HTMLInputElement).value)}
        placeholder="Shelf note (e.g. 40 bags in godown)"
        class="flex-1 min-h-[44px] px-3 rounded-lg border border-[#7A7366] bg-white text-sm"
      />

      <button
        type="button"
        disabled={saving}
        onClick={() => onSave(skuId, status, note)}
        class="min-h-[44px] px-4 rounded-lg bg-[#1F5137] text-white text-sm font-semibold disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Update Timestamp'}
      </button>
    </div>
  );
}
