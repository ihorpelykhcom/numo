import { useState, type FormEvent } from 'react';
import { Shield, Trash2, UserPlus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  type Membership,
  numoRequest,
  type Role,
  type Website,
  type WebsiteAccess,
} from '@/lib/numo-api';

export function RbacSection({
  websites,
  members,
  siteAccess,
  onReload,
}: {
  websites: Website[];
  members: Membership[];
  siteAccess: WebsiteAccess[];
  onReload: () => Promise<void>;
}) {
  const [memberEmail, setMemberEmail] = useState('');
  const [memberName, setMemberName] = useState('');
  const [memberRole, setMemberRole] = useState<Role>('viewer');
  const [grantUser, setGrantUser] = useState('');
  const [grantSite, setGrantSite] = useState(websites[0]?.id || '');
  const [grantRole, setGrantRole] = useState<'viewer' | 'editor'>('viewer');

  const handleAddMember = async (e: FormEvent) => {
    e.preventDefault();
    if (!memberEmail.trim()) return;
    await numoRequest('/access/members', {
      method: 'POST',
      body: {
        userId: memberEmail.trim().toLowerCase(),
        email: memberEmail.trim(),
        displayName: memberName.trim() || memberEmail.trim(),
        role: memberRole,
      },
    });
    setMemberEmail('');
    setMemberName('');
    await onReload();
  };

  const handleGrantSite = async (e: FormEvent) => {
    e.preventDefault();
    if (!grantUser || !grantSite) return;
    await numoRequest('/access/websites', {
      method: 'POST',
      body: { websiteId: grantSite, userId: grantUser, role: grantRole },
    });
    await onReload();
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <Card className="rounded-2xl border-border/70 shadow-none lg:col-span-7">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Shield className="size-4" /> Команда та клієнтські доступи
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            {members.map((m) => (
              <div key={m.userId} className="flex items-center justify-between gap-2 rounded-xl bg-muted/40 px-3.5 py-2.5 text-xs">
                <div>
                  <span className="font-semibold">{m.displayName || m.userId}</span>
                  <span className="ml-2 text-muted-foreground">{m.email || m.userId}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="rounded-lg uppercase text-[10px]">{m.role}</Badge>
                  {m.role !== 'owner' && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => void numoRequest(`/access/members/${encodeURIComponent(m.userId)}`, { method: 'DELETE' }).then(onReload)}
                      className="size-7 rounded-lg text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {siteAccess.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-muted-foreground">Доступ до конкретних сайтів:</span>
              {siteAccess.map((acc) => {
                const site = websites.find((w) => w.id === acc.websiteId);
                return (
                  <div key={`${acc.websiteId}:${acc.userId}`} className="flex items-center justify-between rounded-xl border border-border/60 px-3 py-2 text-xs">
                    <span><b>{acc.userId}</b> → {site?.name || acc.websiteId} ({acc.role})</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => void numoRequest(`/access/websites/${encodeURIComponent(acc.websiteId)}/${encodeURIComponent(acc.userId)}`, { method: 'DELETE' }).then(onReload)}
                      className="size-7 rounded-lg text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4 lg:col-span-5">
        <Card className="rounded-2xl border-border/70 shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <UserPlus className="size-4" /> Додати учасника / клієнта
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddMember} className="flex flex-col gap-2.5">
              <Input required value={memberEmail} onChange={(e) => setMemberEmail(e.target.value)} placeholder="client@company.com" className="h-9 rounded-xl text-xs" />
              <Input value={memberName} onChange={(e) => setMemberName(e.target.value)} placeholder="Ім'я (необов'язково)" className="h-9 rounded-xl text-xs" />
              <div className="flex gap-1.5">
                {(['viewer', 'editor', 'owner'] as const).map((r) => (
                  <Button key={r} type="button" size="sm" variant={memberRole === r ? 'default' : 'secondary'} onClick={() => setMemberRole(r)} className="h-8 flex-1 rounded-xl text-xs capitalize">
                    {r}
                  </Button>
                ))}
              </div>
              <Button type="submit" className="h-9 rounded-xl text-xs">Зберегти учасника</Button>
            </form>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Видати доступ до сайту</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGrantSite} className="flex flex-col gap-2.5">
              <select value={grantUser} onChange={(e) => setGrantUser(e.target.value)} className="h-9 rounded-xl border border-input bg-background px-3 text-xs">
                <option value="">Оберіть учасника…</option>
                {members.filter((m) => m.role !== 'owner').map((m) => (
                  <option key={m.userId} value={m.userId}>{m.displayName || m.userId} ({m.role})</option>
                ))}
              </select>
              <select value={grantSite} onChange={(e) => setGrantSite(e.target.value)} className="h-9 rounded-xl border border-input bg-background px-3 text-xs">
                {websites.map((w) => (
                  <option key={w.id} value={w.id}>{w.name} ({w.domain})</option>
                ))}
              </select>
              <div className="flex gap-1.5">
                {(['viewer', 'editor'] as const).map((r) => (
                  <Button key={r} type="button" size="sm" variant={grantRole === r ? 'default' : 'secondary'} onClick={() => setGrantRole(r)} className="h-8 flex-1 rounded-xl text-xs capitalize">
                    {r}
                  </Button>
                ))}
              </div>
              <Button type="submit" className="h-9 rounded-xl text-xs">Надати доступ</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
