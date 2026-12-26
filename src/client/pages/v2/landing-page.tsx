import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  Copy,
  FileBarChart2,
  Globe,
  Moon,
  Shield,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const FEATURES = [
  {
    icon: BarChart3,
    title: 'Аналітика без Cookie',
    desc: 'Щоденне серверне SHA-256 хешування без збереження IP. Cookie-банер не потрібен.',
  },
  {
    icon: Users,
    title: 'Сесії та Heatmap',
    desc: 'Детальний таймлайн кожної сесії, властивості identify() та теплова карта активності 7×24.',
  },
  {
    icon: FileBarChart2,
    title: 'Звіти як в Umami',
    desc: 'Воронки конверсій, когортне утримання, шлях користувача, UTM, атрибуція та дохід.',
  },
  {
    icon: Shield,
    title: 'Ролі та клієнтські доступи',
    desc: 'Власні сайти + точковий доступ Viewer / Editor до проєктів клієнтів.',
  },
  {
    icon: Globe,
    title: 'Клікабельні фільтри та Compare',
    desc: 'Фільтруйте весь дашборд одним кліком по сторінці, країні, браузеру чи UTM-кампанії.',
  },
  {
    icon: Sparkles,
    title: 'Готово для ШІ та API',
    desc: 'REST API з ключами numo_..., відкрита документація /docs та /llms.txt для AI-агентів.',
  },
];

const SNIPPET = `<script defer src="https://numo.ihorpelykh.com/script.js" data-website-id="ws_your_id"></script>`;

export function LandingPage({
  dark,
  onToggleTheme,
  onNavigate,
}: {
  dark: boolean;
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}) {
  const [copied, setCopied] = useState(false);

  const copySnippet = async () => {
    await navigator.clipboard.writeText(SNIPPET).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-h-dvh bg-neutral-100/80 dark:bg-neutral-950">
      <header className="sticky top-0 z-20 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <button type="button" onClick={() => onNavigate('/')} className="flex items-center gap-2.5 text-left">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary font-semibold text-primary-foreground">
              N
            </div>
            <span className="text-base font-semibold tracking-tight">Numo</span>
          </button>

          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => onNavigate('/docs')} className="h-9 gap-1.5 rounded-xl text-xs sm:text-sm">
              <BookOpen className="size-4" />
              Документація
            </Button>
            <Button type="button" variant="outline" size="icon" onClick={onToggleTheme} className="size-9 rounded-xl bg-background" aria-label="Перемкнути тему">
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
            <Button type="button" size="sm" onClick={() => onNavigate('/app')} className="h-9 gap-1.5 rounded-xl px-4 text-xs font-medium sm:text-sm">
              Відкрити додаток
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="page-enter mx-auto flex max-w-5xl flex-col gap-12 px-4 py-12 sm:px-6 sm:py-16">
        <section className="flex flex-col items-center gap-5 text-center">
          <Badge variant="secondary" className="gap-1.5 rounded-full px-3.5 py-1 text-xs">
            <Activity className="size-3.5 text-emerald-500" />
            Приватна веб-аналітика · 2.4 КБ трекер · Без Cookie
          </Badge>

          <h1 className="max-w-3xl text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
            Швидка веб-аналітика для ваших сайтів без зайвого шуму
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Numo замінює важкий Google Analytics на чистий дашборд: клікабельні фільтри, Realtime,
            сесії з тепловою картою та звіти (воронки, когорти, шлях, атрибуція, дохід).
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Button type="button" onClick={() => onNavigate('/app')} className="h-11 gap-2 rounded-2xl px-6 text-sm font-medium">
              Перейти в /app
              <ArrowRight className="size-4" />
            </Button>
            <Button type="button" variant="secondary" onClick={() => onNavigate('/docs')} className="h-11 gap-2 rounded-2xl px-6 text-sm font-medium">
              <BookOpen className="size-4" />
              Читати /docs
            </Button>
          </div>
        </section>

        <Card className="rounded-2xl border-border/70 shadow-none">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
            <code className="truncate text-muted-foreground">{SNIPPET}</code>
            <Button type="button" variant="secondary" size="sm" onClick={() => void copySnippet()} className="h-8 gap-1.5 rounded-lg text-xs">
              {copied ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
              {copied ? 'Скопійовано' : 'Копіювати трекер'}
            </Button>
          </CardContent>
        </Card>

        <section className="stagger-enter grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <Card key={title} className="hover-lift rounded-2xl border-border/70 shadow-none">
              <CardContent className="flex flex-col gap-2.5 p-5">
                <div className="flex size-10 items-center justify-center rounded-xl bg-muted text-foreground">
                  <Icon className="size-5" />
                </div>
                <h2 className="text-base font-semibold">{title}</h2>
                <p className="text-xs leading-relaxed text-muted-foreground">{desc}</p>
              </CardContent>
            </Card>
          ))}
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} Numo · Екосистема ihorpelykh.com</span>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => onNavigate('/docs')} className="hover:text-foreground">
              Документація
            </button>
            <button type="button" onClick={() => onNavigate('/privacy')} className="hover:text-foreground">
              Конфіденційність
            </button>
            <button type="button" onClick={() => onNavigate('/terms')} className="hover:text-foreground">
              Умови
            </button>
            <button type="button" onClick={() => onNavigate('/cookies')} className="hover:text-foreground">
              Cookies
            </button>
            <a href="/llms.txt" className="hover:text-foreground">
              llms.txt (для ШІ)
            </a>
            <button type="button" onClick={() => onNavigate('/app')} className="hover:text-foreground">
              Увійти в /app
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}
