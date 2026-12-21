import { type NavPageId, PAGE_TITLES } from '@/components/app-sidebar';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { DocArticle } from '@/features/docs/articles';
import type { DateRangeKey, WebsiteItem } from '@/lib/api';
import { usePreferences } from '@/lib/preferences';

interface DashboardHeaderProps {
  activePage: NavPageId;
  currentDoc: DocArticle;
  selectedWebsite: WebsiteItem | null;
  isGlobalPage: boolean;
  effectiveAuth: boolean;
  showAnalyticsControls: boolean;
  hasWebsites: boolean;
  range: DateRangeKey;
  onRangeChange: (r: DateRangeKey) => void;
  onNavigateOverview: () => void;
  onSelectDocSlug: (slug: string) => void;
}

export function DashboardHeader({
  activePage,
  currentDoc,
  selectedWebsite,
  isGlobalPage,
  effectiveAuth,
  showAnalyticsControls,
  hasWebsites,
  range,
  onRangeChange,
  onNavigateOverview,
  onSelectDocSlug,
}: DashboardHeaderProps) {
  const { t } = usePreferences();

  return (
    <header className="group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 flex h-14 shrink-0 items-center justify-between border-b border-border/60 bg-background/95 px-4 backdrop-blur transition-[width,height] ease-linear lg:px-6">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-foreground" />
        <Separator orientation="vertical" className="mx-1 h-4 bg-border/80" />
        <Breadcrumb>
          <BreadcrumbList className="text-xs">
            <BreadcrumbItem className="hidden sm:inline-flex">
              <BreadcrumbLink asChild>
                <button
                  type="button"
                  onClick={onNavigateOverview}
                  className="cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  {t.dashboard}
                </button>
              </BreadcrumbLink>
            </BreadcrumbItem>

            {activePage === 'docs' ? (
              <>
                <BreadcrumbSeparator className="hidden text-muted-foreground/40 sm:inline-flex" />
                <BreadcrumbItem className="hidden sm:inline-flex">
                  <BreadcrumbLink asChild>
                    <a
                      href="/docs/overview"
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectDocSlug('overview');
                      }}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      {t.docs}
                    </a>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden text-muted-foreground/40 md:inline-flex" />
                <BreadcrumbItem className="hidden md:inline-flex">
                  <span className="font-normal text-muted-foreground/80">
                    {currentDoc.category}
                  </span>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="text-muted-foreground/40" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="max-w-[240px] truncate font-semibold text-primary">
                    {currentDoc.title}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            ) : (
              <>
                {selectedWebsite && !isGlobalPage && effectiveAuth && (
                  <>
                    <BreadcrumbSeparator className="hidden text-muted-foreground/40 sm:inline-flex" />
                    <BreadcrumbItem>
                      <span className="max-w-[160px] truncate font-medium text-foreground">
                        {selectedWebsite.name}
                      </span>
                    </BreadcrumbItem>
                  </>
                )}

                <BreadcrumbSeparator className="text-muted-foreground/40" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="truncate font-semibold text-primary">
                    {(t as Record<string, string>)[activePage === 'api-keys' ? 'apiKeys' : activePage] ??
                      PAGE_TITLES[activePage]}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {effectiveAuth && showAnalyticsControls && hasWebsites && (
        <Select value={range} onValueChange={(v) => onRangeChange(v as DateRangeKey)}>
          <SelectTrigger className="h-8 w-[145px] text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="24h">{t.range24h}</SelectItem>
            <SelectItem value="7d">{t.range7d}</SelectItem>
            <SelectItem value="30d">{t.range30d}</SelectItem>
            <SelectItem value="90d">{t.range90d}</SelectItem>
          </SelectContent>
        </Select>
      )}
    </header>
  );
}
