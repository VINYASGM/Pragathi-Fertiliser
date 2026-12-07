import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import Database from 'better-sqlite3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '..', '..');

export type StockStatusValue =
  | 'IN_STOCK'
  | 'LIMITED_STOCK'
  | 'OUT_OF_STOCK'
  | 'CONFIRMATION_REQUIRED';

export const STORE_CONSTANTS = {
  phoneE164: '+919845000000',
  phoneDisplay: '+91 98450 00000',
  whatsappDigits: '919845000000',
  plusCode: 'PPMP+6C Ajjampura, Karnataka',
  gstin: '29AABFP1234K1Z5',
  licences: ['FCO/CKM/2026/0142', 'INSECT/KA/CKM/0891'] as const,
  defaultPin: '2468',
  maxBundleGzBytes: 81920,
  maxMapFacadeBytes: 35840,
  subcategories: [
    'nitrogenous',
    'phosphatic',
    'potassic',
    'complex_fertilizers',
    'micronutrients',
    'organic_fertilizers',
    'biofertilizers',
    'water_soluble',
    'insecticides',
    'fungicides',
    'herbicides',
    'nematicides',
    'acaricides',
    'biopesticides',
    'pgr',
    'soil_conditioners',
    'accessories',
  ] as const,
  brandIds: [
    'iffco',
    'mcf',
    'coromandel',
    'multiplex',
    'fmc',
    'syngenta',
    'bayer',
    'upl',
    'rallis',
    'dhanuka',
    'mahadhan',
    'iihr',
  ] as const,
  publicFarmerRoutes: [
    '/',
    '/products',
    '/products/all',
    '/crops',
    '/crops/paddy',
    '/problems',
    '/calculators/fertilizer',
    '/calculators/pesticide',
    '/calculators/area',
    '/calculators/spray',
    '/calculators/cost',
    '/calculators/results',
    '/stock-check',
    '/visit-contact',
    '/about',
  ] as const,
  bannedActivesSample: [
    'paraquat',
    'dicofol',
    'dinocap',
    'methomyl',
    'monocrotophos',
    'endosulfan',
    'phorate',
    'triazophos',
    'phosphamidon',
    'tridemorph',
    'benomyl',
    'carbaryl',
    'diazinon',
    'fenitrothion',
    'fenthion',
    'linuron',
    'methyl parathion',
    'sodium cyanide',
    'thiometon',
    'trichlorfon',
    'chlorfenvinphos',
    'alachlor',
    'aldicarb',
    'aldrin',
    'chlordane',
    'dieldrin',
    'heptachlor',
    'lindane',
    'ddt',
  ] as const,
};

export interface HtmlFetchResult {
  status: number;
  headers: Headers;
  html: string;
  location: string | null;
}

export interface JsonFetchResult<T = Record<string, unknown>> {
  status: number;
  headers: Headers;
  data: T;
  rawText: string;
}

export interface IsolatedServer {
  baseUrl: string;
  tmpDir: string;
  adminPin: string;
  fetchRaw: (urlPath: string, init?: RequestInit) => Promise<Response>;
  fetchHtml: (
    urlPath: string,
    opts?: { cookie?: string; redirect?: RequestRedirect }
  ) => Promise<HtmlFetchResult>;
  fetchJson: <T = Record<string, unknown>>(
    urlPath: string,
    init?: RequestInit
  ) => Promise<JsonFetchResult<T>>;
  seedStaleSku: (
    skuId: string,
    ageMs: number,
    manualStatus?: StockStatusValue,
    quantityNote?: string
  ) => Promise<void>;
  seedCorruptTimestampSku: (
    skuId: string,
    rawIso: string,
    manualStatus?: StockStatusValue
  ) => Promise<void>;
  stop: () => Promise<void>;
}

