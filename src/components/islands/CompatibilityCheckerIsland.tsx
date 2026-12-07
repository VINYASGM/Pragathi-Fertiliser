import { useMemo, useState } from 'preact/hooks';
import type {
  CalculatorCompatibilityOption,
  CompatibilityCheckResult,
  Locale,
} from '../../contracts';
import {
  checkTankMixCompatibilityWithCatalog,
  STANDARD_WALES_MIXING_ORDER,
} from '../../core/calculators/compatibilityPure';
import { buildWhatsappUrl } from '../../data/storeProfile';

interface Props {
  locale: Locale;
  options: readonly CalculatorCompatibilityOption[];
}

export default function CompatibilityCheckerIsland({ locale, options }: Props) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options.slice(0, 24);
    return options
      .filter((o) =>
        `${o.name.en} ${o.name.kn} ${o.activeKey} ${o.formulationCode}`.toLowerCase().includes(q)
      )
      .slice(0, 24);
  }, [options, query]);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const result = useMemo<CompatibilityCheckResult | null>(() => {
    if (selectedIds.length < 2) return null;
    const out = checkTankMixCompatibilityWithCatalog({ productIds: selectedIds }, options);
    return out.ok ? out : null;
  }, [selectedIds, options]);

  const severityStyles = {
    OK: 'bg-[#DCFCE7] border-[#15803D] text-[#14532D]',
    CAUTION: 'bg-[#FEF3C7] border-[#B45309] text-[#78350F]',
    INCOMPATIBLE: 'bg-[#FEE2E2] border-[#C81E1E] text-[#7F1D1D]',
  } as const;

  return (
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div class="lg:col-span-6 bg-white border border-[#D8D2C5] rounded-xl p-5 space-y-4">
        <div>
          <label for="compat-search" class="block text-sm font-semibold text-[#1C231F] mb-1">
            {locale === 'kn' ? 'ಮಿಶ್ರಣ ಪರೀಕ್ಷಿಸಲು ಕನಿಷ್ಠ 2 ಉತ್ಪನ್ನಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ (ಗರಿಷ್ಠ 4)' : 'Select 2 to 4 Products to Check Compatibility'}
          </label>
          <input
            id="compat-search"
            type="search"
            value={query}
            onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
            placeholder={locale === 'kn' ? 'ಹುಡುಕಿ: DAP, Zinc, Boron, Lime, Copper...' : 'Filter: DAP, Zinc, Boron, Lime, Copper...'}
            class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white text-sm"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[380px] overflow-y-auto pr-1">
          {filtered.map((item) => {
            const active = selectedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleItem(item.id)}
                class={`text-left p-3 rounded-lg border text-xs sm:text-sm transition ${
                  active
                    ? 'bg-[#DCFCE7] border-[#15803D] text-[#14532D] font-semibold'
                    : 'bg-[#FAF8F4] border-[#D8D2C5] text-[#1C231F] hover:border-[#1F5137]'
                }`}
              >
                <div class="font-semibold line-clamp-1">{locale === 'kn' ? item.name.kn : item.name.en}</div>
                <div class="text-[11px] text-[#434B46] mt-0.5">
                  {item.formulationCode} {item.nutrientGrade ? `· ${item.nutrientGrade}` : ''}
                </div>
              </button>
            );
          })}
        </div>

        {selectedIds.length > 0 && (
          <button
            type="button"
            onClick={() => setSelectedIds([])}
            class="min-h-[44px] px-4 rounded-lg border border-[#7A7366] text-xs font-semibold text-[#1C231F]"
          >
            {locale === 'kn' ? 'ಆಯ್ಕೆ ತೆರವುಗೊಳಿಸಿ' : 'Clear Selection'}
          </button>
        )}
      </div>

      <div class="lg:col-span-6 space-y-4">
        <div class="bg-white border border-[#D8D2C5] rounded-xl p-5 space-y-4">
          <h2 class="text-lg font-semibold text-[#1C231F]">
            {locale === 'kn' ? 'ಮಿಶ್ರಣ ಹೊಂದಾಣಿಕೆ ಫಲಿತಾಂಶ' : 'Tank-Mix Compatibility Assessment'}
          </h2>

          {!result ? (
            <div class="p-4 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5] text-sm text-[#434B46]">
              {locale === 'kn'
                ? 'ಹೊಂದಾಣಿಕೆ ಪರಿಶೀಲಿಸಲು ಎಡಭಾಗದಿಂದ ಕನಿಷ್ಠ ಎರಡು (2) ಕೃಷಿ ಉತ್ಪನ್ನಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.'
                : 'Select at least 2 inputs from the left panel to evaluate chemical compatibility and WALES mixing order.'}
            </div>
          ) : (
            <div class="space-y-3">
              <div class={`p-4 rounded-lg border font-semibold text-sm ${severityStyles[result.severity]}`}>
                {result.severity === 'INCOMPATIBLE'
                  ? (locale === 'kn' ? 'ಎಚ್ಚರಿಕೆ: ಬೆರೆಸಬೇಡಿ (INCOMPATIBLE)' : 'DO NOT MIX TOGETHER (INCOMPATIBLE)')
                  : result.severity === 'CAUTION'
                    ? (locale === 'kn' ? 'ಎಚ್ಚರಿಕೆಯಿಂದ ಬಳಸಿ (CAUTION)' : 'USE WITH CAUTION (Jar Test Recommended)')
                    : (locale === 'kn' ? 'ಸಾಮಾನ್ಯವಾಗಿ ಹೊಂದಾಣಿಕೆಯಾಗುತ್ತದೆ (COMPATIBLE)' : 'GENERALLY COMPATIBLE (Follow WALES Order)')}
              </div>

              {result.warnings.length > 0 && (
                <ul class="space-y-2 text-xs sm:text-sm">
                  {result.warnings.map((w, idx) => (
                    <li key={idx} class="p-3 rounded-lg bg-[#FEF3C7] border-l-4 border-[#B45309] text-[#78350F] font-medium">
                      {locale === 'kn' ? w.kn : w.en}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div class="p-4 rounded-xl bg-[#FAF8F4] border border-[#D8D2C5] space-y-2">
            <h3 class="text-sm font-semibold text-[#1F5137]">
              {locale === 'kn' ? 'ಸ್ಟ್ಯಾಂಡರ್ಡ್ WALES ಟ್ಯಾಂಕ್ ಮಿಶ್ರಣ ಕ್ರಮ' : 'Standard WALES Tank Mixing Sequence'}
            </h3>
            <ol class="space-y-1.5 text-xs text-[#1C231F]">
              {(result ? result.mixingOrder : STANDARD_WALES_MIXING_ORDER).map((step, i) => (
                <li key={i}>{locale === 'kn' ? step.kn : step.en}</li>
              ))}
            </ol>
          </div>

          <a
            href={buildWhatsappUrl(
              locale === 'kn'
                ? 'ನಮಸ್ಕಾರ, ಟ್ಯಾಂಕ್ ಮಿಶ್ರಣ ಹೊಂದಾಣಿಕೆ ಬಗ್ಗೆ ಅಂಗಡಿಯಲ್ಲಿ ಕೇಳಬೇಕಾಗಿದೆ.'
                : 'Namaskara Pragathi Fertilizers, please confirm tank-mix compatibility for my spray.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            class="btn-fluid bg-[#126E3C] text-white text-sm w-full"
          >
            {locale === 'kn' ? 'ಮಿಶ್ರಣ ಸಂದೇಹಕ್ಕೆ ವಾಟ್ಸಾಪ್ ಮಾಡಿ' : 'Verify Mix on Store WhatsApp'}
          </a>
        </div>
      </div>
    </div>
  );
}
