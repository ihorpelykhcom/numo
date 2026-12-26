import { useCallback, useEffect, useState } from 'react';
import { Plus, Target, Trash2, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  type Goal,
  type MetricRow,
  numoRequest,
  type RangeKey,
  type Role,
  type Website,
} from '@/lib/numo-api';
import { AddGoalDialog } from './add-goal-dialog';
import { StatusNotice } from './wizard-primitives';

export function EventsGoalsView({
  website,
  range,
  role,
}: {
  website: Website;
  range: RangeKey;
  role: Role;
}) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [events, setEvents] = useState<MetricRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [addOpen, setAddOpen] = useState(false);

  const canWrite = role === 'owner' || role === 'editor';

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [gRes, eRes] = await Promise.all([
        numoRequest<{ items: Goal[] }>(
          `/goals?websiteId=${encodeURIComponent(website.id)}&range=${range}`,
        ),
        numoRequest<{ items: MetricRow[] }>(
          `/analytics/events?websiteId=${encodeURIComponent(website.id)}&range=${range}`,
        ),
      ]);
      setGoals(gRes.items);
      setEvents(eRes.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося завантажити цілі');
    } finally {
      setLoading(false);
    }
  }, [website.id, range]);

  useEffect(() => {
    void load();
  }, [load]);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 3000);
  };

  const handleDelete = async (goal: Goal) => {
    if (!window.confirm(`Видалити ціль «${goal.name}»?`)) return;
    await numoRequest(
      `/goals/${encodeURIComponent(goal.id)}?websiteId=${encodeURIComponent(website.id)}`,
      { method: 'DELETE' },
    );
    await load();
    flash(`Ціль «${goal.name}» видалено`);
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">Конверсії та події</h2>
          <p className="text-xs text-muted-foreground">
            Відстежуйте цільові сторінки та кліки на {website.domain}.
          </p>
        </div>
        {canWrite && (
          <Button type="button" onClick={() => setAddOpen(true)} className="h-9 gap-1.5 rounded-xl px-4 text-xs font-medium">
            <Plus className="size-3.5" />
            Додати ціль
          </Button>
        )}
      </div>

      <StatusNotice tone="success" message={notice} />
      <StatusNotice tone="error" message={error} />

      <Card className="rounded-2xl border-border/70 shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Target className="size-4" /> Цілі ({goals.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {loading ? (
            <p className="py-8 text-center text-xs text-muted-foreground">Завантаження цілей…</p>
          ) : goals.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <p className="max-w-xs text-xs text-muted-foreground">
                Ще немає жодної цілі. Створіть першу, щоб бачити кількість конверсій.
              </p>
              {canWrite && (
                <Button type="button" variant="outline" size="sm" onClick={() => setAddOpen(true)} className="h-8 gap-1.5 rounded-xl text-xs">
                  <Plus className="size-3.5" /> Додати першу ціль
                </Button>
              )}
            </div>
          ) : (
            goals.map((g) => (
              <div
                key={g.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-muted/40 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium">{g.name}</span>
                    <Badge variant="secondary" className="rounded-lg text-[11px]">
                      {g.type}
                    </Badge>
                  </div>
                  <code className="text-xs text-muted-foreground">{g.matchValue}</code>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-lg font-semibold tabular-nums">{g.conversions}</div>
                    <div className="text-[11px] text-muted-foreground">конверсій</div>
                  </div>
                  {canWrite && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Видалити ціль ${g.name}`}
                      onClick={() => void handleDelete(g)}
                      className="size-8 rounded-lg text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/70 shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Zap className="size-4" /> Зафіксовані події ({events.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {events.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              Подій ще не надходило. Викликайте <code>window.numo?.track(&apos;signup&apos;)</code> або додайте{' '}
              <code>data-numo-event=&quot;cta_click&quot;</code> на кнопку.
            </p>
          ) : (
            events.map((ev) => (
              <div
                key={ev.name}
                className="flex items-center justify-between rounded-xl bg-muted/40 px-4 py-2.5 text-xs"
              >
                <code className="font-medium">{ev.name}</code>
                <span className="font-semibold tabular-nums">{ev.value}</span>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <AddGoalDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        website={website}
        onCreated={async (goalName) => {
          await load();
          flash(`Ціль «${goalName}» створено`);
        }}
      />
    </div>
  );
}