export async function startIsolatedServer(options?: {
  adminPin?: string;
}): Promise<IsolatedServer> {
  const entryPath = path.join(REPO_ROOT, 'dist', 'server', 'entry.mjs');
  if (!fs.existsSync(entryPath)) {
    throw new Error(`Missing built server entry at ${entryPath}. Run "npm run build" first.`);
  }

  const adminPin = options?.adminPin ?? STORE_CONSTANTS.defaultPin;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pg-e2e-'));

  const child = spawn(process.execPath, [entryPath], {
    cwd: tmpDir,
    env: {
      ...process.env,
      PORT: '0',
      HOST: '127.0.0.1',
      ADMIN_STOCK_PIN: adminPin,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stdoutBuf = '';
  let stderrBuf = '';

  const port = await new Promise<number>((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanupChildSync();
      reject(
        new Error(
          `Timed out waiting for Astro server startup.\nSTDOUT:\n${stdoutBuf}\nSTDERR:\n${stderrBuf}`
        )
      );
    }, 15_000);

    const cleanupChildSync = () => {
      try {
        child.kill('SIGTERM');
      } catch {
        // ignore
      }
    };

    const onStdout = (chunk: Buffer) => {
      stdoutBuf += chunk.toString('utf8');
      const match = /Server listening on http:\/\/127\.0\.0\.1:(\d+)/.exec(stdoutBuf);
      if (match) {
        clearTimeout(timer);
        child.stdout.off('data', onStdout);
        child.off('exit', onExitEarly);
        resolve(Number(match[1]));
      }
    };

    const onStderr = (chunk: Buffer) => {
      stderrBuf += chunk.toString('utf8');
    };

    const onExitEarly = (code: number | null, signal: NodeJS.Signals | null) => {
      clearTimeout(timer);
      reject(
        new Error(
          `Astro server exited prematurely (code=${code}, signal=${signal}).\nSTDOUT:\n${stdoutBuf}\nSTDERR:\n${stderrBuf}`
        )
      );
    };

    child.stdout.on('data', onStdout);
    child.stderr.on('data', onStderr);
    child.once('exit', onExitEarly);
  });

  const baseUrl = `http://127.0.0.1:${port}`;

  const fetchRaw = (urlPath: string, init?: RequestInit): Promise<Response> => {
    const normalized = urlPath.startsWith('http')
      ? urlPath
      : `${baseUrl}${urlPath.startsWith('/') ? '' : '/'}${urlPath}`;
    return fetch(normalized, {
      redirect: 'manual',
      ...init,
    });
  };

  const fetchHtml = async (
    urlPath: string,
    opts?: { cookie?: string; redirect?: RequestRedirect }
  ): Promise<HtmlFetchResult> => {
    const headers: Record<string, string> = {};
    if (opts?.cookie) headers['cookie'] = opts.cookie;
    const res = await fetchRaw(urlPath, {
      headers,
      redirect: opts?.redirect ?? 'manual',
    });
    const html = await res.text();
    return {
      status: res.status,
      headers: res.headers,
      html,
      location: res.headers.get('location'),
    };
  };

  const fetchJson = async <T = Record<string, unknown>>(
    urlPath: string,
    init?: RequestInit
  ): Promise<JsonFetchResult<T>> => {
    const res = await fetchRaw(urlPath, init);
    const rawText = await res.text();
    let data: T;
    try {
      data = JSON.parse(rawText) as T;
    } catch {
      data = {} as T;
    }
    return {
      status: res.status,
      headers: res.headers,
      data,
      rawText,
    };
  };

  const seedStaleSku = async (
    skuId: string,
    ageMs: number,
    manualStatus: StockStatusValue = 'IN_STOCK',
    quantityNote?: string
  ): Promise<void> => {
    // Initialize SQLite schema and all seeded SKUs through the HTTP API first
    const initRes = await fetchJson('/api/stock');
    assert.equal(initRes.status, 200, 'Expected GET /api/stock to initialize isolated DB');

    const dbPath = path.join(tmpDir, 'data', 'store.db');
    assert.equal(fs.existsSync(dbPath), true, `Expected isolated DB at ${dbPath}`);
    const iso = new Date(Date.now() - ageMs).toISOString();

    const db = new Database(dbPath);
    try {
      const info =
        quantityNote !== undefined
          ? db
              .prepare(
                'UPDATE pack_stock SET manual_status = ?, last_updated_iso = ?, quantity_note = ? WHERE sku_id = ?'
              )
              .run(manualStatus, iso, quantityNote, skuId)
          : db
              .prepare(
                'UPDATE pack_stock SET manual_status = ?, last_updated_iso = ? WHERE sku_id = ?'
              )
              .run(manualStatus, iso, skuId);
      assert.equal(info.changes, 1, `Expected 1 updated row for sku_id=${skuId}`);
    } finally {
      db.close();
    }
  };

  const seedCorruptTimestampSku = async (
    skuId: string,
    rawIso: string,
    manualStatus: StockStatusValue = 'IN_STOCK'
  ): Promise<void> => {
    const initRes = await fetchJson('/api/stock');
    assert.equal(initRes.status, 200);
    const dbPath = path.join(tmpDir, 'data', 'store.db');
    const db = new Database(dbPath);
    try {
      const info = db
        .prepare('UPDATE pack_stock SET manual_status = ?, last_updated_iso = ? WHERE sku_id = ?')
        .run(manualStatus, rawIso, skuId);
      assert.equal(info.changes, 1, `Expected 1 updated row for sku_id=${skuId}`);
    } finally {
      db.close();
    }
  };

  let stopped = false;
  const stop = async (): Promise<void> => {
    if (stopped) return;
    stopped = true;
    if (child.exitCode === null && child.signalCode === null) {
      await new Promise<void>((resolve) => {
        const killFallback = setTimeout(() => {
          try {
            child.kill('SIGKILL');
          } catch {
            // ignore
          }
          resolve();
        }, 2500);
        child.once('exit', () => {
          clearTimeout(killFallback);
          resolve();
        });
        try {
          child.kill('SIGTERM');
        } catch {
          clearTimeout(killFallback);
          resolve();
        }
      });
    }
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  };

  return {
    baseUrl,
    tmpDir,
    adminPin,
    fetchRaw,
    fetchHtml,
    fetchJson,
    seedStaleSku,
    seedCorruptTimestampSku,
    stop,
  };
}

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&quot;/g, '"')
    .replace(/&#34;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&#x2F;/gi, '/')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&amp;/g, '&');
}

