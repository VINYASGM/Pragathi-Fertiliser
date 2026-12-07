import type { APIRoute } from 'astro';
import { getAllEffectiveStock } from '../../server/stockRepository';

export const GET: APIRoute = async () => {
  const items = getAllEffectiveStock();
  return new Response(JSON.stringify({ ok: true, items }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
