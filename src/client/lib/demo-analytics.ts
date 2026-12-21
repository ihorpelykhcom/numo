import type {
  AudienceResponse,
  BreakdownItem,
  DateRangeKey,
  EventsResponse,
  OverviewResponse,
  RealtimeResponse,
  TrafficResponse,
} from './api';
import {
  DAY_MS,
  getDemoStore,
  HOUR_MS,
  LIVE_BROWSERS,
  LIVE_COUNTRIES,
  LIVE_CUSTOM_EVENTS,
  LIVE_DEVICES,
  LIVE_PATHS,
  LIVE_UTMS,
} from './demo-seed';

function getMultiplier(params: URLSearchParams): number {
  const websiteId = params.get('websiteId') || 'all';
  const range = (params.get('range') || '30d') as DateRangeKey;

  let m = 1;
  if (websiteId === 'demo_saas') m *= 0.68;
  else if (websiteId === 'demo_portfolio') m *= 0.32;
  else if (websiteId !== 'all') m *= 0.18;

  if (range === '24h') m *= 0.055;
  else if (range === '7d') m *= 0.28;
  else if (range === '90d') m *= 2.65;

  const filterKeys = [
    'country', 'browser', 'os', 'device', 'urlPath',
    'referrerDomain', 'utmSource', 'utmMedium', 'utmCampaign',
  ];
  for (const key of filterKeys) {
    if (params.get(key)) m *= 0.34;
  }
  return Math.max(0.02, m);
}

function scaleList(items: Array<[string, number, number]>, multiplier: number): BreakdownItem[] {
  return items.map(([value, count, visitors]) => ({
    value,
    count: Math.max(1, Math.round(count * multiplier)),
    visitors: Math.max(1, Math.round(visitors * multiplier)),
  }));
}

export function buildDemoOverview(params: URLSearchParams): OverviewResponse {
  const range = (params.get('range') || '30d') as DateRangeKey;
  const mult = getMultiplier(params);
  const now = Date.now();
  const pointsCount = range === '24h' ? 24 : range === '7d' ? 7 : range === '90d' ? 90 : 30;
  const rangeDiv = range === '24h' ? 0.055 : range === '7d' ? 0.28 : range === '90d' ? 2.65 : 1;
  const series: OverviewResponse['series'] = [];
  let totalPageviews = 0;
  let totalVisitors = 0;

  for (let i = pointsCount - 1; i >= 0; i--) {
    const ts = range === '24h' ? now - i * HOUR_MS : now - i * DAY_MS;
    const d = new Date(ts);
    const label = range === '24h' ? `${String(d.getHours()).padStart(2, '0')}:00` : d.toISOString().slice(0, 10);
    const wave = Math.sin((pointsCount - i) * 0.45) * 0.24 + Math.cos(i * 0.85) * 0.14;
    const growth = 0.82 + ((pointsCount - i) / pointsCount) * 0.36;
    const baseDailyPv = range === '24h' ? 95 : 1420;
    const pv = Math.max(4, Math.round(baseDailyPv * (1 + wave) * growth * (mult / rangeDiv)));
    const vis = Math.max(2, Math.round(pv * 0.46));
    totalPageviews += pv;
    totalVisitors += vis;
    series.push({ date: label, pageviews: pv, visitors: vis });
  }

  const visits = Math.max(totalVisitors, Math.round(totalVisitors * 1.24));
  const bounceRate = Math.round((31.4 + (mult < 0.4 ? 3.2 : 0)) * 10) / 10;
  return {
    range,
    kpis: {
      pageviews: totalPageviews,
      visitors: totalVisitors,
      visits,
      bounces: Math.round((visits * bounceRate) / 100),
      bounceRate,
      avgDurationSec: Math.round(164 + (range === '24h' ? 18 : 0)),
      deltas: {
        pageviews: range === '24h' ? 18.4 : 24.6,
        visitors: range === '24h' ? 14.2 : 19.8,
        visits: range === '24h' ? 15.1 : 21.3,
        bounceRate: -4.2,
        avgDurationSec: 11.5,
      },
    },
    series,
  };
}

export function buildDemoTraffic(params: URLSearchParams): TrafficResponse {
  const m = getMultiplier(params);
  return {
    pages: scaleList([
      ['/', 14280, 9140], ['/demo', 9640, 6820], ['/pricing', 6120, 4490],
      ['/docs/quickstart', 4890, 3410], ['/integrations/mcp', 3240, 2380],
      ['/blog/cloudflare-d1-analytics', 2460, 1920], ['/changelog', 1680, 1320],
    ], m),
    referrers: scaleList([
      ['github.com', 8420, 6190], ['google.com', 6910, 5240], ['producthunt.com', 4380, 3490],
      ['t.co', 3120, 2410], ['news.ycombinator.com', 2290, 1840], ['linkedin.com', 1480, 1120],
    ], m),
    utmSources: scaleList([['github', 5420, 4120], ['producthunt', 3890, 3110], ['twitter', 2640, 2090], ['newsletter', 1740, 1390]], m),
    utmMediums: scaleList([['organic', 6840, 5120], ['social', 4290, 3410], ['referral', 3180, 2490], ['email', 1620, 1280]], m),
    utmCampaigns: scaleList([['launch_2026', 4910, 3840], ['portfolio_showcase', 3240, 2610], ['mcp_release', 2190, 1780]], m),
    utmTerms: scaleList([['cloudflare analytics', 1840, 1490], ['privacy analytics', 1420, 1120], ['mcp server', 960, 780]], m),
    utmContents: scaleList([['hero_cta', 2680, 2120], ['readme_badge', 1940, 1520], ['demo_banner', 1320, 1080]], m),
  };
}

