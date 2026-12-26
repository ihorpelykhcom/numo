import { marked } from 'marked';
import { useMemo, type CSSProperties } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Info, KeyRound } from 'lucide-react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { DOCS_ARTICLES, type DocArticle } from '@/features/docs/articles';
import { DocContentViewer } from '@/features/docs/doc-content-viewer';
import { DocsNavSidebar } from './docs-nav-sidebar';
import { MobileMenuButton } from './numo-sidebar';

function parseDocsSlug(pathname: string): string {
  const seg = pathname.replace(/^\/docs\/?/, '').split('/')[0];
  return seg || 'overview';
}

export function PublicDocsPage({
  pathname,
  dark,
  onToggleTheme,
  onNavigate,
}: {
  pathname: string;
  dark: boolean;
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}) {
  const slug = parseDocsSlug(pathname);
  const index = Math.max(0, DOCS_ARTICLES.findIndex((a) => a.slug === slug));
  const activeArticle = DOCS_ARTICLES[index] || DOCS_ARTICLES[0];
  const prevArticle = index > 0 ? DOCS_ARTICLES[index - 1] : null;
  const nextArticle = index < DOCS_ARTICLES.length - 1 ? DOCS_ARTICLES[index + 1] : null;

  const categories = useMemo(
    () =>
      DOCS_ARTICLES.reduce<Record<string, DocArticle[]>>((acc, art) => {
        (acc[art.category] ||= []).push(art);
        return acc;
      }, {}),
    [],
  );

  const renderedHtml = useMemo(() => {
    const md = activeArticle.content.replaceAll('{{ORIGIN}}', window.location.origin);
    return marked.parse(md, { async: false }) as string;
  }, [activeArticle]);

  const selectSlug = (nextSlug: string) => onNavigate(`/docs/${nextSlug}`);

  return (
    <TooltipProvider>
      <SidebarProvider
        className="h-dvh overflow-hidden bg-neutral-200/70 dark:bg-neutral-950"
        style={{ '--sidebar-width': '16.5rem', '--sidebar-width-icon': '4.25rem' } as CSSProperties}
      >
        <DocsNavSidebar
          categories={categories}
          activeSlug={activeArticle.slug}
          onSelectSlug={selectSlug}
          onNavigate={onNavigate}
          dark={dark}
          onToggleTheme={onToggleTheme}
        />

        <SidebarInset className="m-3 h-[calc(100dvh-1.5rem)] w-auto min-w-0 overflow-hidden rounded-2xl bg-background md:ml-0">
          <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto scroll-smooth">
            <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border/50 bg-background/85 px-4 py-3 backdrop-blur-xl sm:px-6">
              <div className="flex min-w-0 items-center gap-2.5">
                <MobileMenuButton />
                <Breadcrumb>
                  <BreadcrumbList className="text-xs">
                    <BreadcrumbItem className="hidden sm:inline-flex">
                      <BreadcrumbLink
                        href="/docs/overview"
                        onClick={(e) => {
                          e.preventDefault();
                          selectSlug('overview');
                        }}
                      >
                        Документація
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden sm:inline-flex" />
                    <BreadcrumbItem className="hidden md:inline-flex">
                      <span className="text-muted-foreground">{activeArticle.category}</span>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden md:inline-flex" />
                    <BreadcrumbItem>
                      <BreadcrumbPage className="font-semibold">{activeArticle.title}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>

              <Button
                type="button"
                size="sm"
                onClick={() => onNavigate('/app')}
                className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-medium"
              >
                Кабінет
                <ArrowRight className="size-3.5" />
              </Button>
            </header>

            <main key={activeArticle.slug} className="page-enter mx-auto w-full max-w-4xl flex-1 space-y-8 px-4 py-8 sm:px-8">
              <Card className="rounded-2xl border-border/70 bg-muted/30 shadow-none">
                  <CardContent className="flex flex-col gap-3 p-4 text-xs sm:flex-row sm:items-center">
                    <Info className="size-4 shrink-0 text-muted-foreground" />
                    <p className="flex-1 leading-relaxed text-muted-foreground">
                      Документація та <code className="rounded bg-muted px-1 py-0.5 text-foreground">/llms.txt</code>{' '}
                      відкриті без авторизації. Для API створіть токен <code className="rounded bg-muted px-1 py-0.5 text-foreground">numo_…</code> у налаштуваннях.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onNavigate('/app/settings')}
                      className="h-8 shrink-0 gap-1.5 rounded-xl text-xs"
                    >
                      <KeyRound className="size-3.5" />
                      Отримати токен
                    </Button>
                  </CardContent>
                </Card>

                <DocContentViewer htmlContent={renderedHtml} />

                {(prevArticle || nextArticle) && (
                  <>
                    <Separator />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {prevArticle ? (
                        <Card
                          onClick={() => selectSlug(prevArticle.slug)}
                          className="cursor-pointer rounded-2xl border-border/70 shadow-none transition-colors hover:border-foreground/30"
                        >
                          <CardContent className="flex flex-col gap-1 p-4">
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <ChevronLeft className="size-3.5" /> Попередня
                            </span>
                            <span className="truncate text-sm font-semibold">{prevArticle.title}</span>
                          </CardContent>
                        </Card>
                      ) : (
                        <div />
                      )}

                      {nextArticle && (
                        <Card
                          onClick={() => selectSlug(nextArticle.slug)}
                          className="cursor-pointer rounded-2xl border-border/70 shadow-none transition-colors hover:border-foreground/30 sm:col-start-2"
                        >
                          <CardContent className="flex flex-col items-end gap-1 p-4 text-right">
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              Наступна <ChevronRight className="size-3.5" />
                            </span>
                            <span className="truncate text-sm font-semibold">{nextArticle.title}</span>
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  </>
                )}
            </main>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
