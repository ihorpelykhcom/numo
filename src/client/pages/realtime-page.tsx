import { AlertCircle, Radio, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { apiFetch, type RealtimeResponse } from '@/lib/api';
import { usePreferences } from '@/lib/preferences';

export function RealtimePage({ websiteId }: { websiteId: string | 'all' }) {
  const { lang } = usePreferences();
  const uk = lang === 'uk';
  const [data, setData] = useState<RealtimeResponse | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const load = useCallback(
    (manual = false) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      if (manual) setRefreshing(true);

      apiFetch<RealtimeResponse>(`/v1/analytics/realtime?websiteId=${encodeURIComponent(websiteId)}`)
        .then((res) => {
          setData(res);
          setError(null);
        })
        .catch((err) => {
          const message =
            err instanceof Error && err.message
              ? err.message
              : uk
                ? 'Не вдалося оновити realtime-дані.'
                : 'Failed to refresh realtime data.';
          setError(message);
        })
        .finally(() => {
          inFlightRef.current = false;
          setInitialLoading(false);
          if (manual) setRefreshing(false);
        });
    },
    [websiteId, uk],
  );

  useEffect(() => {
    setInitialLoading(true);
    load(false);

    const timer = setInterval(() => {
      if (!document.hidden) {
        load(false);
      }
    }, 5000);

    const handleVisibility = () => {
      if (!document.hidden) {
        load(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [load]);

  const uniquePages = useMemo(() => {
    if (!data) return 0;
    return new Set(data.events.map((e) => e.urlPath)).size;
  }, [data]);

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <PageHeader
        title="Realtime"
        description={
          uk
            ? 'Активні відвідувачі за останні 5 хвилин та живий потік подій (оновлення кожні 5 сек).'
            : 'Active visitors in the last 5 minutes and live event stream (refreshes every 5s).'
        }
        icon={<Radio className="size-5 text-primary" />}
      >
        <Button
          size="sm"
          variant="outline"
          onClick={() => load(true)}
          disabled={initialLoading || refreshing}
        >
          <RefreshCw className={`size-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          {uk ? 'Оновити' : 'Refresh'}
        </Button>
      </PageHeader>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button size="xs" variant="outline" onClick={() => load(true)}>
            {uk ? 'Спробувати знову' : 'Retry'}
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-border/60 bg-card">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">
              {uk ? 'Активні відвідувачі (5 хв)' : 'Active Visitors (5m)'}
            </CardDescription>
            <CardTitle className="text-3xl font-bold tabular-nums text-emerald-500 dark:text-emerald-400">
              {data ? data.activeVisitors : 0}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-border/60 bg-card">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">
              {uk ? 'Події у потоці (5 хв)' : 'Recent Events (5m)'}
            </CardDescription>
            <CardTitle className="text-3xl font-bold tabular-nums">
              {data ? data.events.length : 0}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-border/60 bg-card">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">
              {uk ? 'Активні сторінки (5 хв)' : 'Active Pages (5m)'}
            </CardDescription>
            <CardTitle className="text-3xl font-bold tabular-nums">{uniquePages}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card className="overflow-hidden border-border/60 bg-card">
        <CardContent className="max-h-[460px] overflow-y-auto p-0">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-card">
              <TableRow>
                <TableHead>{uk ? 'Час' : 'Time'}</TableHead>
                <TableHead>{uk ? 'Сайт' : 'Website'}</TableHead>
                <TableHead>{uk ? 'Подія / Шлях' : 'Event / Path'}</TableHead>
                <TableHead>UTM</TableHead>
                <TableHead>{uk ? 'Відвідувач' : 'Visitor'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!data || data.events.length === 0 ? (
                <EmptyState
                  isTableRow
                  colSpan={5}
                  icon={<Radio className="size-5" />}
                  title={uk ? 'Немає активних відвідувачів' : 'No active visitors'}
                  description={
                    uk
                      ? 'Події зʼявляться тут автоматично, щойно хтось відкриє один із ваших сайтів.'
                      : 'Events will appear here automatically as soon as someone visits your sites.'
                  }
                />
              ) : (
                data.events.map((ev) => (
                  <TableRow key={ev.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {new Date(ev.createdAt).toLocaleTimeString()}
                    </TableCell>
                    <TableCell className="text-xs font-medium">{ev.websiteName}</TableCell>
                    <TableCell className="text-xs">
                      <div className="flex items-center gap-2">
                        <Badge variant={ev.eventType === 'custom' ? 'default' : 'secondary'}>
                          {ev.eventType === 'custom' ? ev.eventName : 'pageview'}
                        </Badge>
                        <span className="font-mono">{ev.urlPath}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs">
                      {ev.utmSource || ev.utmCampaign ? (
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {[ev.utmSource, ev.utmCampaign].filter(Boolean).join(' / ')}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {[ev.country, ev.browser, ev.device].filter(Boolean).join(' · ') || '—'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
