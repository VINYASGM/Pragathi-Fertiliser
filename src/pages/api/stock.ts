import type { APIRoute } from 'astro';
import { getAllEffectiveStock, updatePackStock } from '../../server/stockRepository';
import type { StockStatus } from '../../contracts';

export const GET: APIRoute = async () => {
  const items = getAllEffectiveStock();
  return new Response(JSON.stringify({ ok: true, items }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const pin = request.headers.get('x-admin-pin') ?? '';
    const body = (await request.json()) as {
      skuId?: string;
      manualStatus?: StockStatus;
      quantityNote?: string;
      updatedBy?: string;
    };

    if (!body.skuId || !body.manualStatus) {
      return new Response(JSON.stringify({ ok: false, error: 'MISSING_FIELDS' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const result = updatePackStock(
      {
        skuId: body.skuId,
        manualStatus: body.manualStatus,
        quantityNote: body.quantityNote,
        updatedBy: body.updatedBy ?? 'Store Staff',
      },
      pin
    );

    const status = result.ok
      ? 200
      : result.error === 'UNAUTHORIZED'
        ? 401
        : 400;

    return new Response(JSON.stringify(result), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'INVALID_JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
