import { Check, ChevronDown } from 'lucide-react';
import { useState, type ReactNode } from 'react';

export function WizardSteps({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <div className="mb-1 flex items-center gap-2" aria-label={`Крок ${current + 1} з ${steps.length}`}>
      {steps.map((label, idx) => {
        const done = idx < current;
        const active = idx === current;
        return (
          <div key={label} className="flex flex-1 items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span
                className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition-colors ${
                  done
                    ? 'bg-emerald-500 text-white'
                    : active
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                }`}
              >
                {done ? <Check className="size-3" /> : idx + 1}
              </span>
              <span
                className={`hidden text-xs sm:inline ${
                  active ? 'font-medium text-foreground' : 'text-muted-foreground'
                }`}
              >
                {label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div
                className={`h-px flex-1 transition-colors ${
                  done ? 'bg-emerald-500/60' : 'bg-border/70'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function Disclosure({
  label = 'Додатково',
  defaultOpen = false,
  children,
}: {
  label?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-border/60 bg-muted/20">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <span>{label}</span>
        <ChevronDown className={`size-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="flex flex-col gap-3 border-t border-border/50 px-3.5 pb-3.5 pt-3">{children}</div>}
    </div>
  );
}

export function StatusNotice({
  tone,
  message,
}: {
  tone: 'success' | 'error';
  message: string;
}) {
  if (!message) return null;
  const cls =
    tone === 'success'
      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
      : 'border-destructive/30 bg-destructive/10 text-destructive';
  return <p className={`rounded-xl border px-3.5 py-2.5 text-xs ${cls}`}>{message}</p>;
}
