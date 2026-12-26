import { useCallback, useEffect, useState } from 'react';
import { Bot, Check, CheckCircle2, Code2, Copy, Radio, RotateCcw, Shield, Trash2, UserPlus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  type APIKey,
  type Identity,
  numoRequest,
  type RealtimeStats,
  type Website,
  type WebsiteAccess,
} from '@/lib/numo-api';
import { ApiKeysSection } from './api-keys-section';
import { InviteMemberDialog } from './invite-member-dialog';
import { Disclosure, StatusNotice } from './wizard-primitives';

export function SiteSettingsView({
  website,
  identity,
  onSiteDeleted,
}: {
  website: Website;
  identity: Identity | null;
  onSiteDeleted: () => Promise<void>;
}) {
  const isSiteOwner =
    identity?.role === 'owner' &&
    (website.ownerId === identity.userId || website.orgId === identity.orgId);

  const [siteAccess, setSiteAccess] = useState<WebsiteAccess[]>([]);
  const [apiKeys, setApiKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);
  const [copiedMcp, setCopiedMcp] = useState(false);
  const [checking, setChecking] = useState(false);
  const [trackerStatus, setTrackerStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const snippet = `<script defer src="https://numo.ihorpelykh.com/script.js" data-website-id="${website.id}"></script>`;
  const mcpConfig = JSON.stringify(
    {
      mcpServers: {
        numo: {
          url: `${window.location.origin}/mcp`,
          headers: { Authorization: 'Bearer numo_YOUR_API_KEY' },
        },
      },
    },
    null,
    2,
  );

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 3000);
  };

  const loadOwnerData = useCallback(async () => {
    if (!isSiteOwner) return;
    setLoading(true);
    setError('');
    try {
      const [acc, keys] = await Promise.all([
        numoRequest<{ websiteAccess: WebsiteAccess[] }>('/access'),
        numoRequest<{ items: APIKey[] }>('/api-keys'),
      ]);
      setSiteAccess(acc.websiteAccess.filter((a) => a.websiteId === website.id));
      setApiKeys(keys.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося завантажити налаштування');
    } finally {
      setLoading(false);
    }
  }, [isSiteOwner, website.id]);

  useEffect(() => {
    void loadOwnerData();
  }, [loadOwnerData]);

  const copySnippet = async () => {
    await navigator.clipboard.writeText(snippet).catch(() => {});
    setCopied(true);
    flash('Код трекера скопійовано');
    window.setTimeout(() => setCopied(false), 1800);
  };

  const copyMcpConfig = async () => {
    await navigator.clipboard.writeText(mcpConfig).catch(() => {});
    setCopiedMcp(true);
    flash('Конфігурацію MCP скопійовано');
    window.setTimeout(() => setCopiedMcp(false), 1800);
  };

  const verifyTracker = async () => {
    setChecking(true);
    try {
      const rt = await numoRequest<RealtimeStats>(
        `/analytics/realtime?websiteId=${encodeURIComponent(website.id)}`,
      );
      if (rt.events.length > 0) {
        const last = new Date(rt.events[0].createdAt * 1000).toLocaleTimeString('uk-UA');
        setTrackerStatus({
          ok: true,
          text: `Трекер активний — остання подія о ${last} (${rt.views} переглядів за 30 хв)`,
        });
      } else {
        setTrackerStatus({
          ok: false,
          text: `Подій для ${website.domain} ще не надходило. Вставте скрипт у <head> та відкрийте сайт.`,
        });
      }
    } finally {
      setChecking(false);
    }
  };

  const handleRevoke = async (userId: string) => {
    if (!window.confirm(`Забрати доступ для ${userId}?`)) return;
    await numoRequest(
      `/access/websites/${encodeURIComponent(website.id)}/${encodeURIComponent(userId)}`,
      { method: 'DELETE' },
    );
    await loadOwnerData();
    flash(`Доступ для ${userId} скасовано`);
  };

  const handleResetData = async () => {
    if (!window.confirm(`Очистити всю статистику для «${website.name}»? Сам сайт і трекер залишаться.`)) return;
    setResetting(true);
    try {
      await numoRequest(`/websites/${encodeURIComponent(website.id)}/reset`, { method: 'POST' });
      flash(`Дані для ${website.domain} очищено`);
    } finally {
      setResetting(false);
    }
  };

  const handleDeleteSite = async () => {
    if (!window.confirm(`Видалити сайт «${website.name}» та всю його аналітику?`)) return;
    setDeleting(true);
    try {
      await numoRequest(`/websites/${encodeURIComponent(website.id)}`, { method: 'DELETE' });
      await onSiteDeleted();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <StatusNotice tone="success" message={notice} />
      <StatusNotice tone="error" message={error} />

      <Card className="rounded-2xl border-border/70 shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Code2 className="size-4" /> Код трекера для {website.domain}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="relative rounded-xl border border-border/60 bg-muted/40 p-3.5">
            <code className="block break-all pr-10 text-xs leading-relaxed text-foreground">
              {snippet}
            </code>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              aria-label="Копіювати код трекера"
              onClick={() => void copySnippet()}
              className="absolute right-2.5 top-2.5 size-7 rounded-lg"
            >
              {copied ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              ID сайту: <code className="rounded bg-muted px-1.5 py-0.5">{website.id}</code>
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={checking}
              onClick={() => void verifyTracker()}
              className="h-8 gap-1.5 rounded-xl text-xs"
            >
              <Radio className="size-3.5" />
              {checking ? 'Перевіряю…' : 'Перевірити підключення'}
            </Button>
          </div>
          {trackerStatus && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                trackerStatus.ok
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-border/70 bg-muted/40 text-muted-foreground'
              }`}
            >
              {trackerStatus.ok && <CheckCircle2 className="size-3.5 shrink-0" />}
              <span>{trackerStatus.text}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {isSiteOwner && (
        <Card className="rounded-2xl border-border/70 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Shield className="size-4" /> Доступ до {website.name}
            </CardTitle>
            <Button type="button" onClick={() => setInviteOpen(true)} className="h-8 gap-1.5 rounded-xl px-3.5 text-xs font-medium">
              <UserPlus className="size-3.5" /> Запросити
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {loading ? (
              <p className="py-4 text-center text-xs text-muted-foreground">Завантаження списку…</p>
            ) : siteAccess.length === 0 ? (
              <p className="py-2 text-xs text-muted-foreground">
                Поки лише ви маєте доступ до цього сайту. Натисніть «Запросити», щоб додати клієнта або колегу.
              </p>
            ) : (
              siteAccess.map((acc) => (
                <div
                  key={acc.userId}
                  className="flex items-center justify-between rounded-xl bg-muted/40 px-4 py-2.5 text-xs"
                >
                  <span className="font-medium">{acc.userId}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="rounded-lg uppercase text-[10px]">
                      {acc.role}
                    </Badge>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Забрати доступ у ${acc.userId}`}
                      onClick={() => void handleRevoke(acc.userId)}
                      className="size-7 rounded-lg text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {isSiteOwner && (
        <Disclosure label="Додатково (API-ключі, MCP та скидання)">
          <ApiKeysSection apiKeys={apiKeys} onReload={loadOwnerData} onNotify={flash} />

          <div className="mt-2 flex flex-col gap-2 rounded-xl border border-border/70 bg-background/80 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-semibold">
                <Bot className="size-3.5" /> Підключення AI через MCP
              </span>
              <Button type="button" variant="outline" size="sm" onClick={() => void copyMcpConfig()} className="h-7 gap-1.5 rounded-lg text-xs">
                {copiedMcp ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
                {copiedMcp ? 'Скопійовано' : 'Копіювати JSON'}
              </Button>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-muted/50 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
              {mcpConfig}
            </pre>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border/70 bg-background/80 p-4">
            <div>
              <div className="text-xs font-semibold">Скинути статистику</div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Видалить усі перегляди, події та сесії для <b>{website.domain}</b>. Сам сайт залишиться.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={resetting}
              onClick={() => void handleResetData()}
              className="h-9 gap-1.5 rounded-xl text-xs"
            >
              <RotateCcw className="size-3.5" />
              {resetting ? 'Очищаю…' : 'Скинути дані'}
            </Button>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-destructive/30 bg-background/80 p-4">
            <div>
              <div className="text-xs font-semibold text-destructive">Видалити сайт</div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Видалить <b>{website.domain}</b> та всю аналітику без відновлення.
              </p>
            </div>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={deleting}
              onClick={() => void handleDeleteSite()}
              className="h-9 gap-1.5 rounded-xl text-xs"
            >
              <Trash2 className="size-3.5" />
              {deleting ? 'Видаляю…' : 'Видалити сайт'}
            </Button>
          </div>
        </Disclosure>
      )}

      <InviteMemberDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        website={website}
        onInvited={async (userId, role) => {
          await loadOwnerData();
          flash(`Доступ (${role}) надано для ${userId}`);
        }}
      />
    </div>
  );
}
