import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
const MONTHS = [
  'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
  'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень',
];

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function sameDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function formatShort(d: Date | null): string {
  if (!d) return '—';
  return d.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

interface CustomRangeCalendarProps {
  initialStart?: number;
  initialEnd?: number;
  onApply: (startSec: number, endSec: number) => void;
}

export function CustomRangeCalendar({ initialStart, initialEnd, onApply }: CustomRangeCalendarProps) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const [viewMonth, setViewMonth] = useState(() => {
    const base = initialEnd ? new Date(initialEnd * 1000) : today;
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const [startDate, setStartDate] = useState<Date | null>(() =>
    initialStart ? startOfDay(new Date(initialStart * 1000)) : null,
  );
  const [endDate, setEndDate] = useState<Date | null>(() =>
    initialEnd ? startOfDay(new Date((initialEnd - 1) * 1000)) : null,
  );
  const [hoverDate, setHoverDate] = useState<Date | null>(null);

  const cells = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const first = new Date(year, month, 1);
    const mondayOffset = (first.getDay() + 6) % 7;
    const gridStart = new Date(year, month, 1 - mondayOffset);
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      return { date: d, inMonth: d.getMonth() === month };
    });
  }, [viewMonth]);

  const handleDayClick = (d: Date) => {
    if (d > today) return;
    if (!startDate || (startDate && endDate)) {
      setStartDate(d);
      setEndDate(null);
      return;
    }
    if (d < startDate) {
      setEndDate(startDate);
      setStartDate(d);
    } else {
      setEndDate(d);
    }
  };

  const rangePreviewEnd = endDate ?? (startDate && hoverDate && hoverDate >= startDate ? hoverDate : null);
  const rangePreviewStart = startDate;

  const isInRange = (d: Date) => {
    if (!rangePreviewStart || !rangePreviewEnd) return false;
    return d > rangePreviewStart && d < rangePreviewEnd;
  };

  const canApply = Boolean(startDate);

  const handleApply = () => {
    if (!startDate) return;
    const end = endDate ?? startDate;
    const s = Math.floor(startOfDay(startDate).getTime() / 1000);
    const e = Math.floor(startOfDay(end).getTime() / 1000) + 86400;
    onApply(s, e);
  };

  const canGoNext =
    viewMonth.getFullYear() < today.getFullYear() ||
    (viewMonth.getFullYear() === today.getFullYear() && viewMonth.getMonth() < today.getMonth());

  return (
    <div className="flex flex-col gap-2.5 p-2" onClick={(e) => e.stopPropagation()}>
      {/* Selected Range Readout */}
      <div className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-muted/40 px-2.5 py-1.5 text-[11px]">
        <span className="font-medium tabular-nums text-foreground">{formatShort(startDate)}</span>
        <span className="text-muted-foreground">–</span>
        <span className="font-medium tabular-nums text-foreground">{formatShort(endDate ?? startDate)}</span>
      </div>

      {/* Month Header */}
      <div className="flex items-center justify-between px-0.5">
        <button
          type="button"
          aria-label="Попередній місяць"
          onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))}
          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ChevronLeft className="size-3.5" />
        </button>
        <span className="text-xs font-semibold text-foreground">
          {MONTHS[viewMonth.getMonth()]} {viewMonth.getFullYear()}
        </span>
        <button
          type="button"
          aria-label="Наступний місяць"
          disabled={!canGoNext}
          onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))}
          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30"
        >
          <ChevronRight className="size-3.5" />
        </button>
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 gap-0.5 text-center">
        {WEEKDAYS.map((w) => (
          <span key={w} className="text-[10px] font-medium text-muted-foreground">
            {w}
          </span>
        ))}
      </div>

      {/* Days Grid */}
      <div
        className="grid grid-cols-7 gap-y-0.5"
        onMouseLeave={() => setHoverDate(null)}
      >
        {cells.map(({ date, inMonth }) => {
          const isStart = sameDay(date, startDate);
          const isEnd = sameDay(date, endDate ?? (startDate && !hoverDate ? startDate : null));
          const inRange = isInRange(date);
          const isToday = sameDay(date, today);
          const isFuture = date > today;

          return (
            <button
              key={date.toISOString()}
              type="button"
              disabled={isFuture}
              onMouseEnter={() => {
                if (!isFuture) setHoverDate(date);
              }}
              onClick={() => handleDayClick(date)}
              className={[
                'flex h-7 w-full items-center justify-center text-[11px] tabular-nums transition-colors',
                isStart || isEnd
                  ? 'rounded-lg bg-foreground font-semibold text-background'
                  : inRange
                    ? 'bg-muted text-foreground'
                    : isToday
                      ? 'rounded-lg border border-border font-semibold text-foreground hover:bg-muted'
                      : inMonth
                        ? 'rounded-lg text-foreground/90 hover:bg-muted'
                        : 'rounded-lg text-muted-foreground/45 hover:bg-muted/60',
                isFuture ? 'cursor-not-allowed opacity-25' : 'cursor-pointer',
              ].join(' ')}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1.5 pt-0.5">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            setStartDate(null);
            setEndDate(null);
          }}
          className="h-7 flex-1 rounded-lg text-xs text-muted-foreground hover:text-foreground"
        >
          Скинути
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={!canApply}
          onClick={handleApply}
          className="h-7 flex-1 rounded-lg text-xs"
        >
          Застосувати
        </Button>
      </div>
    </div>
  );
}
