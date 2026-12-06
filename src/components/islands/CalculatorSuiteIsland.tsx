import { useEffect, useMemo, useState } from 'preact/hooks';
import type {
  CropProfile,
  EffectiveStockView,
  FarmingCondition,
  Locale,
  PCarrierChoice,
  ProductRecord,
  ShcRating,
} from '../../contracts';
import {
  calculateFertilizerCost,
  calculateFertilizerRequirement,
  calculatePesticideDosage,
  calculateSeedRequirement,
  calculateShcNutrients,
  calculateSpraySolution,
  convertLandArea,
} from '../../core/calculators';
import { buildDirectionsUrl, buildWhatsappUrl, STORE_PROFILE } from '../../data/storeProfile';

export type CalculatorToolId =
  | 'fertilizer'
  | 'pesticide'
  | 'seed'
  | 'area'
  | 'spray'
  | 'cost'
  | 'shc';

interface Props {
  tool: CalculatorToolId;
  locale: Locale;
  crops: readonly CropProfile[];
  products: readonly ProductRecord[];
  stockMap: Record<string, EffectiveStockView>;
}

const STORAGE_KEY = 'pg_calc_shared_v1';

const TOOL_TABS: readonly { id: CalculatorToolId; en: string; kn: string }[] = [
  { id: 'fertilizer', en: '1. Fertilizer', kn: '1. ರಸಗೊಬ್ಬರ' },
  { id: 'pesticide', en: '2. Pesticide', kn: '2. ಕೀಟನಾಶಕ' },
  { id: 'seed', en: '3. Seed Rate', kn: '3. ಬಿತ್ತನೆ ಬೀಜ' },
  { id: 'area', en: '4. RTC Area', kn: '4. ಭೂಮಿ ಅಳತೆ' },
  { id: 'spray', en: '5. Spray Tank', kn: '5. ಸ್ಪ್ರೇ ಟ್ಯಾಂಕ್' },
  { id: 'cost', en: '6. Cost Est.', kn: '6. ವೆಚ್ಚ ಅಂದಾಜು' },
  { id: 'shc', en: '7. SHC Soil', kn: '7. ಮಣ್ಣಿನ ಕಾರ್ಡ್' },
];

function AreaCompoundFields({
  locale,
  acres,
  guntas,
  onChange,
}: {
  locale: Locale;
  acres: number;
  guntas: number;
  onChange: (ac: number, gun: number) => void;
}) {
  const totalAcres = Math.round((acres + guntas / 40) * 10000) / 10000;
  return (
    <div class="p-3 rounded-xl bg-[#FAF8F4] border border-[#D8D2C5] space-y-2">
      <div class="text-sm font-semibold text-[#1C231F]">
        {locale === 'kn' ? 'ಜಮೀನಿನ ಅಳತೆ (ಕರ್ನಾಟಕ ಪಹಣಿ: ಎಕರೆ + ಗುಂಟೆ)' : 'Land Area (Karnataka RTC: Acres + Guntas)'}
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label for="calc-acres" class="block text-xs font-semibold text-[#434B46] mb-1">
            {locale === 'kn' ? 'ಎಕರೆ (Acres)' : 'Acres'}
          </label>
          <input
            id="calc-acres"
            type="number"
            min="0"
            step="1"
            inputmode="decimal"
            value={acres}
            onInput={(e) => onChange(Math.max(0, Number((e.target as HTMLInputElement).value) || 0), guntas)}
            class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white text-base font-semibold tabular-nums"
          />
        </div>
        <div>
          <label for="calc-guntas" class="block text-xs font-semibold text-[#434B46] mb-1">
            {locale === 'kn' ? 'ಗುಂಟೆ (0–39)' : 'Guntas (0–39)'}
          </label>
          <input
            id="calc-guntas"
            type="number"
            min="0"
            max="39.9"
            step="0.5"
            inputmode="decimal"
            value={guntas}
            onInput={(e) => onChange(acres, Math.max(0, Number((e.target as HTMLInputElement).value) || 0))}
            class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white text-base font-semibold tabular-nums"
          />
        </div>
      </div>
      <div class="text-xs text-[#1F5137] font-medium tabular-nums">
        {locale === 'kn'
          ? `ನಿಖರ ವಿಸ್ತೀರ್ಣ: ${totalAcres} ಎಕರೆ (${(totalAcres * 0.4047).toFixed(3)} ಹೆಕ್ಟೇರ್ · ${(totalAcres * 100).toFixed(1)} ಸೆಂಟ್)`
          : `Exact Area: ${totalAcres} Acres (${(totalAcres * 0.4047).toFixed(3)} Ha · ${(totalAcres * 100).toFixed(1)} Cents)`}
      </div>
    </div>
  );
}

