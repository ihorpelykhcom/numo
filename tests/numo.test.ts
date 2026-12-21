import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { generateApiKey, randomSlug } from '../src/worker/lib/crypto.ts';
import { computeDeltaPercent, zeroFillSeries } from '../src/worker/lib/time-series.ts';
import {
  isAllowedCollectOrigin,
  isAllowedTargetUrl,
  isPrefetchOrBotRequest,
} from '../src/worker/lib/validation.ts';
import { escapeCsvCell, overviewToCsv } from '../src/client/lib/export.ts';

describe('short link URL validation', () => {
  it('allows http and https URLs', () => {
    assert.equal(isAllowedTargetUrl('https://example.com'), true);
    assert.equal(isAllowedTargetUrl('http://example.com/path?a=1#hash'), true);
    assert.equal(isAllowedTargetUrl('https://sub.domain.org:8443/test'), true);
  });

  it('rejects dangerous and non-http schemes', () => {
    assert.equal(isAllowedTargetUrl('javascript:alert(1)'), false);
    assert.equal(isAllowedTargetUrl('data:text/html,<script>alert(1)</script>'), false);
    assert.equal(isAllowedTargetUrl('vbscript:msgbox(1)'), false);
    assert.equal(isAllowedTargetUrl('file:///etc/passwd'), false);
    assert.equal(isAllowedTargetUrl('ftp://example.com/file'), false);
    assert.equal(isAllowedTargetUrl('not-a-url'), false);
  });
});

describe('short link bot & prefetch filtering', () => {
  it('skips prefetch and prerender headers', () => {
    assert.equal(
      isPrefetchOrBotRequest('Mozilla/5.0', { purpose: 'prefetch' }, () => false),
      true,
    );
    assert.equal(
      isPrefetchOrBotRequest('Mozilla/5.0', { secPurpose: 'prefetch;prerender' }, () => false),
      true,
    );
    assert.equal(
      isPrefetchOrBotRequest('Mozilla/5.0', { xPurpose: 'preview' }, () => false),
      true,
    );
  });

  it('skips bot user agents and allows normal requests', () => {
    assert.equal(
      isPrefetchOrBotRequest('Googlebot/2.1', {}, (ua) => ua.includes('bot')),
      true,
    );
    assert.equal(
      isPrefetchOrBotRequest('Mozilla/5.0', {}, () => false),
      false,
    );
  });
});

describe('crypto key and slug generation', () => {
  it('generates API keys with expected format and prefix', () => {
    const keys = new Set<string>();
    for (let i = 0; i < 50; i++) {
      const { raw, prefix } = generateApiKey();
      assert.match(raw, /^numo_[a-z0-9]{28}$/);
      assert.equal(prefix, raw.slice(0, 12));
      keys.add(raw);
    }
    assert.equal(keys.size, 50);
  });

  it('generates slugs of requested length using only lowercase alphanumeric chars', () => {
    const slug = randomSlug(16);
    assert.match(slug, /^[a-z0-9]{16}$/);
  });

  it('produces reasonably uniform character distribution without modulo bias', () => {
    const sampleLength = 36_000;
    const slug = randomSlug(sampleLength);
    const counts = new Map<string, number>();
    for (const ch of slug) {
      counts.set(ch, (counts.get(ch) ?? 0) + 1);
    }
    assert.equal(counts.size, 36);
    const expected = sampleLength / 36;
    for (const [, count] of counts) {
      // Generous statistical bound (expected=1000, stddev ~31)
      assert.ok(count > expected * 0.8 && count < expected * 1.2, `skewed count: ${count}`);
    }
  });
});

