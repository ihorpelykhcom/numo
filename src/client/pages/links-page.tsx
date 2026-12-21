import { Check, Copy, ExternalLink, Link2, Plus, Share2, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { apiFetch, type LinkItem } from '@/lib/api';
import { usePreferences } from '@/lib/preferences';

export function LinksPage() {
  const { lang } = usePreferences();
  const uk = lang === 'uk';
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [slug, setSlug] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [utmLink, setUtmLink] = useState<LinkItem | null>(null);
  const [utmSource, setUtmSource] = useState('');
  const [utmMedium, setUtmMedium] = useState('');
  const [utmCampaign, setUtmCampaign] = useState('');
  const [copiedTagged, setCopiedTagged] = useState(false);

  const taggedShortUrl = useMemo(() => {
    if (!utmLink) return '';
    const base = `${window.location.origin}/go/${utmLink.slug}`;
    const params = new URLSearchParams();
    if (utmSource.trim()) params.set('utm_source', utmSource.trim());
    if (utmMedium.trim()) params.set('utm_medium', utmMedium.trim());
    if (utmCampaign.trim()) params.set('utm_campaign', utmCampaign.trim());
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  }, [utmLink, utmSource, utmMedium, utmCampaign]);

  const openUtmBuilder = (item: LinkItem) => {
    setUtmLink(item);
    setUtmSource('');
    setUtmMedium('');
    setUtmCampaign('');
    setCopiedTagged(false);
  };

  const copyTaggedUrl = () => {
    if (!taggedShortUrl) return;
    navigator.clipboard.writeText(taggedShortUrl);
    setCopiedTagged(true);
    setTimeout(() => setCopiedTagged(false), 1500);
  };

  const load = useCallback(() => {
    apiFetch<{ links: LinkItem[] }>('/v1/links').then((res) => setLinks(res.links));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/v1/links', {
      method: 'POST',
      body: JSON.stringify({
        title: title.trim(),
        targetUrl: targetUrl.trim(),
        slug: slug.trim() || undefined,
      }),
    });
    setTitle('');
    setTargetUrl('');
    setSlug('');
    setOpen(false);
    load();
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/v1/links/${id}`, { method: 'DELETE' });
    load();
  };

  const copyLink = (item: LinkItem) => {
    navigator.clipboard.writeText(`${window.location.origin}/go/${item.slug}`);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <PageHeader
        title={uk ? 'Короткі лінки' : 'Short Links'}
        description={
          uk
            ? 'Створюйте редіректи /go/:slug із підрахунком кліків та UTM-мітками.'
            : 'Create tracked /go/:slug redirects with UTM parameters.'
        }
        icon={<Link2 className="size-5 text-primary" />}
      >
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="size-4" />
              {uk ? 'Створити лінк' : 'Create Link'}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <DialogHeader>
                <DialogTitle>{uk ? 'Новий короткий лінк' : 'Create Short Link'}</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label>{uk ? 'Назва' : 'Title'}</Label>
                  <Input
                    placeholder="Launch Post"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>{uk ? 'Цільовий URL' : 'Target URL'}</Label>
                  <Input
                    type="url"
                    placeholder="https://example.com/?utm_source=twitter"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>{uk ? 'Слаг (опціонально)' : 'Custom Slug (optional)'}</Label>
                  <Input
                    placeholder="launch"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">{uk ? 'Створити' : 'Create Link'}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <Card className="overflow-hidden border-border/60 bg-card">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{uk ? 'Назва' : 'Title'}</TableHead>
                <TableHead>{uk ? 'Короткий URL' : 'Short URL'}</TableHead>
                <TableHead>{uk ? 'Ціль' : 'Target'}</TableHead>
                <TableHead className="text-right">{uk ? 'Кліки' : 'Clicks'}</TableHead>
                <TableHead className="w-20" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {links.length === 0 ? (
                <EmptyState
                  isTableRow
                  colSpan={5}
                  icon={<Link2 className="size-5" />}
                  title={uk ? 'Коротких лінків ще немає' : 'No short links yet'}
                  description={
                    uk
                      ? 'Створіть коротке посилання, щоб відстежувати переходи з соцмереж або розсилок.'
                      : 'Create a short link to track clicks from social posts or campaigns.'
                  }
                />
              ) : (
                links.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="text-xs font-medium">{item.title}</TableCell>
                    <TableCell className="font-mono text-xs">/go/{item.slug}</TableCell>
                    <TableCell className="max-w-xs truncate font-mono text-xs text-muted-foreground">
                      {item.targetUrl}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs">{item.clicks}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          onClick={() => openUtmBuilder(item)}
                          title={uk ? 'Поділитись і UTM-конструктор' : 'Share & UTM builder'}
                        >
                          <Share2 className="size-3.5" />
                        </Button>
                        <Button size="icon-xs" variant="ghost" onClick={() => copyLink(item)}>
                          {copiedId === item.id ? (
                            <Check className="size-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="size-3.5" />
                          )}
                        </Button>
                        <Button size="icon-xs" variant="ghost" onClick={() => handleDelete(item.id)}>
                          <Trash2 className="size-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={Boolean(utmLink)} onOpenChange={(next) => !next && setUtmLink(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {uk ? 'Поділитись лінком і UTM-конструктор' : 'Share Link & UTM Builder'}
            </DialogTitle>
          </DialogHeader>
          {utmLink && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>{uk ? 'Назва' : 'Link'}</Label>
                <div className="text-xs font-medium text-foreground">{utmLink.title}</div>
                <div className="truncate font-mono text-[11px] text-muted-foreground">
                  → {utmLink.targetUrl}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="utm-source">utm_source</Label>
                  <Input
                    id="utm-source"
                    placeholder="twitter"
                    value={utmSource}
                    onChange={(e) => setUtmSource(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="utm-medium">utm_medium</Label>
                  <Input
                    id="utm-medium"
                    placeholder="social"
                    value={utmMedium}
                    onChange={(e) => setUtmMedium(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="utm-campaign">utm_campaign</Label>
                  <Input
                    id="utm-campaign"
                    placeholder="launch"
                    value={utmCampaign}
                    onChange={(e) => setUtmCampaign(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>{uk ? 'Готовий короткий URL' : 'Generated Short URL'}</Label>
                <div className="flex items-center gap-2">
                  <Input readOnly value={taggedShortUrl} className="font-mono text-xs" />
                  <Button type="button" size="sm" variant="outline" onClick={copyTaggedUrl}>
                    {copiedTagged ? (
                      <Check className="size-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                    {copiedTagged ? (uk ? 'Скопійовано' : 'Copied') : uk ? 'Копіювати' : 'Copy'}
                  </Button>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            {utmLink && (
              <Button asChild variant="secondary" size="sm">
                <a href={taggedShortUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-3.5" />
                  {uk ? 'Відкрити' : 'Open URL'}
                </a>
              </Button>
            )}
            <Button type="button" size="sm" onClick={() => setUtmLink(null)}>
              {uk ? 'Готово' : 'Done'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
