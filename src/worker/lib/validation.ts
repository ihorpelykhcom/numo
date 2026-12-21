export function isAllowedTargetUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function normalizeDomain(rawDomain: string): string {
  const trimmed = rawDomain.trim().toLowerCase();
  if (!trimmed) return '';
  try {
    const parsed = trimmed.includes('://') ? new URL(trimmed) : new URL(`https://${trimmed}`);
    return parsed.hostname.replace(/^www\./, '').replace(/\.$/, '');
  } catch {
    return trimmed.replace(/^www\./, '').replace(/\.$/, '');
  }
}

/**
 * Checks whether a /v1/collect request's Origin or Referer matches the site's domain
 * (exact match or subdomain). Requests without Origin/Referer are allowed for dev and
 * server-side ingestion. Wildcard or localhost site domains allow all origins.
 */
export function isAllowedCollectOrigin(
  origin: string | null | undefined,
  referer: string | null | undefined,
  siteDomain: string | null | undefined,
): boolean {
  const domain = siteDomain ? normalizeDomain(siteDomain) : '';
  if (!domain || domain === '*' || domain === 'localhost' || domain === '127.0.0.1') {
    return true;
  }

  const candidate = origin?.trim() || referer?.trim();
  if (!candidate) {
    return true;
  }

  try {
    const host = new URL(candidate).hostname.toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
    if (!host) return false;
    return host === domain || host.endsWith(`.${domain}`);
  } catch {
    return false;
  }
}

export function isPrefetchOrBotRequest(
  userAgent: string,
  headers: {
    purpose?: string | null;
    secPurpose?: string | null;
    xPurpose?: string | null;
    xMoz?: string | null;
  },
  botCheck: (ua: string) => boolean,
): boolean {
  const combinedPurpose = [
    headers.purpose,
    headers.secPurpose,
    headers.xPurpose,
    headers.xMoz,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (
    combinedPurpose.includes('prefetch') ||
    combinedPurpose.includes('prerender') ||
    combinedPurpose.includes('preview')
  ) {
    return true;
  }

  return userAgent ? botCheck(userAgent) : false;
}
