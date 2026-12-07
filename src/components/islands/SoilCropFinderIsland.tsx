import { useMemo, useState } from 'preact/hooks';
import type { Locale, ProductRecord } from '../../contracts';
import { withBase } from '../../core/basePath';
import {
  AJJAMPURA_SOIL_PROFILES,
  SHC_MATCHER_RULES,
  type AjjampuraSoilId,
} from '../../data/ajjampuraAgronomy';

export interface SlimFinderCrop {
  readonly id: string;
  readonly slug: string;
  readonly name: { readonly en: string; readonly kn: string };
  readonly badge: { readonly en: string; readonly kn: string };
  readonly perUnit: { readonly en: string; readonly kn: string };
}

export interface SlimFinderProduct {
  readonly id: string;
  readonly slug: string;
  readonly subcategory: string;
  readonly name: { readonly en: string; readonly kn: string };
  readonly packVariants: readonly {
    readonly skuId: string;
    readonly packLabel: string;
    readonly indicativePriceInr: number;
  }[];
}

interface Props {
  locale: Locale;
  products: readonly (ProductRecord | SlimFinderProduct)[];
}

const FINDER_CROPS: readonly SlimFinderCrop[] = [
  { id: 'arecanut', slug: 'arecanut', name: { en: 'Arecanut', kn: 'ಅಡಿಕೆ' }, badge: { en: 'Perennial', kn: 'ತೋಟ' }, perUnit: { en: 'Per Palm (ಪ್ರತಿ ಮರಕ್ಕೆ)', kn: 'ಪ್ರತಿ ಮರಕ್ಕೆ' } },
  { id: 'coconut', slug: 'coconut', name: { en: 'Coconut', kn: 'ತೆಂಗು' }, badge: { en: 'Perennial', kn: 'ತೋಟ' }, perUnit: { en: 'Per Palm (ಪ್ರತಿ ಮರಕ್ಕೆ)', kn: 'ಪ್ರತಿ ಮರಕ್ಕೆ' } },
  { id: 'onion', slug: 'onion', name: { en: 'Onion', kn: 'ಈರುಳ್ಳಿ' }, badge: { en: 'Commercial', kn: 'ವಾಣಿಜ್ಯ' }, perUnit: { en: 'Per Acre (ಪ್ರತಿ ಎಕರೆಗೆ)', kn: 'ಪ್ರತಿ ಎಕರೆಗೆ' } },
  { id: 'chilli', slug: 'chilli', name: { en: 'Chilli', kn: 'ಮೆಣಸಿನಕಾಯಿ' }, badge: { en: 'Commercial', kn: 'ವಾಣಿಜ್ಯ' }, perUnit: { en: 'Per Acre (ಪ್ರತಿ ಎಕರೆಗೆ)', kn: 'ಪ್ರತಿ ಎಕರೆಗೆ' } },
  { id: 'ragi', slug: 'ragi', name: { en: 'Ragi', kn: 'ರಾಗಿ' }, badge: { en: 'Rainfed', kn: 'ಮಳೆಯಾಶ್ರಿತ' }, perUnit: { en: 'Per Acre (ಪ್ರತಿ ಎಕರೆಗೆ)', kn: 'ಪ್ರತಿ ಎಕರೆಗೆ' } },
  { id: 'maize', slug: 'maize', name: { en: 'Maize', kn: 'ಮೆಕ್ಕೆಜೋಳ' }, badge: { en: 'Rainfed', kn: 'ಮಳೆಯಾಶ್ರಿತ' }, perUnit: { en: 'Per Acre (ಪ್ರತಿ ಎಕರೆಗೆ)', kn: 'ಪ್ರತಿ ಎಕರೆಗೆ' } },
  { id: 'banana', slug: 'banana', name: { en: 'Banana', kn: 'ಬಾಳೆ' }, badge: { en: 'Drip', kn: 'ಹನಿ ನೀರಾವರಿ' }, perUnit: { en: 'Per Acre / Plant', kn: 'ಪ್ರತಿ ಎಕರೆಗೆ / ಗಿಡಕ್ಕೆ' } },
  { id: 'pomegranate', slug: 'pomegranate', name: { en: 'Pomegranate', kn: 'ದಾಳಿಂಬೆ' }, badge: { en: 'Orchard', kn: 'ಹಣ್ಣು ತೋಟ' }, perUnit: { en: 'Per Acre / Tree', kn: 'ಪ್ರತಿ ಎಕರೆಗೆ / ಮರಕ್ಕೆ' } },
  { id: 'jowar', slug: 'jowar', name: { en: 'Jowar', kn: 'ಜೋಳ' }, badge: { en: 'Rabi Black Soil', kn: 'ಹಿಂಗಾರು' }, perUnit: { en: 'Per Acre (ಪ್ರತಿ ಎಕರೆಗೆ)', kn: 'ಪ್ರತಿ ಎಕರೆಗೆ' } },
  { id: 'bengal_gram', slug: 'bengal_gram', name: { en: 'Bengal Gram', kn: 'ಕಡಲೆ' }, badge: { en: 'Rabi Pulse', kn: 'ಹಿಂಗಾರು ದ್ವಿದಳ' }, perUnit: { en: 'Per Acre (ಪ್ರತಿ ಎಕರೆಗೆ)', kn: 'ಪ್ರತಿ ಎಕರೆಗೆ' } },
  { id: 'mango', slug: 'mango', name: { en: 'Mango', kn: 'ಮಾವು' }, badge: { en: 'Orchard', kn: 'ತೋಟ' }, perUnit: { en: 'Per Tree (ಪ್ರತಿ ಮರಕ್ಕೆ)', kn: 'ಪ್ರತಿ ಮರಕ್ಕೆ' } },
  { id: 'groundnut', slug: 'groundnut', name: { en: 'Groundnut', kn: 'ನೆಲಗಡಲೆ' }, badge: { en: 'Oilseed', kn: 'ಎಣ್ಣೆಕಾಳು' }, perUnit: { en: 'Per Acre (ಪ್ರತಿ ಎಕರೆಗೆ)', kn: 'ಪ್ರತಿ ಎಕರೆಗೆ' } },
];

