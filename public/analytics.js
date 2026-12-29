// Anonymous visitor counts. Loaded as a module, after the page's own scripts, and nothing else depends on it.
const TOKEN = 'phc_y9oSDn6H5Pmiua7j6udXSUzDN4k74rN33HUFZdEP42L6'; // public, meant for the browser
const PRODUCTION = 'revival-hammer.pages.dev';
const OWN_DEVICE = 'own-device';
const NAMES = { 'https://github.com/gpu004/revival': 'github', 'https://dahiya.pages.dev/': 'tushar' };

/** `/?me` stops counting this browser, and `/?me=off` counts it again. Each device needs only one visit. */
function isOwnDevice() {
  try {
    const url = new URL(location.href), me = url.searchParams.get('me');
    if (me !== null) {
      if (me === 'off') localStorage.removeItem(OWN_DEVICE);
      else localStorage.setItem(OWN_DEVICE, 'true');
      url.searchParams.delete('me');
      history.replaceState(history.state, '', url);
      alert(me === 'off' ? 'Visits from this browser are counted again.' : 'Visits from this browser are no longer counted.');
    }
    return localStorage.getItem(OWN_DEVICE) !== null;
  } catch {
    return false; // Storage can be blocked. Count the visit as usual.
  }
}

async function loadPostHog() {
  if (isOwnDevice() || location.hostname !== PRODUCTION) return null;
  try {
    if (document.readyState !== 'complete') await new Promise(done => addEventListener('load', done, { once: true }));
    const { default: posthog } = await import('./posthog.js');
    posthog.init(TOKEN, {
      api_host: 'https://us.i.posthog.com',
      capture_pageview: 'history_change',
      capture_pageleave: false,
      autocapture: false,
      disable_session_recording: true,
      disable_surveys: true,
      advanced_disable_flags: true,
      person_profiles: 'never',
      persistence: 'localStorage',
    });
    return posthog;
  } catch {
    return null; // Analytics should never stop the page from working.
  }
}

/** A short name for an outbound or mailto link, or null for a link within the site. */
function linkName({ href, protocol, origin, hostname, pathname }) {
  if (protocol === 'mailto:') return 'email';
  if (!/^https?:$/.test(protocol) || origin === location.origin) return null;
  return NAMES[href] ?? (hostname === 'github.com' ? pathname.slice(1) : hostname);
}

const client = loadPostHog();

// Enter and the two-key shortcuts also arrive as clicks. A middle click arrives only as auxclick.
function onOpen(e) {
  if (e.type === 'auxclick' && e.button !== 1) return;
  const a = e.target.closest?.('a[href]'), link = a && linkName(a);
  if (link) client.then(posthog => posthog?.capture('link_opened', { link }));
}
addEventListener('click', onOpen, true);
addEventListener('auxclick', onOpen, true);
