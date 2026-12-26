export * from './numo-types-umami';
import type { RangeKey } from './numo-types-umami';

export type Role = 'owner' | 'editor' | 'viewer';

export interface Identity {
  userId: string;
  orgId: string;
  role: Role;
  email?: string;
}

export interface Website {
  id: string;
  orgId: string;
  ownerId: string;
  name: string;
  domain: string;
  createdAt: number;
}

export interface MetricRow {
  name: string;
  value: number;
}

export interface TimePoint {
  timestamp: number;
  label: string;
  pageviews: number;
  visitors: number;
}

export interface OverviewStats {
  range: RangeKey;
  startAt: number;
  endAt: number;
  pageviews: number;
  visitors: number;
  sessions: number;
  bounceRate: number;
  visitDuration: number;
  online: number;
  pageviewsDelta: number;
  visitorsDelta: number;
  sessionsDelta: number;
  bounceRateDelta: number;
  visitDurationDelta: number;
  series: TimePoint[];
  compareSeries?: TimePoint[];
  topPages: MetricRow[];
  topEntryPages: MetricRow[];
  topExitPages: MetricRow[];
  topTitles: MetricRow[];
  topReferrers: MetricRow[];
  topChannels: MetricRow[];
  topCountries: MetricRow[];
  topRegions: MetricRow[];
  topCities: MetricRow[];
  topLanguages: MetricRow[];
  topDevices: MetricRow[];
  topBrowsers: MetricRow[];
  topOs: MetricRow[];
  topScreens: MetricRow[];
  topUtmCampaigns: MetricRow[];
  topUtmSources: MetricRow[];
  topUtmMediums: MetricRow[];
  topEvents: MetricRow[];
}

export interface RealtimeEvent {
  id: string;
  eventType: 'pageview' | 'custom';
  eventName: string;
  urlPath: string;
  referrerDomain: string;
  country: string;
  device: string;
  browser: string;
  createdAt: number;
}

export interface RealtimeStats {
  online: number;
  views: number;
  visitors: number;
  countries: number;
  series: TimePoint[];
  topPages: MetricRow[];
  topReferrers: MetricRow[];
  topCountries: MetricRow[];
  events: RealtimeEvent[];
}

export interface Goal {
  id: string;
  websiteId: string;
  name: string;
  type: 'url' | 'event';
  matchValue: string;
  conversions: number;
  createdAt: number;
}

export interface Membership {
  orgId: string;
  userId: string;
  email: string;
  displayName: string;
  role: Role;
  createdAt: number;
}

export interface WebsiteAccess {
  websiteId: string;
  userId: string;
  role: Role;
  createdAt: number;
}

export interface APIKey {
  id: string;
  orgId: string;
  userId: string;
  name: string;
  keyPrefix: string;
  lastUsedAt?: number | null;
  createdAt: number;
}

export class NumoApiError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const API_BASE = (
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/v1/numo'
).replace(/\/+$/, '');

let tokenProvider: (() => Promise<string | null>) | null = null;

export function setNumoTokenProvider(fn: (() => Promise<string | null>) | null) {
  tokenProvider = fn;
}

export function getNumoApiBase(): string {
  return API_BASE;
}

export async function numoRequest<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
  } = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...options.headers,
  };
  if (tokenProvider) {
    const token = await tokenProvider();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  let bodyStr: string | undefined;
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    bodyStr = JSON.stringify(options.body);
  }

  const res = await fetch(`${API_BASE}${path.startsWith('/') ? path : `/${path}`}`, {
    method: options.method || 'GET',
    headers,
    body: bodyStr,
  });

  if (res.status === 204) return undefined as T;
  const text = await res.text();
  const parsed = text ? JSON.parse(text) : null;

  if (!res.ok) {
    throw new NumoApiError(
      res.status,
      parsed?.code || 'API_ERROR',
      parsed?.message || `HTTP ${res.status}`,
    );
  }
  return parsed as T;
}