const CROP_SOIL_EXTRA_PRODUCTS: Record<string, readonly string[]> = {
  arecanut: ['prod-boron-20', 'prod-areca-coconut-special', 'prod-wsf-13-0-45'],
  coconut: ['prod-boron-20', 'prod-areca-coconut-special', 'prod-mop'],
  onion: ['prod-bentonite-sulphur', 'prod-sop', 'prod-aps-20-20'],
  chilli: ['prod-wsf-19', 'prod-wsf-0-52-34', 'prod-calcium-nitrate'],
  ragi: ['prod-aps-20-20', 'prod-zinc-sulphate', 'prod-azospirillum'],
  maize: ['prod-dap', 'prod-zinc-sulphate', 'prod-urea'],
  banana: ['prod-sop', 'prod-wsf-13-0-45', 'prod-iron-edta'],
  pomegranate: ['prod-boron-20', 'prod-calcium-nitrate', 'prod-iron-edta'],
  jowar: ['prod-aps-20-20', 'prod-psb-liquid', 'prod-bentonite-sulphur'],
  bengal_gram: ['prod-ssp', 'prod-rhizobium-kmb', 'prod-psb-liquid'],
  mango: ['prod-boron-20', 'prod-wettable-sulphur', 'prod-wsf-13-0-45'],
  groundnut: ['prod-ssp', 'prod-gypsum', 'prod-boron-20'],
};

const SOIL_STYLES: Record<AjjampuraSoilId, string> = {
  kempu_mannu: 'border-[#B5471E] bg-[#FDF2EE]',
  kappu_mannu: 'border-[#1C231F] bg-[#F2EFE9]',
  mishra_mannu: 'border-[#C47D12] bg-[#FDF3E3]',
};