export function buildDemoAudience(params: URLSearchParams): AudienceResponse {
  const m = getMultiplier(params);
  return {
    countries: scaleList([
      ['UA', 9840, 6920], ['US', 8620, 6410], ['DE', 5410, 4120], ['GB', 4180, 3190],
      ['PL', 3620, 2740], ['NL', 2490, 1890], ['CA', 1980, 1510], ['FR', 1640, 1280],
    ], m),
    cities: scaleList([
      ['Kyiv', 5240, 3780], ['Lviv', 2410, 1790], ['San Francisco', 2180, 1640],
      ['Berlin', 1940, 1480], ['London', 1820, 1390], ['Warsaw', 1690, 1280],
    ], m),
    browsers: scaleList([['Chrome', 24120, 17490], ['Safari', 9840, 7420], ['Firefox', 4120, 3180], ['Edge', 2640, 1980], ['Arc', 1890, 1420]], m),
    os: scaleList([['macOS', 16420, 11980], ['Windows', 12840, 9420], ['iOS', 6940, 5210], ['Android', 4280, 3310], ['Linux', 2130, 1640]], m),
    devices: scaleList([['Desktop', 31390, 22910], ['Mobile', 9840, 7480], ['Tablet', 1380, 1080]], m),
    languages: scaleList([['en-US', 19840, 14620], ['uk-UA', 10240, 7280], ['de-DE', 4820, 3610], ['pl-PL', 3180, 2410], ['en-GB', 2940, 2240]], m),
    screens: scaleList([['1440x900', 11240, 8290], ['1920x1080', 10840, 7940], ['1512x982', 6420, 4810], ['390x844', 5890, 4490], ['2560x1440', 4120, 3080]], m),
  };
}

export function buildDemoRealtime(params: URLSearchParams): RealtimeResponse {
  const s = getDemoStore();
  s.realtimeTick += 1;
  const websiteId = params.get('websiteId') || 'all';
  const now = Date.now();

  if (s.realtimeTick > 1) {
    const idx = s.realtimeTick;
    const site =
      websiteId !== 'all'
        ? (s.websites.find((w) => w.id === websiteId) ?? s.websites[0])
        : idx % 3 === 0
          ? s.websites[1]
          : s.websites[0];
    const isCustom = idx % 3 === 0;
    s.realtimeEvents = [
      {
        id: `rt_live_${now}_${idx}`,
        websiteId: site.id,
        websiteName: site.name,
        eventType: isCustom ? 'custom' : 'pageview',
        eventName: isCustom ? LIVE_CUSTOM_EVENTS[idx % LIVE_CUSTOM_EVENTS.length] : null,
        urlPath: LIVE_PATHS[idx % LIVE_PATHS.length],
        utmSource: LIVE_UTMS[idx % LIVE_UTMS.length],
        utmCampaign: idx % 4 === 0 ? 'launch_2026' : null,
        country: LIVE_COUNTRIES[idx % LIVE_COUNTRIES.length],
        browser: LIVE_BROWSERS[idx % LIVE_BROWSERS.length],
        device: LIVE_DEVICES[idx % LIVE_DEVICES.length],
        createdAt: now - 1_500,
      },
      ...s.realtimeEvents.slice(0, 24),
    ];
  }

  const filtered = websiteId === 'all' ? s.realtimeEvents : s.realtimeEvents.filter((ev) => ev.websiteId === websiteId);
  const baseActive = websiteId === 'all' ? 24 : websiteId === 'demo_saas' ? 17 : 8;
  return { activeVisitors: Math.max(3, baseActive + (((s.realtimeTick * 7) % 7) - 3)), events: filtered };
}

export function buildDemoEvents(params: URLSearchParams): EventsResponse {
  const s = getDemoStore();
  const websiteId = params.get('websiteId') || 'all';
  const m = getMultiplier(params);
  const now = Date.now();

  const customEvents = [
    { name: 'signup_completed', count: Math.max(1, Math.round(418 * m)), visitors: Math.max(1, Math.round(392 * m)) },
    { name: 'demo_opened', count: Math.max(1, Math.round(1840 * m)), visitors: Math.max(1, Math.round(1420 * m)) },
    { name: 'docs_copied', count: Math.max(1, Math.round(920 * m)), visitors: Math.max(1, Math.round(680 * m)) },
    { name: 'api_key_created', count: Math.max(1, Math.round(284 * m)), visitors: Math.max(1, Math.round(241 * m)) },
    { name: 'export_csv', count: Math.max(1, Math.round(196 * m)), visitors: Math.max(1, Math.round(154 * m)) },
  ];
  const recentProps = [
    { id: 'p1', key: 'plan', value: 'pro_monthly', createdAt: now - 120_000 },
    { id: 'p2', key: 'source', value: 'portfolio_demo', createdAt: now - 340_000 },
    { id: 'p3', key: 'theme', value: 'dark', createdAt: now - 590_000 },
    { id: 'p4', key: 'sdk', value: 'mcp-v1', createdAt: now - 920_000 },
    { id: 'p5', key: 'format', value: 'png_2x', createdAt: now - 1_450_000 },
  ];

  return {
    customEvents,
    customEventsPagination: { page: 1, limit: 20, total: customEvents.length, totalPages: 1 },
    recentProps,
    recentPropsPagination: { page: 1, limit: 20, total: recentProps.length, totalPages: 1 },
    goals: websiteId === 'all' ? s.goals : s.goals.filter((g) => g.websiteId === websiteId),
  };
}
