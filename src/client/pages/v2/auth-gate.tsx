import { SignInButton } from '@clerk/react';
import { Lock, Moon, ShieldCheck, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function AuthGate({
  dark,
  onToggleTheme,
  isLoading,
  onNavigate,
}: {
  dark: boolean;
  onToggleTheme: () => void;
  isLoading?: boolean;
  onNavigate?: (path: string) => void;
}) {
  return (
    <div className="relative flex min-h-dvh w-full items-center justify-center bg-neutral-100/90 p-4 dark:bg-neutral-950">
      <div className="fixed right-4 top-4">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onToggleTheme}
          className="size-9 rounded-xl bg-background"
          aria-label="Перемкнути тему"
        >
          {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </Button>
      </div>

      <Card className="page-enter w-full max-w-md rounded-2xl border-border/70 p-2 shadow-sm">
        <CardHeader className="items-center pb-4 text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-primary text-lg font-semibold text-primary-foreground">
            N
          </div>
          <CardTitle className="text-xl font-semibold tracking-tight">
            Вхід у Numo Analytics
          </CardTitle>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Приватна веб-аналітика, короткі лінки та статус-сторінки з доступом по ролях.
          </p>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          {isLoading ? (
            <div className="py-4 text-center text-xs text-muted-foreground">
              Перевірка сесії…
            </div>
          ) : (
            <SignInButton mode="modal">
              <Button type="button" className="h-11 w-full gap-2 rounded-xl text-sm font-medium">
                <Lock className="size-4" />
                Увійти через Clerk
              </Button>
            </SignInButton>
          )}

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="size-3.5 text-emerald-500" />
            <span>Захищено RS256 JWT · Доступ лише для авторизованих</span>
          </div>

          {onNavigate && (
            <nav aria-label="Юридичні посилання" className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
              <button type="button" onClick={() => onNavigate('/privacy')} className="hover:text-foreground">Конфіденційність</button>
              <button type="button" onClick={() => onNavigate('/terms')} className="hover:text-foreground">Умови</button>
              <button type="button" onClick={() => onNavigate('/cookies')} className="hover:text-foreground">Cookies</button>
            </nav>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
