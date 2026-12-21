export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function randomSlug(length = 8): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const maxValid = Math.floor(256 / chars.length) * chars.length;
  let result = '';
  while (result.length < length) {
    const batchSize = Math.max(length - result.length, 16);
    const bytes = crypto.getRandomValues(new Uint8Array(batchSize));
    for (const b of bytes) {
      if (b < maxValid) {
        result += chars[b % chars.length];
        if (result.length === length) break;
      }
    }
  }
  return result;
}

export function generateApiKey(): { raw: string; prefix: string } {
  const raw = `numo_${randomSlug(28)}`;
  return { raw, prefix: raw.slice(0, 12) };
}
