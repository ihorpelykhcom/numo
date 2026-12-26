import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Copy, Globe } from 'lucide-react';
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

const STEPS = ['Сайт', 'Трекер'];

export function AddWebsiteDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (site: Website) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState<Website | null>(null);
  const [copied, setCopied] = useState(false);

  const reset = () => {
    setName('');
    setDomain('');
    setError('');
    setCreated(null);
    setCopied(false);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !domain.trim()) return;
    setError('');
    setSaving(true);
    try {
      const site = await numoRequest<Website>('/websites', {
        method: 'POST',
        body: { name: name.trim(), domain: domain.trim() },
      });
      setCreated(site);
      await onCreated(site);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося створити сайт');
    } finally {
      setSaving(false);
    }
  };

  const snippet = created
    ? `<script defer src="https://numo.ihorpelykh.com/script.js" data-website-id="${created.id}"></script>`
    : '';

  const copySnippet = async () => {
    if (!snippet) return;
    await navigator.clipboard.writeText(snippet).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="rounded-2xl border-border/80 sm:max-w-md">
        <WizardSteps steps={STEPS} current={created ? 1 : 0} />

        {!created ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">Новий сайт</DialogTitle>
              <DialogDescription className="text-xs">
                Вкажіть назву та домен. На наступному кроці отримаєте скрипт трекера.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="mt-1 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="dlg-site-name" className="text-xs font-medium">
                  Назва проєкту
                </Label>
                <Input
                  id="dlg-site-name"
                  required
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="IhorPelykh"
                  className="h-10 rounded-xl text-sm"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="dlg-site-domain" className="text-xs font-medium">
                  Домен
                </Label>
                <div className="flex items-center overflow-hidden rounded-xl border border-input bg-background focus-within:ring-2 focus-within:ring-ring/50">
                  <span className="flex h-10 items-center gap-1.5 border-r border-border/70 bg-muted/50 px-3 text-xs text-muted-foreground">
                    <Globe className="size-3.5" />
                    https://
                  </span>
                  <input
                    id="dlg-site-domain"
                    required
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    placeholder="ihorpelykh.com"
                    className="h-10 w-full bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
                  />
                </div>
              </div>

              <StatusNotice tone="error" message={error} />

              <div className="flex items-center justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => handleOpenChange(false)}
                  className="h-9 rounded-xl text-xs"
                >
                  Скасувати
                </Button>
                <Button type="submit" disabled={saving} className="h-9 gap-1.5 rounded-xl px-4 text-xs font-medium">
                  {saving ? 'Створюю…' : 'Далі'}
                  <ArrowRight className="size-3.5" />
                </Button>
              </div>
            </form>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">Встановіть трекер</DialogTitle>
              <DialogDescription className="text-xs">
                Додайте цей рядок у <code>&lt;head&gt;</code> сайту <b>{created.domain}</b>.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-1 flex flex-col gap-4">
              <div className="rounded-xl border border-border/70 bg-muted/40 p-3.5">
                <code className="block break-all text-xs leading-relaxed text-foreground">
                  {snippet}
                </code>
              </div>

              <div className="flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void copySnippet()}
                  className="h-10 gap-1.5 rounded-xl px-4 text-xs"
                >
                  {copied ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
                  {copied ? 'Скопійовано' : 'Копіювати код'}
                </Button>
                <Button
                  type="button"
                  onClick={() => handleOpenChange(false)}
                  className="h-10 flex-1 rounded-xl text-xs font-medium"
                >
                  Перейти до дашборда
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
