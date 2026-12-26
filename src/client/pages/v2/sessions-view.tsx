import { useCallback, useEffect, useState } from 'react';
import { Clock, Eye, Globe, Monitor, Search, UserCheck, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  buildAnalyticsQS,
  type DateRangeValue,
  numoRequest,
  type SessionDetail,
  type SessionItem,
  type Website,
  type WeeklyCell,
} from '@/lib/numo-api';

const DAY_LABELS = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

function HeatmapCard({ cells }: { cells: WeeklyCell[] }) {
  const max = Math.max(1, ...cells.map((c) => c.count));
  const byKey = new Map(cells.map((c) => [`${c.day}:${c.hour}`, c.count]));

  return (
    <Card className="rounded-2xl border-border/70 shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Clock className="size-4" /> Теплова карта активності (UTC)
        </CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto pb-4">
        <div className="min-w-[560px] space-y-1">
          <div className="grid grid-cols-[2rem_repeat(24,minmax(0,1fr))] gap-1 text-[10px] text-muted-foreground">
            <span />
            {Array.from({ length: 24 }).map((_, h) => (
              <span key={h} className="text-center tabular-nums">
                {h % 3 === 0 ? h : ''}
              </span>
            ))}
          </div>
          {DAY_LABELS.map((dayLabel, d) => (
            <div key={dayLabel} className="grid grid-cols-[2rem_repeat(24,minmax(0,1fr))] items-center gap-1">
              <span className="text-[11px] text-muted-foreground">{dayLabel}</span>
              {Array.from({ length: 24 }).map((_, h) => {
                const count = byKey.get(`${d}:${h}`) || 0;
                const ratio = count / max;
                const opacity = count === 0 ? 0.06 : Math.max(0.2, ratio);
                return (
                  <div
                    key={h}
                    title={`${dayLabel} ${String(h).padStart(2, '0')}:00 — ${count}`}
                    className="h-4 rounded-sm bg-emerald-500 transition-opacity"
                    style={{ opacity }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function SessionsView({ website, dateRange }: { website: Website; dateRange: DateRangeValue }) {
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [heatmap, setHeatmap] = useState<WeeklyCell[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<SessionDetail | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = buildAnalyticsQS(website.id, dateRange, undefined, search ? { search } : undefined);
      const [sRes, hRes] = await Promise.all([
        numoRequest<{ items: SessionItem[] }>(`/sessions?${qs}&limit=50`),
        numoRequest<{ cells: WeeklyCell[] }>(`/sessions/weekly?${buildAnalyticsQS(website.id, dateRange)}`),
      ]);
      setSessions(sRes.items);
      setHeatmap(hRes.cells);
    } finally {
      setLoading(false);
    }
  }, [website.id, dateRange, search]);

  useEffect(() => {
    void load();
  }, [load]);

  const openSession = async (sessionId: string) => {
    setDetailOpen(true);
    setDetail(null);
    const res = await numoRequest<SessionDetail>(
      `/sessions/${encodeURIComponent(sessionId)}?websiteId=${encodeURIComponent(website.id)}`,
    );
    setDetail(res);
  };

  return (
    <div className="flex w-full flex-col gap-5">
      <HeatmapCard cells={heatmap} />

      <Card className="rounded-2xl border-border/70 shadow-none">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <UserCheck className="size-4" /> Сесії ({sessions.length})
          </CardTitle>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Країна, місто, браузер…"
              className="h-9 rounded-xl pl-9 text-xs"
            />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {loading ? (
            <p className="py-8 text-center text-xs text-muted-foreground">Завантаження сесій…</p>
          ) : sessions.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              Сесій за цей період ще немає.
            </p>
          ) : (
            sessions.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => void openSession(s.id)}
                className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/40 px-4 py-3 text-left text-xs transition-colors hover:bg-muted/70"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-background font-mono text-[11px] font-semibold">
                    {s.country || '—'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 font-medium text-foreground">
                      <span className="truncate font-mono text-[11px]">{s.visitorHash.slice(0, 10)}</span>
                      {s.city && <span className="text-muted-foreground">· {s.city}</span>}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><Monitor className="size-3" /> {s.browser} · {s.os}</span>
                      <span>· {s.device}</span>
                      {s.screen && <span>· {s.screen}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 tabular-nums">
                  <Badge variant="secondary" className="gap-1 rounded-lg text-[11px]">
                    <Eye className="size-3" /> {s.views}
                  </Badge>
                  {s.events > 0 && (
                    <Badge variant="outline" className="gap-1 rounded-lg text-[11px]">
                      <Zap className="size-3" /> {s.events}
                    </Badge>
                  )}
                  <span className="text-[11px] text-muted-foreground">
                    {new Date(s.lastSeenAt * 1000).toLocaleString('uk-UA', {
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </button>
            ))
          )}
        </CardContent>
      </Card>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="rounded-2xl border-border/80 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">Таймлайн сесії</DialogTitle>
            <DialogDescription className="text-xs">
              {detail
                ? `${detail.session.browser} · ${detail.session.os} · ${detail.session.country || 'Unknown'}${detail.session.city ? `, ${detail.session.city}` : ''}`
                : 'Завантаження…'}
            </DialogDescription>
          </DialogHeader>

          {detail && (
            <div className="flex flex-col gap-4">
              {Object.keys(detail.properties).length > 0 && (
                <div className="rounded-xl border border-border/60 bg-muted/30 p-3">
                  <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Властивості (identify)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(detail.properties).map(([k, v]) => (
                      <Badge key={k} variant="secondary" className="rounded-lg text-xs">
                        {k}: {v}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="no-scrollbar max-h-80 space-y-2 overflow-y-auto pr-1">
                {detail.activity.map((ev) => (
                  <div key={ev.id} className="flex items-start justify-between gap-3 rounded-xl bg-muted/40 px-3.5 py-2.5 text-xs">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-medium">
                        {ev.eventType === 'custom' ? (
                          <Zap className="size-3.5 text-amber-500" />
                        ) : (
                          <Globe className="size-3.5 text-muted-foreground" />
                        )}
                        <span className="truncate">
                          {ev.eventType === 'custom' ? ev.eventName : ev.urlPath}
                        </span>
                      </div>
                      {ev.pageTitle && (
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{ev.pageTitle}</p>
                      )}
                    </div>
                    <span className="shrink-0 tabular-nums text-[11px] text-muted-foreground">
                      {new Date(ev.createdAt * 1000).toLocaleTimeString('uk-UA')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
