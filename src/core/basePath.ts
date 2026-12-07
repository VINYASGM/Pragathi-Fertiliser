const rawBase =
  (typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string> }).env?.BASE_URL) ||
  '/';

export const BASE_PATH = rawBase === '/' ? '' : rawBase.replace(/\/+$/, '');

/** Prefixes root-relative URL paths with Astro's configured base path for subpath hosting. */
export function withBase(path: string): string {
  if (!path.startsWith('/')) return path;
  if (BASE_PATH && (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`))) {
    return path;
  }
  return path === '/' ? (BASE_PATH ? `${BASE_PATH}/` : '/') : `${BASE_PATH}${path}`;
}
