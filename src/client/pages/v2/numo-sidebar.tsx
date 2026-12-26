import { UserButton } from '@clerk/react';
import {
  Activity,
  BarChart3,
  Check,
  ChevronsUpDown,
  FileBarChart2,
  Globe,
  Menu,
  Moon,
  Plus,
  Settings,
  Sun,
  Target,
  Users,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import type { Identity, Website } from '@/lib/numo-api';

export type TabId = 'overview' | 'realtime' | 'sessions' | 'events' | 'reports' | 'settings';

export const ANALYTICS_NAV: Array<{ id: TabId; label: string; icon: typeof BarChart3 }> = [
  { id: 'overview', label: 'Огляд', icon: BarChart3 },
  { id: 'realtime', label: 'Realtime', icon: Activity },
  { id: 'sessions', label: 'Сесії', icon: Users },
  { id: 'events', label: 'Події та Цілі', icon: Target },
  { id: 'reports', label: 'Звіти', icon: FileBarChart2 },
];

export const SITE_TOOLS_NAV: Array<{ id: TabId; label: string; icon: typeof BarChart3 }> = [
  { id: 'settings', label: 'Налаштування', icon: Settings },
];

export const ALL_NAV = [...ANALYTICS_NAV, ...SITE_TOOLS_NAV];

export function NumoSidebar({
  tab,
  onSelectTab,
  websites,
  activeSite,
  onSelectSite,
  onOpenAddSite,
  identity,
  userName,
  clerkEnabled,
  dark,
  onToggleTheme,
  onNavigate,
}: {
  tab: TabId;
  onSelectTab: (id: TabId) => void;
  websites: Website[];
  activeSite: Website | null;
  onSelectSite: (id: string) => void;
  onOpenAddSite: () => void;
  identity: Identity | null;
  userName?: string;
  clerkEnabled?: boolean;
  dark: boolean;
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}) {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const isCollapsed = state === 'collapsed' && !isMobile;

  const renderNavGroup = (label: string, items: typeof ANALYTICS_NAV) => (
    <SidebarGroup>
      {!isCollapsed && (
        <SidebarGroupLabel className="px-2.5 text-[11px] font-medium text-muted-foreground/80">
          {label}
        </SidebarGroupLabel>
      )}
      <SidebarMenu className="gap-1 group-data-[collapsible=icon]:items-center">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <SidebarMenuItem key={item.id}>
              <SidebarMenuButton
                tooltip={item.label}
                isActive={tab === item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  if (isMobile) setOpenMobile(false);
                }}
                className="h-9.5 gap-2.5 rounded-xl px-2.5 text-[13px] font-medium group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
              >
                <Icon className="size-4 shrink-0" />
                {!isCollapsed && <span>{item.label}</span>}
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );

  return (
    <Sidebar side="left" variant="floating" collapsible="icon" className="p-3 **:data-[slot=sidebar-inner]:rounded-2xl">
      <SidebarHeader className="flex flex-col gap-2.5 p-2.5">
        {/* Brand row */}
        <div className="flex items-center justify-between gap-2 px-0.5 group-data-[collapsible=icon]:justify-center">
          <div className="flex min-w-0 items-center gap-2 group-data-[collapsible=icon]:hidden">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
              N
            </div>
            <span className="truncate text-sm font-semibold tracking-tight">Numo</span>
          </div>
          {isMobile ? (
            <Button type="button" variant="ghost" size="icon" onClick={() => setOpenMobile(false)} className="size-7">
              <X className="size-4" />
            </Button>
          ) : (
            <SidebarTrigger className="size-7 shrink-0" />
          )}
        </div>

        {/* Website Switcher Dropdown (Linear/Vercel style) */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center justify-between gap-2 rounded-xl border border-border/70 bg-background/70 px-2.5 py-2 text-left transition-colors hover:bg-accent/60 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-semibold text-foreground">
                  {activeSite ? activeSite.name.slice(0, 1).toUpperCase() : <Globe className="size-3.5" />}
                </div>
                {!isCollapsed && (
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold leading-tight text-foreground">
                      {activeSite ? activeSite.name : 'Обрати сайт'}
                    </div>
                    <div className="truncate text-[11px] leading-tight text-muted-foreground">
                      {activeSite ? activeSite.domain : 'Ще немає сайтів'}
                    </div>
                  </div>
                )}
              </div>
              {!isCollapsed && <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />}
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="start" className="w-60 rounded-xl p-1.5">
            <DropdownMenuLabel className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
              Ваші сайти ({websites.length})
            </DropdownMenuLabel>
            {websites.length === 0 ? (
              <div className="px-2 py-2 text-xs text-muted-foreground">Список порожній</div>
            ) : (
              websites.map((w) => {
                const isSelected = activeSite?.id === w.id;
                const isShared = identity && w.ownerId !== identity.userId;
                return (
                  <DropdownMenuItem
                    key={w.id}
                    onClick={() => {
                      onSelectSite(w.id);
                      if (isMobile) setOpenMobile(false);
                    }}
                    className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-medium">{w.name}</span>
                        {isShared && (
                          <Badge variant="outline" className="rounded px-1 py-0 text-[9px]">
                            спільний
                          </Badge>
                        )}
                      </div>
                      <div className="truncate text-[11px] text-muted-foreground">{w.domain}</div>
                    </div>
                    {isSelected && <Check className="size-3.5 shrink-0 text-primary" />}
                  </DropdownMenuItem>
                );
              })
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                onOpenAddSite();
                if (isMobile) setOpenMobile(false);
              }}
              className="gap-2 rounded-lg px-2 py-2 text-xs font-medium text-primary"
            >
              <Plus className="size-3.5" />
              Додати сайт
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarHeader>

      <SidebarContent className="no-scrollbar px-1">
        {renderNavGroup('Аналітика', ANALYTICS_NAV)}
        {renderNavGroup('Сайт', SITE_TOOLS_NAV)}
      </SidebarContent>

      <SidebarFooter className="p-2.5 pt-1">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-muted/60 p-2 group-data-[collapsible=icon]:justify-center">
          {!isCollapsed && (
            <div className="flex min-w-0 items-center gap-2">
              {clerkEnabled && <UserButton />}
              <div className="min-w-0">
                <div className="truncate text-xs font-medium">{userName || 'Профіль'}</div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {identity?.role || 'owner'}
                </div>
              </div>
            </div>
          )}
          <Button type="button" variant="ghost" size="icon" onClick={onToggleTheme} className="size-8 shrink-0 rounded-lg">
            {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
        </div>
        {!isCollapsed && (
          <nav aria-label="Юридичні посилання" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 pt-1.5 text-[10px] text-muted-foreground">
            <button type="button" onClick={() => onNavigate('/privacy')} className="hover:text-foreground">Конфіденційність</button>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={() => onNavigate('/terms')} className="hover:text-foreground">Умови</button>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={() => onNavigate('/cookies')} className="hover:text-foreground">Cookies</button>
          </nav>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}

export function MobileMenuButton() {
  const { toggleSidebar } = useSidebar();
  return (
    <Button type="button" variant="outline" size="icon" onClick={toggleSidebar} className="size-8 rounded-xl md:hidden">
      <Menu className="size-4" />
    </Button>
  );
}
