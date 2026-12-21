import { SignInButton } from '@clerk/react';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePreferences } from '@/lib/preferences';

export function DemoBanner({
  isAuthenticated,
  clerkEnabled,
  onExitDemo,
}: {
  isAuthenticated: boolean;
  clerkEnabled: boolean;
  onExitDemo: () => void;
}) {
  const { lang, t } = usePreferences();
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary/20 bg-primary/10 px-4 py-2 text-xs lg:px-6">
      <div className="flex items-center gap-2 text-foreground">
        <Sparkles className="size-3.5 shrink-0 text-primary" />
        <span className="font-medium">
          {lang === 'uk' ? 'Інтерактивне демо' : 'Interactive Demo'}
        </span>
        <span className="hidden text-muted-foreground sm:inline">
          ·{' '}
          {lang === 'uk'
            ? 'Тестові дані без реєстрації. Можна перемикати періоди, фільтри, Realtime та створювати цілі.'
            : 'Seeded sandbox without sign-in. Switch date ranges, click cross-filters, watch Realtime, or create demo goals.'}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Button size="xs" variant="ghost" className="h-7 text-xs" onClick={onExitDemo}>
          {lang === 'uk' ? 'Вийти з демо' : 'Exit Demo'}
        </Button>
        {!isAuthenticated && clerkEnabled && (
          <SignInButton mode="modal">
            <Button size="xs" className="h-7 text-xs">
              {t.signInBtn}
            </Button>
          </SignInButton>
        )}
      </div>
    </div>
  );
}

export function DashboardFooter({ onOpenPrivacy }: { onOpenPrivacy: () => void }) {
  const { lang } = usePreferences();
  return (
    <footer className="shrink-0 px-4 pt-1 pb-3 sm:px-6">
      <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <a
          href="/privacy"
          onClick={(e) => {
            e.preventDefault();
            onOpenPrivacy();
          }}
          className="cursor-pointer transition-colors hover:text-foreground"
        >
          {lang === 'uk' ? 'Політика конфіденційності' : 'Privacy Policy'}
        </a>
        <span aria-hidden="true">·</span>
        <a href="mailto:support@ihorpelykh.com" className="transition-colors hover:text-foreground">
          support@ihorpelykh.com
        </a>
        <span aria-hidden="true">·</span>
        <a
          href="https://github.com/ihorpelykhcom/numo"
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-foreground"
        >
          GitHub
        </a>
      </div>
    </footer>
  );
}

export function CreateWebsiteDialog({
  open,
  onOpenChange,
  name,
  domain,
  creating,
  onNameChange,
  onDomainChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  domain: string;
  creating: boolean;
  onNameChange: (v: string) => void;
  onDomainChange: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Додати новий сайт</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Назва сайту</Label>
              <Input
                placeholder="Мій блог"
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Домен</Label>
              <Input
                placeholder="example.com"
                value={domain}
                onChange={(e) => onDomainChange(e.target.value)}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={creating}>
              {creating ? 'Створення...' : 'Створити сайт'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