export function stripHtmlTags(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractMainHtml(html: string): string {
  const match = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(html);
  return match ? match[1] : html;
}

function getAttr(attrs: string, name: string): string | undefined {
  const doubleRe = new RegExp(`\\b${name}="([^"]*)"`, 'i');
  const mDouble = doubleRe.exec(attrs);
  if (mDouble) return decodeHtmlEntities(mDouble[1]);
  const singleRe = new RegExp(`\\b${name}='([^']*)'`, 'i');
  const mSingle = singleRe.exec(attrs);
  if (mSingle) return decodeHtmlEntities(mSingle[1]);
  return undefined;
}

export function extractHtmlLang(html: string): { lang?: string; dataLocale?: string } {
  const m = /<html\b([^>]*)>/i.exec(html);
  if (!m) return {};
  return {
    lang: getAttr(m[1], 'lang'),
    dataLocale: getAttr(m[1], 'data-locale'),
  };
}

export function extractTitle(html: string): string {
  const m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  return m ? decodeHtmlEntities(m[1]).trim() : '';
}

export function extractImgSrcs(html: string): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/<img\b([^>]*)>/gi)) {
    const src = getAttr(m[1], 'src');
    if (src) out.push(src);
  }
  return out;
}

export function extractStylesheetHrefs(html: string): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/<link\b([^>]*)>/gi)) {
    const rel = getAttr(m[1], 'rel') ?? '';
    const href = getAttr(m[1], 'href');
    if (rel.toLowerCase().includes('stylesheet') && href) {
      out.push(href);
    }
  }
  return out;
}

export interface AnchorInfo {
  href: string;
  target?: string;
  rel?: string;
  text: string;
}

export function extractAnchors(html: string): AnchorInfo[] {
  const out: AnchorInfo[] = [];
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const href = getAttr(m[1], 'href');
    if (!href) continue;
    out.push({
      href,
      target: getAttr(m[1], 'target'),
      rel: getAttr(m[1], 'rel'),
      text: stripHtmlTags(m[2]),
    });
  }
  return out;
}

export const extractAnchorLinks = extractAnchors;

export function extractIframes(html: string): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/<iframe\b([^>]*)>/gi)) {
    out.push(getAttr(m[1], 'src') ?? '');
  }
  return out;
}

export function extractPasswordInputs(html: string): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/<input\b([^>]*)>/gi)) {
    const type = (getAttr(m[1], 'type') ?? '').toLowerCase();
    if (type === 'password') {
      out.push(getAttr(m[1], 'id') ?? getAttr(m[1], 'name') ?? 'password');
    }
  }
  return out;
}

// Astro 5 <astro-island> prop reviver (matches node_modules/astro/dist/runtime/server/astro-island.js)
function reviveTuple(raw: unknown): unknown {
  if (!Array.isArray(raw) || raw.length < 2) return raw;
  const [type, value] = raw as [number, unknown];
  switch (type) {
    case 0:
      return reviveObject(value);
    case 1:
      return reviveArray(value);
    case 2:
      return new RegExp(String(value));
    case 3:
      return new Date(String(value));
    case 4:
      return new Map(reviveArray(value) as [unknown, unknown][]);
    case 5:
      return new Set(reviveArray(value) as unknown[]);
    case 6:
      return BigInt(String(value));
    case 7:
      return new URL(String(value));
    case 11:
      return Infinity * Number(value);
    default:
      return value;
  }
}

