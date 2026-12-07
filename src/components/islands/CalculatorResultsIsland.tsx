import { useEffect, useState } from 'preact/hooks';
import type {
  CostCalcOutput,
  FertilizerCalcOutput,
  Locale,
  PesticideCalcOutput,
  SprayCalcOutput,
} from '../../contracts';
import { buildDirectionsUrl, buildWhatsappUrl, STORE_PROFILE } from '../../data/storeProfile';
import { withBase } from '../../core/basePath';

interface Props {
  locale: Locale;
}

interface StoredCalcPlan {
  acres?: number;
  guntas?: number;
  cropId?: string;
  fertResult?: FertilizerCalcOutput;
  pestResult?: PesticideCalcOutput;
  sprayResult?: SprayCalcOutput;
  costResult?: CostCalcOutput;
}

export default function CalculatorResultsIsland({ locale }: Props) {
  const [plan, setPlan] = useState<StoredCalcPlan | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('pg_calc_shared_v1');
      if (raw) setPlan(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  if (!plan || !plan.fertResult?.ok) {
    return (
      <div class="bg-white border border-[#D8D2C5] rounded-xl p-6 text-center space-y-3">
        <p class="text-[#434B46]">
          {locale === 'kn'
            ? 'ಯಾವುದೇ ಉಳಿಸಿದ ಲೆಕ್ಕಾಚಾರ ಕಂಡುಬಂದಿಲ್ಲ. ಮೊದಲು ಗೊಬ್ಬರ ಅಥವಾ ಕೀಟನಾಶಕ ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಬಳಸಿ.'
            : 'No saved calculation found yet. Run the Fertilizer or Pesticide Calculator first.'}
        </p>
        <a href={withBase(`/calculators/fertilizer?lang=${locale}`)} class="btn-fluid bg-[#1F5137] text-white text-sm">
          {locale === 'kn' ? 'ಕ್ಯಾಲ್ಕುಲೇಟರ್ ತೆರೆಯಿರಿ' : 'Open Fertilizer Calculator'}
        </a>
      </div>
    );
  }

  const f = plan.fertResult;
  const waSummary = `Namaskara Pragathi Fertiliser, my Farm Input Plan (${plan.acres ?? 3}A ${plan.guntas ?? 0}G, ${f.cropId}): ${f.lines
    .map((l) => `${l.wholeBags} x ${l.bagWeightKg}kg ${l.productLabel.en}`)
    .join(', ')}. Est. ₹${f.totalWholeBagCostInr}.`;

  return (
    <div class="space-y-5">
      <div class="bg-white border border-[#D8D2C5] rounded-xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="text-xs uppercase font-semibold text-[#B5471E]">
            {locale === 'kn' ? 'ರೈತರ ಕೃಷಿ ಸಾಮಗ್ರಿ ಯೋಜನೆ' : 'Farm Input Plan Summary'}
          </div>
          <h2 class="text-xl font-semibold text-[#1C231F] capitalize tabular-nums">
            {f.cropId} · {plan.acres ?? 3} Acres {plan.guntas ?? 0} Guntas
          </h2>
        </div>
        <div class="flex gap-2">
          <a href={withBase(`/calculators/fertilizer?lang=${locale}`)} class="min-h-[44px] px-4 rounded-lg border border-[#7A7366] text-sm font-semibold inline-flex items-center">
            {locale === 'kn' ? 'ತಿದ್ದುಪಡಿ ಮಾಡಿ' : 'Edit Inputs'}
          </a>
          <button type="button" onClick={() => window.print()} class="min-h-[44px] px-4 rounded-lg bg-[#FAF8F4] border border-[#1F5137] text-[#1F5137] text-sm font-semibold">
            {locale === 'kn' ? 'ಪ್ರಿಂಟ್ / ಉಳಿಸಿ' : 'Save / Print'}
          </button>
        </div>
      </div>

      <div class="bg-white border border-[#D8D2C5] rounded-xl p-5 space-y-3">
        <h3 class="font-semibold text-lg text-[#1C231F]">
          {locale === 'kn' ? 'ಅಂಗಡಿಯಲ್ಲಿ ಖರೀದಿಸಬೇಕಾದ ಚೀಲಗಳು' : 'Store Purchase Bag Tally & Carryover'}
        </h3>
        <div class="divide-y divide-[#EFECE4]">
          {f.lines.map((l) => (
            <div key={l.skuSlug} class="py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="font-semibold text-[#1C231F]">{locale === 'kn' ? l.productLabel.kn : l.productLabel.en}</div>
                <div class="text-xs text-[#434B46] tabular-nums">
                  Exact: {l.exactKg} kg · Pro-rata: ₹{l.proRataCostInr} {l.leftoverKg > 0 ? `· Carryover ${l.leftoverKg} kg` : ''}
                </div>
              </div>
              <div class="text-right tabular-nums">
                <div class="font-bold text-[#B5471E]">{l.wholeBags} × {l.bagWeightKg} kg</div>
                <div class="text-sm font-semibold">₹{l.wholeBagCostInr}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {plan.pestResult?.ok && (
        <div class="bg-white border border-[#D8D2C5] rounded-xl p-5 space-y-2 text-sm tabular-nums">
          <h3 class="font-semibold text-base text-[#1C231F]">
            {locale === 'kn' ? 'ಕೀಟ/ರೋಗ ಸಿಂಪಡಣೆ ಸಾರಾಂಶ' : 'Saved Pesticide Tank Plan'}
          </h3>
          <div>
            {plan.pestResult.dosePerTank} {plan.pestResult.doseUnit} / tank · Total {plan.pestResult.totalProductNeeded} {plan.pestResult.doseUnit} ({plan.pestResult.fullTanks} full tanks)
          </div>
        </div>
      )}

      {plan.sprayResult?.ok && (
        <div class="bg-white border border-[#D8D2C5] rounded-xl p-5 space-y-1 text-sm tabular-nums">
          <h3 class="font-semibold text-base text-[#1C231F]">
            {locale === 'kn' ? 'ಸಿಂಪಡಣೆ ನೀರು ಮತ್ತು ಟ್ಯಾಂಕ್ ಲೆಕ್ಕ' : 'Saved Spray Calibration'}
          </h3>
          <div>
            {plan.sprayResult.waterPerAcreL} L/ac · {locale === 'kn' ? plan.sprayResult.tankSummaryText.kn : plan.sprayResult.tankSummaryText.en}
          </div>
        </div>
      )}

      {plan.costResult?.ok && (
        <div class="bg-white border border-[#D8D2C5] rounded-xl p-5 space-y-1 text-sm tabular-nums">
          <h3 class="font-semibold text-base text-[#1C231F]">
            {locale === 'kn' ? 'ವೆಚ್ಚ ಅಂದಾಜು ಸಾರಾಂಶ' : 'Saved Pro-Rata vs Whole-Bag Cost'}
          </h3>
          <div>
            Pro-rata: ₹{plan.costResult.exactProRataTotalInr} · Whole-bag counter cash: ₹{plan.costResult.wholeBagCashTotalInr}
          </div>
        </div>
      )}

      <div class="bg-white border border-[#D8D2C5] rounded-xl p-5 space-y-3">
        <h3 class="font-semibold text-lg text-[#1C231F]">
          {locale === 'kn' ? 'ಕಂತುಗಳ ವೇಳಾಪಟ್ಟಿ (Split Timetable)' : 'Stage-Wise Split Timetable'}
        </h3>
        <div class="overflow-x-auto">
          <table class="w-full text-sm border border-[#D8D2C5] tabular-nums">
            <thead class="bg-[#F2EFE9]">
              <tr>
                <th class="p-2 text-left">Stage</th>
                <th class="p-2 text-right">Urea (kg)</th>
                <th class="p-2 text-right">P-Carrier (kg)</th>
                <th class="p-2 text-right">MOP (kg)</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#EFECE4]">
              {f.splitTimetable.map((row, idx) => (
                <tr key={idx}>
                  <td class="p-2">
                    <div class="font-medium">{locale === 'kn' ? row.stageLabel.kn : row.stageLabel.en}</div>
                    <div class="text-xs text-[#434B46]">{locale === 'kn' ? row.timingNote.kn : row.timingNote.en}</div>
                  </td>
                  <td class="p-2 text-right font-semibold">{row.ureaKg}</td>
                  <td class="p-2 text-right font-semibold">{row.pProductKg}</td>
                  <td class="p-2 text-right font-semibold">{row.mopKg}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <a href={buildWhatsappUrl(waSummary)} target="_blank" rel="noopener noreferrer" class="btn-fluid bg-[#126E3C] text-white text-sm">
          {locale === 'kn' ? 'ಅಂಗಡಿಗೆ ವಾಟ್ಸಾಪ್ ಕಳುಹಿಸಿ' : 'Send Plan to Store WhatsApp'}
        </a>
        <a href={`tel:${STORE_PROFILE.phoneE164}`} class="btn-fluid bg-[#1F5137] text-white text-sm">
          {locale === 'kn' ? 'ಅಂಗಡಿಗೆ ಕರೆ ಮಾಡಿ' : 'Call Store'}
        </a>
        <a href={buildDirectionsUrl('two-wheeler')} target="_blank" rel="noopener noreferrer" class="btn-fluid bg-[#1A5296] text-white text-sm">
          {locale === 'kn' ? 'ದಾರಿ (Aadhaar iPOS)' : 'Directions (Bring Aadhaar)'}
        </a>
      </div>
    </div>
  );
}
