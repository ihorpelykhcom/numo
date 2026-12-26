import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Code2, Globe, Radio, ShieldCheck, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { numoRequest } from '@/lib/numo-api';

const STEPS = [
  { num: '1', title: 'Вкажіть домен', desc: 'Створимо ізольований простір аналітики під ваш проєкт.' },
  { num: '2', title: 'Вставте 1 рядок коду', desc: 'Легкий трекер 1.9 КБ без cookie-банера та зайвих скриптів.' },
  { num: '3', title: 'Діліться статусом', desc: 'Отримайте живу аналітику та публічну статус-сторінку.' },
];

export function OnboardingCard({ onCreated }: { onCreated: () => Promise<void> }) {
  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const previewDomain = domain.trim().replace(/^https?:\/\//, '').split('/')[0] || 'your-site.com';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !domain.trim()) return;
    setError('');
    setSaving(true);
    try {
      await numoRequest('/websites', {
        method: 'POST',
        body: { name: name.trim(), domain: domain.trim() },
      });
      await onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося створити сайт');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-9rem)] w-full max-w-4xl flex-col justify-center py-6">
      <div className="mb-8 flex flex-col items-start gap-2.5">
        <Badge variant="secondary" className="gap-1.5 rounded-full px-3 py-1 text-xs">
          <Sparkles className="size-3.5 text-emerald-500" />
          Швидкий старт · Без cookie
        </Badge>
        <h2 className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
          Підключіть перший сайт за 30 секунд
        </h2>
        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
          Додайте домен, щоб одразу отримати аналітику в реальному часі, короткі лінки та публічну статус-сторінку для клієнтів.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Form Card */}
        <Card className="rounded-2xl border-border/70 bg-card/80 shadow-none lg:col-span-7">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <Label htmlFor="onb-name" className="text-xs font-medium text-foreground">
                  Назва проєкту
                </Label>
                <Input
                  id="onb-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Наприклад, IhorPelykh"
                  className="h-11 rounded-xl bg-background/70 px-3.5 text-sm"
                  autoFocus
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="onb-domain" className="text-xs font-medium text-foreground">
                  Домен сайту
                </Label>
                <div className="flex items-center overflow-hidden rounded-xl border border-input bg-background/70 focus-within:ring-2 focus-within:ring-ring/50">
                  <span className="flex h-11 items-center gap-1.5 border-r border-border/70 bg-muted/40 px-3 text-xs text-muted-foreground">
                    <Globe className="size-3.5" />
                    https://
                  </span>
                  <input
                    id="onb-domain"
                    required
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    placeholder="ihorpelykh.com"
                    className="h-11 w-full bg-transparent px-3.5 text-sm outline-none placeholder:text-muted-foreground"
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-xl bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={saving}
                className="h-11 w-full gap-2 rounded-xl text-sm font-medium"
              >
                {saving ? 'Створюю простір…' : 'Створити сайт і почати'}
                <ArrowRight className="size-4" />
              </Button>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5 text-emerald-500" />
                  GDPR-friendly без IP
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-emerald-500" />
                  Трекер 1.9 КБ
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Radio className="size-3.5 text-emerald-500" />
                  Статус-сторінка + CNAME
                </span>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Right Preview & Steps */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <Card className="rounded-2xl border-border/70 bg-muted/25 shadow-none">
            <CardContent className="flex flex-col gap-3.5 p-5">
              {STEPS.map((step) => (
                <div key={step.num} className="flex items-start gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary text-[11px] font-semibold text-primary-foreground">
                    {step.num}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-foreground">{step.title}</div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/70 bg-muted/25 shadow-none">
            <CardContent className="flex flex-col gap-3 p-5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <Code2 className="size-3.5 text-muted-foreground" />
                  {previewDomain}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-500">
                  <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
                  Очікує підключення
                </span>
              </div>

              <div className="flex h-6 items-end gap-[3px]">
                {Array.from({ length: 24 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-full flex-1 rounded-full bg-emerald-500/75"
                    style={{ opacity: i > 17 ? 0.3 : 0.75 + (i % 3) * 0.08 }}
                  />
                ))}
              </div>

              <code className="block truncate rounded-lg bg-background/80 px-2.5 py-1.5 text-[10px] text-muted-foreground">
                &lt;script defer src=&quot;https://numo.ihorpelykh.com/script.js&quot; ...&gt;
              </code>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