export default function CalculatorSuiteIsland({ tool, locale, crops, products }: Props) {
  const [acres, setAcres] = useState(3);
  const [guntas, setGuntas] = useState(0);
  const [cropId, setCropId] = useState('paddy');
  const [condition, setCondition] = useState<FarmingCondition>('IRRIGATED');
  const [stageId, setStageId] = useState('active_tillering');
  const [pCarrier, setPCarrier] = useState<PCarrierChoice>('DAP_18_46_0');
  const [palmCount, setPalmCount] = useState(555);
  const [palmAge, setPalmAge] = useState<1 | 2 | 3>(3);
  const [showShcDrawer, setShowShcDrawer] = useState(false);
  const [shcN, setShcN] = useState<ShcRating>('MEDIUM');
  const [shcP, setShcP] = useState<ShcRating>('MEDIUM');
  const [shcK, setShcK] = useState<ShcRating>('MEDIUM');

  // Pesticide state
  const [pestMode, setPestMode] = useState<'REGISTERED_SKU' | 'PHYSICAL_LABEL'>('REGISTERED_SKU');
  const [pestProductId, setPestProductId] = useState('prod-coragen');
  const [pestCropId, setPestCropId] = useState('paddy');
  const [pestProblemId, setPestProblemId] = useState('stem-borer');
  const [bottleDosePerAcre, setBottleDosePerAcre] = useState(60);
  const [bottleUnit, setBottleUnit] = useState<'ml' | 'g'>('ml');
  const [tankL, setTankL] = useState(16);
  const [waterPerAcreL, setWaterPerAcreL] = useState(200);

  // Seed state
  const [seedCrop, setSeedCrop] = useState('ragi');
  const [seedMethod, setSeedMethod] = useState('drill');
  const [seedPurity, setSeedPurity] = useState(98);
  const [seedGerm, setSeedGerm] = useState(85);

  // Spray state
  const [sprayMode, setSprayMode] = useState<'PRESET' | 'CALIBRATION_10X10'>('PRESET');
  const [testWaterL, setTestWaterL] = useState(5);

  // Cost state
  const [costUreaKg, setCostUreaKg] = useState(65.22);
  const [costPKg, setCostPKg] = useState(50);
  const [costMopKg, setCostMopKg] = useState(25);

  // SHC Lab state
  const [shcMode, setShcMode] = useState<'QUICK_LMH' | 'LAB_NUMERIC'>('QUICK_LMH');
  const [shcStd, setShcStd] = useState<'KARNATAKA_25' | 'NATIONAL_30'>('KARNATAKA_25');
  const [shcPh, setShcPh] = useState(6.5);
  const [shcEc, setShcEc] = useState(0.8);
  const [labN, setLabN] = useState(260);
  const [labP, setLabP] = useState(14);
  const [labPUnit, setLabPUnit] = useState<'P' | 'P2O5'>('P');
  const [labK, setLabK] = useState(150);
  const [labKUnit, setLabKUnit] = useState<'K' | 'K2O'>('K');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const d = JSON.parse(saved);
        if (typeof d.acres === 'number') setAcres(d.acres);
        if (typeof d.guntas === 'number') setGuntas(d.guntas);
        if (d.cropId) setCropId(d.cropId);
      }
    } catch {
      // ignore
    }
  }, []);

  const totalAcres = Math.max(0.01, acres + guntas / 40);
  const activeCrop = crops.find((c) => c.id === cropId) ?? crops[0];
  const cibrcProducts = useMemo(
    () => products.filter((p) => p.framework === 'CIBRC' && (p.labelDosages?.length ?? 0) > 0),
    [products]
  );

  const fertResult = useMemo(
    () =>
      calculateFertilizerRequirement({
        cropId,
        condition,
        stageId,
        areaAcres: totalAcres,
        palmCount: activeCrop.isPlantationPalm ? palmCount : undefined,
        palmAgeYears: activeCrop.isPlantationPalm ? palmAge : undefined,
        pCarrier,
        shcRatings: showShcDrawer ? { n: shcN, p: shcP, k: shcK } : undefined,
      }),
    [cropId, condition, stageId, totalAcres, activeCrop, palmCount, palmAge, pCarrier, showShcDrawer, shcN, shcP, shcK]
  );

  const pestResult = useMemo(
    () =>
      calculatePesticideDosage({
        mode: pestMode,
        productId: pestProductId,
        cropId: pestCropId,
        targetProblemId: pestProblemId,
        labelDosePerAcre: bottleDosePerAcre,
        doseUnit: bottleUnit,
        areaAcres: totalAcres,
        tankCapacityL: tankL,
        waterVolumePerAcreL: waterPerAcreL,
      }),
    [pestMode, pestProductId, pestCropId, pestProblemId, bottleDosePerAcre, bottleUnit, totalAcres, tankL, waterPerAcreL]
  );

  const areaResult = useMemo(
    () => convertLandArea({ mode: 'RTC_COMPOUND', acres, guntas }),
    [acres, guntas]
  );

  const seedResult = useMemo(
    () =>
      calculateSeedRequirement({
        cropId: seedCrop,
        sowingMethod: seedMethod,
        areaAcres: totalAcres,
        purityPct: seedPurity,
        germinationPct: seedGerm,
      }),
    [seedCrop, seedMethod, totalAcres, seedPurity, seedGerm]
  );

  const sprayResult = useMemo(
    () =>
      calculateSpraySolution({
        mode: sprayMode,
        sprayerTankL: tankL,
        areaAcres: totalAcres,
        presetWaterPerAcreL: waterPerAcreL,
        testPlotWaterUsedL: testWaterL,
        testPlotAreaSqM: 100,
      }),
    [sprayMode, tankL, totalAcres, waterPerAcreL, testWaterL]
  );

  const costResult = useMemo(
    () =>
      calculateFertilizerCost({
        ureaExactKg: costUreaKg,
        pProductExactKg: costPKg,
        pCarrier,
        mopExactKg: costMopKg,
      }),
    [costUreaKg, costPKg, pCarrier, costMopKg]
  );

  const shcResult = useMemo(
    () =>
      calculateShcNutrients({
        cropId,
        areaAcres: totalAcres,
        mode: shcMode,
        standard: shcStd,
        nRating: shcN,
        pRating: shcP,
        kRating: shcK,
        nKgHa: labN,
        pValueKgHa: labP,
        pUnit: labPUnit,
        kValueKgHa: labK,
        kUnit: labKUnit,
        ph: shcPh,
        ecDsM: shcEc,
      }),
    [cropId, totalAcres, shcMode, shcStd, shcN, shcP, shcK, labN, labP, labPUnit, labK, labKUnit, shcPh, shcEc]
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          tool,
          acres,
          guntas,
          cropId,
          stageId,
          fertResult,
          pestResult,
          seedResult,
          sprayResult,
          costResult,
          shcResult,
        })
      );
    } catch {
      // ignore
    }
  }, [tool, acres, guntas, cropId, stageId, fertResult, pestResult, seedResult, sprayResult, costResult, shcResult]);

  const shareSummaryText = useMemo(() => {
    if (tool === 'fertilizer' && fertResult.ok) {
      const items = fertResult.lines.map((l) => `${l.productLabel.en}: ${l.wholeBags} bag(s) (${l.exactKg} kg)`).join(', ');
      return `Pragathi Fertiliser Plan (${activeCrop.name.en}, ${acres}A ${guntas}G): ${items}. Indicative MRP total ₹${fertResult.totalWholeBagCostInr}. Please confirm lot stock.`;
    }
    if (tool === 'pesticide' && pestResult.ok) {
      return `Pragathi Spray Plan (${acres}A ${guntas}G): ${pestResult.dosePerTank} ${pestResult.doseUnit} per ${tankL}L tank, Total ${pestResult.totalProductNeeded} ${pestResult.doseUnit} (${pestResult.fullTanks} full tanks).`;
    }
    return `Pragathi Fertiliser Calculation (${tool}, ${acres}A ${guntas}G) — please confirm store stock.`;
  }, [tool, fertResult, pestResult, activeCrop, acres, guntas, tankL]);

  return (
    <div class="space-y-5">
      {/* Horizontal Tool Switcher across all 7 calculators */}
      <div class="flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Agricultural Calculators">
        {TOOL_TABS.map((tab) => (
          <a
            key={tab.id}
            href={`/calculators/${tab.id}?lang=${locale}`}
            class={`shrink-0 min-h-[44px] px-3.5 py-2 rounded-full border text-sm font-semibold inline-flex items-center ${
              tool === tab.id
                ? 'bg-[#B5471E] text-white border-[#B5471E]'
                : 'bg-white text-[#1C231F] border-[#D8D2C5] hover:border-[#B5471E]'
            }`}
          >
            {locale === 'kn' ? tab.kn : tab.en}
          </a>
        ))}
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Inputs Panel (45%) */}
        <div class="lg:col-span-5 bg-white border border-[#D8D2C5] rounded-xl p-4 sm:p-5 space-y-4">
          <AreaCompoundFields
            locale={locale}
            acres={acres}
            guntas={guntas}
            onChange={(ac, gun) => {
              setAcres(ac);
              setGuntas(gun);
            }}
          />

          {tool === 'fertilizer' && (
            <>
              <div>
                <label for="f-crop" class="block text-sm font-semibold mb-1">{locale === 'kn' ? 'ಬೆಳೆ ಆಯ್ಕೆ (Crop)' : 'Crop'}</label>
                <select id="f-crop" value={cropId} onChange={(e) => setCropId((e.target as HTMLSelectElement).value)} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white">
                  {crops.map((c) => (
                    <option key={c.id} value={c.id}>{locale === 'kn' ? `${c.name.kn} (${c.name.en})` : c.name.en}</option>
                  ))}
                </select>
              </div>

              {activeCrop.isPlantationPalm ? (
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label for="f-palms" class="block text-xs font-semibold mb-1">{locale === 'kn' ? 'ಮರಗಳ ಸಂಖ್ಯೆ (Palms)' : 'Palm Count'}</label>
                    <input id="f-palms" type="number" min="1" value={palmCount} onInput={(e) => setPalmCount(Number((e.target as HTMLInputElement).value) || 555)} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] tabular-nums" />
                  </div>
                  <div>
                    <label for="f-age" class="block text-xs font-semibold mb-1">{locale === 'kn' ? 'ಮರದ ವಯಸ್ಸು' : 'Palm Age'}</label>
                    <select id="f-age" value={palmAge} onChange={(e) => setPalmAge(Number((e.target as HTMLSelectElement).value) as 1 | 2 | 3)} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white">
                      <option value={1}>Year 1 (1/3 dose)</option>
                      <option value={2}>Year 2 (2/3 dose)</option>
                      <option value={3}>Year 3+ (Full CPCRI)</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label for="f-cond" class="block text-xs font-semibold mb-1">{locale === 'kn' ? 'ಬೇಸಾಯ ಸ್ಥಿತಿ' : 'Condition'}</label>
                    <select id="f-cond" value={condition} onChange={(e) => setCondition((e.target as HTMLSelectElement).value as FarmingCondition)} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white">
                      <option value="IRRIGATED">Irrigated (ನೀರಾವರಿ)</option>
                      <option value="RAINFED">Rainfed (ಮಳೆಯಾಶ್ರಿತ)</option>
                      <option value="HYBRID">Hybrid / High Yield</option>
                      <option value="DRIP">Drip Fertigation</option>
                    </select>
                  </div>
                  <div>
                    <label for="f-stage" class="block text-xs font-semibold mb-1">{locale === 'kn' ? 'ಬೆಳೆ ಹಂತ' : 'Growth Stage'}</label>
                    <select id="f-stage" value={stageId} onChange={(e) => setStageId((e.target as HTMLSelectElement).value)} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white">
                      <option value="FULL_SEASON">Full Season (ಪೂರ್ಣ ಅವಧಿ)</option>
                      <option value="basal_sowing">Basal / Planting (ಮೂಲ ಗೊಬ್ಬರ)</option>
                      <option value="active_tillering">Vegetative / Tillering (ಮರಿ ಹಂತ)</option>
                      <option value="panicle_initiation">Panicle / Flowering (ತೆನೆ / ಹೂವು)</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <div class="text-sm font-semibold mb-1.5">{locale === 'kn' ? 'ರಂಜಕ ಗೊಬ್ಬರ ಆಯ್ಕೆ (P-Carrier)' : 'Preferred P-Source Carrier'}</div>
                <div class="grid grid-cols-1 gap-2">
                  {(['DAP_18_46_0', 'SSP_0_16_0', 'APS_20_20_0_13'] as PCarrierChoice[]).map((c) => (
                    <label key={c} class={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer text-sm ${pCarrier === c ? 'border-[#1F5137] bg-[#DCFCE7]/40 font-semibold' : 'border-[#D8D2C5]'}`}>
                      <input type="radio" name="pcarrier" checked={pCarrier === c} onChange={() => setPCarrier(c)} />
                      <span>{c === 'DAP_18_46_0' ? 'DAP (18:46:0)' : c === 'SSP_0_16_0' ? 'SSP (0:16:0 + 11% S)' : 'Complex 20:20:0:13'}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <button type="button" onClick={() => setShowShcDrawer(!showShcDrawer)} class="text-sm font-semibold text-[#B5471E] underline">
                  {showShcDrawer
                    ? (locale === 'kn' ? 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ (SHC) ಮುಚ್ಚಿ' : 'Hide Soil Health Card (SHC) Adjustment')
                    : (locale === 'kn' ? '+ ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ (SHC) ಇದೆಯೇ?' : '+ Have a Soil Health Card? (Optional)')}
                </button>
                {showShcDrawer && (
                  <div class="mt-2 p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5] grid grid-cols-3 gap-2">
                    {(['N', 'P', 'K'] as const).map((nut) => {
                      const val = nut === 'N' ? shcN : nut === 'P' ? shcP : shcK;
                      const setter = nut === 'N' ? setShcN : nut === 'P' ? setShcP : setShcK;
                      return (
                        <div key={nut}>
                          <label class="block text-xs font-semibold mb-1">{nut}</label>
                          <select value={val} onChange={(e) => setter((e.target as HTMLSelectElement).value as ShcRating)} class="w-full min-h-[40px] px-2 rounded border border-[#7A7366] bg-white text-xs">
                            <option value="LOW">Low (+25%)</option>
                            <option value="MEDIUM">Medium</option>
                            <option value="HIGH">High (-25%)</option>
                          </select>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {tool === 'pesticide' && (
            <>
              <div class="p-2.5 rounded-lg bg-[#FDF3E3] border border-[#C47D12] text-xs font-semibold text-[#1C231F]">
                {locale === 'kn'
                  ? 'CIB&RC ನಿಯಮ: ದೃಢೀಕೃತ ಲೇಬಲ್ ಅಥವಾ ಬಾಟಲಿ ಮೇಲಿನ ಪ್ರಮಾಣದಿಂದ ಮಾತ್ರ ಲೆಕ್ಕಾಚಾರ.'
                  : 'CIB&RC Gate: Calculates strictly from verified labels — never generates independent pesticide doses.'}
              </div>
              <div class="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setPestMode('REGISTERED_SKU')} class={`min-h-[44px] px-2 rounded-lg border text-xs font-semibold ${pestMode === 'REGISTERED_SKU' ? 'bg-[#1F5137] text-white border-[#1F5137]' : 'bg-white border-[#7A7366]'}`}>
                  {locale === 'kn' ? 'ಅಂಗಡಿ ಉತ್ಪನ್ನ (Label)' : 'Store Registered SKU'}
                </button>
                <button type="button" onClick={() => setPestMode('PHYSICAL_LABEL')} class={`min-h-[44px] px-2 rounded-lg border text-xs font-semibold ${pestMode === 'PHYSICAL_LABEL' ? 'bg-[#1F5137] text-white border-[#1F5137]' : 'bg-white border-[#7A7366]'}`}>
                  {locale === 'kn' ? 'ಬಾಟಲಿ ಲೇಬಲ್ ದರ' : 'Physical Bottle Rate'}
                </button>
              </div>

              {pestMode === 'REGISTERED_SKU' ? (
                <div class="space-y-3">
                  <div>
                    <label for="p-sku" class="block text-xs font-semibold mb-1">Registered Product</label>
                    <select id="p-sku" value={pestProductId} onChange={(e) => {
                      const id = (e.target as HTMLSelectElement).value;
                      setPestProductId(id);
                      const prod = cibrcProducts.find((p) => p.id === id);
                      const firstLabel = prod?.labelDosages?.[0];
                      if (firstLabel) {
                        setPestCropId(firstLabel.cropId);
                        setPestProblemId(firstLabel.targetProblemId);
                        setWaterPerAcreL(firstLabel.waterVolumePerAcreL);
                      }
                    }} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white text-sm">
                      {cibrcProducts.map((p) => (
                        <option key={p.id} value={p.id}>{locale === 'kn' ? p.name.kn : p.name.en}</option>
                      ))}
                    </select>
                  </div>
                  <div class="grid grid-cols-2 gap-2">
                    <div>
                      <label for="p-crop" class="block text-xs font-semibold mb-1">Registered Crop</label>
                      <input id="p-crop" value={pestCropId} onInput={(e) => setPestCropId((e.target as HTMLInputElement).value)} class="w-full min-h-[44px] px-3 rounded-lg border border-[#7A7366] text-sm" />
                    </div>
                    <div>
                      <label for="p-prob" class="block text-xs font-semibold mb-1">Target Pest/Disease</label>
                      <input id="p-prob" value={pestProblemId} onInput={(e) => setPestProblemId((e.target as HTMLInputElement).value)} class="w-full min-h-[44px] px-3 rounded-lg border border-[#7A7366] text-sm" />
                    </div>
                  </div>
                </div>
              ) : (
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label for="b-dose" class="block text-xs font-semibold mb-1">Label Dose / Acre</label>
                    <input id="b-dose" type="number" min="1" value={bottleDosePerAcre} onInput={(e) => setBottleDosePerAcre(Number((e.target as HTMLInputElement).value) || 0)} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] tabular-nums" />
                  </div>
                  <div>
                    <label for="b-unit" class="block text-xs font-semibold mb-1">Unit</label>
                    <select id="b-unit" value={bottleUnit} onChange={(e) => setBottleUnit((e.target as HTMLSelectElement).value as 'ml' | 'g')} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white">
                      <option value="ml">ml / acre</option>
                      <option value="g">g / acre</option>
                    </select>
                  </div>
                </div>
              )}

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label for="p-tank" class="block text-xs font-semibold mb-1">Tank Size (L)</label>
                  <select id="p-tank" value={tankL} onChange={(e) => setTankL(Number((e.target as HTMLSelectElement).value))} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white tabular-nums">
                    <option value={15}>15 L Knapsack</option>
                    <option value={16}>16 L Knapsack</option>
                    <option value={20}>20 L Battery</option>
                    <option value={200}>200 L HTP Drum</option>
                  </select>
                </div>
                <div>
                  <label for="p-water" class="block text-xs font-semibold mb-1">Water / Acre (L)</label>
                  <input id="p-water" type="number" min="50" value={waterPerAcreL} onInput={(e) => setWaterPerAcreL(Number((e.target as HTMLInputElement).value) || 200)} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] tabular-nums" />
                </div>
              </div>
            </>
          )}

          {tool === 'seed' && (
            <div class="space-y-3">
              <div>
                <label for="s-crop" class="block text-xs font-semibold mb-1">Crop</label>
                <select id="s-crop" value={seedCrop} onChange={(e) => {
                  const val = (e.target as HTMLSelectElement).value;
                  setSeedCrop(val);
                  setSeedMethod(val === 'ragi' ? 'drill' : val === 'paddy' ? 'inbred' : val === 'bt_cotton' ? 'bg2' : val === 'tur' ? 'line' : val === 'groundnut' ? 'pods' : 'hybrid');
                }} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white">
                  <option value="ragi">Ragi (ರಾಗಿ)</option>
                  <option value="paddy">Paddy (ಭತ್ತ)</option>
                  <option value="maize">Maize Hybrid (ಮೆಕ್ಕೆಜೋಳ)</option>
                  <option value="bt_cotton">Bt Cotton (ಬಿ.ಟಿ ಹತ್ತಿ)</option>
                  <option value="tur">Redgram / Tur (ತೊಗರಿ)</option>
                  <option value="groundnut">Groundnut (ನೆಲಗಡಲೆ)</option>
                </select>
              </div>
              {seedCrop === 'ragi' && (
                <div>
                  <label for="s-meth" class="block text-xs font-semibold mb-1">Sowing Method</label>
                  <select id="s-meth" value={seedMethod} onChange={(e) => setSeedMethod((e.target as HTMLSelectElement).value)} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white">
                    <option value="drill">Seed Drill (8 kg/ac — recommended)</option>
                    <option value="broadcast">Broadcasting (20 kg/ac)</option>
                  </select>
                </div>
              )}
              {seedCrop === 'paddy' && (
                <div>
                  <label for="s-meth-p" class="block text-xs font-semibold mb-1">Sowing Method</label>
                  <select id="s-meth-p" value={seedMethod} onChange={(e) => setSeedMethod((e.target as HTMLSelectElement).value)} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white">
                    <option value="inbred">Inbred Transplanting (15 kg/ac)</option>
                    <option value="hybrid">Hybrid Paddy (7 kg/ac)</option>
                    <option value="sri">SRI Method (2 kg/ac)</option>
                  </select>
                </div>
              )}
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label for="s-pur" class="block text-xs font-semibold mb-1">Physical Purity (%)</label>
                  <input id="s-pur" type="number" min="1" max="100" value={seedPurity} onInput={(e) => setSeedPurity(Number((e.target as HTMLInputElement).value) || 98)} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] tabular-nums" />
                </div>
                <div>
                  <label for="s-germ" class="block text-xs font-semibold mb-1">Germination (%)</label>
                  <input id="s-germ" type="number" min="1" max="100" value={seedGerm} onInput={(e) => setSeedGerm(Number((e.target as HTMLInputElement).value) || 85)} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] tabular-nums" />
                </div>
              </div>
            </div>
          )}

          {tool === 'spray' && (
            <div class="space-y-3">
              <div class="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setSprayMode('PRESET')} class={`min-h-[44px] rounded-lg border text-xs font-semibold ${sprayMode === 'PRESET' ? 'bg-[#1F5137] text-white border-[#1F5137]' : 'bg-white border-[#7A7366]'}`}>Canopy Preset</button>
                <button type="button" onClick={() => setSprayMode('CALIBRATION_10X10')} class={`min-h-[44px] rounded-lg border text-xs font-semibold ${sprayMode === 'CALIBRATION_10X10' ? 'bg-[#1F5137] text-white border-[#1F5137]' : 'bg-white border-[#7A7366]'}`}>10m × 10m Field Test</button>
              </div>
              <div>
                <label for="sp-tank" class="block text-xs font-semibold mb-1">Sprayer Tank Capacity (L)</label>
                <select id="sp-tank" value={tankL} onChange={(e) => setTankL(Number((e.target as HTMLSelectElement).value))} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white tabular-nums">
                  <option value={15}>15 L Manual</option>
                  <option value={16}>16 L Knapsack</option>
                  <option value={20}>20 L Battery</option>
                  <option value={200}>200 L HTP Drum</option>
                </select>
              </div>
              {sprayMode === 'PRESET' ? (
                <div>
                  <label for="sp-preset" class="block text-xs font-semibold mb-1">Canopy Stage Volume</label>
                  <select id="sp-preset" value={waterPerAcreL} onChange={(e) => setWaterPerAcreL(Number((e.target as HTMLSelectElement).value))} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] bg-white tabular-nums">
                    <option value={120}>Seedling / Early (120 L/ac)</option>
                    <option value={160}>Vegetative (160 L/ac)</option>
                    <option value={200}>Full Canopy Field Crop (200 L/ac)</option>
                    <option value={250}>Mature Arecanut / Orchard (250 L/ac)</option>
                  </select>
                </div>
              ) : (
                <div>
                  <label for="sp-test" class="block text-xs font-semibold mb-1">Plain Water Used on 10m × 10m (100 m²) Plot (L)</label>
                  <input id="sp-test" type="number" min="0.5" step="0.5" value={testWaterL} onInput={(e) => setTestWaterL(Number((e.target as HTMLInputElement).value) || 5)} class="w-full min-h-[48px] px-3 rounded-lg border-[1.5px] border-[#7A7366] tabular-nums" />
                </div>
              )}
            </div>
          )}

          {tool === 'cost' && (
            <div class="space-y-3">
              {fertResult.ok && (
                <button
                  type="button"
                  onClick={() => {
                    const u = fertResult.lines.find((l) => l.skuSlug.includes('urea'))?.exactKg ?? 0;
                    const p = fertResult.lines.find((l) => !l.skuSlug.includes('urea') && !l.skuSlug.includes('mop'))?.exactKg ?? 0;
                    const m = fertResult.lines.find((l) => l.skuSlug.includes('mop'))?.exactKg ?? 0;
                    setCostUreaKg(u);
                    setCostPKg(p);
                    setCostMopKg(m);
                  }}
                  class="btn-fluid w-full bg-[#FDF3E3] border border-[#C47D12] text-[#1C231F] text-xs"
                >
                  {locale === 'kn' ? 'ಕ್ಯಾಲ್ಕುಲೇಟರ್ 1 ರಿಂದ ಪ್ರಮಾಣ ಆಮದು ಮಾಡಿ' : 'Import Exact Kg from Fertilizer Calculator'}
                </button>
              )}
              <div class="grid grid-cols-3 gap-2">
                <div>
                  <label class="block text-xs font-semibold mb-1">Urea (kg)</label>
                  <input type="number" min="0" value={costUreaKg} onInput={(e) => setCostUreaKg(Number((e.target as HTMLInputElement).value) || 0)} class="w-full min-h-[44px] px-2 rounded border border-[#7A7366] tabular-nums" />
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1">P-Carrier (kg)</label>
                  <input type="number" min="0" value={costPKg} onInput={(e) => setCostPKg(Number((e.target as HTMLInputElement).value) || 0)} class="w-full min-h-[44px] px-2 rounded border border-[#7A7366] tabular-nums" />
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1">MOP (kg)</label>
                  <input type="number" min="0" value={costMopKg} onInput={(e) => setCostMopKg(Number((e.target as HTMLInputElement).value) || 0)} class="w-full min-h-[44px] px-2 rounded border border-[#7A7366] tabular-nums" />
                </div>
              </div>
            </div>
          )}

          {tool === 'shc' && (
            <div class="space-y-3">
              <div class="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setShcMode('QUICK_LMH')} class={`min-h-[44px] rounded-lg border text-xs font-semibold ${shcMode === 'QUICK_LMH' ? 'bg-[#1F5137] text-white border-[#1F5137]' : 'bg-white border-[#7A7366]'}`}>Quick L/M/H</button>
                <button type="button" onClick={() => setShcMode('LAB_NUMERIC')} class={`min-h-[44px] rounded-lg border text-xs font-semibold ${shcMode === 'LAB_NUMERIC' ? 'bg-[#1F5137] text-white border-[#1F5137]' : 'bg-white border-[#7A7366]'}`}>Lab Numeric</button>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-xs font-semibold mb-1">Soil pH</label>
                  <input type="number" step="0.1" min="2" max="11" value={shcPh} onInput={(e) => setShcPh(Number((e.target as HTMLInputElement).value) || 6.5)} class="w-full min-h-[44px] px-2 rounded border border-[#7A7366] tabular-nums" />
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1">EC (dS/m)</label>
                  <input type="number" step="0.1" min="0" value={shcEc} onInput={(e) => setShcEc(Number((e.target as HTMLInputElement).value) || 0.5)} class="w-full min-h-[44px] px-2 rounded border border-[#7A7366] tabular-nums" />
                </div>
              </div>
              {shcMode === 'LAB_NUMERIC' && (
                <div class="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label class="block font-semibold mb-1">P Value (kg/ha)</label>
                    <input type="number" value={labP} onInput={(e) => setLabP(Number((e.target as HTMLInputElement).value) || 0)} class="w-full min-h-[40px] px-2 rounded border border-[#7A7366] tabular-nums" />
                  </div>
                  <div>
                    <label class="block font-semibold mb-1">P Unit</label>
                    <select value={labPUnit} onChange={(e) => setLabPUnit((e.target as HTMLSelectElement).value as 'P' | 'P2O5')} class="w-full min-h-[40px] px-2 rounded border border-[#7A7366] bg-white">
                      <option value="P">Elemental P (×2.29)</option>
                      <option value="P2O5">Oxide P₂O₅</option>
                    </select>
                  </div>
                  <div>
                    <label class="block font-semibold mb-1">K Value (kg/ha)</label>
                    <input type="number" value={labK} onInput={(e) => setLabK(Number((e.target as HTMLInputElement).value) || 0)} class="w-full min-h-[40px] px-2 rounded border border-[#7A7366] tabular-nums" />
                  </div>
                  <div>
                    <label class="block font-semibold mb-1">K Unit</label>
                    <select value={labKUnit} onChange={(e) => setLabKUnit((e.target as HTMLSelectElement).value as 'K' | 'K2O')} class="w-full min-h-[40px] px-2 rounded border border-[#7A7366] bg-white">
                      <option value="K">Elemental K (×1.20)</option>
                      <option value="K2O">Oxide K₂O</option>
                    </select>
                  </div>
                </div>
              )}
              <div>
                <label class="block text-xs font-semibold mb-1">Adjustment Rule</label>
                <select value={shcStd} onChange={(e) => setShcStd((e.target as HTMLSelectElement).value as 'KARNATAKA_25' | 'NATIONAL_30')} class="w-full min-h-[44px] px-2 rounded border border-[#7A7366] bg-white text-sm">
                  <option value="KARNATAKA_25">Karnataka KSDA / UAS (±25%)</option>
                  <option value="NATIONAL_30">National SHC Guideline (±30%)</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Right Live Output Panel (55%) */}
        <div class="lg:col-span-7 bg-white border border-[#D8D2C5] rounded-xl p-4 sm:p-6 space-y-4">
          {tool === 'fertilizer' && fertResult.ok && (
            <>
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE4] pb-3">
                <div>
                  <h2 class="text-lg font-semibold text-[#1C231F]">
                    {locale === 'kn' ? 'ಶಿಫಾರಸು ಮಾಡಿದ ಗೊಬ್ಬರ ಪ್ರಮಾಣ' : 'Calculated Fertilizer & Retail Bags'}
                  </h2>
                  <p class="text-xs text-[#434B46] tabular-nums">
                    Target: {fertResult.targetNkg} kg N · {fertResult.targetP2O5kg} kg P₂O₅ · {fertResult.targetK2Okg} kg K₂O
                  </p>
                </div>
                <span class="text-xl font-bold text-[#1F5137] tabular-nums">
                  ₹{fertResult.totalWholeBagCostInr}
                </span>
              </div>

              <div class="space-y-3">
                {fertResult.lines.map((line) => (
                  <div key={line.skuSlug} class="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#D8D2C5] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div class="font-semibold text-[#1C231F]">{locale === 'kn' ? line.productLabel.kn : line.productLabel.en}</div>
                      <div class="text-xs text-[#434B46] tabular-nums">
                        Exact: <strong>{line.exactKg} kg</strong> ({line.exactBags} bags) · Pro-rata: ₹{line.proRataCostInr}
                      </div>
                      {line.leftoverKg > 0.1 && (
                        <div class="text-xs text-[#1F5137] font-medium mt-1 tabular-nums">
                          {locale === 'kn'
                            ? `ಉಳಿಯುವ ${line.leftoverKg} ಕೆ.ಜಿ ಯನ್ನು ಒಣ ಸ್ಥಳದಲ್ಲಿ ಮುಂದಿನ ಕಂತಿಗೆ ಇರಿಸಿ.`
                            : `Carryover: Store remaining ${line.leftoverKg} kg dry for next split.`}
                        </div>
                      )}
                    </div>
                    <div class="text-left sm:text-right shrink-0">
                      <div class="text-base font-bold text-[#B5471E] tabular-nums">
                        Buy {line.wholeBags} × {line.bagWeightKg} kg
                      </div>
                      <div class="text-sm font-semibold text-[#1C231F] tabular-nums">₹{line.wholeBagCostInr}</div>
                    </div>
                  </div>
                ))}
              </div>

              {fertResult.alerts.map((a, idx) => (
                <div key={idx} class="p-3 rounded-lg bg-[#FDF3E3] border-l-4 border-[#C47D12] text-xs sm:text-sm font-medium">
                  {locale === 'kn' ? a.kn : a.en}
                </div>
              ))}
            </>
          )}

          {tool === 'pesticide' && (
            pestResult.ok ? (
              <div class="space-y-3">
                <h2 class="text-lg font-semibold text-[#1C231F]">
                  {locale === 'kn' ? 'ಸಿಂಪಡಣೆ ಟ್ಯಾಂಕ್ ಮತ್ತು ಪ್ಯಾಕ್ ಲೆಕ್ಕ' : 'Exact Tank Mix & Store Pack Tally'}
                </h2>
                <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]">
                    <div class="text-xs text-[#434B46]">Dose / {tankL} L Tank</div>
                    <div class="text-xl font-bold text-[#B5471E] tabular-nums">{pestResult.dosePerTank} {pestResult.doseUnit}</div>
                  </div>
                  <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]">
                    <div class="text-xs text-[#434B46]">Total Product</div>
                    <div class="text-xl font-bold text-[#1F5137] tabular-nums">{pestResult.totalProductNeeded} {pestResult.doseUnit}</div>
                  </div>
                  <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]">
                    <div class="text-xs text-[#434B46]">Tanks ({pestResult.totalWaterL} L)</div>
                    <div class="text-base font-bold text-[#1C231F] tabular-nums">
                      {pestResult.fullTanks} full {pestResult.remainderTankL > 0 ? `+ ${pestResult.remainderTankL}L` : ''}
                    </div>
                  </div>
                </div>
                {pestResult.recommendedPacks.length > 0 && (
                  <div class="p-3 rounded-lg bg-[#DCFCE7]/50 border border-[#15803D] text-sm">
                    <strong>Store Pack Combination: </strong>
                    {pestResult.recommendedPacks.map((pk) => `${pk.count} × ${pk.packLabel}`).join(' + ')} (Est. ₹{pestResult.estimatedPackCostInr})
                  </div>
                )}
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5] text-xs space-y-1">
                  <div class="font-semibold">Tank Mixing Sequence:</div>
                  {pestResult.mixingOrder.map((m, i) => <div key={i}>{locale === 'kn' ? m.kn : m.en}</div>)}
                </div>
              </div>
            ) : (
              <div class="p-4 rounded-lg bg-[#FEF3C7] border border-[#B45309] text-sm font-semibold text-[#78350F]">
                {locale === 'kn' ? pestResult.message.kn : pestResult.message.en}
              </div>
            )
          )}

          {tool === 'area' && areaResult.ok && (
            <div class="space-y-3">
              <h2 class="text-lg font-semibold text-[#1C231F]">Karnataka Land Area Table</h2>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-sm tabular-nums">
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs text-[#434B46]">Acres</div><strong>{areaResult.acres}</strong></div>
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs text-[#434B46]">Total Guntas</div><strong>{areaResult.guntas}</strong></div>
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs text-[#434B46]">Cents</div><strong>{areaResult.cents}</strong></div>
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs text-[#434B46]">Hectares</div><strong>{areaResult.hectares}</strong></div>
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs text-[#434B46]">Sq. Feet</div><strong>{areaResult.sqFt}</strong></div>
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs text-[#434B46]">Sq. Meters</div><strong>{areaResult.sqM}</strong></div>
              </div>
              <div class="p-3 rounded-lg bg-[#FDF3E3] border-l-4 border-[#C47D12] text-xs font-medium">
                {locale === 'kn' ? areaResult.rtcPitfallNote.kn : areaResult.rtcPitfallNote.en}
              </div>
            </div>
          )}

          {tool === 'seed' && seedResult.ok && (
            <div class="space-y-3">
              <h2 class="text-lg font-semibold text-[#1C231F]">Seed Requirement & Quality Adjustment</h2>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 tabular-nums">
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs text-[#434B46]">Total Seed</div><strong class="text-lg text-[#1F5137]">{seedResult.totalSeedKg} kg</strong></div>
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs text-[#434B46]">Packets ({seedResult.packetSizeKg} kg)</div><strong class="text-lg">{seedResult.packetsNeeded} pkts</strong></div>
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs text-[#434B46]">Real Value %</div><strong class="text-lg">{seedResult.realValuePct}%</strong></div>
              </div>
              {seedResult.alerts.map((a, i) => (
                <div key={i} class="p-3 rounded-lg bg-[#FEF3C7] border-l-4 border-[#B45309] text-xs font-semibold text-[#78350F]">{locale === 'kn' ? a.kn : a.en}</div>
              ))}
            </div>
          )}

          {tool === 'spray' && sprayResult.ok && (
            <div class="space-y-3">
              <h2 class="text-lg font-semibold text-[#1C231F]">Spray Volume & Tank Calibration</h2>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 tabular-nums">
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs text-[#434B46]">Water / Acre</div><strong>{sprayResult.waterPerAcreL} L</strong></div>
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs text-[#434B46]">Total Water</div><strong>{sprayResult.totalWaterL} L</strong></div>
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs text-[#434B46]">Area / Tank</div><strong>{sprayResult.areaCoveredPerTankAcres} ac</strong></div>
              </div>
              <div class="p-3 rounded-lg bg-[#DCFCE7] border border-[#15803D] text-[#14532D] font-semibold text-sm">
                {locale === 'kn' ? sprayResult.tankSummaryText.kn : sprayResult.tankSummaryText.en}
              </div>
            </div>
          )}

          {tool === 'cost' && costResult.ok && (
            <div class="space-y-3">
              <h2 class="text-lg font-semibold text-[#1C231F]">Pro-Rata vs Whole-Bag Cost & Carrier Comparison</h2>
              <div class="grid grid-cols-2 gap-3 tabular-nums">
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs text-[#434B46]">Exact Pro-Rata Crop Cost</div><strong class="text-lg">₹{costResult.exactProRataTotalInr}</strong></div>
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs text-[#434B46]">Whole-Bag Cash at Counter</div><strong class="text-lg text-[#1F5137]">₹{costResult.wholeBagCashTotalInr}</strong></div>
              </div>
              <div class="overflow-x-auto">
                <table class="w-full text-xs sm:text-sm border border-[#D8D2C5] tabular-nums">
                  <thead class="bg-[#F2EFE9]">
                    <tr>
                      <th class="p-2 text-left">P-Carrier</th>
                      <th class="p-2 text-right">Whole Bags</th>
                      <th class="p-2 text-right">Bonus Sulphur</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-[#EFECE4]">
                    {costResult.carrierComparison.map((row) => (
                      <tr key={row.carrier}>
                        <td class="p-2 font-medium">{row.label.en}</td>
                        <td class="p-2 text-right font-semibold">₹{row.wholeBagTotalInr}</td>
                        <td class="p-2 text-right text-[#1F5137] font-semibold">{row.bonusSulphurKg} kg S</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p class="text-xs text-[#434B46]">{locale === 'kn' ? costResult.statutoryFootnote.kn : costResult.statutoryFootnote.en}</p>
            </div>
          )}

          {tool === 'shc' && shcResult.ok && (
            <div class="space-y-3">
              <h2 class="text-lg font-semibold text-[#1C231F]">Soil Health Card (SHC) Adjusted NPK</h2>
              <div class="grid grid-cols-3 gap-2 text-center tabular-nums">
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs">N ({shcResult.nRating})</div><strong>{shcResult.totalForArea.n} kg</strong></div>
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs">P₂O₅ ({shcResult.pRating})</div><strong>{shcResult.totalForArea.p2o5} kg</strong></div>
                <div class="p-3 rounded-lg bg-[#FAF8F4] border border-[#D8D2C5]"><div class="text-xs">K₂O ({shcResult.kRating})</div><strong>{shcResult.totalForArea.k2o} kg</strong></div>
              </div>
              {shcResult.amendmentRecommendations.map((rec, i) => (
                <div key={i} class="p-3 rounded-lg bg-[#FDF3E3] border-l-4 border-[#B5471E] text-xs space-y-1">
                  <div class="font-semibold">{locale === 'kn' ? rec.title.kn : rec.title.en}</div>
                  <div>{locale === 'kn' ? rec.reason.kn : rec.reason.en}</div>
                </div>
              ))}
              {shcResult.alerts.map((a, i) => (
                <div key={i} class="p-3 rounded-lg bg-[#FEF3C7] border border-[#B45309] text-xs font-semibold">{locale === 'kn' ? a.kn : a.en}</div>
              ))}
            </div>
          )}

          {/* Universal Thumb-Zone Actions */}
          <div class="pt-3 border-t border-[#EFECE4] grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <a href={`/calculators/results?lang=${locale}`} class="btn-fluid bg-[#1F5137] text-white text-xs sm:text-sm">
              {locale === 'kn' ? 'ಸಂಪೂರ್ಣ ಯೋಜನೆ / ಪ್ರಿಂಟ್' : 'Full Input Plan Sheet'}
            </a>
            <a href={buildWhatsappUrl(shareSummaryText)} target="_blank" rel="noopener noreferrer" class="btn-fluid bg-[#126E3C] text-white text-xs sm:text-sm">
              {locale === 'kn' ? 'ವಾಟ್ಸಾಪ್‌ಗೆ ಕಳುಹಿಸಿ' : 'Share Plan on WhatsApp'}
            </a>
            <a href={`tel:${STORE_PROFILE.phoneE164}`} class="btn-fluid border-2 border-[#1F5137] text-[#1F5137] bg-white text-xs sm:text-sm">
              {locale === 'kn' ? 'ಅಂಗಡಿಗೆ ಕರೆ' : 'Call Store'}
            </a>
          </div>
          <div class="text-xs text-[#434B46]">
            <a href={buildDirectionsUrl('two-wheeler')} target="_blank" rel="noopener noreferrer" class="text-[#1A5296] font-semibold underline">
              {locale === 'kn' ? 'ಅಂಗಡಿಗೆ ದಾರಿ (Google Maps) →' : 'Get Store Directions (Aadhaar iPOS Billing) →'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
