(() => {
  const script = document.currentScript as HTMLScriptElement | null;
  if (!script) return;

  const websiteId = script.getAttribute('data-website-id');
  if (!websiteId) return;

  const allowLocal = script.getAttribute('data-allow-local') === 'true';
  const excludeSearch = script.getAttribute('data-exclude-search') === 'true';
  const excludeHash = script.getAttribute('data-exclude-hash') === 'true';
  const respectDnt = script.getAttribute('data-do-not-track') !== 'false';
  const defaultTag = script.getAttribute('data-tag') || '';
  const allowedDomains = (script.getAttribute('data-domains') || '')
    .split(',')
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);

  const hostUrl =
    script.getAttribute('data-host-url')?.replace(/\/+$/, '') ||
    new URL(script.src).origin;
  const endpoint = `${hostUrl}/collect`;

  const isDisabled = () => {
    try {
      if (localStorage.getItem('numo.disabled') === '1') return true;
    } catch {
      // ignore storage errors
    }
    if (respectDnt) {
      const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
      if (nav.doNotTrack === '1' || nav.globalPrivacyControl === true) return true;
    }
    const h = location.hostname.toLowerCase();
    if (!allowLocal && (h === 'localhost' || h === '127.0.0.1' || h === '::1')) return true;
    if (allowedDomains.length > 0 && !allowedDomains.includes(h)) return true;
    return false;
  };

  const getUrlPath = () => {
    let p = location.pathname || '/';
    if (!excludeSearch && location.search) p += location.search;
    if (!excludeHash && location.hash) p += location.hash;
    return p;
  };

  let currentPath = getUrlPath();
  let currentReferrer = document.referrer;

  const readUtms = () => {
    const params = new URLSearchParams(location.search);
    return {
      utmSource: params.get('utm_source') || '',
      utmMedium: params.get('utm_medium') || '',
      utmCampaign: params.get('utm_campaign') || '',
      utmTerm: params.get('utm_term') || '',
      utmContent: params.get('utm_content') || '',
    };
  };

  const send = (payload: Record<string, unknown>) => {
    if (isDisabled()) return;
    const body = JSON.stringify({
      websiteId,
      urlPath: currentPath,
      pageTitle: document.title,
      referrer: currentReferrer,
      language: navigator.language,
      screen: `${window.screen.width}x${window.screen.height}`,
      tag: defaultTag,
      ...readUtms(),
      ...payload,
    });

    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon(endpoint, blob)) return;
    }

    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      credentials: 'omit',
      keepalive: true,
    }).catch(() => {});
  };

  const trackPageview = () => send({ eventType: 'pageview' });

  const track = (eventName: string, props?: Record<string, string | number | boolean>) => {
    if (!eventName) return;
    send({ eventType: 'custom', eventName, props });
  };

  const identify = (props: Record<string, string | number | boolean>) => {
    if (!props || typeof props !== 'object') return;
    send({ eventType: 'identify', props });
  };

  const handleNavigation = () => {
    const nextPath = getUrlPath();
    if (nextPath === currentPath) return;
    currentReferrer = location.origin + currentPath;
    currentPath = nextPath;
    trackPageview();
  };

  const origPush = history.pushState.bind(history);
  history.pushState = (...args) => {
    origPush(...args);
    handleNavigation();
  };

  const origReplace = history.replaceState.bind(history);
  history.replaceState = (...args) => {
    origReplace(...args);
    handleNavigation();
  };

  window.addEventListener('popstate', handleNavigation);

  document.addEventListener(
    'click',
    (e) => {
      const target = (e.target as HTMLElement | null)?.closest?.('[data-numo-event]');
      if (!target) return;
      const eventName = target.getAttribute('data-numo-event');
      if (!eventName) return;
      const props: Record<string, string> = {};
      for (const attr of Array.from(target.attributes)) {
        if (attr.name.startsWith('data-numo-event-')) {
          props[attr.name.slice('data-numo-event-'.length)] = attr.value;
        }
      }
      track(eventName, Object.keys(props).length > 0 ? props : undefined);
    },
    true,
  );

  (window as unknown as { numo?: { track: typeof track; identify: typeof identify } }).numo = {
    track,
    identify,
  };

  if (document.readyState === 'complete') {
    trackPageview();
  } else {
    window.addEventListener('load', trackPageview, { once: true });
  }
})();
