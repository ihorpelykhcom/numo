import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { Globe, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
  type DateRangeValue,
  type Identity,
  numoRequest,
  type Website,
} from '@/lib/numo-api';
import { AddWebsiteDialog } from './add-website-dialog';
import { DateRangeBar } from './date-range-bar';
import { EventsGoalsView } from './events-goals-view';
import { ALL_NAV, MobileMenuButton, NumoSidebar, type TabId } from './numo-sidebar';
import { OverviewView } from './overview-view';
import { RealtimeView } from './realtime-view';
import { ReportsView } from './reports-view';
import { SessionsView } from './sessions-view';
import { SiteSettingsView } from './site-settings-view';

function parseAppTab(pathname: string): TabId {
  const seg = pathname.replace(/^\/app\/?/, '').split('/')[0];
  if (
    seg === 'realtime' ||
    seg === 'sessions' ||
    seg === 'events' ||
    seg === 'reports' ||
    seg === 'settings'
  ) {
    return seg;
  }
  return 'overview';
}

export function DashboardShell({
  pathname,
  dark,
  toggleTheme,
  clerkEnabled,
  userName,
  onNavigate,
}: {
  pathname: string;
  dark: boolean;
  toggleTheme: () => void;
  clerkEnabled: boolean;
  userName?: string;
  onNavigate: (path: string) => void;
}) {
  const tab = parseAppTab(pathname);
  const [dateRange, setDateRange] = useState<DateRangeValue>({ range: '7d', compare: false });
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [websites, setWebsites] = useState<Website[]>([]);
  const [selectedSiteId, setSelectedSiteId] = useState(() => localStorage.getItem('numo-active-site') || '');
  const [loading, setLoading] = useState(true);
  const [addSiteOpen, setAddSiteOpen] = useState(false);

  const handleSelectTab = (nextTab: TabId) => {
    onNavigate(nextTab === 'overview' ? '/app' : `/app/${nextTab}`);
  };

  const handleSelectSite = (id: string) => {
    setSelectedSiteId(id);
    localStorage.setItem('numo-active-site', id);
  };

  const loadBootstrap = useCallback(async () => {
    setLoading(true);
    try {
      const [meRes, sitesRes] = await Promise.all([
        numoRequest<{ identity: Identity }>('/me'),
        numoRequest<{ items: Website[] }>('/websites'),
      ]);
      setIdentity(meRes.identity);
      setWebsites(sitesRes.items);
      setSelectedSiteId((prev) =>
        sitesRes.items.some((s) => s.id === prev) ? prev : (sitesRes.items[0]?.id || ''),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  const activeSite = websites.find((w) => w.id === selectedSiteId) || websites[0] || null;
  const role = identity?.role || 'viewer';

  return (
    <TooltipProvider>
      <SidebarProvider
        className="h-dvh overflow-hidden bg-neutral-200/70 dark:bg-neutral-950"
        style={{ '--sidebar-width': '16.5rem', '--sidebar-width-icon': '4.25rem' } as CSSProperties}
      >
        <NumoSidebar
          tab={tab}
          onSelectTab={handleSelectTab}
          websites={websites}
          activeSite={activeSite}
          onSelectSite={handleSelectSite}
          onOpenAddSite={() => setAddSiteOpen(true)}
          identity={identity}
          userName={userName}
          clerkEnabled={clerkEnabled}
          dark={dark}
          onToggleTheme={toggleTheme}
          onNavigate={onNavigate}
        />

        <SidebarInset className="m-3 h-[calc(100dvh-1.5rem)] w-auto min-w-0 overflow-hidden rounded-2xl bg-background md:ml-0">
          <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto scroll-smooth">
            <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-border/50 bg-background/85 px-4 py-3 backdrop-blur-xl sm:px-6">
              <div className="flex items-center gap-2.5">
                <MobileMenuButton />
                <h1 className="text-base font-semibold tracking-tight">
                  {ALL_NAV.find((i) => i.id === tab)?.label}
                </h1>
                {activeSite && (
                  <span className="hidden rounded-lg bg-muted/60 px-2 py-0.5 text-xs text-muted-foreground sm:inline">
                    {activeSite.domain}
                  </span>
                )}
              </div>

              {activeSite && (tab === 'overview' || tab === 'sessions' || tab === 'events' || tab === 'reports') && (
                <DateRangeBar
                  value={dateRange}
                  onChange={setDateRange}
                  showCompare={tab === 'overview'}
                />
              )}
            </header>

            <main key={`${tab}:${activeSite?.id || 'empty'}`} className="page-enter flex-1 p-4 sm:p-6">
              {loading ? (
                <p className="py-12 text-center text-sm text-muted-foreground">Завантаження Numo…</p>
              ) : !activeSite ? (
                <div className="mx-auto flex min-h-[calc(100dvh-10rem)] max-w-sm flex-col items-center justify-center gap-4 text-center">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-muted text-foreground">
                    <Globe className="size-5" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h2 className="text-lg font-semibold tracking-tight">Ще немає жодного сайту</h2>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Додайте ваш перший домен, щоб переглядати аналітику, сесії, події та звіти.
                    </p>
                  </div>
                  <Button type="button" onClick={() => setAddSiteOpen(true)} className="h-10 gap-1.5 rounded-xl px-5 text-xs font-medium">
                    <Plus className="size-4" /> Додати сайт
                  </Button>
                </div>
              ) : (
                <>
                  {tab === 'overview' && <OverviewView website={activeSite} dateRange={dateRange} />}
                  {tab === 'realtime' && <RealtimeView website={activeSite} />}
                  {tab === 'sessions' && <SessionsView website={activeSite} dateRange={dateRange} />}
                  {tab === 'events' && <EventsGoalsView website={activeSite} range={dateRange.range} role={role} />}
                  {tab === 'reports' && <ReportsView website={activeSite} dateRange={dateRange} />}
                  {tab === 'settings' && (
                    <SiteSettingsView website={activeSite} identity={identity} onSiteDeleted={loadBootstrap} />
                  )}
                </>
              )}
            </main>
          </div>
        </SidebarInset>

        <AddWebsiteDialog
          open={addSiteOpen}
          onOpenChange={setAddSiteOpen}
          onCreated={async (site) => {
            await loadBootstrap();
            handleSelectSite(site.id);
          }}
        />
      </SidebarProvider>
    </TooltipProvider>
  );
}
