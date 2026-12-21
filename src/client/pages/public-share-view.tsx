import { Activity } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import { Badge } from '@/components/ui/badge';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { apiFetch, type DateRangeKey, type OverviewResponse, type TrafficResponse } from '@/lib/api';
import { usePreferences } from '@/lib/preferences';

const RANGE_OPTIONS: DateRangeKey[] = ['24h', '7d', '30d', '90d'];

export function PublicShareView({ slug }: { slug: string }) {
  const { lang, t } = usePreferences();
  const uk = lang === 'uk';
  const [range, setRange] = useState<DateRangeKey>('30d');
  const [data, setData] = useState<{
    website: { id: string; name: string; domain: string };
    overview: OverviewResponse;
    traffic: TrafficResponse;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const chartConfig = useMemo<ChartConfig>(
    () => ({
      pageviews: { label: t.totalPageviews, color: 'var(--chart-1)' },
      visitors: { label: t.uniqueVisitors, color: 'var(--chart-2)' },
    }),
    [t.totalPageviews, t.uniqueVisitors],
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    apiFetch<{
      website: { id: string; name: string; domain: string };
      overview: OverviewResponse;
      traffic: TrafficResponse;
    }>(`/v1/share/${encodeURIComponent(slug)}?range=${range}`)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, range]);

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="text-base">
              {uk ? 'Посилання не знайдено' : 'Share link not found'}
            </CardTitle>
            <CardDescription>
              {uk
                ? 'Публічний доступ до цього сайту вимкнено або невірний.'
                : 'Public access for this website is disabled or the link is invalid.'}
            </CardDescription>
          </CardHeader>
        </Card>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="flex min-h-screen items-center justify-center p-4 text-xs text-muted-foreground">
        {uk ? 'Завантаження публічної статистики...' : 'Loading public analytics...'}
      </main>
    );
  }

  const topPages = data.traffic.pages.slice(0, 10);
  const topReferrers = data.traffic.referrers.slice(0, 10);

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-4 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
        <div className="flex items-center gap-2">
          <Activity className="size-4 text-primary" />
          <span className="font-semibold">{data.website.name}</span>
          <Badge variant="outline" className="font-mono text-xs">
            {data.website.domain}
          </Badge>
        </div>
        <div className="flex items-center rounded-lg border border-border/80 bg-background p-0.5">
          {RANGE_OPTIONS.map((key) => (
            <Button
              key={key}
              size="xs"
              variant={range === key ? 'secondary' : 'ghost'}
              onClick={() => setRange(key)}
              className="text-xs"
            >
              {key}
            </Button>
          ))}
        </div>
      </div>

      <div
        className={`grid grid-cols-2 gap-3 transition-opacity sm:grid-cols-4 ${loading ? 'opacity-60' : 'opacity-100'}`}
      >
        <Card>
          <CardHeader className="p-4">
            <CardDescription className="text-xs">{t.totalPageviews}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{data.overview.kpis.pageviews}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="p-4">
            <CardDescription className="text-xs">{t.uniqueVisitors}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{data.overview.kpis.visitors}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="p-4">
            <CardDescription className="text-xs">{uk ? 'Візити' : 'Visits'}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{data.overview.kpis.visits}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="p-4">
            <CardDescription className="text-xs">{t.bounceRate}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{data.overview.kpis.bounceRate}%</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card className={`border-border/60 bg-card shadow-xs transition-opacity ${loading ? 'opacity-60' : 'opacity-100'}`}>
        <CardHeader className="border-b border-border/60 p-4">
          <CardTitle className="text-sm font-semibold">{t.trafficTrend}</CardTitle>
          <CardDescription className="text-xs">{t.trafficTrendSub}</CardDescription>
        </CardHeader>
        <CardContent className="p-4">
          {data.overview.series.length === 0 ? (
            <div className="flex h-[240px] items-center justify-center text-xs text-muted-foreground">
              {t.noTraffic}
            </div>
          ) : (
            <ChartContainer config={chartConfig} className="h-[240px] w-full">
              <AreaChart data={data.overview.series}>
                <defs>
                  <linearGradient id="shareFillPageviews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-pageviews)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--color-pageviews)" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="shareFillVisitors" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#shareFillVisitors)"
                  stroke="var(--color-visitors)"
                  strokeWidth={1.75}
                />
                <Area
                  dataKey="pageviews"
                  type="monotone"
                  fill="url(#shareFillPageviews)"
                  stroke="var(--color-pageviews)"
                  strokeWidth={2}
                />
                <ChartLegend content={<ChartLegendContent />} />
              </AreaChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <div className={`grid grid-cols-1 gap-4 transition-opacity md:grid-cols-2 ${loading ? 'opacity-60' : 'opacity-100'}`}>
        <Card className="overflow-hidden border-border/60 bg-card">
          <CardHeader className="border-b border-border/60 p-4">
            <CardTitle className="text-sm font-semibold">{t.topPages}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{uk ? 'Шлях' : 'Path'}</TableHead>
                  <TableHead className="text-right">{t.totalPageviews}</TableHead>
                  <TableHead className="text-right">{t.uniqueVisitors}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topPages.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="py-6 text-center text-xs text-muted-foreground">
                      {t.noTraffic}
                    </TableCell>
                  </TableRow>
                ) : (
                  topPages.map((item) => (
                    <TableRow key={item.value}>
                      <TableCell className="max-w-[220px] truncate font-mono text-xs">{item.value}</TableCell>
                      <TableCell className="text-right text-xs tabular-nums">{item.count}</TableCell>
                      <TableCell className="text-right text-xs tabular-nums text-muted-foreground">
                        {item.visitors}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-border/60 bg-card">
          <CardHeader className="border-b border-border/60 p-4">
            <CardTitle className="text-sm font-semibold">{t.referrers}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{uk ? 'Джерело' : 'Source'}</TableHead>
                  <TableHead className="text-right">{t.totalPageviews}</TableHead>
                  <TableHead className="text-right">{t.uniqueVisitors}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topReferrers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="py-6 text-center text-xs text-muted-foreground">
                      {t.noTraffic}
                    </TableCell>
                  </TableRow>
                ) : (
                  topReferrers.map((item) => (
                    <TableRow key={item.value}>
                      <TableCell className="max-w-[220px] truncate font-mono text-xs">{item.value}</TableCell>
                      <TableCell className="text-right text-xs tabular-nums">{item.count}</TableCell>
                      <TableCell className="text-right text-xs tabular-nums text-muted-foreground">
                        {item.visitors}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
