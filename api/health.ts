import type { IncomingMessage, ServerResponse } from 'node:http';

type ApiRequest = IncomingMessage & {
  method?: string;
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

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, {
      ok: false,
      error: 'Method not allowed. Use GET.',
    });
    return;
  }

  const ltaConfigured = Boolean(process.env.LTA_ACCOUNT_KEY?.trim());

  sendJson(res, 200, {
    ok: true,
    service: 'sg-busnow-api',
    endpoint: 'v3/BusArrival',
    ltaConfigured,
    refreshIntervalSeconds: 20,
    timestamp: new Date().toISOString(),
  });
}
