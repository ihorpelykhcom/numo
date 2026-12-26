import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  Download,
  Eye,
  MousePointerClick,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { OverviewStats } from '@/lib/numo-api';

function formatDuration(sec: number): string {
  if (sec < 60) return `${sec}с`;
  return `${Math.floor(sec / 60)}хв ${sec % 60}с`;
}

function DeltaBadge({ value, invert = false }: { value: number; invert?: boolean }) {
  const good = invert ? value <= 0 : value >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${
        good
          ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
          : 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
      }`}
    >
      {value >= 0 ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
      {Math.abs(value)}%
    </span>
  );
}

export function OverviewKpiGrid({ data }: { data: OverviewStats }) {
  const items = [
    { label: 'Відвідувачі', val: data.visitors.toLocaleString('uk-UA'), delta: data.visitorsDelta, icon: Users },
    { label: 'Візити', val: data.sessions.toLocaleString('uk-UA'), delta: data.sessionsDelta, icon: Activity },
    { label: 'Перегляди', val: data.pageviews.toLocaleString('uk-UA'), delta: data.pageviewsDelta, icon: Eye },
    { label: 'Відмови', val: `${data.bounceRate}%`, delta: data.bounceRateDelta, invert: true, icon: MousePointerClick },
    { label: 'Тривалість', val: formatDuration(data.visitDuration), delta: data.visitDurationDelta, icon: Clock },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {items.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <Card key={kpi.label} className="rounded-2xl border-border/70 shadow-none">
            <CardContent className="flex flex-col gap-2 p-4">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Icon className="size-3.5" /> {kpi.label}
                </span>
                <DeltaBadge value={kpi.delta} invert={kpi.invert} />
              </div>
              <div className="text-2xl font-semibold tracking-tight tabular-nums">{kpi.val}</div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export function OverviewChartCard({
  data,
  compare,
  chartMetric,
  onMetricChange,
  sendingDemo,
  onSendTestHit,
  onExportCsv,
}: {
  data: OverviewStats;
  compare: boolean;
  chartMetric: 'pageviews' | 'visitors';
  onMetricChange: (m: 'pageviews' | 'visitors') => void;
  sendingDemo: boolean;
  onSendTestHit: () => void;
  onExportCsv: () => void;
}) {
  const chartData = data.series.map((pt, i) => ({
    label: pt.label,
    current: chartMetric === 'pageviews' ? pt.pageviews : pt.visitors,
    previous: data.compareSeries?.[i]
      ? chartMetric === 'pageviews'
        ? data.compareSeries[i].pageviews
        : data.compareSeries[i].visitors
      : undefined,
  }));

  return (
    <Card className="rounded-2xl border-border/70 shadow-none">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
        <div className="flex items-center gap-2">
          <CardTitle className="text-sm font-semibold">Динаміка трафіку</CardTitle>
          <Badge variant="outline" className="gap-1.5 rounded-full text-[11px]">
            <span className="size-2 rounded-full bg-emerald-500" />
            {data.online} онлайн
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex rounded-xl border border-border/70 bg-muted/40 p-0.5 text-xs">
            {(
              [
                { id: 'pageviews', label: 'Перегляди' },
                { id: 'visitors', label: 'Відвідувачі' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onMetricChange(m.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  chartMetric === m.id ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onSendTestHit} disabled={sendingDemo} className="h-8 gap-1.5 rounded-xl text-xs">
            <Sparkles className="size-3.5" /> {sendingDemo ? '…' : 'Тест'}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onExportCsv} className="h-8 gap-1.5 rounded-xl text-xs">
            <Download className="size-3.5" /> CSV
          </Button>
        </div>
      </CardHeader>
      <CardContent className="h-72 pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="numoCur" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="currentColor" stopOpacity={0.22} />
                <stop offset="95%" stopColor="currentColor" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--popover)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                fontSize: '12px',
              }}
            />
            {compare && (
              <Area type="monotone" dataKey="previous" name="Попередній період" stroke="var(--muted-foreground)" strokeWidth={1.5} strokeDasharray="4 4" fill="none" />
            )}
            <Area type="monotone" dataKey="current" name={chartMetric === 'pageviews' ? 'Перегляди' : 'Відвідувачі'} stroke="var(--foreground)" strokeWidth={2} fill="url(#numoCur)" />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
