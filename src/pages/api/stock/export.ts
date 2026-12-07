import type { APIRoute } from 'astro';
import { exportStockSnapshot, isValidAdminPin } from '../../../server/stockRepository';

export const GET: APIRoute = async ({ request, url }) => {
  const pin = request.headers.get('x-admin-pin') ?? '';
  if (!isValidAdminPin(pin)) {
    return new Response(JSON.stringify({ ok: false, error: 'UNAUTHORIZED' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }

  const rawFormat = (url.searchParams.get('format') ?? 'json').toLowerCase();
  if (rawFormat !== 'json' && rawFormat !== 'csv') {
    return new Response(JSON.stringify({ ok: false, error: 'INVALID_FORMAT' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }

  const body = exportStockSnapshot(rawFormat);
  const contentType = rawFormat === 'csv' ? 'text/csv; charset=utf-8' : 'application/json; charset=utf-8';
  const ext = rawFormat === 'csv' ? 'csv' : 'json';

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': `attachment; filename="pragathi-stock.${ext}"`,
      'Cache-Control': 'no-store',
    },
  });
};
