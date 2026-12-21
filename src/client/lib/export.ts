export interface OverviewExportPayload {
  range: string;
  exportedAt?: string;
  kpis: {
    pageviews: number;
    visitors: number;
    visits: number;
    bounces: number;
    bounceRate: number;
    avgDurationSec: number;
    deltas?: {
      pageviews: number;
      visitors: number;
      visits: number;
      bounceRate: number;
      avgDurationSec: number;
    };
  };
  series: Array<{ date: string; pageviews: number; visitors: number }>;
}

export function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function overviewToCsv(overview: OverviewExportPayload): string {
  const lines: string[] = [];
  lines.push(['date', 'pageviews', 'visitors'].join(','));
  for (const point of overview.series) {
    lines.push(
      [
        escapeCsvCell(point.date),
        escapeCsvCell(point.pageviews),
        escapeCsvCell(point.visitors),
      ].join(','),
    );
  }
  lines.push('');
  lines.push(['metric', 'value'].join(','));
  lines.push(['range', escapeCsvCell(overview.range)].join(','));
  lines.push(['pageviews', escapeCsvCell(overview.kpis.pageviews)].join(','));
  lines.push(['visitors', escapeCsvCell(overview.kpis.visitors)].join(','));
  lines.push(['visits', escapeCsvCell(overview.kpis.visits)].join(','));
  lines.push(['bounces', escapeCsvCell(overview.kpis.bounces)].join(','));
  lines.push(['bounce_rate_pct', escapeCsvCell(overview.kpis.bounceRate)].join(','));
  lines.push(['avg_duration_sec', escapeCsvCell(overview.kpis.avgDurationSec)].join(','));
  return lines.join('\n');
}

export function overviewToJson(overview: OverviewExportPayload): string {
  return JSON.stringify(
    {
      ...overview,
      exportedAt: overview.exportedAt ?? new Date().toISOString(),
    },
    null,
    2,
  );
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
