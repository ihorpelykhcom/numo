import type { ApiKeyItem, GoalItem, LinkItem, WebsiteItem } from './api';
import {
  buildDemoAudience,
  buildDemoEvents,
  buildDemoOverview,
  buildDemoRealtime,
  buildDemoTraffic,
} from './demo-analytics';
import { getDemoStore } from './demo-seed';

export async function handleDemoApiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const s = getDemoStore();
  const method = (init?.method || 'GET').toUpperCase();
  const url = new URL(path, 'https://numo.ihorpelykh.com');
  const pathname = url.pathname;
  const params = url.searchParams;
  const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, string>) : {};

  await new Promise((r) => setTimeout(r, 90));

  if (pathname === '/v1/websites' && method === 'GET') return { websites: [...s.websites] } as T;
  if (pathname === '/v1/websites' && method === 'POST') {
    const created: WebsiteItem = {
      id: `demo_site_${Date.now()}`,
      name: body.name || 'New Demo Site',
      domain: body.domain || 'example.com',
      shareSlug: null,
      createdAt: Date.now(),
    };
    s.websites = [created, ...s.websites];
    return { website: created } as T;
  }

  const websiteShareMatch = pathname.match(/^\/v1\/websites\/([^/]+)\/share$/);
  if (websiteShareMatch && method === 'POST') {
    const id = websiteShareMatch[1];
    s.websites = s.websites.map((w) =>
      w.id === id ? { ...w, shareSlug: w.shareSlug ? null : `demo-${w.id.slice(-4)}` } : w,
    );
    return { ok: true } as T;
  }

  const websiteDelMatch = pathname.match(/^\/v1\/websites\/([^/]+)$/);
  if (websiteDelMatch && method === 'DELETE') {
    s.websites = s.websites.filter((w) => w.id !== websiteDelMatch[1]);
    return { ok: true } as T;
  }

  if (pathname === '/v1/analytics/overview') return buildDemoOverview(params) as T;
  if (pathname === '/v1/analytics/traffic') return buildDemoTraffic(params) as T;
  if (pathname === '/v1/analytics/audience') return buildDemoAudience(params) as T;
  if (pathname === '/v1/analytics/realtime') return buildDemoRealtime(params) as T;
  if (pathname === '/v1/analytics/events') return buildDemoEvents(params) as T;

  if (pathname === '/v1/goals' && method === 'POST') {
    const created: GoalItem = {
      id: `goal_${Date.now()}`,
      websiteId: body.websiteId || s.websites[0]?.id || 'demo_saas',
      name: body.name || 'Custom Goal',
      type: (body.type as 'url' | 'event') || 'event',
      matchValue: body.matchValue || 'custom_event',
      createdAt: Date.now(),
      conversions: 42,
      visitors: 38,
    };
    s.goals = [created, ...s.goals];
    return { goal: created } as T;
  }
  const goalDelMatch = pathname.match(/^\/v1\/goals\/([^/]+)$/);
  if (goalDelMatch && method === 'DELETE') {
    s.goals = s.goals.filter((g) => g.id !== goalDelMatch[1]);
    return { ok: true } as T;
  }

  if (pathname === '/v1/links' && method === 'GET') return { links: [...s.links] } as T;
  if (pathname === '/v1/links' && method === 'POST') {
    const created: LinkItem = {
      id: `lnk_${Date.now()}`,
      slug: body.slug || `demo-${Math.floor(Math.random() * 900 + 100)}`,
      targetUrl: body.targetUrl || 'https://numo.ihorpelykh.com/demo',
      title: body.title || 'Demo Short Link',
      clicks: 1,
      createdAt: Date.now(),
    };
    s.links = [created, ...s.links];
    return { link: created } as T;
  }
  const linkDelMatch = pathname.match(/^\/v1\/links\/([^/]+)$/);
  if (linkDelMatch && method === 'DELETE') {
    s.links = s.links.filter((l) => l.id !== linkDelMatch[1]);
    return { ok: true } as T;
  }

  if (pathname === '/v1/api-keys' && method === 'GET') return { apiKeys: [...s.apiKeys] } as T;
  if (pathname === '/v1/api-keys' && method === 'POST') {
    const rawKey = `numo_demo_${Math.random().toString(36).slice(2, 18)}`;
    const created: ApiKeyItem = {
      id: `key_${Date.now()}`,
      name: body.name || 'Demo API Key',
      keyPrefix: rawKey.slice(0, 14),
      lastUsedAt: null,
      createdAt: Date.now(),
    };
    s.apiKeys = [created, ...s.apiKeys];
    return { rawKey, apiKey: created } as T;
  }
  const keyDelMatch = pathname.match(/^\/v1\/api-keys\/([^/]+)$/);
  if (keyDelMatch && method === 'DELETE') {
    s.apiKeys = s.apiKeys.filter((k) => k.id !== keyDelMatch[1]);
    return { ok: true } as T;
  }

  return { ok: true } as T;
}
