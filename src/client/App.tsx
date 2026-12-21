import { ClerkProvider, SignInButton, useAuth, useUser } from '@clerk/react';
import { enUS, ukUA } from '@clerk/localizations';
import { Globe, Plus, Sparkles, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AppSidebar, type NavPageId, type SidebarUserInfo } from '@/components/app-sidebar';
import {
  CreateWebsiteDialog,
  DashboardFooter,
  DemoBanner,
} from '@/components/dashboard-chrome';
import { DashboardHeader } from '@/components/dashboard-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { Skeleton } from '@/components/ui/skeleton';
import { TooltipProvider } from '@/components/ui/tooltip';
import { DOCS_ARTICLES } from '@/features/docs/articles';
import { DocsSidebar } from '@/features/docs/docs-sidebar';
import {
  type ActiveFilters,
  apiFetch,
  type DateRangeKey,
  setAuthTokenProvider,
  setDemoMode,
  type WebsiteItem,
} from '@/lib/api';
import { getClerkAppearance } from '@/lib/clerk-appearance';
import { usePreferences } from '@/lib/preferences';
import { buildPageHref, useAppRoute } from '@/lib/router';
import { ApiKeysPage } from '@/pages/api-keys-page';
import { AudiencePage } from '@/pages/audience-page';
import { DocsPage } from '@/pages/docs-page';
import { EventsPage } from '@/pages/events-page';
import { LinksPage } from '@/pages/links-page';
import { McpPage } from '@/pages/mcp-page';
import { OverviewPage } from '@/pages/overview-page';
import { PrivacyPage } from '@/pages/privacy-page';
import { PublicShareView } from '@/pages/public-share-view';
import { RealtimePage } from '@/pages/realtime-page';
import { SettingsPage } from '@/pages/settings-page';
import { SharesPage } from '@/pages/shares-page';
import { TrafficPage } from '@/pages/traffic-page';
import { WebsitesPage } from '@/pages/websites-page';

const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined;

export default function App() {
  const shareMatch = window.location.pathname.match(/^\/share\/([a-zA-Z0-9_-]+)$/);
  if (shareMatch) return <PublicShareView slug={shareMatch[1]} />;

  const { theme, lang } = usePreferences();

  if (CLERK_PUBLISHABLE_KEY) {
    return (
      <ClerkProvider
        publishableKey={CLERK_PUBLISHABLE_KEY}
        localization={
          lang === 'en'
            ? { ...enUS, socialButtonsBlockButtonManyInView: 'Continue with {{provider|titleize}}' }
            : {
                ...ukUA,
                socialButtonsBlockButtonManyInView: 'Продовжити за допомогою {{provider|titleize}}',
              }
        }
        appearance={getClerkAppearance(theme)}
      >
        <ClerkDashboardGate />
      </ClerkProvider>
    );
  }

  return (
    <DashboardShell
      isLoaded
      isAuthenticated
      user={{
        name: 'Local Owner',
        email: lang === 'uk' ? 'dev-owner (без Clerk)' : 'dev-owner (no Clerk)',
        clerkEnabled: false,
      }}
    />
  );
}

function ClerkDashboardGate() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const { lang } = usePreferences();

  useEffect(() => {
    setAuthTokenProvider(() => getToken());
    return () => setAuthTokenProvider(null);
  }, [getToken]);

  return (
    <DashboardShell
      isLoaded={isLoaded}
      isAuthenticated={Boolean(isSignedIn)}
      user={{
        name: user?.fullName || user?.username || (lang === 'uk' ? 'Користувач' : 'User'),
        email: user?.primaryEmailAddress?.emailAddress || '',
        clerkEnabled: true,
      }}
    />
  );
}

