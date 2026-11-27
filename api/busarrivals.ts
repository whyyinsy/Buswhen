import type { IncomingMessage, ServerResponse } from 'node:http';

const LTA_BUS_ARRIVAL_ENDPOINT =
  'https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival';

const BUS_STOP_CODE_REGEX = /^\d{5}$/;
const SERVICE_NO_REGEX = /^[A-Za-z0-9]{1,6}$/;
const UPSTREAM_TIMEOUT_MS = 8000;

type ApiRequest = IncomingMessage & {
  method?: string;
  url?: string;
  query?: Record<string, unknown>;
};

type ApiResponse = ServerResponse & {
  status?: (code: number) => { json?: (body: unknown) => void };
  json?: (body: unknown) => void;
};

function sendJson(res: ApiResponse, statusCode: number, body: unknown): void {
  res.setHeader('Cache-Control', 'no-store');
  if (typeof res.status === 'function') {
    const statusRes = res.status(statusCode);
    if (typeof statusRes?.json === 'function') {
      statusRes.json(body);
      return;
    }
  }
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
  });
  res.end(JSON.stringify(body));
}

function getQueryParam(req: ApiRequest, name: string): string {
  const fromReqQuery = req.query?.[name];
  if (typeof fromReqQuery === 'string') {
    return fromReqQuery.trim();
  }
  if (Array.isArray(fromReqQuery) && typeof fromReqQuery[0] === 'string') {
    return fromReqQuery[0].trim();
  }

  if (req.url) {
    const parsed = new URL(req.url, 'http://localhost');
    return (parsed.searchParams.get(name) ?? '').trim();
  }

  return '';
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, {
      error: 'Method not allowed. Use GET.',
    });
    return;
  }

  const busStopCode = getQueryParam(req, 'BusStopCode');
  const serviceNo = getQueryParam(req, 'ServiceNo');

  if (!BUS_STOP_CODE_REGEX.test(busStopCode)) {
    sendJson(res, 400, {
      error: 'Invalid or missing BusStopCode. Expected a 5-digit Singapore bus stop code (e.g. 04121).',
      code: 'INVALID_BUS_STOP_CODE',
    });
    return;
  }

  if (serviceNo && !SERVICE_NO_REGEX.test(serviceNo)) {
    sendJson(res, 400, {
      error: 'Invalid ServiceNo format.',
      code: 'INVALID_SERVICE_NO',
    });
    return;
  }

  const accountKey = process.env.LTA_ACCOUNT_KEY?.trim();
  if (!accountKey) {
    sendJson(res, 503, {
      error: 'LTA_ACCOUNT_KEY is not configured on the server.',
      code: 'MISSING_ACCOUNT_KEY',
    });
    return;
  }

  try {
    const upstreamUrl = new URL(LTA_BUS_ARRIVAL_ENDPOINT);
    upstreamUrl.searchParams.set('BusStopCode', busStopCode);
    if (serviceNo) {
      upstreamUrl.searchParams.set('ServiceNo', serviceNo);
    }

    const upstreamRes = await fetch(upstreamUrl.toString(), {
      method: 'GET',
      headers: {
        AccountKey: accountKey,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });

    if (!upstreamRes.ok) {
      sendJson(res, upstreamRes.status === 401 || upstreamRes.status === 403 ? 502 : upstreamRes.status, {
        error: `LTA DataMall returned HTTP ${upstreamRes.status}.`,
        code: 'UPSTREAM_ERROR',
      });
      return;
    }

    const payload = await upstreamRes.json();
    sendJson(res, 200, payload);
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError');

    sendJson(res, isTimeout ? 504 : 502, {
      error: isTimeout
        ? 'LTA DataMall request timed out.'
        : 'Unable to reach LTA DataMall service.',
      code: isTimeout ? 'UPSTREAM_TIMEOUT' : 'UPSTREAM_FETCH_FAILED',
    });
  }
}