function reviveArray(raw: unknown): unknown[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(reviveTuple);
}

function reviveObject(raw: unknown): unknown {
  if (typeof raw !== 'object' || raw === null) return raw;
  return Object.fromEntries(
    Object.entries(raw as Record<string, unknown>).map(([k, v]) => [k, reviveTuple(v)])
  );
}

export interface IslandInfo {
  componentUrl: string;
  rendererUrl: string;
  props: Record<string, unknown>;
  innerHtml: string;
}

export function extractIslands(html: string): IslandInfo[] {
  const out: IslandInfo[] = [];
  for (const m of html.matchAll(/<astro-island\b([^>]*)>([\s\S]*?)<\/astro-island>/gi)) {
    const attrs = m[1];
    const componentUrl = getAttr(attrs, 'component-url') ?? '';
    const rendererUrl = getAttr(attrs, 'renderer-url') ?? '';
    const propsRaw = getAttr(attrs, 'props');
    let props: Record<string, unknown> = {};
    if (propsRaw) {
      try {
        const revived = reviveObject(JSON.parse(propsRaw));
        props =
          typeof revived === 'object' && revived !== null && !Array.isArray(revived)
            ? (revived as Record<string, unknown>)
            : {};
      } catch {
        props = {};
      }
    }
    out.push({
      componentUrl,
      rendererUrl,
      props,
      innerHtml: m[2],
    });
  }
  return out;
}

export function extractIslandProps<T = Record<string, unknown>>(
  html: string,
  componentHint: string
): T | null {
  const island = extractIslands(html).find((i) => i.componentUrl.includes(componentHint));
  return island ? (island.props as T) : null;
}

export function extractSwPrecacheUrls(swCode: string): string[] {
  const match = /PRECACHE_URLS\s*=\s*\[([\s\S]*?)\]/m.exec(swCode);
  if (!match) return [];
  const urls: string[] = [];
  for (const strMatch of match[1].matchAll(/['"]([^'"]+)['"]/g)) {
    urls.push(strMatch[1]);
  }
  return urls;
}

