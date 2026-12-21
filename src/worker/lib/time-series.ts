export type DateRangeKey = '24h' | '7d' | '30d' | '90d';

export interface SeriesBucketRow {
  bucket: string;
  pageviews: number;
  visitors: number;
}

export interface SeriesPoint {
  date: string;
  pageviews: number;
  visitors: number;
}

export function computeDeltaPercent(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

export function formatUtcDayBucket(tsMs: number): string {
  return new Date(tsMs).toISOString().slice(0, 10);
}

export function formatUtcHourBucket(tsMs: number): string {
  const iso = new Date(tsMs).toISOString();
  return `${iso.slice(0, 10)} ${iso.slice(11, 13)}:00`;
}

export function zeroFillSeries(
  range: DateRangeKey,
  rows: SeriesBucketRow[],
  startMs: number,
  endMs: number,
): SeriesPoint[] {
  const map = new Map<string, { pageviews: number; visitors: number }>();
  for (const row of rows) {
    map.set(row.bucket, {
      pageviews: Number(row.pageviews) || 0,
      visitors: Number(row.visitors) || 0,
    });
  }

  const result: SeriesPoint[] = [];
  if (range === '24h') {
    const startHour = new Date(startMs);
    startHour.setUTCMinutes(0, 0, 0);
    const endHour = new Date(endMs);
    endHour.setUTCMinutes(0, 0, 0);
    const stepMs = 60 * 60 * 1000;
    for (let ts = startHour.getTime(); ts <= endHour.getTime(); ts += stepMs) {
      const key = formatUtcHourBucket(ts);
      const hit = map.get(key);
      result.push({
        date: key,
        pageviews: hit?.pageviews ?? 0,
        visitors: hit?.visitors ?? 0,
      });
    }
  } else {
    const startDay = new Date(startMs);
    startDay.setUTCHours(0, 0, 0, 0);
    const endDay = new Date(endMs);
    endDay.setUTCHours(0, 0, 0, 0);
    const stepMs = 24 * 60 * 60 * 1000;
    for (let ts = startDay.getTime(); ts <= endDay.getTime(); ts += stepMs) {
      const key = formatUtcDayBucket(ts);
      const hit = map.get(key);
      result.push({
        date: key,
        pageviews: hit?.pageviews ?? 0,
        visitors: hit?.visitors ?? 0,
      });
    }
  }

  return result;
}
