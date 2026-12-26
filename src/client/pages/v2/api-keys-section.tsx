import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Copy, KeyRound, Plus, Trash2 } from 'lucide-react';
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
import { type APIKey, numoRequest } from '@/lib/numo-api';
import { StatusNotice, WizardSteps } from './wizard-primitives';

const STEPS = ['Назва', 'Токен'];

export function ApiKeysSection({
  apiKeys,
  onReload,
  onNotify,
}: {
  apiKeys: APIKey[];
  onReload: () => Promise<void>;
  onNotify?: (msg: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [keyName, setKeyName] = useState('');
  const [newToken, setNewToken] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setKeyName('');
      setNewToken(null);
      setError('');
      setCopied(false);
    }
    setOpen(next);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!keyName.trim()) return;
    setError('');
    setSaving(true);
    try {
      const res = await numoRequest<{ key: APIKey; token: string }>('/api-keys', {
        method: 'POST',
        body: { name: keyName.trim() },
      });
      setNewToken(res.token);
      await onReload();
      onNotify?.(`API-ключ «${res.key.name}» створено`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося створити ключ');
    } finally {
      setSaving(false);
    }
  };

  const copyToken = async () => {
    if (!newToken) return;
    await navigator.clipboard.writeText(newToken).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async (k: APIKey) => {
    if (!window.confirm(`Видалити API-ключ «${k.name}»?`)) return;
    await numoRequest(`/api-keys/${encodeURIComponent(k.id)}`, { method: 'DELETE' });
    await onReload();
    onNotify?.(`API-ключ «${k.name}» видалено`);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <KeyRound className="size-3.5" /> API-ключі ({apiKeys.length})
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)} className="h-8 gap-1.5 rounded-xl text-xs">
          <Plus className="size-3.5" /> Створити ключ
        </Button>
      </div>

      {apiKeys.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          Ще немає API-ключів. Створіть ключ для автоматизації, CLI або AI-агентів.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {apiKeys.map((k) => (
            <div key={k.id} className="flex items-center justify-between rounded-xl bg-background/80 px-3.5 py-2.5 text-xs">
              <div>
                <span className="font-medium">{k.name}</span>
                <code className="ml-2 text-muted-foreground">{k.keyPrefix}</code>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Видалити ключ ${k.name}`}
                onClick={() => void handleDelete(k)}
                className="size-7 rounded-lg text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="rounded-2xl border-border/80 sm:max-w-md">
          <WizardSteps steps={STEPS} current={newToken ? 1 : 0} />

          {!newToken ? (
            <>
              <DialogHeader>
                <DialogTitle className="text-lg font-semibold">Новий API-ключ</DialogTitle>
                <DialogDescription className="text-xs">
                  Ключ дає доступ до API Numo без браузерної сесії.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleCreate} className="mt-1 flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="api-key-name" className="text-xs font-medium">Назва ключа</Label>
                  <Input
                    id="api-key-name"
                    required
                    autoFocus
                    value={keyName}
                    onChange={(e) => setKeyName(e.target.value)}
                    placeholder="Наприклад, CI / MCP"
                    className="h-10 rounded-xl text-sm"
                  />
                </div>
                <StatusNotice tone="error" message={error} />
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="ghost" onClick={() => handleOpenChange(false)} className="h-9 rounded-xl text-xs">
                    Скасувати
                  </Button>
                  <Button type="submit" disabled={saving} className="h-9 gap-1.5 rounded-xl px-4 text-xs font-medium">
                    {saving ? 'Створюю…' : 'Створити'}
                    <ArrowRight className="size-3.5" />
                  </Button>
                </div>
              </form>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="text-lg font-semibold">Збережіть токен зараз</DialogTitle>
                <DialogDescription className="text-xs">
                  Повний ключ показується лише один раз — збережіть його у менеджері секретів.
                </DialogDescription>
              </DialogHeader>
              <div className="mt-1 flex flex-col gap-4">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                  <code className="block break-all text-xs font-medium">{newToken}</code>
                </div>
                <div className="flex items-center gap-2">
                  <Button type="button" variant="outline" onClick={() => void copyToken()} className="h-10 gap-1.5 rounded-xl px-4 text-xs">
                    {copied ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
                    {copied ? 'Скопійовано' : 'Копіювати'}
                  </Button>
                  <Button type="button" onClick={() => handleOpenChange(false)} className="h-10 flex-1 rounded-xl text-xs font-medium">
                    Готово
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
