import { Hono } from 'hono';

interface EdgeEnv {
  Bindings: {
    UPSTREAM_API_URL?: string;
    ASSETS?: Fetcher;
  };
}

const app = new Hono<EdgeEnv>();

function getUpstream(env: EdgeEnv['Bindings']): string {
  return (env.UPSTREAM_API_URL || 'https://services.api.ihorcore.com/v1/numo').replace(/\/+$/, '');
}

async function proxyToGoApi(c: { req: { raw: Request }; env: EdgeEnv['Bindings'] }, upstreamPath: string): Promise<Response> {
  const req = c.req.raw;
  const incomingUrl = new URL(req.url);
  const targetUrl = `${getUpstream(c.env)}${upstreamPath}${incomingUrl.search}`;

  const headers = new Headers(req.headers);
  const cf = (req as Request & { cf?: { country?: string; city?: string } }).cf;
  if (cf?.country) headers.set('CF-IPCountry', cf.country);
  if (cf?.city) headers.set('CF-IPCity', cf.city);
  headers.set('X-Forwarded-Host', incomingUrl.hostname);
  headers.delete('host');

  const init: RequestInit = {
    method: req.method,
    headers,
    redirect: 'manual',
  };
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    init.body = req.body;
  }

  const upstreamRes = await fetch(targetUrl, init);
  const resHeaders = new Headers(upstreamRes.headers);
  resHeaders.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  resHeaders.set('X-Content-Type-Options', 'nosniff');
  resHeaders.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  return new Response(upstreamRes.body, {
    status: upstreamRes.status,
    headers: resHeaders,
  });
}

// Edge collection endpoint (first-party domain numo.ihorpelykh.com/collect)
app.all('/collect', (c) => proxyToGoApi(c, '/collect'));
app.all('/v1/collect', (c) => proxyToGoApi(c, '/collect'));

// Edge MCP endpoint (numo.ihorpelykh.com/mcp -> Go API /v1/numo/mcp)
app.all('/mcp', (c) => proxyToGoApi(c, '/mcp'));

// Proxy API calls under /v1/numo/* directly to Go API
app.all('/v1/numo/*', (c) => {
  const path = new URL(c.req.url).pathname.replace(/^\/v1\/numo/, '');
  return proxyToGoApi(c, path || '/');
});

// Fallback to SPA static assets
app.all('*', (c) => {
  if (c.env.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw);
  }
  return c.text('Not Found', 404);
});

export default app;
