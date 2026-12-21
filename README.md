# numo

Privacy-friendly, lightweight web analytics built on **Cloudflare Workers**, **D1 (SQLite)**, **Hono**, **React 19**, and **Recharts**.

No cookies, no third-party ad networks, and full data ownership on the edge.

## Features

- **Cookieless tracking script (`public/script.js`)** — tiny esbuild bundle supporting SPA navigation (`pushState` / `replaceState` / `popstate`), custom events (`window.numo.track` and `data-numo-event`), `localStorage` opt-out (`numo.disabled=1`), `Do Not Track` (`DNT`), and `Global Privacy Control` (`GPC`).
- **Real-time & historical analytics** — Overview KPI cards with period-over-period delta badges, zero-filled area charts, Realtime stream (automatically pauses when the tab is hidden), Traffic & UTM breakdown, Audience & Geo, Events & Goals, and Public Share pages (`/share/:slug`).
- **Client-side CSV & JSON export** — export the current overview time-series and KPI summary directly from the browser with zero extra backend load.
- **Short Links & UTM Builder** — create tracked `/go/:slug` redirects with click counting, bot/prefetch filtering, and an inline UTM tag builder (`utm_source`, `utm_medium`, `utm_campaign`).
- **REST API & OpenAPI** — authenticated via Clerk RS256 session JWTs or Personal Access Tokens (`numo_...`), with OpenAPI JSON served at `/v1/openapi.json`.
- **MCP Server** — JSON-RPC 2.0 endpoint at `/mcp` for AI assistants and automated analytics queries.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Edge Runtime | Cloudflare Workers |
| Database | Cloudflare D1 (SQLite) + Drizzle ORM |
| API Framework | Hono + Zod |
| Frontend | React 19, Vite, Tailwind CSS, Recharts, Radix UI |
| Tracker | TypeScript bundled with esbuild |
| Auth | Clerk JWT / Personal Access Tokens (`numo_...`) |
| Testing | Node.js built-in test runner (`node --test`) |

## Quick Start

### Prerequisites

- Node.js 22+
- pnpm
- Cloudflare Wrangler (for D1 migrations & deployment)

### Install & Develop

```bash
pnpm install
cp .env.example .env
pnpm db:migrate:local
pnpm build:tracker
pnpm dev
```

### Common Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start Vite + Cloudflare Workers local dev server |
| `pnpm build:tracker` | Bundle and minify `src/tracker/index.ts` → `public/script.js` |
| `pnpm build` | Build tracker and Vite production bundle |
| `pnpm typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `pnpm test` | Run unit tests (`node --test tests/*.test.ts`) |
| `pnpm deploy` | Build tracker, build app, and deploy with Wrangler |
| `pnpm db:migrate:local` | Apply D1 migrations locally |
| `pnpm db:migrate:remote` | Apply D1 migrations to production D1 |

## Tracker Snippet

Add this script to the `<head>` of any website you want to track:

```html
<script
  defer
  src="https://your-numo-host.example/script.js"
  data-website-id="YOUR_WEBSITE_ID"
></script>
```

Optional attributes:
- `data-host-url` — override the collection endpoint origin
- `data-allow-local="true"` — allow tracking on `localhost` / `127.0.0.1`

Track custom events programmatically:

```js
window.numo?.track('signup', { plan: 'pro' });
```

Or declaratively with HTML attributes:

```html
<button data-numo-event="cta_click" data-numo-event-location="hero">
  Get started
</button>
```

## Short Links & UTM Builder

Create short redirect URLs under `/go/:slug` from the dashboard:

- Only `http:` and `https:` destination URLs are accepted.
- Click increments automatically ignore known bots and prefetch/prerender requests (`Purpose`, `Sec-Purpose`, `X-Purpose`, `X-Moz`).
- Click the share icon on any link row to open the **Share & UTM Builder** modal, attach `utm_source`, `utm_medium`, and `utm_campaign`, and copy the tagged short URL in one click.

## Privacy & Security

- **Zero cookies & daily rotating visitor hashes** — visitor identifiers are computed server-side using SHA-256 with a daily bucket and optional `HASH_SALT`.
- **Origin verification** — `/v1/collect` validates the request's `Origin` or `Referer` hostname against the website's configured domain (exact match or subdomain; wildcard/`localhost` domains and requests without Origin/Referer remain allowed for dev and server-side ingestion).
- **Security headers** — responses include:
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
- **Opt-out & privacy signals** — respects `DNT`, `GPC`, and `localStorage['numo.disabled'] = '1'`.

## API & MCP Server

Base URL: `/v1`

- `GET /v1/health` — public health & D1 check
- `POST /v1/collect` — public ingestion endpoint (CORS `*`, no credentials, bot & origin filtering)
- `GET /v1/share/:slug?range=24h|7d|30d|90d` — public read-only analytics share
- `GET /v1/openapi.json` — OpenAPI specification
- Authenticated endpoints (`Authorization: Bearer <clerk_jwt | numo_api_key>`):
  - `/v1/websites`
  - `/v1/analytics/overview`, `/v1/analytics/traffic`, `/v1/analytics/audience`, `/v1/analytics/realtime`, `/v1/analytics/events`
  - `/v1/goals`
  - `/v1/links`
  - `/v1/api-keys`

### MCP Server

Endpoint: `POST /mcp` (JSON-RPC 2.0, authenticated via Bearer token).

Tools available:
- `list_websites`
- `get_overview`
- `get_realtime`
- `get_traffic_and_utm`
- `get_events`

## Environment Variables

| Name | Required | Purpose |
| --- | --- | --- |
| `CLERK_PUBLISHABLE_KEY` | Prod | Verify Clerk RS256 session JWTs in the Worker |
| `VITE_CLERK_PUBLISHABLE_KEY` | Prod | Enable Clerk UI on the client |
| `CLERK_SECRET_KEY` | Optional | Clerk backend key if needed |
| `CLERK_AUTHORIZED_PARTIES` | Optional | Comma-separated allowed `azp` claim values |
| `CLERK_AUDIENCE` | Optional | Comma-separated allowed `aud` claim values |
| `HASH_SALT` | Recommended | Server-side salt for daily visitor SHA-256 hashing |

## Deploy to Cloudflare Workers

1. Create a D1 database:
   ```bash
   wrangler d1 create numo-db
   ```
2. Copy the returned `database_id` into your local `wrangler.jsonc` (replace `YOUR_D1_DATABASE_ID`) and set your custom domain route in `routes`.
3. Apply remote D1 migrations:
   ```bash
   pnpm db:migrate:remote
   ```
4. Configure Clerk publishable keys via environment/deploy vars and set secrets:
   ```bash
   wrangler secret put HASH_SALT
   ```
5. Build and deploy:
   ```bash
   pnpm deploy
   ```

For CI/CD, see [`.github/workflows/ci.yml`](.github/workflows/ci.yml) and [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). The deploy workflow safely skips deployment if `CLOUDFLARE_API_TOKEN` is not configured in repository secrets.

## License

MIT
