import type { APIRoute } from 'astro';

export const GET: APIRoute = async () => {
  return new Response(JSON.stringify({ ok: true, service: 'pragathi-fertiliser', ecommerce: false }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
