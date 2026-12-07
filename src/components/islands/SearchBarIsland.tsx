import { useMemo, useState } from 'preact/hooks';
import type { CropProfile, Locale, ProblemCard, ProductRecord } from '../../contracts';
import { searchCatalog } from '../../core/search';
import { withBase } from '../../core/basePath';
import { buildWhatsappUrl } from '../../data/storeProfile';

interface Props {
  locale: Locale;
  products: readonly ProductRecord[];
  crops: readonly CropProfile[];
  problems: readonly ProblemCard[];
  initialQuery?: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export default function SearchBarIsland({
  locale,
  products,
  crops,
  problems,
  initialQuery = '',
}: Props) {
  const [query, setQuery] = useState(initialQuery);
  const [listening, setListening] = useState(false);
  const [focused, setFocused] = useState(false);

  const results = useMemo(() => {
    if (!query.trim()) return null;
    return searchCatalog(query, { products, crops, problems });
  }, [query, products, crops, problems]);

  const startVoice = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) {
      alert(
        locale === 'kn'
          ? 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಕೀಬೋರ್ಡ್‌ನಲ್ಲಿರುವ ಮೈಕ್ ಬಟನ್ (Gboard Voice) ಬಳಸಿ ಮಾತನಾಡಿ.'
          : 'Voice recognition not supported directly here — tap the mic on your Android Gboard keyboard.'
      );
      return;
    }
    const rec = new Rec();
    rec.lang = locale === 'kn' ? 'kn-IN' : 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setListening(true);
    rec.onresult = (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript ?? '';
      if (spoken) {
        setQuery(spoken);
        setFocused(true);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const handleSubmit = (e: Event) => {
    e.preventDefault();
    setFocused(true);
  };

  const totalMatches = results
    ? results.products.length + results.crops.length + results.problems.length
    : 0;

  return (
    <div class="relative w-full">
      <form onSubmit={handleSubmit} class="flex items-stretch gap-2" role="search">
        <div class="relative flex-1">
          <input
            type="search"
            value={query}
            onInput={(e) => {
              setQuery((e.target as HTMLInputElement).value);
              setFocused(true);
            }}
            onFocus={() => setFocused(true)}
            placeholder={
              locale === 'kn'
                ? 'ಕೊರಾಜೆನ್, ಡಿಎಪಿ, ಕೊಳೆರೋಗ, ಭತ್ತ ಹುಡುಕಿ...'
                : 'Search Coragen, DAP, koleroga, paddy...'
            }
            aria-label={locale === 'kn' ? 'ಉತ್ಪನ್ನ ಅಥವಾ ಬೆಳೆ ಹುಡುಕಿ' : 'Search products, crops or problems'}
            class="w-full min-h-[52px] pl-4 pr-12 rounded-xl bg-white border-2 border-[#7A7366] text-[#1C231F] text-base placeholder:text-[#6B7280] focus:border-[#1F5137]"
          />
          <button
            type="button"
            onClick={startVoice}
            aria-label={locale === 'kn' ? 'ಧ್ವನಿ ಮೂಲಕ ಹುಡುಕಿ' : 'Search by voice'}
            class={`absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg flex items-center justify-center ${
              listening ? 'bg-[#B5471E] text-white' : 'bg-[#F2EFE9] text-[#1C231F] hover:bg-[#E5E0D5]'
            }`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="22"/>
            </svg>
          </button>
        </div>

        <button
          type="submit"
          class="min-h-[52px] px-4 sm:px-6 rounded-xl bg-[#1F5137] text-white font-semibold text-base shrink-0 hover:bg-[#163d29]"
        >
          {locale === 'kn' ? 'ಹುಡುಕಿ' : 'Search'}
        </button>
      </form>

      {focused && results && query.trim().length > 0 && (
        <div class="mt-2 bg-white border border-[#D8D2C5] rounded-xl shadow-lg p-3 z-30 max-h-[420px] overflow-y-auto">
          <div class="flex items-center justify-between text-xs text-[#434B46] pb-2 mb-2 border-b border-[#EFECE4]">
            <span>
              {locale === 'kn'
                ? `"${query}" ಗೆ ${totalMatches} ಫಲಿತಾಂಶಗಳು`
                : `${totalMatches} matches for "${query}"`}
            </span>
            <button type="button" onClick={() => setFocused(false)} class="underline font-medium">
              {locale === 'kn' ? 'ಮುಚ್ಚಿ' : 'Close'}
            </button>
          </div>

          {totalMatches === 0 ? (
            <div class="p-3 bg-[#FAF8F4] rounded-lg text-sm">
              <p class="font-medium text-[#1C231F] mb-2">
                {locale === 'kn'
                  ? `"${query}" ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಕಾಣಿಸಿಲ್ಲ — ಅಂಗಡಿ ಸಿಬ್ಬಂದಿಗೆ ವಾಟ್ಸಾಪ್ ಮಾಡಿ:`
                  : `Didn't find "${query}"? Ask our store staff directly on WhatsApp:`}
              </p>
              <a
                href={buildWhatsappUrl(
                  locale === 'kn'
                    ? `ನಮಸ್ಕಾರ, "${query}" ಉತ್ಪನ್ನ ಅಂಗಡಿಯಲ್ಲಿ ಲಭ್ಯವಿದೆಯೇ?`
                    : `Namaskara, do you have "${query}" in stock at Pragathi Fertiliser?`
                )}
                target="_blank"
                rel="noopener noreferrer"
                class="btn-fluid bg-[#126E3C] text-white text-sm w-full"
              >
                {locale === 'kn' ? 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಕೇಳಿ' : 'Ask Store on WhatsApp'}
              </a>
            </div>
          ) : (
            <div class="space-y-3 text-sm">
              {results.products.length > 0 && (
                <div>
                  <div class="text-xs font-semibold uppercase text-[#B5471E] mb-1">
                    {locale === 'kn' ? 'ಉತ್ಪನ್ನಗಳು (Products)' : 'Products'}
                  </div>
                  <ul class="divide-y divide-[#EFECE4]">
                    {results.products.slice(0, 6).map((p) => (
                      <li key={p.id}>
                        <a
                          href={withBase(`/products/${p.subcategory}/${p.slug}?lang=${locale}`)}
                          class="flex items-center justify-between py-2.5 hover:bg-[#FAF8F4] px-2 rounded"
                        >
                          <div>
                            <div class="font-semibold text-[#1C231F]">{locale === 'kn' ? p.name.kn : p.name.en}</div>
                            <div class="text-xs text-[#434B46]">{locale === 'kn' ? p.activeIngredients.kn : p.activeIngredients.en}</div>
                          </div>
                          <span class="font-bold text-[#1F5137] tabular-nums ml-2">
                            ₹{p.packVariants[0].indicativePriceInr}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {results.activeIngredients.length > 0 && (
                <div>
                  <div class="text-xs font-semibold uppercase text-[#1F5137] mb-1">
                    {locale === 'kn' ? 'ರಾಸಾಯನಿಕ / ಮೂಲಾಂಶ (Active Ingredients)' : 'Active Ingredients'}
                  </div>
                  <div class="flex flex-wrap gap-1.5">
                    {results.activeIngredients.map((a) => (
                      <a
                        key={a.activeKey}
                        href={withBase(`/products?q=${encodeURIComponent(a.activeKey)}&lang=${locale}`)}
                        class="px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#14532D] text-xs font-semibold"
                      >
                        {a.label} ({a.productCount})
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {results.crops.length > 0 && (
                <div>
                  <div class="text-xs font-semibold uppercase text-[#B5471E] mb-1">
                    {locale === 'kn' ? 'ಬೆಳೆಗಳು (Crops)' : 'Crops'}
                  </div>
                  <div class="flex flex-wrap gap-2">
                    {results.crops.map((c) => (
                      <a
                        key={c.id}
                        href={withBase(`/crops/${c.slug}?lang=${locale}`)}
                        class="px-3 py-1.5 rounded-lg bg-[#FDF3E3] border border-[#C47D12] text-xs font-semibold text-[#1C231F]"
                      >
                        {locale === 'kn' ? c.name.kn : c.name.en}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {results.problems.length > 0 && (
                <div>
                  <div class="text-xs font-semibold uppercase text-[#B5471E] mb-1">
                    {locale === 'kn' ? 'ಸಮಸ್ಯೆಗಳು (Problems)' : 'Problems'}
                  </div>
                  <ul class="space-y-1">
                    {results.problems.map((pr) => (
                      <li key={pr.id}>
                        <a
                          href={withBase(`/problems?problem=${pr.id}&lang=${locale}`)}
                          class="block px-2 py-1.5 rounded bg-[#FAF8F4] hover:bg-[#F2EFE9] font-medium text-[#1C231F]"
                        >
                          {locale === 'kn' ? pr.title.kn : pr.title.en}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
