import type { APIRoute } from 'astro';
import { getStockAuditLog, isValidAdminPin } from '../../../server/stockRepository';

export const GET: APIRoute = async ({ request, url }) => {
  const pin = request.headers.get('x-admin-pin') ?? '';
  if (!isValidAdminPin(pin)) {
    return new Response(JSON.stringify({ ok: false, error: 'UNAUTHORIZED' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }

  const limitParam = Number(url.searchParams.get('limit') ?? 50);
  const entries = getStockAuditLog(Number.isFinite(limitParam) ? limitParam : 50);

  return new Response(JSON.stringify({ ok: true, entries }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
};
