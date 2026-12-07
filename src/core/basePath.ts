const rawBase =
  (typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string> }).env?.BASE_URL) ||
  '/';

export const BASE_PATH = rawBase === '/' ? '' : rawBase.replace(/\/+$/, '');

const STATIC_ASSET_PREFIXES = ['/_astro/', '/images/', '/api/', '/sw.js', '/manifest.webmanifest'];

/** Prefixes root-relative URL paths with Astro's base path and maps ?lang=en links to static /en/ routes. */
export function withBase(path: string): string {
  if (!path.startsWith('/')) return path;

  let normalized = path;
  if (BASE_PATH && (normalized === BASE_PATH || normalized.startsWith(`${BASE_PATH}/`))) {
    normalized = normalized.slice(BASE_PATH.length) || '/';
  }

  const isAsset = STATIC_ASSET_PREFIXES.some((p) => normalized.startsWith(p));
  if (!isAsset && BASE_PATH) {
    const qIndex = normalized.indexOf('?');
    const pathname = qIndex >= 0 ? normalized.slice(0, qIndex) : normalized;
    const queryStr = qIndex >= 0 ? normalized.slice(qIndex + 1) : '';
    const params = new URLSearchParams(queryStr);
    if (params.get('lang') === 'en') {
      params.delete('lang');
      const enPath = /^\/en(?:\/|$)/.test(pathname)
        ? pathname
        : pathname === '/'
          ? '/en/'
          : `/en${pathname}`;
      const qs = params.toString();
      normalized = qs ? `${enPath}?${qs}` : enPath;
    } else if (params.get('lang') === 'kn') {
      params.delete('lang');
      const knPath = pathname.replace(/^\/en(?=\/|$)/, '') || '/';
      const qs = params.toString();
      normalized = qs ? `${knPath}?${qs}` : knPath;
    }
  }

  return normalized === '/' ? (BASE_PATH ? `${BASE_PATH}/` : '/') : `${BASE_PATH}${normalized}`;
}
