import { useState } from 'preact/hooks';
import type { Locale } from '../../contracts';
import { buildDirectionsUrl, STORE_PROFILE } from '../../data/storeProfile';
import { withBase } from '../../core/basePath';

interface Props {
  locale: Locale;
}

export default function LazyMapIsland({ locale }: Props) {
  const [liveMapLoaded, setLiveMapLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyPlusCode = async () => {
    try {
      await navigator.clipboard.writeText(STORE_PROFILE.plusCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div class="bg-[#FFFFFF] border border-[#D8D2C5] rounded-xl overflow-hidden">
      <div class="relative aspect-video w-full bg-[#EAE6DC]">
        {!liveMapLoaded ? (
          <>
            <img
              src={withBase(STORE_PROFILE.mapFacadeSrc)}
              alt={locale === 'kn' ? 'ಪ್ರಗತಿ ಫರ್ಟಿಲೈಸರ್ ನಕ್ಷೆ' : 'Pragathi Fertiliser Store Map'}
              class="w-full h-full object-cover"
              width="640"
              height="360"
            />
            <button
              type="button"
              onClick={() => setLiveMapLoaded(true)}
              class="absolute bottom-3 right-3 min-h-[44px] px-4 py-2 rounded-lg bg-[#1C231F]/90 text-white text-xs sm:text-sm font-semibold shadow-md hover:bg-[#1C231F]"
            >
              {locale === 'kn' ? 'ಲೈವ್ ನಕ್ಷೆ ತೆರೆಯಿರಿ' : 'Load Interactive Map'}
            </button>
          </>
        ) : (
          <iframe
            title="Pragathi Fertiliser Location Map"
            src={`https://maps.google.com/maps?q=${STORE_PROFILE.lat},${STORE_PROFILE.lng}&z=16&output=embed`}
            class="w-full h-full border-0"
            loading="lazy"
          />
        )}
      </div>

      <div class="p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]">
          <div class="text-sm">
            <span class="text-xs text-[#434B46] block">
              {locale === 'kn' ? 'ಆಫ್‌ಲೈನ್ ಗೂಗಲ್ ಪ್ಲಸ್ ಕೋಡ್ (Plus Code):' : 'Offline Google Plus Code:'}
            </span>
            <strong class="tabular-nums text-[#1C231F]">{STORE_PROFILE.plusCode}</strong>
          </div>
          <button
            type="button"
            onClick={copyPlusCode}
            class="min-h-[40px] px-3 rounded-lg border border-[#7A7366] text-xs font-semibold bg-white hover:border-[#1F5137]"
          >
            {copied
              ? (locale === 'kn' ? 'ಕಾಪಿ ಆಗಿದೆ ✓' : 'Copied ✓')
              : (locale === 'kn' ? 'ಕೋಡ್ ಕಾಪಿ ಮಾಡಿ' : 'Copy Code')}
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <a
            href={buildDirectionsUrl('two-wheeler')}
            target="_blank"
            rel="noopener noreferrer"
            class="btn-fluid bg-[#1A5296] text-white text-sm"
          >
            {locale === 'kn' ? 'ಬೈಕ್ / ದ್ವಿಚಕ್ರ ದಾರಿ' : 'Two-Wheeler Directions'}
          </a>
          <a
            href={buildDirectionsUrl('driving')}
            target="_blank"
            rel="noopener noreferrer"
            class="btn-fluid border-2 border-[#1A5296] text-[#1A5296] bg-white text-sm"
          >
            {locale === 'kn' ? 'ಟ್ರ್ಯಾಕ್ಟರ್ / ಕಾರು ದಾರಿ' : 'Tractor / Car Directions'}
          </a>
        </div>
      </div>
    </div>
  );
}
