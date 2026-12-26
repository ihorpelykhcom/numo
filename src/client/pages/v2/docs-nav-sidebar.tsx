import {
  ArrowLeft,
  BookOpen,
  Bot,
  Code2,
  ExternalLink,
  KeyRound,
  Moon,
  Rocket,
  Sun,
  Tag,
  Terminal,
  X,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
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
import type { DocArticle } from '@/features/docs/articles';

const SLUG_ICONS: Record<string, typeof BookOpen> = {
  overview: Rocket,
  tracker: Code2,
  utm: Tag,
  events: Zap,
  auth: KeyRound,
  endpoints: Terminal,
  mcp: Bot,
};

export function DocsNavSidebar({
  categories,
  activeSlug,
  onSelectSlug,
  onNavigate,
  dark,
  onToggleTheme,
}: {
  categories: Record<string, DocArticle[]>;
  activeSlug: string;
  onSelectSlug: (slug: string) => void;
  onNavigate: (path: string) => void;
  dark: boolean;
  onToggleTheme: () => void;
}) {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const isCollapsed = state === 'collapsed' && !isMobile;

  return (
    <Sidebar
      side="left"
      variant="floating"
      collapsible="icon"
      className="p-3 **:data-[slot=sidebar-inner]:rounded-2xl"
    >
      <SidebarHeader className="flex flex-col gap-2 p-2.5">
        <div className="flex items-center justify-between gap-2 px-0.5 group-data-[collapsible=icon]:justify-center">
          <button
            type="button"
            onClick={() => onSelectSlug('overview')}
            className="flex min-w-0 items-center gap-2 text-left group-data-[collapsible=icon]:hidden"
          >
            <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
              N
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold leading-tight tracking-tight">
                Numo Docs
              </div>
              <div className="truncate text-[11px] leading-tight text-muted-foreground">
                Довідник і API
              </div>
            </div>
          </button>

          {isMobile ? (
            <Button type="button" variant="ghost" size="icon" onClick={() => setOpenMobile(false)} className="size-7">
              <X className="size-4" />
            </Button>
          ) : (
            <SidebarTrigger className="size-7 shrink-0" />
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 group-data-[collapsible=icon]:px-0">
        {Object.entries(categories).map(([category, items]) => (
          <SidebarGroup key={category} className="px-0 py-1.5">
            {!isCollapsed && (
              <SidebarGroupLabel className="px-2.5 text-[11px] font-medium text-muted-foreground/80">
                {category}
              </SidebarGroupLabel>
            )}
            <SidebarMenu className="gap-1 group-data-[collapsible=icon]:items-center">
              {items.map((it) => {
                const Icon = SLUG_ICONS[it.slug] || BookOpen;
                const active = it.slug === activeSlug;
                return (
                  <SidebarMenuItem key={it.slug}>
                    <SidebarMenuButton
                      tooltip={it.title}
                      isActive={active}
                      onClick={() => {
                        onSelectSlug(it.slug);
                        if (isMobile) setOpenMobile(false);
                      }}
                      className="h-9.5 gap-2.5 rounded-xl px-2.5 text-[13px] font-medium group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
                    >
                      <Icon className="size-4 shrink-0" />
                      {!isCollapsed && (
                        <>
                          <span className="min-w-0 flex-1 truncate">{it.title}</span>
                          {it.badge && (
                            <Badge
                              variant={active ? 'secondary' : 'outline'}
                              className="h-5 shrink-0 rounded-md px-1.5 font-mono text-[10px] font-semibold"
                            >
                              {it.badge}
                            </Badge>
                          )}
                        </>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="gap-1.5 p-2.5 group-data-[collapsible=icon]:px-0">
        <Separator className="mb-1 opacity-60" />
        <SidebarMenu className="gap-1 group-data-[collapsible=icon]:items-center">
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="llms.txt (для ШІ)" className="h-9 gap-2.5 rounded-xl px-2.5 text-xs group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
              <a href="/llms.txt" target="_blank" rel="noopener noreferrer">
                <Bot className="size-4 shrink-0" />
                {!isCollapsed && (
                  <>
                    <span className="flex-1 truncate">llms.txt (для ШІ)</span>
                    <ExternalLink className="size-3 opacity-60" />
                  </>
                )}
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip={dark ? 'Світла тема' : 'Темна тема'}
              onClick={onToggleTheme}
              className="h-9 gap-2.5 rounded-xl px-2.5 text-xs group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
            >
              {dark ? <Sun className="size-4 shrink-0" /> : <Moon className="size-4 shrink-0" />}
              {!isCollapsed && <span>{dark ? 'Світла тема' : 'Темна тема'}</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="На сайт Numo"
              onClick={() => onNavigate('/')}
              className="h-9 gap-2.5 rounded-xl px-2.5 text-xs group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
            >
              <ArrowLeft className="size-4 shrink-0" />
              {!isCollapsed && <span>На головну</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        {!isCollapsed && (
          <nav aria-label="Юридичні посилання" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 pt-1 text-[10px] text-muted-foreground">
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
