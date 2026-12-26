import { Plus, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { FunnelStepResult } from '@/lib/numo-api';

export interface FunnelStepDraft {
  type: 'url' | 'event';
  value: string;
}

export function ReportFunnelPanel({
  steps,
  onChangeSteps,
  results,
}: {
  steps: FunnelStepDraft[];
  onChangeSteps: (next: FunnelStepDraft[]) => void;
  results: FunnelStepResult[];
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <Card className="h-fit rounded-2xl border-border/70 shadow-none lg:col-span-5">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Кроки воронки</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {steps.map((st, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <Badge variant="secondary" className="size-6 justify-center rounded-full p-0 text-[11px]">
                {idx + 1}
              </Badge>
              <button
                type="button"
                onClick={() =>
                  onChangeSteps(
                    steps.map((x, i) => (i === idx ? { ...x, type: x.type === 'url' ? 'event' : 'url' } : x)),
                  )
                }
                className="h-9 rounded-lg border border-border/70 px-2.5 text-[11px] font-medium uppercase text-muted-foreground hover:text-foreground"
              >
                {st.type}
              </button>
              <Input
                value={st.value}
                onChange={(e) =>
                  onChangeSteps(steps.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x)))
                }
                placeholder={st.type === 'url' ? '/pricing' : 'signup'}
                className="h-9 flex-1 rounded-xl text-xs"
              />
              {steps.length > 2 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Видалити крок"
                  onClick={() => onChangeSteps(steps.filter((_, i) => i !== idx))}
                  className="size-8 rounded-lg text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              )}
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChangeSteps([...steps, { type: 'url', value: '' }])}
            className="h-8 gap-1.5 rounded-xl text-xs"
          >
            <Plus className="size-3.5" /> Додати крок
          </Button>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/70 shadow-none lg:col-span-7">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Конверсія по кроках</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {results.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              Задайте кроки й натисніть «Запустити звіт».
            </p>
          ) : (
            results.map((st, idx) => (
              <div key={idx} className="flex flex-col gap-1.5 rounded-xl bg-muted/35 p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">
                    {idx + 1}. <code>{st.value}</code>
                  </span>
                  <span className="tabular-nums">
                    <b>{st.visitors}</b> ({st.rate}%)
                    {idx > 0 && st.dropOff > 0 && (
                      <span className="ml-2 text-rose-500">−{st.dropOff}</span>
                    )}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-foreground transition-all"
                    style={{ width: `${Math.max(2, st.rate)}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
