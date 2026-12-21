import type {
  ApiKeyItem,
  GoalItem,
  LinkItem,
  RealtimeResponse,
  WebsiteItem,
} from './api';

export const DAY_MS = 86_400_000;
export const HOUR_MS = 3_600_000;

export interface DemoStore {
  websites: WebsiteItem[];
  goals: GoalItem[];
  links: LinkItem[];
  apiKeys: ApiKeyItem[];
  realtimeEvents: RealtimeResponse['events'];
  realtimeTick: number;
}

export const LIVE_PATHS = [
  '/',
  '/pricing',
  '/demo',
  '/docs/quickstart',
  '/blog/cloudflare-d1-analytics',
  '/changelog',
  '/integrations/mcp',
];
export const LIVE_COUNTRIES = ['UA', 'US', 'DE', 'GB', 'PL', 'NL', 'CA', 'FR'];
export const LIVE_BROWSERS = ['Chrome', 'Safari', 'Firefox', 'Edge', 'Arc'];
export const LIVE_DEVICES = ['Desktop', 'Mobile', 'Desktop', 'Desktop', 'Tablet'];
export const LIVE_UTMS = [null, 'github', 'producthunt', 'twitter', 'google', null];
export const LIVE_CUSTOM_EVENTS = [
  'signup_completed',
  'demo_opened',
  'docs_copied',
  'api_key_created',
  'export_csv',
];

function createInitialStore(): DemoStore {
  const now = Date.now();
  const websites: WebsiteItem[] = [
    {
      id: 'demo_saas',
      name: 'Demo SaaS App',
      domain: 'demo-saas.ihorpelykh.com',
      shareSlug: 'demo-saas-live',
      createdAt: now - 42 * DAY_MS,
    },
    {
      id: 'demo_portfolio',
      name: 'Portfolio & Docs',
      domain: 'ihorpelykh.com',
      shareSlug: null,
      createdAt: now - 19 * DAY_MS,
    },
  ];

  const goals: GoalItem[] = [
    {
      id: 'goal_signup',
      websiteId: 'demo_saas',
      name: 'User Signup',
      type: 'event',
      matchValue: 'signup_completed',
      createdAt: now - 30 * DAY_MS,
      conversions: 418,
      visitors: 392,
    },
    {
      id: 'goal_pricing',
      websiteId: 'demo_saas',
      name: 'Pricing Page View',
      type: 'url',
      matchValue: '/pricing',
      createdAt: now - 28 * DAY_MS,
      conversions: 1294,
      visitors: 986,
    },
    {
      id: 'goal_docs',
      websiteId: 'demo_portfolio',
      name: 'Docs Quickstart',
      type: 'url',
      matchValue: '/docs/quickstart',
      createdAt: now - 14 * DAY_MS,
      conversions: 612,
      visitors: 540,
    },
  ];

  const links: LinkItem[] = [
    {
      id: 'lnk_1',
      slug: 'snaps',
      targetUrl: 'https://snaps.ihorpelykh.com/demo',
      title: 'Snaps Live Demo',
      clicks: 842,
      createdAt: now - 18 * DAY_MS,
    },
    {
      id: 'lnk_2',
      slug: 'paymock',
      targetUrl: 'https://paymock.ihorpelykh.com/demo',
      title: 'PayMock Sandbox',
      clicks: 619,
      createdAt: now - 12 * DAY_MS,
    },
    {
      id: 'lnk_3',
      slug: 'gh-numo',
      targetUrl: 'https://github.com/ihorpelykhcom/numo',
      title: 'Numo GitHub Repository',
      clicks: 1284,
      createdAt: now - 25 * DAY_MS,
    },
  ];

  const apiKeys: ApiKeyItem[] = [
    {
      id: 'key_demo_1',
      name: 'Production MCP Agent (Demo)',
      keyPrefix: 'numo_demo_8f4a',
      lastUsedAt: now - 4 * 60_000,
      createdAt: now - 21 * DAY_MS,
    },
    {
      id: 'key_demo_2',
      name: 'CI Analytics Export (Demo)',
      keyPrefix: 'numo_demo_3c1e',
      lastUsedAt: now - 2 * HOUR_MS,
      createdAt: now - 9 * DAY_MS,
    },
  ];

  const realtimeEvents: RealtimeResponse['events'] = Array.from({ length: 14 }, (_, idx) => {
    const site = idx % 3 === 0 ? websites[1] : websites[0];
    const isCustom = idx % 4 === 1;
    return {
      id: `rt_init_${idx}`,
      websiteId: site.id,
      websiteName: site.name,
      eventType: isCustom ? 'custom' : 'pageview',
      eventName: isCustom ? LIVE_CUSTOM_EVENTS[idx % LIVE_CUSTOM_EVENTS.length] : null,
      urlPath: LIVE_PATHS[idx % LIVE_PATHS.length],
      utmSource: LIVE_UTMS[idx % LIVE_UTMS.length],
      utmCampaign: idx % 5 === 0 ? 'launch_2026' : null,
      country: LIVE_COUNTRIES[idx % LIVE_COUNTRIES.length],
      browser: LIVE_BROWSERS[idx % LIVE_BROWSERS.length],
      device: LIVE_DEVICES[idx % LIVE_DEVICES.length],
      createdAt: now - (idx + 1) * 14_000,
    };
  });

  return { websites, goals, links, apiKeys, realtimeEvents, realtimeTick: 0 };
}

let store: DemoStore | null = null;
export function getDemoStore(): DemoStore {
  if (!store) store = createInitialStore();
  return store;
}
