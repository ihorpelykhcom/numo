import { useState } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, GitCompareArrows } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { DateRangeValue, RangeKey } from '@/lib/numo-api';
import { CustomRangeCalendar } from './custom-range-calendar';

const PRESETS: Array<{ id: RangeKey; label: string; sec: number }> = [
  { id: 'today', label: 'Сьогодні', sec: 86400 },
  { id: '24h', label: 'Останні 24 год', sec: 86400 },
  { id: 'this-week', label: 'Цей тиждень', sec: 7 * 86400 },
  { id: '7d', label: 'Останні 7 днів', sec: 7 * 86400 },
  { id: 'this-month', label: 'Цей місяць', sec: 30 * 86400 },
  { id: '30d', label: 'Останні 30 днів', sec: 30 * 86400 },
  { id: '90d', label: 'Останні 90 днів', sec: 90 * 86400 },
  { id: 'this-year', label: 'Цей рік', sec: 365 * 86400 },
  { id: '12m', label: 'Останні 12 міс.', sec: 365 * 86400 },
  { id: 'all', label: 'Весь час', sec: 365 * 3 * 86400 },
];

export function DateRangeBar({
  value,
  onChange,
  showCompare = false,
}: {
  value: DateRangeValue;
  onChange: (next: DateRangeValue) => void;
  showCompare?: boolean;
}) {
  const [open, setOpen] = useState(false);

  const activePreset = PRESETS.find((p) => p.id === value.range);
  const label =
    value.range === 'custom' && value.startAt && value.endAt
      ? `${new Date(value.startAt * 1000).toLocaleDateString('uk-UA')} – ${new Date(value.endAt * 1000).toLocaleDateString('uk-UA')}`
      : activePreset?.label || 'Останні 7 днів';

  const shiftWindow = (dir: -1 | 1) => {
    const now = Math.floor(Date.now() / 1000);
    const dur =
      value.startAt && value.endAt
        ? value.endAt - value.startAt
        : activePreset?.sec || 7 * 86400;
    const endAt = Math.min(now + 1, (value.endAt || now + 1) + dir * dur);
    const startAt = Math.max(0, endAt - dur);
    onChange({ ...value, range: 'custom', startAt, endAt });
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div className="flex items-center rounded-xl border border-border/70 bg-muted/30 p-0.5">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Попередній період"
          onClick={() => shiftWindow(-1)}
          className="size-8 rounded-lg"
        >
          <ChevronLeft className="size-3.5" />
        </Button>

        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost" size="sm" className="h-8 gap-1.5 rounded-lg px-2.5 text-xs font-medium">
              <Calendar className="size-3.5 text-muted-foreground" />
              <span>{label}</span>
              <ChevronDown className="size-3 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-auto rounded-2xl p-1.5">
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="flex w-full flex-col gap-0.5 sm:w-40">
                {PRESETS.map((p) => (
                  <DropdownMenuItem
                    key={p.id}
                    onSelect={() => {
                      onChange({ range: p.id, compare: value.compare });
                      setOpen(false);
                    }}
                    className={`rounded-lg text-xs ${value.range === p.id ? 'bg-muted font-medium' : ''}`}
                  >
                    {p.label}
                  </DropdownMenuItem>
                ))}
              </div>
              <div className="w-[248px] border-t border-border/60 pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2">
                <CustomRangeCalendar
                  initialStart={value.startAt}
                  initialEnd={value.endAt}
                  onApply={(startAt, endAt) => {
                    onChange({ ...value, range: 'custom', startAt, endAt });
                    setOpen(false);
                  }}
                />
              </div>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Наступний період"
          onClick={() => shiftWindow(1)}
          className="size-8 rounded-lg"
        >
          <ChevronRight className="size-3.5" />
        </Button>
      </div>

      {showCompare && (
        <Button
          type="button"
          size="sm"
          variant={value.compare ? 'default' : 'outline'}
          onClick={() => onChange({ ...value, compare: !value.compare })}
          className="h-9 gap-1.5 rounded-xl px-3 text-xs"
        >
          <GitCompareArrows className="size-3.5" />
          <span className="hidden sm:inline">Порівняти</span>
        </Button>
      )}
    </div>
  );
}
