import { useMemo, useState } from 'preact/hooks';
import type { EffectiveStockView, Locale, ProductRecord, StockStatus } from '../../contracts';
import { buildDirectionsUrl, buildWhatsappUrl, STORE_PROFILE } from '../../data/storeProfile';
import { formatFreshnessTimestamp } from '../../core/stockFreshness';
import { searchCatalog } from '../../core/search';
import { withBase } from '../../core/basePath';

interface Props {
  locale: Locale;
  products: readonly ProductRecord[];
  initialStockMap: Record<string, EffectiveStockView>;
  compactWidget?: boolean;
}

const QUICK_CHIPS = [
  { label: 'Urea 45 kg', query: 'urea' },
  { label: 'DAP 50 kg', query: 'dap' },
  { label: '20:20:0:13', query: '20 20' },
  { label: 'ZnSO4 / EDTA', query: 'zinc' },
  { label: 'Bentonite S', query: 'bentonite' },
  { label: 'MOP 50 kg', query: 'mop' },
  { label: '19:19:19', query: '19:19:19' },
  { label: 'COC 500 g', query: 'coc' },
  { label: 'Coragen', query: 'coragen' },
];

const BADGE_CLASS: Record<StockStatus, string> = {
  IN_STOCK: 'text-[#14532D] bg-[#DCFCE7] border-[#15803D]',
  LIMITED_STOCK: 'text-[#78350F] bg-[#FEF3C7] border-[#B45309]',
  OUT_OF_STOCK: 'text-[#374151] bg-[#F3F4F6] border-[#6B7280]',
  CONFIRMATION_REQUIRED: 'text-[#1E3A8A] bg-[#DBEAFE] border-[#1D4ED8]',
};

const BADGE_LABEL: Record<StockStatus, { en: string; kn: string }> = {
  IN_STOCK: { en: 'In Stock', kn: 'ದಾಸ್ತಾನು ಲಭ್ಯವಿದೆ' },
  LIMITED_STOCK: { en: 'Limited Stock', kn: 'ಕಡಿಮೆ ದಾಸ್ತಾನು' },
  OUT_OF_STOCK: { en: 'Out of Stock', kn: 'ದಾಸ್ತಾನು ಮುಗಿದಿದೆ' },
  CONFIRMATION_REQUIRED: { en: 'Confirmation Required', kn: 'ಕರೆ ಮಾಡಿ ಖಚಿತಪಡಿಸಿ' },
};

