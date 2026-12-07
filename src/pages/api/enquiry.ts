import type { APIRoute } from 'astro';
import {
  createFarmerEnquiry,
  listFarmerEnquiries,
  updateFarmerEnquiryStatus,
} from '../../server/stockRepository';
import type { FarmerEnquiryStatus } from '../../contracts';

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = (await request.json()) as {
      name?: string;
      farmerName?: string;
      phone?: string;
      village?: string;
      message?: string;
    };

    const result = createFarmerEnquiry({
      name: body?.name,
      farmerName: body?.farmerName,
      phone: body?.phone ?? '',
      village: body?.village,
      message: body?.message ?? '',
    });

    if (!result.ok) {
      return new Response(JSON.stringify(result), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify(result), {
      status: 201,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'INVALID_JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const GET: APIRoute = async ({ request, url }) => {
  const pin = request.headers.get('x-admin-pin') ?? '';
  const limitParam = Number(url.searchParams.get('limit') ?? 50);
  const result = listFarmerEnquiries(pin, Number.isFinite(limitParam) ? limitParam : 50);

  return new Response(JSON.stringify(result), {
    status: result.ok ? 200 : 401,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
};

export const PATCH: APIRoute = async ({ request }) => {
  try {
    const pin = request.headers.get('x-admin-pin') ?? '';
    const body = (await request.json()) as {
      id?: number;
      status?: FarmerEnquiryStatus;
    };

    const result = updateFarmerEnquiryStatus(
      Number(body?.id),
      body?.status as FarmerEnquiryStatus,
      pin
    );

    const status = result.ok
      ? 200
      : result.error === 'UNAUTHORIZED'
        ? 401
        : result.error === 'NOT_FOUND'
          ? 404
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
