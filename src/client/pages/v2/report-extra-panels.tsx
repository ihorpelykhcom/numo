import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type {
  AttributionRow,
  JourneyRow,
  MetricRow,
  RetentionRow,
  RevenueSummary,
} from '@/lib/numo-api';

export function RetentionPanel({ rows }: { rows: RetentionRow[] }) {
  return (
    <Card className="rounded-2xl border-border/70 shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">Когортне утримання (День 0 – День 7)</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        {rows.length === 0 ? (
          <p className="py-8 text-center text-xs text-muted-foreground">Недостатньо даних за обраний період.</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 text-muted-foreground">
                <th className="py-2 pr-3 font-medium">Когорта</th>
                <th className="px-2 py-2 font-medium">Відвідувачі</th>
                {Array.from({ length: 8 }).map((_, d) => (
                  <th key={d} className="px-2 py-2 text-center font-medium">Д{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.cohortDate} className="border-b border-border/40">
                  <td className="py-2 pr-3 font-mono">{r.cohortDate}</td>
                  <td className="px-2 py-2 font-medium tabular-nums">{r.visitors}</td>
                  {r.days.map((pct, i) => (
                    <td key={i} className="p-1 text-center tabular-nums">
                      <div
                        className="rounded-md py-1 text-[11px] font-medium"
                        style={{
                          backgroundColor: `color-mix(in oklab, var(--foreground) ${Math.round(pct * 0.25)}%, transparent)`,
                        }}
                      >
                        {pct}%
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </CardContent>
    </Card>
  );
}

export function JourneyPanel({ rows }: { rows: JourneyRow[] }) {
  return (
    <Card className="rounded-2xl border-border/70 shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">Найпопулярніші шляхи користувачів</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {rows.length === 0 ? (
          <p className="py-8 text-center text-xs text-muted-foreground">Поки немає багатосторінкових переходів.</p>
        ) : (
          rows.map((j, idx) => (
            <div key={idx} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/40 px-4 py-3 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                {j.steps.map((s, i) => (
                  <span key={i} className="flex items-center gap-1.5">
                    <code className="rounded-md bg-background px-2 py-0.5 font-medium">{s}</code>
                    {i < j.steps.length - 1 && <span className="text-muted-foreground">→</span>}
                  </span>
                ))}
              </div>
              <Badge variant="secondary" className="rounded-lg tabular-nums">{j.visitors}</Badge>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function UtmPanel({ data }: { data: { sources: MetricRow[]; mediums: MetricRow[]; campaigns: MetricRow[] } }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {[
        { title: 'UTM Source', items: data.sources },
        { title: 'UTM Medium', items: data.mediums },
        { title: 'UTM Campaign', items: data.campaigns },
      ].map((col) => (
        <Card key={col.title} className="rounded-2xl border-border/70 shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">{col.title}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1.5">
            {col.items.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">Немає даних</p>
            ) : (
              col.items.map((it) => (
                <div key={it.name} className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2 text-xs">
                  <span className="truncate font-medium">{it.name}</span>
                  <span className="font-semibold tabular-nums">{it.value}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function AttributionPanel({
  model,
  goalType,
  goalValue,
  rows,
  onModelChange,
  onToggleGoalType,
  onGoalValueChange,
}: {
  model: 'first-click' | 'last-click';
  goalType: 'url' | 'event';
  goalValue: string;
  rows: AttributionRow[];
  onModelChange: (m: 'first-click' | 'last-click') => void;
  onToggleGoalType: () => void;
  onGoalValueChange: (v: string) => void;
}) {
  return (
    <Card className="rounded-2xl border-border/70 shadow-none">
      <CardHeader className="flex flex-row flex-wrap items-end justify-between gap-3 pb-3">
        <CardTitle className="text-sm font-semibold">Атрибуція конверсій</CardTitle>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-border/70 bg-muted/40 p-0.5 text-xs">
            {(['first-click', 'last-click'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onModelChange(m)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${model === m ? 'bg-background shadow-xs' : 'text-muted-foreground'}`}
              >
                {m}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onToggleGoalType}
            className="h-8 rounded-lg border border-border/70 px-2.5 text-[11px] font-medium uppercase"
          >
            {goalType}
          </button>
          <div className="flex items-center gap-1.5">
            <Label htmlFor="attr-val" className="sr-only">Ціль</Label>
            <Input
              id="attr-val"
              value={goalValue}
              onChange={(e) => onGoalValueChange(e.target.value)}
              placeholder="/thank-you"
              className="h-8 w-40 rounded-lg text-xs"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {rows.length === 0 ? (
          <p className="py-8 text-center text-xs text-muted-foreground">Немає конверсій за цією умовою.</p>
        ) : (
          rows.map((r) => (
            <div key={r.source} className="flex items-center justify-between rounded-xl bg-muted/40 px-4 py-2.5 text-xs">
              <span className="font-medium">{r.source}</span>
              <span className="tabular-nums">
                <b>{r.conversions}</b> ({r.share}%)
              </span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function RevenuePanel({ data }: { data: RevenueSummary | null }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Загальний дохід', val: `${data?.total ?? 0} ${data?.currency || 'USD'}` },
          { label: 'Транзакцій', val: String(data?.count ?? 0) },
          { label: 'Середній чек', val: `${data?.average ?? 0} ${data?.currency || 'USD'}` },
        ].map((k) => (
          <Card key={k.label} className="rounded-2xl border-border/70 shadow-none">
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground">{k.label}</div>
              <div className="mt-1 text-2xl font-semibold tabular-nums">{k.val}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="rounded-2xl border-border/70 shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Дохід за подіями</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {!data || data.byEvent.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              Передавайте <code>window.numo?.track(&apos;purchase&apos;, &#123; revenue: 49 &#125;)</code>, щоб бачити дохід тут.
            </p>
          ) : (
            data.byEvent.map((ev) => (
              <div key={ev.name} className="flex items-center justify-between rounded-xl bg-muted/40 px-4 py-2.5 text-xs">
                <code className="font-medium">{ev.name}</code>
                <span className="tabular-nums">
                  <b>{ev.total} {data.currency}</b> ({ev.count})
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
