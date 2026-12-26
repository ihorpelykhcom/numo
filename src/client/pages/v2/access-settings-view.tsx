import { useCallback, useEffect, useState } from 'react';
import {
  type APIKey,
  type Membership,
  numoRequest,
  type Role,
  type Website,
  type WebsiteAccess,
} from '@/lib/numo-api';
import { ApiKeysSection } from './api-keys-section';
import { RbacSection } from './rbac-section';
import { WebsitesSection } from './websites-section';

export function AccessSettingsView({
  websites,
  role,
  onWebsitesChanged,
}: {
  websites: Website[];
  role: Role;
  onWebsitesChanged: () => Promise<void>;
}) {
  const isOwner = role === 'owner';
  const [members, setMembers] = useState<Membership[]>([]);
  const [siteAccess, setSiteAccess] = useState<WebsiteAccess[]>([]);
  const [apiKeys, setApiKeys] = useState<APIKey[]>([]);

  const loadOwnerData = useCallback(async () => {
    if (!isOwner) return;
    const [acc, keys] = await Promise.all([
      numoRequest<{ members: Membership[]; websiteAccess: WebsiteAccess[] }>('/access'),
      numoRequest<{ items: APIKey[] }>('/api-keys'),
    ]);
    setMembers(acc.members);
    setSiteAccess(acc.websiteAccess);
    setApiKeys(keys.items);
  }, [isOwner]);

  useEffect(() => {
    void loadOwnerData();
  }, [loadOwnerData]);

  return (
    <div className="flex flex-col gap-6">
      <WebsitesSection websites={websites} role={role} onChanged={onWebsitesChanged} />
      {isOwner && (
        <>
          <RbacSection websites={websites} members={members} siteAccess={siteAccess} onReload={loadOwnerData} />
          <ApiKeysSection apiKeys={apiKeys} onReload={loadOwnerData} />
        </>
      )}
    </div>
  );
}
