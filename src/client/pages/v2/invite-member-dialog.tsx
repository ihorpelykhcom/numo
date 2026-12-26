import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Eye, Pencil } from 'lucide-react';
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

const STEPS = ['Користувач', 'Права'];

export function InviteMemberDialog({
  open,
  onOpenChange,
  website,
  onInvited,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  website: Website;
  onInvited: (userId: string, role: 'viewer' | 'editor') => Promise<void>;
}) {
  const [step, setStep] = useState<0 | 1>(0);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'viewer' | 'editor'>('viewer');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const reset = () => {
    setStep(0);
    setEmail('');
    setRole('viewer');
    setError('');
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const handleNext = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStep(1);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const userId = email.trim().toLowerCase();
    if (!userId) return;
    setError('');
    setSaving(true);
    try {
      await numoRequest('/access/members', {
        method: 'POST',
        body: { userId, email: userId, displayName: userId, role },
      });
      await numoRequest('/access/websites', {
        method: 'POST',
        body: { websiteId: website.id, userId, role },
      });
      handleOpenChange(false);
      await onInvited(userId, role);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося надати доступ');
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
              <DialogTitle className="text-lg font-semibold">Запросити учасника</DialogTitle>
              <DialogDescription className="text-xs">
                Кому надати доступ до сайту <b>{website.name}</b>?
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleNext} className="mt-1 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="invite-user" className="text-xs font-medium">
                  Email або Clerk User ID
                </Label>
                <Input
                  id="invite-user"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="client@company.com"
                  className="h-10 rounded-xl text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <Button type="button" variant="ghost" onClick={() => handleOpenChange(false)} className="h-9 rounded-xl text-xs">
                  Скасувати
                </Button>
                <Button type="submit" className="h-9 gap-1.5 rounded-xl px-4 text-xs font-medium">
                  Далі <ArrowRight className="size-3.5" />
                </Button>
              </div>
            </form>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">Оберіть рівень доступу</DialogTitle>
              <DialogDescription className="text-xs">
                Для <b>{email.trim()}</b> на сайті <b>{website.domain}</b>.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="mt-1 flex flex-col gap-3">
              {(
                [
                  {
                    id: 'viewer' as const,
                    title: 'Viewer — лише перегляд',
                    desc: 'Бачить аналітику, сесії, події та звіти без права змін.',
                    icon: Eye,
                  },
                  {
                    id: 'editor' as const,
                    title: 'Editor — редагування',
                    desc: 'Може створювати цілі, звіти та керувати налаштуваннями аналітики.',
                    icon: Pencil,
                  },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const active = role === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRole(opt.id)}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                      active ? 'border-primary bg-primary/5' : 'border-border/70 hover:bg-muted/40'
                    }`}
                  >
                    <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                      <Icon className="size-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">{opt.title}</div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}

              <StatusNotice tone="error" message={error} />

              <div className="flex items-center justify-between gap-2 pt-2">
                <Button type="button" variant="ghost" onClick={() => setStep(0)} className="h-9 gap-1 rounded-xl text-xs">
                  <ArrowLeft className="size-3.5" /> Назад
                </Button>
                <Button type="submit" disabled={saving} className="h-9 rounded-xl px-4 text-xs font-medium">
                  {saving ? 'Надаю доступ…' : 'Надати доступ'}
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
