import { AlertCircle, Download, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import { MetricBarList } from '@/components/metric-bar-list';
import { OverviewKpiCards } from '@/components/overview-kpi-cards';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Skeleton } from '@/components/ui/skeleton';
import {
  type ActiveFilters,
  apiFetch,
  type AudienceResponse,
  buildAnalyticsQuery,
  type DateRangeKey,
  type OverviewResponse,
  type TrafficResponse,
} from '@/lib/api';
import { downloadTextFile, overviewToCsv, overviewToJson } from '@/lib/export';
import { usePreferences } from '@/lib/preferences';

interface OverviewPageProps {
  websiteId: string | 'all';
  range: DateRangeKey;
  onRangeChange: (r: DateRangeKey) => void;
  filters: ActiveFilters;
  onToggleFilter: (key: keyof ActiveFilters, value: string) => void;
}

export function OverviewPage({
  websiteId,
  range,
  onRangeChange,
  filters,
  onToggleFilter,
}: OverviewPageProps) {
  const { lang, t } = usePreferences();
  const uk = lang === 'uk';
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [traffic, setTraffic] = useState<TrafficResponse | null>(null);
  const [audience, setAudience] = useState<AudienceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const chartConfig = useMemo<ChartConfig>(
    () => ({
      pageviews: { label: t.totalPageviews, color: 'var(--chart-1)' },
      visitors: { label: t.uniqueVisitors, color: 'var(--chart-2)' },
    }),
    [t.totalPageviews, t.uniqueVisitors],
  );

  const handleRetry = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  const handleExportCsv = useCallback(() => {
    if (!overview) return;
    const filename = `numo-overview-${websiteId}-${range}.csv`;
    downloadTextFile(filename, overviewToCsv(overview), 'text/csv;charset=utf-8;');
  }, [overview, websiteId, range]);

  const handleExportJson = useCallback(() => {
    if (!overview) return;
    const filename = `numo-overview-${websiteId}-${range}.json`;
    downloadTextFile(filename, overviewToJson(overview), 'application/json;charset=utf-8;');
  }, [overview, websiteId, range]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    const qs = buildAnalyticsQuery(websiteId, range, filters);
    Promise.all([
      apiFetch<OverviewResponse>(`/v1/analytics/overview?${qs}`),
      apiFetch<TrafficResponse>(`/v1/analytics/traffic?${qs}`),
      apiFetch<AudienceResponse>(`/v1/analytics/audience?${qs}`),
    ])
      .then(([ov, tr, au]) => {
        if (cancelled) return;
        setOverview(ov);
        setTraffic(tr);
        setAudience(au);
      })
      .catch((err) => {
        if (cancelled) return;
        const message =
          err instanceof Error && err.message
            ? err.message
            : uk
              ? 'Не вдалося завантажити аналітику.'
              : 'Failed to load analytics data.';
        setError(message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [websiteId, range, filters, reloadKey, uk]);

  const kpis = overview?.kpis;

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button size="xs" variant="outline" onClick={handleRetry} className="gap-1.5">
            <RefreshCw className="size-3" />
            {uk ? 'Спробувати знову' : 'Retry'}
          </Button>
        </div>
      )}

      <OverviewKpiCards kpis={kpis} loading={loading} />

      {/* Main Area Chart */}
      <Card className="border-border/60 bg-card shadow-xs">
        <CardHeader className="flex flex-col gap-2 border-b border-border/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">{t.trafficTrend}</CardTitle>
            <CardDescription className="text-xs">{t.trafficTrendSub}</CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1">
              <Button
                size="xs"
                variant="outline"
                onClick={handleExportCsv}
                disabled={loading || !overview}
                className="gap-1 text-xs"
                title={uk ? 'Експорт у CSV' : 'Export CSV'}
              >
                <Download className="size-3" />
                CSV
              </Button>
              <Button
                size="xs"
                variant="outline"
                onClick={handleExportJson}
                disabled={loading || !overview}
                className="gap-1 text-xs"
                title={uk ? 'Експорт у JSON' : 'Export JSON'}
              >
                <Download className="size-3" />
                JSON
              </Button>
            </div>
            <div className="flex items-center rounded-lg border border-border/80 bg-background p-0.5">
              {(['90d', '30d', '7d', '24h'] as DateRangeKey[]).map((key) => (
                <Button
                  key={key}
                  size="xs"
                  variant={range === key ? 'secondary' : 'ghost'}
                  onClick={() => onRangeChange(key)}
                  disabled={loading && range === key}
                  className="text-xs"
                >
                  {key === '90d'
                    ? t.range90d
                    : key === '30d'
                      ? t.range30d
                      : key === '7d'
                        ? t.range7d
                        : t.range24h}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          {loading ? (
            <Skeleton className="h-[240px] w-full rounded-lg" />
          ) : !overview || overview.series.length === 0 ? (
            <div className="flex h-[240px] items-center justify-center text-xs text-muted-foreground">
              {t.noTraffic}
            </div>
          ) : (
            <ChartContainer config={chartConfig} className="h-[240px] w-full">
              <AreaChart data={overview.series}>
                <defs>
                  <linearGradient id="fillPageviews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-pageviews)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--color-pageviews)" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="fillVisitors" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-visitors)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--color-visitors)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={28}
                />
                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                <Area
                  dataKey="visitors"
                  type="monotone"
                  fill="url(#fillVisitors)"
                  stroke="var(--color-visitors)"
                  strokeWidth={1.75}
                />
                <Area
                  dataKey="pageviews"
                  type="monotone"
                  fill="url(#fillPageviews)"
                  stroke="var(--color-pageviews)"
                  strokeWidth={2}
                />
                <ChartLegend content={<ChartLegendContent />} />
              </AreaChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      {/* Bottom Breakdown Grid */}
      <div
        className={`grid grid-cols-1 gap-4 transition-opacity md:grid-cols-2 ${loading ? 'opacity-60' : 'opacity-100'}`}
      >
        <MetricBarList
          title={t.topPages}
          items={traffic?.pages.slice(0, 8) || []}
          activeValue={filters.urlPath}
          onSelect={(v) => onToggleFilter('urlPath', v)}
        />
        <MetricBarList
          title={t.referrers}
          items={traffic?.referrers.slice(0, 8) || []}
          activeValue={filters.referrerDomain}
          onSelect={(v) => onToggleFilter('referrerDomain', v)}
        />
        <MetricBarList
          title={t.utmCampaigns}
          items={traffic?.utmCampaigns.slice(0, 8) || []}
          emptyText={t.noUtm}
          activeValue={filters.utmCampaign}
          onSelect={(v) => onToggleFilter('utmCampaign', v)}
        />
        <MetricBarList
          title={t.countries}
          items={audience?.countries.slice(0, 8) || []}
          activeValue={filters.country}
          onSelect={(v) => onToggleFilter('country', v)}
        />
      </div>
    </div>
  );
}