export function measureRouteBundleGz(html: string): {
  totalGzBytes: number;
  files: string[];
  chunks: Array<{ file: string; gzBytes: number }>;
} {
  const clientDir = path.join(REPO_ROOT, 'dist', 'client');
  const entryUrls = new Set<string>();

  for (const m of html.matchAll(/<script\b([^>]*)>/gi)) {
    const type = (getAttr(m[1], 'type') ?? '').toLowerCase();
    const src = getAttr(m[1], 'src');
    if (src && src.startsWith('/_astro/') && (!type || type === 'module')) {
      entryUrls.add(src);
    }
  }

  for (const isl of extractIslands(html)) {
    if (isl.componentUrl.startsWith('/_astro/')) entryUrls.add(isl.componentUrl);
    if (isl.rendererUrl.startsWith('/_astro/')) entryUrls.add(isl.rendererUrl);
  }

  const visited = new Set<string>();
  const chunks: Array<{ file: string; gzBytes: number }> = [];

  const visit = (webPath: string) => {
    const cleanRel = webPath.split('?')[0].replace(/^\/+/, '');
    if (!cleanRel.startsWith('_astro/') || !cleanRel.endsWith('.js')) return;
    if (visited.has(cleanRel)) return;
    const diskPath = path.join(clientDir, cleanRel);
    if (!fs.existsSync(diskPath)) return;

    visited.add(cleanRel);
    const buf = fs.readFileSync(diskPath);
    const gzBytes = zlib.gzipSync(buf).length;
    chunks.push({ file: cleanRel, gzBytes });

    const code = buf.toString('utf8');
    // Match static ES imports/exports emitted by Rollup/Vite in _astro/*.js
    const importRegex = /(?:import|export)\s*(?:[^'"]*?\s+from\s+)?['"](\.[^'"]+\.js)['"]/g;
    for (const imp of code.matchAll(importRegex)) {
      const resolvedPosix = path.posix.normalize(
        path.posix.join(path.posix.dirname(cleanRel), imp[1])
      );
      visit(`/${resolvedPosix}`);
    }
  };

  for (const entry of entryUrls) {
    visit(entry);
  }

  const totalGzBytes = chunks.reduce((acc, c) => acc + c.gzBytes, 0);
  return {
    totalGzBytes,
    files: chunks.map((c) => c.file),
    chunks,
  };
}

export function assertZeroEcommerce(html: string, route: string): void {
  const sdkRe =
    /\b(razorpay|js\.stripe\.com|checkout\.stripe|paytm|cashfree|phonepe|instamojo|ccavenue|paypal)\b/i;
  assert.equal(sdkRe.test(html), false, `Forbidden payment SDK detected on ${route}`);

  if (!route.startsWith('/admin')) {
    const pwdInputs = extractPasswordInputs(html);
    assert.equal(
      pwdInputs.length,
      0,
      `Login/password input found on public farmer route ${route}`
    );
  }

  const safeText = stripHtmlTags(html)
    .replace(/Zero online checkout/gi, '')
    .replace(/ಆನ್‌ಲೈನ್ ಕಾರ್ಟ್ ಇಲ್ಲ/g, '');

  const forbiddenEn =
    /\b(add to cart|buy now|shopping cart|payment gateway|proceed to checkout|checkout now|place order|credit card|debit card|netbanking|upi payment|cash on delivery|order history|track order)\b/i;
  const enMatch = forbiddenEn.exec(safeText);
  assert.equal(
    enMatch,
    null,
    `Forbidden English e-commerce copy "${enMatch?.[0]}" found on ${route}`
  );

  const forbiddenKn =
    /(ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ|ಈಗಲೇ ಖರೀದಿಸಿ|ಚೆಕ್‌ಔಟ್ ಮಾಡಿ|ಆನ್‌ಲೈನ್ ಪಾವತಿ|ಆರ್ಡರ್ ಮಾಡಿ)/u;
  const knMatch = forbiddenKn.exec(safeText);
  assert.equal(
    knMatch,
    null,
    `Forbidden Kannada e-commerce copy "${knMatch?.[0]}" found on ${route}`
  );
}

export function assertNoGreenwash(html: string, contextLabel: string): void {
  const mainText = stripHtmlTags(extractMainHtml(html));
  const enRegex = /\b(safe|non-poisonous|non-injurious|harmless)\b/i;
  const enMatch = enRegex.exec(mainText);
  assert.equal(
    enMatch,
    null,
    `Rule 19(8) EN greenwash violation "${enMatch?.[0]}" on ${contextLabel}`
  );

  // Match Kannada greenwash claims while allowing "ಸುರಕ್ಷತಾ" (safety header)
  const knRegex =
    /(?<![\u0C80-\u0CFF])(ಸುರಕ್ಷಿತ(?:ವಾಗಿದೆ|ವಾದ|ವಲ್ಲದ)?|ವಿಷರಹಿತ|ಹಾನಿಕರವಲ್ಲ|ಹಾನಿಕಾರಕವಲ್ಲ|ನಿರುಪದ್ರವಿ|ನಿರಪಾಯಕಾರಿ|ಹಾನಿರಹಿತ|ಅಪಾಯರಹಿತ)(?![\u0C80-\u0CFF])/u;
  const knMatch = knRegex.exec(mainText);
  assert.equal(
    knMatch,
    null,
    `Rule 19(8) KN greenwash violation "${knMatch?.[0]}" on ${contextLabel}`
  );
}

export function assertHasKannadaUnicode(text: string, contextLabel: string): void {
  assert.match(text, /[\u0C80-\u0CFF]/, `Expected Kannada Unicode script in ${contextLabel}`);
}

export function assertNoThirdPartyTrackers(html: string, route: string): void {
  const trackerRe =
    /(google-analytics\.com|googletagmanager\.com|connect\.facebook\.net|doubleclick\.net|intercom\.io|tawk\.to|hotjar\.com)/i;
  assert.equal(trackerRe.test(html), false, `Third-party tracker detected on ${route}`);

  for (const m of html.matchAll(/<script\b([^>]*)>/gi)) {
    const src = getAttr(m[1], 'src');
    if (src) {
      assert.equal(
        /^https?:\/\//i.test(src),
        false,
        `External CDN script "${src}" forbidden on ${route}`
      );
    }
  }
}

export function assertSafeExternalLinks(html: string, route: string): void {
  for (const anchor of extractAnchors(html)) {
    if (anchor.target === '_blank') {
      const rel = (anchor.rel ?? '').toLowerCase();
      assert.ok(
        rel.includes('noopener') && rel.includes('noreferrer'),
        `target="_blank" link "${anchor.href}" on ${route} missing rel="noopener noreferrer"`
      );
      assert.equal(
        anchor.href.includes(' '),
        false,
        `External link "${anchor.href}" on ${route} contains unencoded space`
      );
    }
  }
}
