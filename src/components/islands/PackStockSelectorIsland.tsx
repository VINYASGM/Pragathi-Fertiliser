import { useState } from 'preact/hooks';
import type { EffectiveStockView, Locale, PackVariant, ProductRecord, StockStatus } from '../../contracts';
import { buildWhatsappUrl, STORE_PROFILE } from '../../data/storeProfile';
import { formatFreshnessTimestamp } from '../../core/stockFreshness';
import { withBase } from '../../core/basePath';

interface Props {
  locale: Locale;
  product: ProductRecord;
  stockMap: Record<string, EffectiveStockView>;
  alternatives: readonly ProductRecord[];
}

const BADGE_CLASSES: Record<StockStatus, string> = {
  IN_STOCK: 'text-[#14532D] bg-[#DCFCE7] border-[#15803D]',
  LIMITED_STOCK: 'text-[#78350F] bg-[#FEF3C7] border-[#B45309]',
  OUT_OF_STOCK: 'text-[#374151] bg-[#F3F4F6] border-[#6B7280]',
  CONFIRMATION_REQUIRED: 'text-[#1E3A8A] bg-[#DBEAFE] border-[#1D4ED8]',
};

const STATUS_TEXT: Record<StockStatus, { en: string; kn: string }> = {
  IN_STOCK: { en: 'In Stock', kn: 'ದಾಸ್ತಾನು ಲಭ್ಯವಿದೆ' },
  LIMITED_STOCK: { en: 'Limited Stock — Call before travelling', kn: 'ಕಡಿಮೆ ದಾಸ್ತಾನು — ಹೊರಡುವ ಮುನ್ನ ಕರೆ ಮಾಡಿ' },
  OUT_OF_STOCK: { en: 'Out of Stock', kn: 'ದಾಸ್ತಾನು ಮುಗಿದಿದೆ' },
  CONFIRMATION_REQUIRED: { en: 'Availability Confirmation Required', kn: 'ಕರೆ ಮಾಡಿ ದಾಸ್ತಾನು ಖಚಿತಪಡಿಸಿ' },
};

