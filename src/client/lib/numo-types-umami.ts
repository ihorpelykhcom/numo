export type RangeKey =
  | 'today'
  | '24h'
  | 'this-week'
  | '7d'
  | 'this-month'
  | '30d'
  | '90d'
  | 'this-year'
  | '12m'
  | 'all'
  | 'custom';

export interface DateRangeValue {
  range: RangeKey;
  startAt?: number;
  endAt?: number;
  compare?: boolean;
}

export interface AnalyticsFilter {
  path?: string;
  referrer?: string;
  country?: string;
  region?: string;
  city?: string;
  browser?: string;
  os?: string;
  device?: string;
  language?: string;
  screen?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  event?: string;
}

export interface SessionItem {
  id: string;
  visitorHash: string;
  country: string;
  region: string;
  city: string;
  browser: string;
  os: string;
  device: string;
  screen: string;
  language: string;
  views: number;
  events: number;
  createdAt: number;
  lastSeenAt: number;
}

export interface SessionActivity {
  id: string;
  eventType: 'pageview' | 'custom';
  eventName: string;
  urlPath: string;
  pageTitle: string;
  referrerDomain: string;
  props?: Record<string, unknown>;
  createdAt: number;
}

export interface SessionDetail {
  session: SessionItem;
  properties: Record<string, string>;
  activity: SessionActivity[];
}

export interface WeeklyCell {
  day: number;
  hour: number;
  count: number;
}

export interface SavedReport {
  id: string;
  websiteId: string;
  userId: string;
  type: 'funnel' | 'retention' | 'utm' | 'journey' | 'attribution' | 'revenue';
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
}

export interface FunnelStepResult {
  type: 'url' | 'event';
  value: string;
  visitors: number;
  dropOff: number;
  rate: number;
}

export interface RetentionRow {
  cohortDate: string;
  visitors: number;
  days: number[];
}

export interface JourneyRow {
  steps: string[];
  visitors: number;
}

export interface AttributionRow {
  source: string;
  conversions: number;
  share: number;
}

export interface RevenueSummary {
  total: number;
  count: number;
  average: number;
  currency: string;
  series: Array<{ label: string; total: number }>;
  byEvent: Array<{ name: string; total: number; count: number }>;
}

export function buildAnalyticsQS(
  websiteId: string,
  dr: DateRangeValue,
  filter?: AnalyticsFilter,
  extra?: Record<string, string>,
): string {
  const p = new URLSearchParams({ websiteId, range: dr.range });
  if (dr.startAt && dr.endAt) {
    p.set('startAt', String(dr.startAt));
    p.set('endAt', String(dr.endAt));
  }
  if (dr.compare) p.set('compare', '1');
  if (filter) {
    for (const [k, v] of Object.entries(filter)) {
      if (v) p.set(k, v);
    }
  }
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      if (v) p.set(k, v);
    }
  }
  return p.toString();
}