export default function SoilCropFinderIsland({ locale, products }: Props) {
  const [selectedCropId, setSelectedCropId] = useState<string>('arecanut');
  const [selectedSoilId, setSelectedSoilId] = useState<AjjampuraSoilId>('kappu_mannu');
  const [selectedShcId, setSelectedShcId] = useState<string>('shc-high-ph');

  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const activeCrop = FINDER_CROPS.find((c) => c.id === selectedCropId) ?? FINDER_CROPS[0];
  const activeSoil =
    AJJAMPURA_SOIL_PROFILES.find((s) => s.id === selectedSoilId) ?? AJJAMPURA_SOIL_PROFILES[0];
  const activeShc = SHC_MATCHER_RULES.find((r) => r.id === selectedShcId) ?? SHC_MATCHER_RULES[0];

  const matchedProducts = useMemo(() => {
    const ids = new Set<string>([
      ...activeSoil.recommendedProductIds,
      ...(CROP_SOIL_EXTRA_PRODUCTS[activeCrop.id] ?? []),
    ]);
    // On alkaline black soil, avoid recommending plain Ag Lime
    if (activeSoil.id === 'kappu_mannu') ids.delete('prod-ag-lime');
    return Array.from(ids)
      .map((id) => productMap.get(id))
      .filter((p): p is ProductRecord | SlimFinderProduct => Boolean(p))
      .slice(0, 6);
  }, [activeCrop.id, activeSoil, productMap]);

  const shcProducts = useMemo(
    () =>
      activeShc.productIds
        .map((id) => productMap.get(id))
        .filter((p): p is ProductRecord | SlimFinderProduct => Boolean(p)),
    [activeShc, productMap]
  );

  return (
    <section
      id="soil-crop-finder"
      class="bg-white border-2 border-[#D8D2C5] rounded-2xl p-4 sm:p-6 space-y-6"
    >
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span class="inline-block px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] border border-[#15803D] text-xs font-bold">
            {locale === 'kn' ? '3-ಹಂತದ ಅಜ್ಜಂಪುರ ಮಾರ್ಗದರ್ಶಿ' : '3-Step Ajjampura Soil & Crop Finder'}
          </span>
          <h2 class="text-xl sm:text-2xl font-semibold text-[#1C231F] mt-1.5">
            {locale === 'kn'
              ? 'ನಿಮ್ಮ ಬೆಳೆ ಮತ್ತು ಮಣ್ಣಿಗೆ ತಕ್ಕ ಗೊಬ್ಬರವನ್ನು ಹುಡುಕಿ'
              : 'Find Exact Inputs for Your Crop, Soil & Soil Health Card'}
          </h2>
        </div>
        <a href={withBase(`/crops/${activeCrop.slug}?lang=${locale}`)} class="text-sm font-semibold text-[#B5471E] underline">
          {locale === 'kn'
            ? `${activeCrop.name.kn} ಸಂಪೂರ್ಣ ಹಂತ ನೋಡಿ →`
            : `Full ${activeCrop.name.en} Stage Guide →`}
        </a>
      </div>

      {/* Step 1: Pick Your Crop */}
      <div class="space-y-2.5">
        <div class="text-xs font-bold uppercase tracking-wide text-[#B5471E]">
          {locale === 'kn' ? 'ಹಂತ 1: ನಿಮ್ಮ ಬೆಳೆ ಆಯ್ಕೆಮಾಡಿ' : 'Step 1: Pick Your Crop'}
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
          {FINDER_CROPS.map((crop) => {
            const active = crop.id === selectedCropId;
            return (
              <button
                key={crop.id}
                type="button"
                onClick={() => setSelectedCropId(crop.id)}
                class={`min-h-[54px] px-3 py-2 rounded-xl border text-left transition ${
                  active
                    ? 'bg-[#1F5137] text-white border-[#1F5137] shadow-xs'
                    : 'bg-[#FAF8F4] text-[#1C231F] border-[#D8D2C5] hover:border-[#1F5137]'
                }`}
              >
                <div class="font-semibold text-sm leading-tight">
                  {locale === 'kn' ? crop.name.kn : crop.name.en}
                </div>
                <div class={`text-[11px] mt-0.5 ${active ? 'text-white/85' : 'text-[#434B46]'}`}>
                  {locale === 'kn' ? crop.badge.kn : crop.badge.en}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Pick Your Soil Type */}
      <div class="space-y-2.5">
        <div class="text-xs font-bold uppercase tracking-wide text-[#1F5137]">
          {locale === 'kn'
            ? 'ಹಂತ 2: ನಿಮ್ಮ ಹೊಲದ ಮಣ್ಣಿನ ವಿಧ ಆಯ್ಕೆಮಾಡಿ (ಕೆಂಪು / ಕಪ್ಪು / ಮಿಶ್ರ)'
            : 'Step 2: Pick Your Local Soil Type (Kempu / Kappu / Mishra Mannu)'}
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          {AJJAMPURA_SOIL_PROFILES.map((soil) => {
            const active = soil.id === selectedSoilId;
            return (
              <button
                key={soil.id}
                type="button"
                onClick={() => setSelectedSoilId(soil.id)}
                class={`p-3.5 rounded-xl border-2 text-left transition ${
                  active ? SOIL_STYLES[soil.id] : 'bg-white border-[#D8D2C5] hover:border-[#7A7366]'
                }`}
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="font-semibold text-base text-[#1C231F]">
                    {locale === 'kn' ? soil.name.kn : soil.name.en}
                  </span>
                  {active && (
                    <span class="px-2 py-0.5 rounded bg-[#1F5137] text-white text-[10px] font-bold">
                      {locale === 'kn' ? 'ಆಯ್ಕೆ' : 'SELECTED'}
                    </span>
                  )}
                </div>
                <div class="text-xs font-medium text-[#434B46] mt-1">
                  {locale === 'kn' ? soil.localTerm.kn : soil.localTerm.en}
                </div>
                <p class="text-xs text-[#1C231F] mt-1.5">
                  {locale === 'kn' ? soil.phReality.kn : soil.phReality.en}
                </p>
              </button>
            );
          })}
        </div>

        {/* Dynamic Dosage & Soil Warning Output */}
        <div class="p-4 rounded-xl bg-[#FDF3E3] border-l-4 border-[#B5471E] space-y-2" aria-live="polite">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="font-semibold text-sm sm:text-base text-[#1C231F]">
              {locale === 'kn'
                ? `${activeCrop.name.kn} (${activeCrop.perUnit.kn}) — ${activeSoil.name.kn} ಸಲಹೆ`
                : `${activeCrop.name.en} (${activeCrop.perUnit.en}) — ${activeSoil.name.en} Guidance`}
            </div>
            <span class="text-[11px] font-semibold px-2 py-0.5 rounded bg-white border border-[#C47D12] text-[#78350F]">
              UAHS Shivamogga / UASB PoP
            </span>
          </div>
          <p class="text-sm font-semibold text-[#9A3412]">
            {locale === 'kn' ? activeSoil.criticalWarning.kn : activeSoil.criticalWarning.en}
          </p>
          <p class="text-sm text-[#1C231F]">
            <strong>{locale === 'kn' ? 'ಶಿಫಾರಸು ಬದಲಾವಣೆ:' : 'Dosage Adjustment:'}</strong>{' '}
            {locale === 'kn' ? activeSoil.dosageAdjustment.kn : activeSoil.dosageAdjustment.en}
          </p>
        </div>

        {/* Recommended Store Inputs for (Crop, Soil) */}
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
          {matchedProducts.map((prod) => {
            const v = prod.packVariants[0];
            return (
              <div
                key={prod.id}
                class="p-3 rounded-xl bg-[#FAF8F4] border border-[#D8D2C5] flex flex-col justify-between gap-2"
              >
                <div>
                  <a
                    href={withBase(`/products/${prod.subcategory}/${prod.slug}?lang=${locale}`)}
                    class="font-semibold text-sm text-[#1C231F] hover:underline block"
                  >
                    {locale === 'kn' ? prod.name.kn : prod.name.en}
                  </a>
                  <div class="text-xs text-[#434B46] mt-0.5">
                    {v.packLabel} · <strong class="text-[#1F5137] tabular-nums">₹{v.indicativePriceInr}</strong>
                  </div>
                </div>
                <div class="flex items-center justify-between gap-2 pt-1">
                  <a
                    href={withBase(`/products/${prod.subcategory}/${prod.slug}?lang=${locale}`)}
                    class="text-xs font-semibold text-[#1F5137] underline"
                  >
                    {locale === 'kn' ? 'ವಿವರ ನೋಡಿ' : 'Details'}
                  </a>
                  <button
                    type="button"
                    data-slip-add={JSON.stringify({
                      skuId: v.skuId,
                      productId: prod.id,
                      nameEn: prod.name.en,
                      nameKn: prod.name.kn,
                      packLabel: v.packLabel,
                      priceInr: v.indicativePriceInr,
                    })}
                    class="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#126E3C] text-white text-xs font-semibold"
                  >
                    {locale === 'kn' ? '+ ಟೋಕನ್ ಪಟ್ಟಿಗೆ' : '+ Add to Slip'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 3: Soil Health Card (SHC) Matcher */}
      <div class="pt-4 border-t border-[#E6E0D4] space-y-3">
        <div>
          <div class="text-xs font-bold uppercase tracking-wide text-[#1E3A8A]">
            {locale === 'kn'
              ? 'ಹಂತ 3: ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದ ಮಣ್ಣು ಆರೋಗ್ಯ ಕಾರ್ಡ್ (SHC) ಮ್ಯಾಚರ್'
              : 'Step 3: Soil Health Card (RSK) Quick Matcher'}
          </div>
          <p class="text-xs text-[#434B46] mt-0.5">
            {locale === 'kn'
              ? 'ನಿಮ್ಮ ಮಣ್ಣು ಆರೋಗ್ಯ ಕಾರ್ಡ್‌ನಲ್ಲಿರುವ ಅಂಕಿಅಂಶವನ್ನು ಒತ್ತಿ — ಅಂಗಡಿಯಲ್ಲಿ ಏನು ಕೇಳಬೇಕು ಎಂದು ತಕ್ಷಣ ತಿಳಿಯಿರಿ:'
              : 'Tap what your RSK Soil Health Card shows to see the exact store input to ask for:'}
          </p>
        </div>

        <div class="flex flex-wrap gap-2">
          {SHC_MATCHER_RULES.map((rule) => {
            const active = rule.id === selectedShcId;
            return (
              <button
                key={rule.id}
                type="button"
                onClick={() => setSelectedShcId(rule.id)}
                class={`min-h-[40px] px-3 py-1.5 rounded-full border text-xs font-semibold transition ${
                  active
                    ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                    : 'bg-[#FAF8F4] text-[#1C231F] border-[#D8D2C5] hover:border-[#1E3A8A]'
                }`}
              >
                {locale === 'kn' ? rule.question.kn : rule.question.en}
              </button>
            );
          })}
        </div>

        <div class="p-4 rounded-xl bg-[#DBEAFE]/50 border border-[#1D4ED8]/40 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-bold text-[#1E3A8A]">
              {locale === 'kn' ? activeShc.threshold.kn : activeShc.threshold.en}
            </span>
            <span class="text-xs font-bold px-2 py-0.5 rounded bg-[#FEF3C7] text-[#78350F] border border-[#B45309]">
              {locale === 'kn' ? activeShc.avoidNote.kn : activeShc.avoidNote.en}
            </span>
          </div>
          <p class="text-sm font-semibold text-[#1C231F]">
            {locale === 'kn' ? activeShc.actionAdvice.kn : activeShc.actionAdvice.en}
          </p>
          <div class="flex flex-wrap gap-2">
            {shcProducts.map((prod) => {
              const v = prod.packVariants[0];
              return (
                <a
                  key={prod.id}
                  href={withBase(`/products/${prod.subcategory}/${prod.slug}?lang=${locale}`)}
                  class="px-3 py-1.5 rounded-lg bg-white border border-[#1D4ED8]/30 text-xs font-semibold text-[#1E3A8A] hover:border-[#1E3A8A]"
                >
                  {locale === 'kn' ? prod.name.kn : prod.name.en} ({v.packLabel} · ₹{v.indicativePriceInr}) →
                </a>
              );
            })}
          </div>
        </div>
      </div>

      <p class="text-xs text-[#434B46] pt-1">
        {locale === 'kn'
          ? 'ಸೂಚನೆ: ಈ ಶಿಫಾರಸುಗಳು UAHS ಶಿವಮೊಗ್ಗ / UAS ಬೆಂಗಳೂರು ಪ್ಯಾಕೇಜ್ ಆಫ್ ಪ್ರಾಕ್ಟೀಸಸ್ ಮತ್ತು ಹೆಬ್ಬೂರು/ಬೇಗೂರು/ತಮ್ಮಟದಹಳ್ಳಿ ಜಲಾನಯನ ದತ್ತಾಂಶವನ್ನು ಆಧರಿಸಿವೆ. ಭಾರೀ ಪ್ರಮಾಣದ ಮಣ್ಣು ಸುಧಾರಣೆಗೆ ಮುನ್ನ ನಿಮ್ಮ RSK ಮಣ್ಣು ಆರೋಗ್ಯ ಕಾರ್ಡ್ (SHC) ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ.'
          : 'Disclaimer: Guidance is anchored to UAHS Shivamogga / UAS Bengaluru Package of Practices and Hebburu–Beguru–Tamatadahalli watershed data. Get a Soil Health Card (SHC) test at your RSK before heavy corrective applications.'}
      </p>
    </section>
  );
}