describe('zeroFillSeries', () => {
  it('fills missing UTC day buckets for 7d range', () => {
    const start = Date.UTC(2026, 0, 1, 12, 0, 0);
    const end = Date.UTC(2026, 0, 4, 12, 0, 0);
    const series = zeroFillSeries(
      '7d',
      [
        { bucket: '2026-01-01', pageviews: 10, visitors: 4 },
        { bucket: '2026-01-03', pageviews: 7, visitors: 3 },
      ],
      start,
      end,
    );

    assert.deepEqual(series, [
      { date: '2026-01-01', pageviews: 10, visitors: 4 },
      { date: '2026-01-02', pageviews: 0, visitors: 0 },
      { date: '2026-01-03', pageviews: 7, visitors: 3 },
      { date: '2026-01-04', pageviews: 0, visitors: 0 },
    ]);
  });

  it('fills missing UTC hour buckets for 24h range', () => {
    const start = Date.UTC(2026, 0, 1, 10, 15, 0);
    const end = Date.UTC(2026, 0, 1, 13, 45, 0);
    const series = zeroFillSeries(
      '24h',
      [{ bucket: '2026-01-01 11:00', pageviews: 5, visitors: 2 }],
      start,
      end,
    );

    assert.deepEqual(series, [
      { date: '2026-01-01 10:00', pageviews: 0, visitors: 0 },
      { date: '2026-01-01 11:00', pageviews: 5, visitors: 2 },
      { date: '2026-01-01 12:00', pageviews: 0, visitors: 0 },
      { date: '2026-01-01 13:00', pageviews: 0, visitors: 0 },
    ]);
  });
});

describe('isAllowedCollectOrigin', () => {
  it('allows matching domain and subdomains', () => {
    assert.equal(isAllowedCollectOrigin('https://example.com', undefined, 'example.com'), true);
    assert.equal(
      isAllowedCollectOrigin('https://www.example.com', undefined, 'example.com'),
      true,
    );
    assert.equal(
      isAllowedCollectOrigin('https://app.example.com', undefined, 'www.example.com'),
      true,
    );
    assert.equal(
      isAllowedCollectOrigin(undefined, 'https://docs.example.com/page', 'example.com'),
      true,
    );
  });

  it('rejects mismatched or malformed origins for specific domains', () => {
    assert.equal(isAllowedCollectOrigin('https://evil.com', undefined, 'example.com'), false);
    assert.equal(
      isAllowedCollectOrigin('https://notexample.com', undefined, 'example.com'),
      false,
    );
    assert.equal(
      isAllowedCollectOrigin(undefined, 'https://other.org/ref', 'example.com'),
      false,
    );
    assert.equal(isAllowedCollectOrigin('not-a-url', undefined, 'example.com'), false);
  });

  it('allows missing Origin/Referer and wildcard or localhost site domains', () => {
    assert.equal(isAllowedCollectOrigin(undefined, undefined, 'example.com'), true);
    assert.equal(isAllowedCollectOrigin(null, null, 'example.com'), true);
    assert.equal(isAllowedCollectOrigin('https://anywhere.com', undefined, '*'), true);
    assert.equal(isAllowedCollectOrigin('https://anywhere.com', undefined, 'localhost'), true);
    assert.equal(isAllowedCollectOrigin('https://anywhere.com', undefined, '127.0.0.1'), true);
    assert.equal(isAllowedCollectOrigin('https://anywhere.com', undefined, ''), true);
  });
});

describe('computeDeltaPercent', () => {
  it('computes rounded percentage deltas accurately', () => {
    assert.equal(computeDeltaPercent(120, 100), 20);
    assert.equal(computeDeltaPercent(75, 100), -25);
    assert.equal(computeDeltaPercent(100, 100), 0);
    assert.equal(computeDeltaPercent(10, 0), 100);
    assert.equal(computeDeltaPercent(0, 0), 0);
    assert.equal(computeDeltaPercent(115, 103), 11.7);
  });
});

describe('overview export helpers', () => {
  it('escapes CSV cells with commas, quotes, and newlines', () => {
    assert.equal(escapeCsvCell('simple'), 'simple');
    assert.equal(escapeCsvCell('a,b'), '"a,b"');
    assert.equal(escapeCsvCell('say "hi"'), '"say ""hi"""');
    assert.equal(escapeCsvCell('line1\nline2'), '"line1\nline2"');
  });

  it('formats overview series and KPIs as CSV', () => {
    const csv = overviewToCsv({
      range: '7d',
      kpis: {
        pageviews: 42,
        visitors: 18,
        visits: 21,
        bounces: 7,
        bounceRate: 33,
        avgDurationSec: 95,
      },
      series: [
        { date: '2026-01-01', pageviews: 20, visitors: 8 },
        { date: '2026-01-02', pageviews: 22, visitors: 10 },
      ],
    });

    assert.match(csv, /^date,pageviews,visitors\n2026-01-01,20,8\n2026-01-02,22,10/);
    assert.match(csv, /metric,value\nrange,7d\npageviews,42\nvisitors,18/);
  });
});
