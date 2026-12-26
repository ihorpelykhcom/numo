import { useCallback, useEffect, useState } from 'react';
import { Filter, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  type AnalyticsFilter,
  buildAnalyticsQS,
  type DateRangeValue,
  numoRequest,
  type OverviewStats,
  type Website,
} from '@/lib/numo-api';
import { MetricTabsCard } from './metric-tabs-card';
import { OverviewChartCard, OverviewKpiGrid } from './overview-chart-card';

export function OverviewView({ website, dateRange }: { website: Website; dateRange: DateRangeValue }) {
  const [data, setData] = useState<OverviewStats | null>(null);
  const [filter, setFilter] = useState<AnalyticsFilter>({});
  const [chartMetric, setChartMetric] = useState<'pageviews' | 'visitors'>('pageviews');
  const [loading, setLoading] = useState(true);
  const [sendingDemo, setSendingDemo] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = buildAnalyticsQS(website.id, dateRange, filter);
      const res = await numoRequest<OverviewStats>(`/analytics/overview?${qs}`);
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [website.id, dateRange, filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const setFilterField = (key: keyof AnalyticsFilter, value: string) =>
    setFilter((prev) => ({ ...prev, [key]: value }));

  const removeFilter = (key: keyof AnalyticsFilter) =>
    setFilter((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });

  const activeFilters = Object.entries(filter).filter(([, v]) => Boolean(v)) as Array<
    [keyof AnalyticsFilter, string]
  >;

  const sendTestHit = async () => {
    setSendingDemo(true);
    try {
      const paths = ['/', '/pricing', '/portfolio', '/contacts', '/blog'];
      const refs = ['https://google.com', 'https://t.me/ihorpelykh_official', ''];
      await numoRequest('/collect', {
        method: 'POST',
        body: {
          websiteId: website.id,
          eventType: 'pageview',
          urlPath: paths[Math.floor(Math.random() * paths.length)],
          referrer: refs[Math.floor(Math.random() * refs.length)],
          pageTitle: website.name,
          screen: `${window.screen.width}x${window.screen.height}`,
          language: navigator.language,
        },
      });
      await load();
    } finally {
      setSendingDemo(false);
    }
  };

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ['Date', 'Pageviews', 'Visitors'],
      ...data.series.map((p) => [p.label, String(p.pageviews), String(p.visitors)]),
    ];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `numo-${website.domain}-${dateRange.range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading && !data) {
    return (
      <div className="flex flex-col gap-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }
  if (!data) return null;

  return (
    <div className="flex w-full flex-col gap-5">
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border/70 bg-muted/30 px-3.5 py-2.5 text-xs">
          <span className="flex items-center gap-1.5 font-medium text-muted-foreground">
            <Filter className="size-3.5" /> Фільтри:
          </span>
          {activeFilters.map(([k, v]) => (
            <Badge key={k} variant="secondary" className="gap-1.5 rounded-lg py-1 pl-2.5 pr-1.5 text-xs">
              <span className="text-muted-foreground">{k}:</span>
              <span className="font-medium">{v}</span>
              <button
                type="button"
                aria-label={`Прибрати фільтр ${k}`}
                onClick={() => removeFilter(k)}
                className="rounded p-0.5 hover:bg-background/60"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
          <Button type="button" variant="ghost" size="sm" onClick={() => setFilter({})} className="ml-auto h-7 rounded-lg text-xs">
            Скинути всі
          </Button>
        </div>
      )}

      <OverviewKpiGrid data={data} />

      <OverviewChartCard
        data={data}
        compare={Boolean(dateRange.compare)}
        chartMetric={chartMetric}
        onMetricChange={setChartMetric}
        sendingDemo={sendingDemo}
        onSendTestHit={() => void sendTestHit()}
        onExportCsv={exportCsv}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <MetricTabsCard
          websiteId={website.id}
          dateRange={dateRange}
          filter={filter}
          onPickFilter={setFilterField}
          tabs={[
            { id: 'pages', label: 'Сторінки', dimension: 'pages', filterKey: 'path', items: data.topPages },
            { id: 'entry', label: 'Вхідні', dimension: 'entry', filterKey: 'path', items: data.topEntryPages },
            { id: 'exit', label: 'Вихідні', dimension: 'exit', filterKey: 'path', items: data.topExitPages },
            { id: 'titles', label: 'Заголовки', dimension: 'titles', items: data.topTitles },
          ]}
        />
        <MetricTabsCard
          websiteId={website.id}
          dateRange={dateRange}
          filter={filter}
          onPickFilter={setFilterField}
          tabs={[
            { id: 'referrers', label: 'Реферери', dimension: 'referrers', filterKey: 'referrer', items: data.topReferrers },
            { id: 'channels', label: 'Канали', dimension: 'channels', items: data.topChannels },
            { id: 'utmSource', label: 'UTM Source', dimension: 'utmSource', filterKey: 'utmSource', items: data.topUtmSources },
            { id: 'utmCampaign', label: 'Кампанії', dimension: 'utmCampaign', filterKey: 'utmCampaign', items: data.topUtmCampaigns },
          ]}
        />
        <MetricTabsCard
          websiteId={website.id}
          dateRange={dateRange}
          filter={filter}
          onPickFilter={setFilterField}
          tabs={[
            { id: 'browsers', label: 'Браузери', dimension: 'browsers', filterKey: 'browser', items: data.topBrowsers },
            { id: 'os', label: 'ОС', dimension: 'os', filterKey: 'os', items: data.topOs },
            { id: 'devices', label: 'Пристрої', dimension: 'devices', filterKey: 'device', items: data.topDevices },
            { id: 'screens', label: 'Екрани', dimension: 'screens', filterKey: 'screen', items: data.topScreens },
          ]}
        />
        <MetricTabsCard
          websiteId={website.id}
          dateRange={dateRange}
          filter={filter}
          onPickFilter={setFilterField}
          tabs={[
            { id: 'countries', label: 'Країни', dimension: 'countries', filterKey: 'country', items: data.topCountries },
            { id: 'regions', label: 'Регіони', dimension: 'regions', filterKey: 'region', items: data.topRegions },
            { id: 'cities', label: 'Міста', dimension: 'cities', filterKey: 'city', items: data.topCities },
            { id: 'languages', label: 'Мови', dimension: 'languages', filterKey: 'language', items: data.topLanguages },
            { id: 'events', label: 'Події', dimension: 'events', filterKey: 'event', items: data.topEvents },
          ]}
        />
      </div>
    </div>
  );
}
