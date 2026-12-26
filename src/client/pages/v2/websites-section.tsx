import { useState, type FormEvent } from 'react';
import { Check, Code2, Globe, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { numoRequest, type Role, type Website } from '@/lib/numo-api';

export function WebsitesSection({
  websites,
  role,
  onChanged,
}: {
  websites: Website[];
  role: Role;
  onChanged: () => Promise<void>;
}) {
  const isOwner = role === 'owner';
  const [siteName, setSiteName] = useState('');
  const [siteDomain, setSiteDomain] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!siteName.trim() || !siteDomain.trim()) return;
    await numoRequest('/websites', {
      method: 'POST',
      body: { name: siteName.trim(), domain: siteDomain.trim() },
    });
    setSiteName('');
    setSiteDomain('');
    await onChanged();
  };

  const handleDelete = async (id: string) => {
    await numoRequest(`/websites/${encodeURIComponent(id)}`, { method: 'DELETE' });
    await onChanged();
  };

  const copySnippet = async (id: string, snippet: string) => {
    await navigator.clipboard.writeText(snippet).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <Card className="rounded-2xl border-border/70 shadow-none lg:col-span-7">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Globe className="size-4" /> Сайти та код трекера ({websites.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {websites.map((w) => {
            const snippet = `<script defer src="https://numo.ihorpelykh.com/script.js" data-website-id="${w.id}"></script>`;
            return (
              <div key={w.id} className="flex flex-col gap-2 rounded-xl bg-muted/40 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-semibold">{w.name}</span>
                    <span className="ml-2 text-xs text-muted-foreground">{w.domain}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => void copySnippet(w.id, snippet)}
                      className="h-7 gap-1 rounded-lg px-2.5 text-[11px]"
                    >
                      {copiedId === w.id ? <Check className="size-3 text-emerald-500" /> : <Code2 className="size-3" />}
                      Скрипт
                    </Button>
                    {isOwner && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => void handleDelete(w.id)}
                        className="size-7 rounded-lg text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
                <code className="block overflow-x-auto rounded-lg bg-background/80 px-2.5 py-1.5 text-[11px] text-muted-foreground">
                  {snippet}
                </code>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {(isOwner || role === 'editor') && (
        <Card className="h-fit rounded-2xl border-border/70 shadow-none lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Додати сайт</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="site-name" className="text-xs">Назва</Label>
                <Input id="site-name" required value={siteName} onChange={(e) => setSiteName(e.target.value)} placeholder="ihorpelykh.com" className="h-9 rounded-xl" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="site-domain" className="text-xs">Домен</Label>
                <Input id="site-domain" required value={siteDomain} onChange={(e) => setSiteDomain(e.target.value)} placeholder="ihorpelykh.com" className="h-9 rounded-xl" />
              </div>
              <Button type="submit" className="h-9 gap-1.5 rounded-xl text-xs">
                <Plus className="size-3.5" /> Додати сайт
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