export default function PackStockSelectorIsland({
  locale,
  product,
  stockMap,
  alternatives,
}: Props) {
  const [selectedSkuId, setSelectedSkuId] = useState<string>(product.packVariants[0].skuId);
  const selectedVariant: PackVariant =
    product.packVariants.find((v) => v.skuId === selectedSkuId) ?? product.packVariants[0];
  const stock = stockMap[selectedVariant.skuId];
  const effectiveStatus: StockStatus = stock?.effectiveStatus ?? 'CONFIRMATION_REQUIRED';

  const productName = locale === 'kn' ? product.name.kn : product.name.en;
  const waMessage =
    locale === 'kn'
      ? `ನಮಸ್ಕಾರ ಪ್ರಗತಿ ಫರ್ಟಿಲೈಸರ್, "${productName}" (${selectedVariant.packLabel}) ಅಂಗಡಿಯಲ್ಲಿ ಲಭ್ಯವಿದೆಯೇ?`
      : `Namaskara Pragathi Fertiliser, please confirm stock for ${productName} (${selectedVariant.packLabel}).`;

  return (
    <div class="bg-[#FFFFFF] border border-[#D8D2C5] rounded-xl p-4 space-y-4">
      <div>
        <div class="text-sm font-semibold text-[#1C231F] mb-2">
          {locale === 'kn' ? 'ಪ್ಯಾಕ್ ಗಾತ್ರ ಆಯ್ಕೆಮಾಡಿ (Select Pack Size)' : 'Select Pack Size'}
        </div>
        <div class="flex flex-wrap gap-2">
          {product.packVariants.map((variant) => {
            const active = variant.skuId === selectedVariant.skuId;
            return (
              <button
                key={variant.skuId}
                type="button"
                onClick={() => setSelectedSkuId(variant.skuId)}
                class={`min-h-[48px] px-4 py-2 rounded-lg border text-sm font-semibold tabular-nums transition ${
                  active
                    ? 'bg-[#1F5137] text-white border-[#1F5137]'
                    : 'bg-[#FAF8F4] text-[#1C231F] border-[#7A7366] hover:border-[#1F5137]'
                }`}
              >
                {variant.packLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price + Proximity Stock Badge */}
      <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#E6E0D4] space-y-2" aria-live="polite">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <span class="text-2xl font-bold text-[#1C231F] tabular-nums">
              ₹{selectedVariant.indicativePriceInr.toFixed(selectedVariant.indicativePriceInr % 1 === 0 ? 0 : 2)}
            </span>
            <span class="ml-2 text-sm text-[#434B46] line-through tabular-nums">
              MRP ₹{selectedVariant.printedMrpInr}
            </span>
          </div>
          <span class={`inline-flex items-center px-3 py-1 rounded-md border text-xs sm:text-sm font-semibold ${BADGE_CLASSES[effectiveStatus]}`}>
            {locale === 'kn' ? STATUS_TEXT[effectiveStatus].kn : STATUS_TEXT[effectiveStatus].en}
          </span>
        </div>

        <p class="text-xs text-[#434B46]">
          {locale === 'kn'
            ? 'ಅಂದಾಜು ಮಳಿಗೆ ದರ — ಅಂತಿಮ ಬಿಲ್ ಅಂಗಡಿಯ ಐಪೋಸ್ / GST ರಸೀದಿಯಲ್ಲಿ.'
            : 'Indicative Store Price — Final price confirmed on store iPOS / GST receipt.'}
        </p>

        {stock && (
          <div class="text-xs text-[#434B46] tabular-nums pt-1 border-t border-[#E6E0D4]">
            <div>{formatFreshnessTimestamp(stock.lastUpdatedIso, locale)}</div>
            <div>{locale === 'kn' ? stock.manualCadenceNote.kn : stock.manualCadenceNote.en}</div>
            {stock.quantityNote && <div class="font-medium text-[#1C231F] mt-0.5">{stock.quantityNote}</div>}
          </div>
        )}
      </div>

      {/* Out-of-Stock Recovery: Verified In-Stock Alternatives */}
      {effectiveStatus === 'OUT_OF_STOCK' && alternatives.length > 0 && (
        <div class="p-3 rounded-lg bg-[#FDF3E3] border border-[#C47D12]">
          <div class="text-sm font-semibold text-[#1C231F] mb-2">
            {locale === 'kn'
              ? 'ಇದೇ ರಾಸಾಯನಿಕದ ಲಭ್ಯವಿರುವ ಪರ್ಯಾಯ ಉತ್ಪನ್ನಗಳು:'
              : 'Available In-Stock Equivalent Alternatives:'}
          </div>
          <div class="space-y-2">
            {alternatives.map((alt) => (
              <a
                key={alt.id}
                href={withBase(`/products/${alt.subcategory}/${alt.slug}?lang=${locale}`)}
                class="flex items-center justify-between p-2.5 rounded-lg bg-white border border-[#D8D2C5] hover:border-[#1F5137]"
              >
                <div>
                  <div class="font-semibold text-sm text-[#1C231F]">{locale === 'kn' ? alt.name.kn : alt.name.en}</div>
                  <div class="text-xs text-[#14532D] font-medium">
                    {alt.packVariants[0].packLabel} · ₹{alt.packVariants[0].indicativePriceInr}
                  </div>
                </div>
                <span class="text-xs font-semibold text-[#1F5137]">
                  {locale === 'kn' ? 'ನೋಡಿ →' : 'View →'}
                </span>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Contextual Offline Conversion Actions */}
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          data-slip-add={JSON.stringify({
            skuId: selectedVariant.skuId,
            productId: product.id,
            nameEn: product.name.en,
            nameKn: product.name.kn,
            packLabel: selectedVariant.packLabel,
            priceInr: selectedVariant.indicativePriceInr,
          })}
          class="btn-fluid border-2 border-[#126E3C] text-[#126E3C] bg-[#DCFCE7]/40 text-sm hover:bg-[#DCFCE7]"
        >
          {locale === 'kn' ? '+ ಟೋಕನ್ ಪಟ್ಟಿಗೆ ಸೇರಿಸಿ' : '+ Add to Token Slip'}
        </button>
        <a
          href={buildWhatsappUrl(waMessage)}
          target="_blank"
          rel="noopener noreferrer"
          class="btn-fluid bg-[#126E3C] text-white text-sm hover:bg-[#0e5730]"
        >
          {locale === 'kn' ? 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ದಾಸ್ತಾನು ಖಚಿತಪಡಿಸಿ' : 'Confirm Stock on WhatsApp'}
        </a>
        <a
          href={`tel:${STORE_PROFILE.phoneE164}`}
          class="btn-fluid border-2 border-[#1F5137] text-[#1F5137] bg-white text-sm hover:bg-[#FAF8F4]"
        >
          {locale === 'kn' ? 'ಅಂಗಡಿಗೆ ಕರೆ ಮಾಡಿ' : 'Call Store'}
        </a>
      </div>
    </div>
  );
}
