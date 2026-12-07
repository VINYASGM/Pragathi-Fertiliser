import type { APIRoute } from 'astro';
import { bulkUpdatePackStock } from '../../../server/stockRepository';
import type { StockBulkUpdateItem } from '../../../contracts';

export const POST: APIRoute = async ({ request }) => {
  try {
    const pin = request.headers.get('x-admin-pin') ?? '';
    const body = (await request.json()) as {
      items?: StockBulkUpdateItem[];
      updatedBy?: string;
    };

    if (!body || !Array.isArray(body.items)) {
      return new Response(JSON.stringify({ ok: false, error: 'MISSING_ITEMS' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const result = bulkUpdatePackStock(body.items, pin, body.updatedBy ?? 'Store Staff');
    const status = result.ok
      ? 200
      : result.error === 'UNAUTHORIZED'
        ? 401
        : 400;

    return new Response(JSON.stringify(result), {
      status,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'INVALID_JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
