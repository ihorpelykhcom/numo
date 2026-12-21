import { Activity, Clock, Eye, TrendingDown, TrendingUp, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDuration, type OverviewResponse } from '@/lib/api';
import { usePreferences } from '@/lib/preferences';

function DeltaBadge({ delta, positiveGood = true }: { delta: number; positiveGood?: boolean }) {
  if (delta === 0) {
    return (
      <Badge
        variant="outline"
        className="flex items-center gap-1 rounded-md border-border/60 bg-muted/40 text-[11px] font-medium text-muted-foreground"
      >
        0%
      </Badge>
    );
  }
  const isUp = delta > 0;
  const isGood = positiveGood ? isUp : !isUp;
  return (
    <Badge
      variant="outline"
      className={
        isGood
          ? 'flex items-center gap-1 rounded-md border-emerald-500/20 bg-emerald-500/10 text-[11px] font-medium text-emerald-500 dark:text-emerald-400'
          : 'flex items-center gap-1 rounded-md border-rose-500/20 bg-rose-500/10 text-[11px] font-medium text-rose-500 dark:text-rose-400'
      }
    >
      {isUp ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
      {isUp ? `+${delta}%` : `${delta}%`}
    </Badge>
  );
}

export function OverviewKpiCards({
  kpis,
  loading,
}: {
  kpis: OverviewResponse['kpis'] | undefined;
  loading: boolean;
}) {
  const { t } = usePreferences();

  return (
    <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      <Card className="@container/card relative overflow-hidden border-border/60 bg-card shadow-xs">
        <CardHeader className="relative pb-2">
          <CardDescription className="text-xs font-medium">{t.totalPageviews}</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl mt-1 text-2xl font-bold tracking-tight tabular-nums text-foreground">
            {loading || !kpis ? <Skeleton className="h-8 w-24" /> : kpis.pageviews.toLocaleString()}
          </CardTitle>
          <div className="absolute right-4 top-4">
            {kpis ? <DeltaBadge delta={kpis.deltas.pageviews} /> : <Skeleton className="h-5 w-14" />}
          </div>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1 pt-1 text-xs">
          <div className="line-clamp-1 flex items-center gap-1.5 font-medium text-foreground">
            {t.pageviewsSub}
            <Eye className="size-3.5 text-muted-foreground" />
          </div>
          <div className="text-[11px] text-muted-foreground">{t.trafficTrendSub}</div>
        </CardFooter>
      </Card>

      <Card className="@container/card relative overflow-hidden border-border/60 bg-card shadow-xs">
        <CardHeader className="relative pb-2">
          <CardDescription className="text-xs font-medium">{t.uniqueVisitors}</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl mt-1 text-2xl font-bold tracking-tight tabular-nums text-foreground">
            {loading || !kpis ? <Skeleton className="h-8 w-24" /> : kpis.visitors.toLocaleString()}
          </CardTitle>
          <div className="absolute right-4 top-4">
            {kpis ? <DeltaBadge delta={kpis.deltas.visitors} /> : <Skeleton className="h-5 w-14" />}
          </div>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1 pt-1 text-xs">
          <div className="line-clamp-1 flex items-center gap-1.5 font-medium text-foreground">
            {kpis ? `${kpis.visits.toLocaleString()} ${t.visitsSuffix}` : t.uniqueVisitors}
            <Users className="size-3.5 text-muted-foreground" />
          </div>
          <div className="text-[11px] text-muted-foreground">{t.trafficTrendSub}</div>
        </CardFooter>
      </Card>

      <Card className="@container/card relative overflow-hidden border-border/60 bg-card shadow-xs">
        <CardHeader className="relative pb-2">
          <CardDescription className="text-xs font-medium">{t.bounceRate}</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl mt-1 text-2xl font-bold tracking-tight tabular-nums text-foreground">
            {loading || !kpis ? <Skeleton className="h-8 w-20" /> : `${kpis.bounceRate}%`}
          </CardTitle>
          <div className="absolute right-4 top-4">
            {kpis ? (
              <DeltaBadge delta={kpis.deltas.bounceRate} positiveGood={false} />
            ) : (
              <Skeleton className="h-5 w-14" />
            )}
          </div>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1 pt-1 text-xs">
          <div className="line-clamp-1 flex items-center gap-1.5 font-medium text-foreground">
            {t.singlePageVisits}
            <Activity className="size-3.5 text-muted-foreground" />
          </div>
          <div className="text-[11px] text-muted-foreground">{t.trafficTrendSub}</div>
        </CardFooter>
      </Card>

      <Card className="@container/card relative overflow-hidden border-border/60 bg-card shadow-xs">
        <CardHeader className="relative pb-2">
          <CardDescription className="text-xs font-medium">{t.avgDuration}</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl mt-1 text-2xl font-bold tracking-tight tabular-nums text-foreground">
            {loading || !kpis ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              formatDuration(kpis.avgDurationSec)
            )}
          </CardTitle>
          <div className="absolute right-4 top-4">
            {kpis ? (
              <DeltaBadge delta={kpis.deltas.avgDurationSec} />
            ) : (
              <Skeleton className="h-5 w-14" />
            )}
          </div>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1 pt-1 text-xs">
          <div className="line-clamp-1 flex items-center gap-1.5 font-medium text-foreground">
            {t.avgTimeSub}
            <Clock className="size-3.5 text-muted-foreground" />
          </div>
          <div className="text-[11px] text-muted-foreground">{t.trafficTrendSub}</div>
        </CardFooter>
      </Card>
    </div>
  );
}
