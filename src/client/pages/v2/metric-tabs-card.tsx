import { useState } from 'react';
import { Maximize2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  type AnalyticsFilter,
  buildAnalyticsQS,
  type DateRangeValue,
  type MetricRow,
  numoRequest,
} from '@/lib/numo-api';

export interface MetricTabDef {
  id: string;
  label: string;
  dimension: string;
  filterKey?: keyof AnalyticsFilter;
  items: MetricRow[];
}

export function MetricTabsCard({
  websiteId,
  dateRange,
  filter,
  tabs,
  onPickFilter,
}: {
  websiteId: string;
  dateRange: DateRangeValue;
  filter: AnalyticsFilter;
  tabs: MetricTabDef[];
  onPickFilter: (key: keyof AnalyticsFilter, value: string) => void;
}) {
  const [activeId, setActiveId] = useState(tabs[0]?.id || '');
  const [moreOpen, setMoreOpen] = useState(false);
  const [fullItems, setFullItems] = useState<MetricRow[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [search, setSearch] = useState('');

  const active = tabs.find((t) => t.id === activeId) || tabs[0];
  if (!active) return null;

  const items = active.items || [];
  const total = items.reduce((s, r) => s + r.value, 0) || 1;

  const openMore = async () => {
    setMoreOpen(true);
    setSearch('');
    setLoadingMore(true);
    try {
      const qs = buildAnalyticsQS(websiteId, dateRange, filter, {
        type: active.dimension,
        limit: '100',
      });
      const res = await numoRequest<{ items: MetricRow[] }>(`/analytics/metrics?${qs}`);
      setFullItems(res.items);
    } finally {
      setLoadingMore(false);
    }
  };

  const renderRows = (list: MetricRow[], sum: number) =>
    list.length === 0 ? (
      <p className="py-6 text-center text-xs text-muted-foreground">Немає даних за цей період</p>
    ) : (
      list.map((row) => {
        const pct = Math.round((row.value / sum) * 100);
        const clickable = Boolean(active.filterKey);
        return (
          <button
            key={row.name}
            type="button"
            disabled={!clickable}
            onClick={() => active.filterKey && onPickFilter(active.filterKey, row.name)}
            className={`group relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
              clickable ? 'cursor-pointer hover:bg-muted/70' : 'cursor-default'
            }`}
          >
            <div
              className="pointer-events-none absolute inset-y-0 left-0 rounded-lg bg-foreground/[0.06] transition-all"
              style={{ width: `${Math.max(4, pct)}%` }}
            />
            <span className="relative truncate font-medium text-foreground">{row.name}</span>
            <span className="relative flex shrink-0 items-center gap-2 tabular-nums">
              <span className="font-semibold text-foreground">{row.value.toLocaleString('uk-UA')}</span>
              <span className="w-8 text-right text-[11px] text-muted-foreground">{pct}%</span>
            </span>
          </button>
        );
      })
    );

  const filteredFull = search.trim()
    ? fullItems.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()))
    : fullItems;
  const fullSum = fullItems.reduce((s, r) => s + r.value, 0) || 1;

  return (
    <>
      <Card className="rounded-2xl border-border/70 shadow-none">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 pt-4">
          <div className="flex flex-wrap items-center gap-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveId(t.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  t.id === active.id
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Детальніше: ${active.label}`}
            onClick={() => void openMore()}
            className="size-7 shrink-0 rounded-lg text-muted-foreground hover:text-foreground"
          >
            <Maximize2 className="size-3.5" />
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 pb-4">
          {renderRows(items.slice(0, 8), total)}
        </CardContent>
      </Card>

      <Dialog open={moreOpen} onOpenChange={setMoreOpen}>
        <DialogContent className="rounded-2xl border-border/80 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">{active.label}</DialogTitle>
          </DialogHeader>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Пошук…"
              className="h-9 rounded-xl pl-9 text-xs"
            />
          </div>
          <div className="no-scrollbar max-h-96 space-y-1 overflow-y-auto pr-1">
            {loadingMore ? (
              <p className="py-8 text-center text-xs text-muted-foreground">Завантаження…</p>
            ) : (
              renderRows(filteredFull, fullSum)
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
