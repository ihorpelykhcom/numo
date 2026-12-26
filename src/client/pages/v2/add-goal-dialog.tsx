import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Globe, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { numoRequest, type Website } from '@/lib/numo-api';
import { StatusNotice, WizardSteps } from './wizard-primitives';

const STEPS = ['Тип', 'Правило'];

export function AddGoalDialog({
  open,
  onOpenChange,
  website,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  website: Website;
  onCreated: (name: string) => Promise<void>;
}) {
  const [step, setStep] = useState<0 | 1>(0);
  const [type, setType] = useState<'url' | 'event'>('url');
  const [name, setName] = useState('');
  const [matchValue, setMatchValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const reset = () => {
    setStep(0);
    setType('url');
    setName('');
    setMatchValue('');
    setError('');
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !matchValue.trim()) return;
    setError('');
    setSaving(true);
    try {
      await numoRequest('/goals', {
        method: 'POST',
        body: {
          websiteId: website.id,
          name: name.trim(),
          type,
          matchValue: matchValue.trim(),
        },
      });
      const createdName = name.trim();
      handleOpenChange(false);
      await onCreated(createdName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося створити ціль');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="rounded-2xl border-border/80 sm:max-w-md">
        <WizardSteps steps={STEPS} current={step} />

        {step === 0 ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">Що відстежувати?</DialogTitle>
              <DialogDescription className="text-xs">
                Оберіть тип конверсії для <b>{website.domain}</b>.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-1 flex flex-col gap-2.5">
              {(
                [
                  {
                    id: 'url' as const,
                    title: 'Відвідування сторінки',
                    desc: 'Наприклад, перехід на /thank-you після оформлення заявки.',
                    icon: Globe,
                  },
                  {
                    id: 'event' as const,
                    title: 'Кастомна подія',
                    desc: 'Клік по кнопці або виклик window.numo.track("lead_submit").',
                    icon: Zap,
                  },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const active = type === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setType(opt.id)}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                      active
                        ? 'border-primary bg-primary/5'
                        : 'border-border/70 hover:bg-muted/40'
                    }`}
                  >
                    <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium">{opt.title}</div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-2 flex items-center justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => handleOpenChange(false)} className="h-9 rounded-xl text-xs">
                Скасувати
              </Button>
              <Button type="button" onClick={() => setStep(1)} className="h-9 gap-1.5 rounded-xl px-4 text-xs font-medium">
                Далі
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">Налаштуйте правило</DialogTitle>
              <DialogDescription className="text-xs">
                {type === 'url'
                  ? 'Вкажіть назву цілі та шлях сторінки.'
                  : 'Вкажіть назву цілі та ідентифікатор події.'}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="mt-1 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="goal-name" className="text-xs font-medium">
                  Назва цілі
                </Label>
                <Input
                  id="goal-name"
                  required
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Заявка з сайту"
                  className="h-10 rounded-xl text-sm"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="goal-match" className="text-xs font-medium">
                  {type === 'url' ? 'Шлях сторінки' : 'Назва події'}
                </Label>
                <Input
                  id="goal-match"
                  required
                  value={matchValue}
                  onChange={(e) => setMatchValue(e.target.value)}
                  placeholder={type === 'url' ? '/thank-you' : 'lead_submit'}
                  className="h-10 rounded-xl text-sm"
                />
                {type === 'event' && (
                  <p className="text-[11px] text-muted-foreground">
                    Додайте на кнопку: <code>data-numo-event=&quot;{matchValue.trim() || 'lead_submit'}&quot;</code>
                  </p>
                )}
              </div>

              <StatusNotice tone="error" message={error} />

              <div className="flex items-center justify-between gap-2 pt-1">
                <Button type="button" variant="ghost" onClick={() => setStep(0)} className="h-9 gap-1 rounded-xl text-xs">
                  <ArrowLeft className="size-3.5" /> Назад
                </Button>
                <Button type="submit" disabled={saving} className="h-9 rounded-xl px-4 text-xs font-medium">
                  {saving ? 'Зберігаю…' : 'Створити ціль'}
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
