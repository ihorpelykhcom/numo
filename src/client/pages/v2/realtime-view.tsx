import { useCallback, useEffect, useState } from 'react';
import { Activity, Eye, Globe, Radio, RefreshCw, Users, Zap } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { numoRequest, type MetricRow, type RealtimeStats, type Website } from '@/lib/numo-api';

function LiveMetricCard({ title, items }: { title: string; items: MetricRow[] }) {
  const total = items.reduce((s, r) => s + r.value, 0) || 1;
  return (
    <Card className="rounded-2xl border-border/70 shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-1.5">
        {items.length === 0 ? (
          <p className="py-5 text-center text-xs text-muted-foreground">Немає даних</p>
        ) : (
          items.map((row) => (
            <div key={row.name} className="relative flex items-center justify-between gap-2 overflow-hidden rounded-lg px-2.5 py-1.5 text-xs">
              <div
                className="pointer-events-none absolute inset-y-0 left-0 rounded-lg bg-foreground/[0.06]"
                style={{ width: `${Math.max(4, Math.round((row.value / total) * 100))}%` }}
              />
              <span className="relative truncate font-medium">{row.name}</span>
              <span className="relative shrink-0 font-semibold tabular-nums">{row.value}</span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function RealtimeView({ website }: { website: Website }) {
  const [data, setData] = useState<RealtimeStats | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await numoRequest<RealtimeStats>(
        `/analytics/realtime?websiteId=${encodeURIComponent(website.id)}`,
      );
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [website.id]);

  useEffect(() => {
    void load();
    const t = window.setInterval(() => void load(), 5000);
    return () => window.clearInterval(t);
  }, [load]);

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Онлайн зараз', value: data?.online ?? 0, icon: Radio, accent: true },
          { label: 'Перегляди (30 хв)', value: data?.views ?? 0, icon: Eye },
          { label: 'Відвідувачі (30 хв)', value: data?.visitors ?? 0, icon: Users },
          { label: 'Країн (30 хв)', value: data?.countries ?? 0, icon: Globe },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="rounded-2xl border-border/70 shadow-none">
              <CardContent className="flex flex-col gap-2 p-4">
                <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Icon className={`size-3.5 ${kpi.accent ? 'text-emerald-500' : ''}`} />
                  {kpi.label}
                </span>
                <div className="text-2xl font-semibold tabular-nums">{kpi.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="rounded-2xl border-border/70 shadow-none">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Activity className="size-4 text-emerald-500" />
            Активність за останні 30 хвилин
          </CardTitle>
          <Button type="button" variant="outline" size="sm" onClick={() => void load()} className="h-8 gap-1.5 rounded-xl text-xs">
            <RefreshCw className="size-3.5" /> Оновити
          </Button>
        </CardHeader>
        <CardContent className="h-44 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.series || []} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} interval={4} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--popover)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="pageviews" name="Події" fill="var(--foreground)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <LiveMetricCard title="Сторінки (30 хв)" items={data?.topPages || []} />
        <LiveMetricCard title="Джерела (30 хв)" items={data?.topReferrers || []} />
        <LiveMetricCard title="Країни (30 хв)" items={data?.topCountries || []} />
      </div>

      <Card className="rounded-2xl border-border/70 shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Живий потік подій</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {loading && !data ? (
            <p className="py-8 text-center text-xs text-muted-foreground">Підключення…</p>
          ) : !data || data.events.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              Поки що немає подій. Як тільки відвідувач відкриє {website.domain}, активність з&apos;явиться тут.
            </p>
          ) : (
            data.events.map((ev) => (
              <div key={ev.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/40 px-4 py-2.5 text-xs">
                <div className="flex min-w-0 items-center gap-2.5">
                  {ev.eventType === 'custom' ? (
                    <Badge variant="secondary" className="gap-1 rounded-lg text-[11px]">
                      <Zap className="size-3 text-amber-500" /> {ev.eventName}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="rounded-lg text-[11px]">pageview</Badge>
                  )}
                  <span className="truncate font-medium">{ev.urlPath}</span>
                  {ev.referrerDomain && (
                    <span className="hidden text-muted-foreground sm:inline">← {ev.referrerDomain}</span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span>{ev.country || '—'}</span>
                  <span>·</span>
                  <span>{ev.browser}</span>
                  <span>·</span>
                  <span className="tabular-nums">
                    {new Date(ev.createdAt * 1000).toLocaleTimeString('uk-UA')}
                  </span>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