export default function StockCheckerIsland({
  locale,
  products,
  initialStockMap,
  compactWidget = false,
}: Props) {
  const [query, setQuery] = useState(compactWidget ? 'urea' : '');
  const [stockMap] = useState(initialStockMap);

  const filteredProducts = useMemo(() => {
    if (!query.trim()) return compactWidget ? products.slice(0, 4) : products;
    return searchCatalog(query, { products, crops: [], problems: [] }).products;
  }, [query, products, compactWidget]);

  return (
    <div class="space-y-4">
      <div class="flex flex-col sm:flex-row gap-2">
        <input
          type="search"
          value={query}
          onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
          placeholder={
            locale === 'kn'
              ? 'ಉತ್ಪನ್ನ ಅಥವಾ ಪ್ಯಾಕ್ ಹುಡುಕಿ (ಉದಾ: DAP, Coragen, Urea)...'
              : 'Search product to check pack stock (e.g., DAP, Coragen, Urea)...'
          }
          class="flex-1 min-h-[48px] px-4 rounded-xl border-2 border-[#7A7366] bg-white text-base"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            class="min-h-[48px] px-4 rounded-xl border border-[#7A7366] bg-[#FAF8F4] text-sm font-semibold"
          >
            {locale === 'kn' ? 'ಎಲ್ಲಾ ತೋರಿಸಿ' : 'Show All'}
          </button>
        )}
      </div>

      <div class="flex flex-wrap gap-2">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip.query}
            type="button"
            onClick={() => setQuery(chip.query)}
            class="min-h-[40px] px-3 py-1.5 rounded-full border border-[#D8D2C5] bg-white text-xs sm:text-sm font-semibold text-[#1C231F] hover:border-[#1F5137]"
          >
            {chip.label}
          </button>
        ))}
      </div>

      <div class="p-3 rounded-lg bg-[#DBEAFE] border border-[#1D4ED8] text-[#1E3A8A] text-xs sm:text-sm font-medium">
        {locale === 'kn'
          ? 'ದಾಸ್ತಾನು ಪಾರದರ್ಶಕತೆ: ಪ್ರತಿದಿನ ಬೆಳಿಗ್ಗೆ 9 ಮತ್ತು ಮಧ್ಯಾಹ್ನ 3 ಗಂಟೆಗೆ ಸಿಬ್ಬಂದಿ ಕೈಯಾರೆ ನವೀಕರಿಸುತ್ತಾರೆ (ನೇರ ಸಿಂಕ್ ಅಲ್ಲ). 24 ಗಂಟೆಗಿಂತ ಹಳೆಯ ದಾಖಲೆಗಳು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕರೆ-ಖಚಿತಪಡಿಸುವಿಕೆಗೆ ಬದಲಾಗುತ್ತವೆ.'
          : 'Manual Freshness Disclosure: Updated manually at store at 9 AM & 3 PM (not live POS sync). Any item unchecked for >24 hours automatically switches to Confirmation Required.'}
      </div>

      <div class="space-y-3">
        {(compactWidget ? filteredProducts.slice(0, 3) : filteredProducts).map((product) => {
          const alternatives = products.filter(
            (other) =>
              other.id !== product.id &&
              other.activeKey === product.activeKey &&
              other.packVariants.some((v) => stockMap[v.skuId]?.effectiveStatus === 'IN_STOCK')
          );

          return (
            <div key={product.id} class="bg-white border border-[#D8D2C5] rounded-xl p-4 space-y-3">
              <div class="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div class="text-xs font-semibold text-[#B5471E]">
                    {locale === 'kn' ? product.brandName.kn : product.brandName.en}
                  </div>
                  <h3 class="text-base sm:text-lg font-semibold text-[#1C231F]">
                    <a href={withBase(`/products/${product.subcategory}/${product.slug}?lang=${locale}`)} class="hover:underline">
                      {locale === 'kn' ? product.name.kn : product.name.en}
                    </a>
                  </h3>
                </div>
                <a
                  href={withBase(`/products/${product.subcategory}/${product.slug}?lang=${locale}`)}
                  class="text-xs font-semibold text-[#1F5137] underline"
                >
                  {locale === 'kn' ? 'ಸಂಪೂರ್ಣ ವಿವರ →' : 'Full Spec →'}
                </a>
              </div>

              <div class="divide-y divide-[#EFECE4] border border-[#EFECE4] rounded-lg">
                {product.packVariants.map((variant) => {
                  const stock = stockMap[variant.skuId];
                  const status: StockStatus = stock?.effectiveStatus ?? 'CONFIRMATION_REQUIRED';
                  const waText = `Namaskara, confirming store stock for ${product.name.en} (${variant.packLabel}).`;

                  return (
                    <div key={variant.skuId} class="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-[#FAF8F4]/50">
                      <div class="space-y-1">
                        <div class="flex flex-wrap items-center gap-2">
                          <span class="font-semibold text-sm text-[#1C231F] tabular-nums">{variant.packLabel}</span>
                          <span class="text-sm font-bold text-[#1F5137] tabular-nums">₹{variant.indicativePriceInr}</span>
                          <span class={`inline-flex px-2.5 py-0.5 rounded border text-xs font-semibold ${BADGE_CLASS[status]}`}>
                            {locale === 'kn' ? BADGE_LABEL[status].kn : BADGE_LABEL[status].en}
                          </span>
                        </div>
                        {stock && (
                          <div class="text-xs text-[#434B46] tabular-nums">
                            {formatFreshnessTimestamp(stock.lastUpdatedIso, locale)}
                            {stock.quantityNote ? ` · ${stock.quantityNote}` : ''}
                          </div>
                        )}
                      </div>

                      <div class="flex flex-wrap gap-2">
                        <button
                          type="button"
                          data-slip-add={JSON.stringify({
                            skuId: variant.skuId,
                            productId: product.id,
                            nameEn: product.name.en,
                            nameKn: product.name.kn,
                            packLabel: variant.packLabel,
                            priceInr: variant.indicativePriceInr,
                          })}
                          class="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#126E3C] text-[#126E3C] bg-[#DCFCE7]/40 text-xs font-semibold inline-flex items-center"
                        >
                          {locale === 'kn' ? '+ ಪಟ್ಟಿಗೆ' : '+ Slip'}
                        </button>
                        <a
                          href={buildWhatsappUrl(waText)}
                          target="_blank"
                          rel="noopener noreferrer"
                          class="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#126E3C] text-white text-xs font-semibold inline-flex items-center"
                        >
                          {locale === 'kn' ? 'ವಾಟ್ಸಾಪ್ ಖಚಿತಪಡಿಸಿ' : 'WhatsApp Confirm'}
                        </a>
                        <a
                          href={`tel:${STORE_PROFILE.phoneE164}`}
                          class="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#1F5137] text-[#1F5137] bg-white text-xs font-semibold inline-flex items-center"
                        >
                          {locale === 'kn' ? 'ಕರೆ' : 'Call'}
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>

              {product.packVariants.some((v) => stockMap[v.skuId]?.effectiveStatus === 'OUT_OF_STOCK') &&
                alternatives.length > 0 && (
                  <div class="p-2.5 rounded-lg bg-[#FDF3E3] border border-[#C47D12] text-xs">
                    <span class="font-semibold text-[#1C231F]">
                      {locale === 'kn' ? 'ಲಭ್ಯವಿರುವ ಸಮಾನ ಪರ್ಯಾಯ: ' : 'In-Stock Equivalent Available: '}
                    </span>
                    {alternatives.map((alt) => (
                      <a
                        key={alt.id}
                        href={withBase(`/products/${alt.subcategory}/${alt.slug}?lang=${locale}`)}
                        class="font-semibold text-[#1F5137] underline mr-2"
                      >
                        {locale === 'kn' ? alt.name.kn : alt.name.en} (₹{alt.packVariants[0].indicativePriceInr})
                      </a>
                    ))}
                  </div>
                )}
            </div>
          );
        })}
      </div>

      {compactWidget && (
        <a href={withBase(`/stock-check?lang=${locale}`)} class="btn-fluid w-full border-2 border-[#1F5137] text-[#1F5137] bg-white text-sm">
          {locale === 'kn' ? 'ಎಲ್ಲಾ ಉತ್ಪನ್ನಗಳ ದಾಸ್ತಾನು ನೋಡಿ →' : 'Open Full Pack-Size Stock Checker →'}
        </a>
      )}

      {!compactWidget && (
        <div class="pt-2">
          <a href={buildDirectionsUrl('two-wheeler')} target="_blank" rel="noopener noreferrer" class="btn-fluid w-full bg-[#1A5296] text-white text-sm">
            {locale === 'kn' ? 'ಅಂಗಡಿಗೆ ಗೂಗಲ್ ಮ್ಯಾಪ್ ದಾರಿ ತೋರಿಸಿ' : 'Get Google Maps Directions to Store'}
          </a>
        </div>
      )}
    </div>
  );
}