function DashboardShell({
  isLoaded,
  isAuthenticated,
  user,
}: {
  isLoaded: boolean;
  isAuthenticated: boolean;
  user: SidebarUserInfo;
}) {
  const { lang, t } = usePreferences();
  const { pathname, isDemo, activePage, queryWebsiteId, navigateUrl } = useAppRoute();
  setDemoMode(isDemo);

  const effectiveLoaded = isDemo ? true : isLoaded;
  const effectiveAuth = isAuthenticated || isDemo;
  const effectiveUser: SidebarUserInfo = isDemo
    ? { name: lang === 'uk' ? 'Демо-гість' : 'Demo Visitor', email: 'demo-saas.ihorpelykh.com', clerkEnabled: false }
    : user;

  const [websites, setWebsites] = useState<WebsiteItem[]>([]);
  const [loadingWebsites, setLoadingWebsites] = useState(true);
  const [selectedWebsiteId, setSelectedWebsiteId] = useState<string | 'all'>(queryWebsiteId);
  const [range, setRange] = useState<DateRangeKey>('30d');
  const [filters, setFilters] = useState<ActiveFilters>({});
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDomain, setNewDomain] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    setSelectedWebsiteId(queryWebsiteId);
  }, [queryWebsiteId]);

  const navigatePage = useCallback(
    (page: NavPageId, siteId = selectedWebsiteId) => navigateUrl(buildPageHref(page, siteId, isDemo)),
    [isDemo, navigateUrl, selectedWebsiteId],
  );

  const selectWebsite = useCallback(
    (id: string | 'all') => {
      setSelectedWebsiteId(id);
      navigateUrl(buildPageHref(activePage, id, isDemo));
    },
    [activePage, isDemo, navigateUrl],
  );

  const loadWebsites = useCallback(() => {
    if (!effectiveAuth) {
      setLoadingWebsites(false);
      return;
    }
    setLoadingWebsites(true);
    apiFetch<{ websites: WebsiteItem[] }>('/v1/websites')
      .then((res) => setWebsites(res.websites))
      .catch(() => {})
      .finally(() => setLoadingWebsites(false));
  }, [effectiveAuth]);

  useEffect(() => {
    if (effectiveLoaded) loadWebsites();
  }, [effectiveLoaded, isDemo, loadWebsites]);

  const handleCreateWebsite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newDomain.trim()) return;
    setCreating(true);
    try {
      const res = await apiFetch<{ website: WebsiteItem }>('/v1/websites', {
        method: 'POST',
        body: JSON.stringify({ name: newName.trim(), domain: newDomain.trim() }),
      });
      setNewName('');
      setNewDomain('');
      setIsCreateOpen(false);
      await loadWebsites();
      setSelectedWebsiteId(res.website.id);
      navigateUrl(buildPageHref('websites', res.website.id, isDemo));
    } finally {
      setCreating(false);
    }
  };

  const toggleFilter = (key: keyof ActiveFilters, value: string) =>
    setFilters((prev) => ({ ...prev, [key]: prev[key] === value ? undefined : value }));

  const activeFilterEntries = Object.entries(filters).filter(([, v]) => Boolean(v)) as Array<[keyof ActiveFilters, string]>;
  const showAnalyticsControls = ['overview', 'traffic', 'audience', 'events'].includes(activePage);
  const selectedWebsite = selectedWebsiteId === 'all' ? null : (websites.find((w) => w.id === selectedWebsiteId) ?? null);
  const isGlobalPage = ['docs', 'mcp', 'api-keys', 'links', 'settings', 'privacy'].includes(activePage);

  const docSlug = pathname.match(/^\/docs\/([^/]+)$/)?.[1] || DOCS_ARTICLES[0].slug;
  const currentDoc = DOCS_ARTICLES.find((a) => a.slug === docSlug) || DOCS_ARTICLES[0];
  const selectDocSlug = useCallback((slug: string) => navigateUrl(`/docs/${slug}`), [navigateUrl]);

  if (activePage === 'privacy') return <PrivacyPage onBack={() => navigatePage('overview')} />;

  return (
    <TooltipProvider>
      <SidebarProvider>
        <div className="flex min-h-svh w-full flex-col">
          <div className="flex flex-1">
            {activePage === 'docs' ? (
              <DocsSidebar slug={currentDoc.slug} onSelectSlug={selectDocSlug} />
            ) : (
              <AppSidebar
                activePage={activePage}
                onNavigate={(page) => navigatePage(page)}
                websites={websites}
                loadingWebsites={loadingWebsites}
                isLoaded={effectiveLoaded}
                isAuthenticated={effectiveAuth}
                selectedWebsiteId={selectedWebsiteId}
                onSelectWebsite={selectWebsite}
                onOpenCreateWebsite={() => setIsCreateOpen(true)}
                user={effectiveUser}
              />
            )}
            <SidebarInset>
              {isDemo && (
                <DemoBanner
                  isAuthenticated={isAuthenticated}
                  clerkEnabled={Boolean(CLERK_PUBLISHABLE_KEY)}
                  onExitDemo={() => navigateUrl('/')}
                />
              )}
              <DashboardHeader
                activePage={activePage}
                currentDoc={currentDoc}
                selectedWebsite={selectedWebsite}
                isGlobalPage={isGlobalPage}
                effectiveAuth={effectiveAuth}
                showAnalyticsControls={showAnalyticsControls}
                hasWebsites={websites.length > 0}
                range={range}
                onRangeChange={setRange}
                onNavigateOverview={() => navigatePage('overview')}
                onSelectDocSlug={selectDocSlug}
              />

              <div className={activePage === 'docs' ? '@container/main flex flex-1 flex-col gap-2' : '@container/main flex flex-1 flex-col gap-4 px-4 py-4 md:gap-6 md:py-6 lg:px-6'}>
                {!effectiveLoaded || (loadingWebsites && websites.length === 0 && effectiveAuth) ? (
                  <div className="flex animate-pulse flex-col gap-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <Skeleton className="h-28 w-full rounded-xl" />
                      <Skeleton className="h-28 w-full rounded-xl" />
                      <Skeleton className="h-28 w-full rounded-xl" />
                      <Skeleton className="h-28 w-full rounded-xl" />
                    </div>
                    <Skeleton className="h-72 w-full rounded-xl" />
                  </div>
                ) : activePage === 'docs' ? (
                  <DocsPage slug={currentDoc.slug} onSelectSlug={selectDocSlug} isAuthenticated={effectiveAuth} onGetToken={() => navigatePage('api-keys')} />
                ) : !effectiveAuth ? (
                  <div className="my-auto flex min-h-[60vh] flex-col items-center justify-center space-y-4 p-6 text-center">
                    <h2 className="text-base font-semibold tracking-tight text-foreground">{t.signInTitle}</h2>
                    <p className="max-w-sm text-xs text-muted-foreground">{t.signInDesc}</p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <SignInButton mode="modal"><Button size="sm">{t.signInBtn}</Button></SignInButton>
                      <Button size="sm" variant="outline" onClick={() => navigateUrl('/demo')} className="gap-1.5">
                        <Sparkles className="size-3.5 text-primary" />
                        {lang === 'uk' ? 'Живе демо' : 'Live Demo'}
                      </Button>
                    </div>
                  </div>
                ) : websites.length === 0 && !isGlobalPage && activePage !== 'websites' ? (
                  <div className="my-auto flex min-h-[60vh] flex-col items-center justify-center space-y-4 p-6 text-center">
                    <div className="rounded-full bg-secondary p-4"><Globe className="size-8 text-primary" /></div>
                    <div className="max-w-md space-y-1">
                      <h2 className="text-base font-semibold tracking-tight text-foreground">{t.noSitesTitle}</h2>
                      <p className="text-xs text-muted-foreground">{t.noSitesDesc}</p>
                    </div>
                    <Button size="sm" onClick={() => setIsCreateOpen(true)}><Plus className="size-4" />{t.addFirstSite}</Button>
                  </div>
                ) : (
                  <>
                    {showAnalyticsControls && activeFilterEntries.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {activeFilterEntries.map(([k, v]) => (
                          <Badge key={k} variant="secondary" className="gap-1 font-mono text-xs">
                            {k}: {v}
                            <button type="button" onClick={() => toggleFilter(k, v)} className="ml-0.5 cursor-pointer hover:text-foreground"><X className="size-3" /></button>
                          </Badge>
                        ))}
                        <Button size="xs" variant="ghost" onClick={() => setFilters({})} className="text-xs text-muted-foreground">{t.clearFilters}</Button>
                      </div>
                    )}
                    {activePage === 'overview' && <OverviewPage websiteId={selectedWebsiteId} range={range} onRangeChange={setRange} filters={filters} onToggleFilter={toggleFilter} />}
                    {activePage === 'realtime' && <RealtimePage websiteId={selectedWebsiteId} />}
                    {activePage === 'traffic' && <TrafficPage websiteId={selectedWebsiteId} range={range} filters={filters} onToggleFilter={toggleFilter} />}
                    {activePage === 'audience' && <AudiencePage websiteId={selectedWebsiteId} range={range} filters={filters} onToggleFilter={toggleFilter} />}
                    {activePage === 'events' && <EventsPage websiteId={selectedWebsiteId} websites={websites} range={range} filters={filters} />}
                    {activePage === 'websites' && <WebsitesPage websites={websites} onRefresh={loadWebsites} onSelectWebsite={(id) => { setSelectedWebsiteId(id); navigatePage('overview', id); }} />}
                    {activePage === 'links' && <LinksPage />}
                    {activePage === 'shares' && <SharesPage websites={websites} onRefresh={loadWebsites} />}
                    {activePage === 'mcp' && <McpPage />}
                    {activePage === 'api-keys' && <ApiKeysPage />}
                    {activePage === 'settings' && <SettingsPage />}
                  </>
                )}
              </div>
            </SidebarInset>
          </div>
          <DashboardFooter onOpenPrivacy={() => navigatePage('privacy')} />
        </div>
      </SidebarProvider>
      <CreateWebsiteDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} name={newName} domain={newDomain} creating={creating} onNameChange={setNewName} onDomainChange={setNewDomain} onSubmit={handleCreateWebsite} />
    </TooltipProvider>
  );
}
