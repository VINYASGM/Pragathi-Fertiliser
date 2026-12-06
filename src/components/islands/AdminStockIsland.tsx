import { useState } from 'preact/hooks';
import type { EffectiveStockView, Locale, ProductRecord, StockStatus } from '../../contracts';
import { formatFreshnessTimestamp } from '../../core/stockFreshness';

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
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [filterText, setFilterText] = useState('');

  const handleUpdate = async (skuId: string, manualStatus: StockStatus, quantityNote: string) => {
    if (!pin.trim()) {
      setStatusMessage(locale === 'kn' ? 'ದಯವಿಟ್ಟು ಸ್ಟಾಫ್ PIN ನಮೂದಿಸಿ.' : 'Enter Staff PIN first (dev default: 2468).');
      return;
    }
    setSavingSku(skuId);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/stock', {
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

  return (
    <div class="space-y-4">
      <div class="bg-white border border-[#D8D2C5] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label for="staff-pin" class="block text-sm font-semibold mb-1">Staff PIN</label>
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
          <label for="staff-name" class="block text-sm font-semibold mb-1">Updated By</label>
          <input
            id="staff-name"
            type="text"
            value={staffName}
            onInput={(e) => setStaffName((e.target as HTMLInputElement).value)}
            class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366]"
          />
        </div>
        <div>
          <label for="staff-filter" class="block text-sm font-semibold mb-1">Filter SKU</label>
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
