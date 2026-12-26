import { useCallback, useEffect, useState } from 'react';
import { DollarSign, Filter, GitBranch, Play, Repeat, Route, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  type AttributionRow,
  buildAnalyticsQS,
  type DateRangeValue,
  type FunnelStepResult,
  type JourneyRow,
  type MetricRow,
  numoRequest,
  type RetentionRow,
  type RevenueSummary,
  type Website,
} from '@/lib/numo-api';
import {
  AttributionPanel,
  JourneyPanel,
  RetentionPanel,
  RevenuePanel,
  UtmPanel,
} from './report-extra-panels';
import { type FunnelStepDraft, ReportFunnelPanel } from './report-funnel-panel';

type ReportKind = 'funnel' | 'retention' | 'journey' | 'utm' | 'attribution' | 'revenue';

const REPORT_TABS: Array<{ id: ReportKind; label: string; icon: typeof Filter }> = [
  { id: 'funnel', label: 'Воронки', icon: Filter },
  { id: 'retention', label: 'Утримання', icon: Repeat },
  { id: 'journey', label: 'Шлях', icon: Route },
  { id: 'utm', label: 'UTM', icon: Tag },
  { id: 'attribution', label: 'Атрибуція', icon: GitBranch },
  { id: 'revenue', label: 'Дохід', icon: DollarSign },
];

export function ReportsView({ website, dateRange }: { website: Website; dateRange: DateRangeValue }) {
  const [kind, setKind] = useState<ReportKind>('funnel');
  const [loading, setLoading] = useState(false);

  const [steps, setSteps] = useState<FunnelStepDraft[]>([
    { type: 'url', value: '/' },
    { type: 'url', value: '/pricing' },
  ]);
  const [funnelRes, setFunnelRes] = useState<FunnelStepResult[]>([]);
  const [retentionRes, setRetentionRes] = useState<RetentionRow[]>([]);
  const [journeyRes, setJourneyRes] = useState<JourneyRow[]>([]);
  const [utmRes, setUtmRes] = useState<{ sources: MetricRow[]; mediums: MetricRow[]; campaigns: MetricRow[] }>({
    sources: [],
    mediums: [],
    campaigns: [],
  });
  const [attrModel, setAttrModel] = useState<'first-click' | 'last-click'>('last-click');
  const [attrGoalType, setAttrGoalType] = useState<'url' | 'event'>('url');
  const [attrGoalValue, setAttrGoalValue] = useState('/thank-you');
  const [attrRes, setAttrRes] = useState<AttributionRow[]>([]);
  const [revRes, setRevRes] = useState<RevenueSummary | null>(null);

  const runReport = useCallback(async () => {
    setLoading(true);
    try {
      const qs = buildAnalyticsQS(website.id, dateRange);
      if (kind === 'funnel') {
        const res = await numoRequest<{ steps: FunnelStepResult[] }>('/reports/funnel', {
          method: 'POST',
          body: {
            websiteId: website.id,
            range: dateRange.range,
            startAt: dateRange.startAt,
            endAt: dateRange.endAt,
            steps: steps.filter((s) => s.value.trim()),
          },
        });
        setFunnelRes(res.steps);
      } else if (kind === 'retention') {
        const res = await numoRequest<{ rows: RetentionRow[] }>(`/reports/retention?${qs}`);
        setRetentionRes(res.rows);
      } else if (kind === 'journey') {
        const res = await numoRequest<{ rows: JourneyRow[] }>(`/reports/journey?${qs}&steps=4`);
        setJourneyRes(res.rows);
      } else if (kind === 'utm') {
        const [s, m, c] = await Promise.all([
          numoRequest<{ items: MetricRow[] }>(`/analytics/metrics?${qs}&type=utmSource`),
          numoRequest<{ items: MetricRow[] }>(`/analytics/metrics?${qs}&type=utmMedium`),
          numoRequest<{ items: MetricRow[] }>(`/analytics/metrics?${qs}&type=utmCampaign`),
        ]);
        setUtmRes({ sources: s.items, mediums: m.items, campaigns: c.items });
      } else if (kind === 'attribution') {
        const aqs = buildAnalyticsQS(website.id, dateRange, undefined, {
          model: attrModel,
          goalType: attrGoalType,
          goalValue: attrGoalValue.trim() || '/',
        });
        const res = await numoRequest<{ rows: AttributionRow[] }>(`/reports/attribution?${aqs}`);
        setAttrRes(res.rows);
      } else if (kind === 'revenue') {
        const res = await numoRequest<RevenueSummary>(`/reports/revenue?${qs}&currency=USD`);
        setRevRes(res);
      }
    } finally {
      setLoading(false);
    }
  }, [website.id, dateRange, kind, steps, attrModel, attrGoalType, attrGoalValue]);

  useEffect(() => {
    void runReport();
  }, [kind, website.id, dateRange]);

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-xl border border-border/70 bg-muted/30 p-1">
          {REPORT_TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setKind(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  kind === t.id ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="size-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <Button type="button" size="sm" disabled={loading} onClick={() => void runReport()} className="h-9 gap-1.5 rounded-xl px-4 text-xs font-medium">
          <Play className="size-3.5" />
          {loading ? 'Рахую…' : 'Запустити звіт'}
        </Button>
      </div>

      {kind === 'funnel' && (
        <ReportFunnelPanel steps={steps} onChangeSteps={setSteps} results={funnelRes} />
      )}
      {kind === 'retention' && <RetentionPanel rows={retentionRes} />}
      {kind === 'journey' && <JourneyPanel rows={journeyRes} />}
      {kind === 'utm' && <UtmPanel data={utmRes} />}
      {kind === 'attribution' && (
        <AttributionPanel
          model={attrModel}
          goalType={attrGoalType}
          goalValue={attrGoalValue}
          rows={attrRes}
          onModelChange={setAttrModel}
          onToggleGoalType={() => setAttrGoalType((t) => (t === 'url' ? 'event' : 'url'))}
          onGoalValueChange={setAttrGoalValue}
        />
      )}
      {kind === 'revenue' && <RevenuePanel data={revRes} />}
    </div>
  );
}
