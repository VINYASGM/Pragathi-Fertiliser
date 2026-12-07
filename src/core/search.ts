import type { CropProfile, ProblemCard, ProductRecord } from '../contracts';
import { filterCompliantProducts } from './compliance';

export interface SearchIndexData {
  readonly products: readonly ProductRecord[];
  readonly crops: readonly CropProfile[];
  readonly problems: readonly ProblemCard[];
}

export interface SearchResults {
  readonly query: string;
  readonly products: readonly ProductRecord[];
  readonly activeIngredients: readonly {
    readonly activeKey: string;
    readonly label: string;
    readonly productCount: number;
  }[];
  readonly crops: readonly CropProfile[];
  readonly problems: readonly ProblemCard[];
}

const KANGLISH_SYNONYMS: Record<string, string> = {
  // Existing 18
  korajen: 'coragen',
  corajen: 'coragen',
  yuria: 'urea',
  deapi: 'dap',
  bavistin: 'carbendazim',
  aktara: 'actara',
  koleroga: 'koleroga',
  benki: 'blast',
  kale: 'weed',
  kalenashaka: 'herbicide',
  nusi: 'thrips',
  murutu: 'thrips',
  bhatta: 'paddy',
  adike: 'arecanut',
  jipsam: 'gypsum',
  sunna: 'lime',
  'bevina hindi': 'neem cake',
  'bevina enne': 'azadirachtin',
  // Expanded Crops
  tengu: 'coconut',
  thengu: 'coconut',
  kobbari: 'coconut',
  dalimbe: 'pomegranate',
  daalimbe: 'pomegranate',
  maavu: 'mango',
  mavu: 'mango',
  kadale: 'bengal gram',
  kempu: 'red soil',
  kappu: 'black soil',
  mishra: 'mixed soil',
  bentonite: 'bentonite sulphur',
  'fe edta': 'iron edta',
  'kabbina': 'iron edta',
  humic: 'humic',
  eerulli: 'onion',
  irulli: 'onion',
  bale: 'banana',
  baale: 'banana',
  togari: 'tur',
  nelagadale: 'groundnut',
  kadalekai: 'groundnut',
  kabbu: 'sugarcane',
  jola: 'jowar',
  mekkejola: 'maize',
  menasinakai: 'chilli',
  byadgi: 'chilli',
  tomoto: 'tomato',
  raagi: 'ragi',
  // Expanded Trade Names, Actives & Grades
  confidor: 'imidacloprid',
  konfidor: 'imidacloprid',
  proclaim: 'emamectin',
  fame: 'flubendiamide',
  ferterra: 'chlorantraniliprole',
  rogor: 'dimethoate',
  saaf: 'carbendazim',
  m45: 'mancozeb',
  indofil: 'mancozeb',
  tilt: 'propiconazole',
  contaf: 'hexaconazole',
  rifit: 'pretilachlor',
  atraf: 'atrazine',
  fernoxone: '2,4-d',
  basta: 'glufosinate',
  omite: 'propargite',
  gandhaka: 'sulphur',
  boran: 'boron',
  'nano dap': 'nano dap',
  sop: '0-0-50',
  map: '12-61-0',
  mkp: '0-52-34',
  kno3: '13-0-45',
  '12 32 16': '12-32-16',
  '10 26 26': '10-26-26',
  '17 17 17': '17-17-17',
  '12 61 0': '12-61-0',
  '0 52 34': '0-52-34',
  '13 0 45': '13-0-45',
  rhizobium: 'rhizobium',
  psb: 'phosphate solubilizing',
  vam: 'mycorrhiza',
  // Expanded Problems / Symptoms
  'sainika hulu': 'armyworm',
  sainika: 'armyworm',
  faw: 'armyworm',
  'kayi koraka': 'pod borer',
  'kaayi koraka': 'pod borer',
  'gulabi kayi koraka': 'pink bollworm',
  'bili nona': 'whitefly',
  'benki roga': 'blast',
  'boodu roga': 'powdery mildew',
  'budi roga': 'powdery mildew',
  'kole roga': 'koleroga',
  'beru kole': 'root rot',
  'soragu roga': 'wilt',
  tuppal: 'downy mildew',
  sigatoka: 'sigatoka',
  kaale: 'weed',
  gobbara: 'fertilizer',
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function aliasMatches(cleanQuery: string, alias: string): boolean {
  if (alias.length <= 3) {
    const boundaryRe = new RegExp(`\\b${escapeRegex(alias)}\\b`, 'i');
    return boundaryRe.test(cleanQuery);
  }
  return cleanQuery.includes(alias);
}

function normalizeQuery(raw: string): string[] {
  const clean = raw.trim().toLowerCase();
  if (!clean) return [];
  const tokens = [clean];
  for (const [alias, canonical] of Object.entries(KANGLISH_SYNONYMS)) {
    if (aliasMatches(clean, alias)) {
      tokens.push(canonical);
    }
  }
  return Array.from(new Set(tokens));
}

function matchesAnyToken(haystack: string, tokens: readonly string[]): boolean {
  const lower = haystack.toLowerCase();
  return tokens.some((t) => lower.includes(t));
}

/**
 * 4-Layer Bilingual + Kanglish Phonetic Search Engine across Products,
 * Active Ingredients, Crops, and Agricultural Problems.
 */
export function searchCatalog(query: string, data: SearchIndexData): SearchResults {
  const tokens = normalizeQuery(query);
  if (tokens.length === 0) {
    return { query, products: [], activeIngredients: [], crops: [], problems: [] };
  }

  const compliantProducts = filterCompliantProducts(data.products);

  const products = compliantProducts.filter((p) => {
    const searchable = [
      p.name.en,
      p.name.kn,
      p.brandName.en,
      p.brandName.kn,
      p.activeIngredients.en,
      p.activeIngredients.kn,
      p.activeKey,
      p.nutrientGrade ?? '',
      p.nutrientGrade ? p.nutrientGrade.replace(/-/g, ':') : '',
      ...p.kanglishAliases,
      ...p.searchKeywords,
    ].join(' ');
    return matchesAnyToken(searchable, tokens);
  });

  const activeMap = new Map<string, { label: string; count: number }>();
  for (const p of products) {
    const existing = activeMap.get(p.activeKey);
    activeMap.set(p.activeKey, {
      label: p.activeIngredients.en,
      count: (existing?.count ?? 0) + 1,
    });
  }

  const activeIngredients = Array.from(activeMap.entries()).map(([activeKey, info]) => ({
    activeKey,
    label: info.label,
    productCount: info.count,
  }));

  const crops = data.crops.filter((c) => {
    const searchable = [c.name.en, c.name.kn, c.slug, ...c.popularVarieties].join(' ');
    return matchesAnyToken(searchable, tokens);
  });

  const problems = data.problems.filter((prob) => {
    const searchable = [
      prob.title.en,
      prob.title.kn,
      prob.symptomCue.en,
      prob.symptomCue.kn,
      ...prob.kanglishKeywords,
    ].join(' ');
    return matchesAnyToken(searchable, tokens);
  });

  return { query, products, activeIngredients, crops, problems };
}
