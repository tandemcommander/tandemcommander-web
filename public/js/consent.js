/* Consent banner, cookie settings and measurement events
   (spec: specs/013-analytics-consent/ - contracts/consent-ui.md,
   contracts/measurement-events.md, data-model.md §3-§6).

   Loaded (deferred) only when a measurement ID is configured. The Google tag
   itself is started by the inline head bootstrap (_includes/scripts/
   analytics-head.js) and only on the production hosts; here window.gtag may
   be missing (localhost, previews, blocked) - every call then does nothing,
   while the banner and the stored choice work everywhere.

   The pure functions at the top are exported when the file is require()d by
   Node (tests/consent.logic.test.js); the browser part runs only in a page. */
(function () {
  'use strict';

  var STORAGE_KEY = 'tc-consent';

  /* ---- Stored choice (data-model §3) ---- */

  function normalize(c) {
    var p = !!c.personalization;
    return { analytics: !!c.analytics, ads: !!c.ads || p, personalization: p };
  }

  function isoDate(d) {
    return d.toISOString().slice(0, 10);
  }

  /* The stored choice if it is well-formed, of the current consent version and
     younger than `months` months - otherwise null (= no choice). */
  function readChoice(raw, cv, months, today) {
    var c;
    try { c = JSON.parse(raw); } catch (e) { return null; }
    if (!c || typeof c !== 'object' || c.v !== cv || typeof c.at !== 'string') return null;
    if (typeof c.analytics !== 'boolean' || typeof c.ads !== 'boolean' || typeof c.personalization !== 'boolean') return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(c.at);
    if (!m) return null;
    var until = new Date(Date.UTC(+m[1], +m[2] - 1 + months, +m[3]));
    if (isNaN(until.getTime()) || today.getTime() >= until.getTime()) return null;
    return normalize(c);
  }

  function serialize(choice, cv, today) {
    var c = normalize(choice);
    return JSON.stringify({ v: cv, at: isoDate(today), analytics: c.analytics, ads: c.ads, personalization: c.personalization });
  }

  /* ---- Google consent signals (data-model §4) ---- */

  function toSignals(choice) {
    var c = choice ? normalize(choice) : { analytics: false, ads: false, personalization: false };
    var g = function (on) { return on ? 'granted' : 'denied'; };
    return {
      analytics_storage: g(c.analytics),
      ad_storage: g(c.ads),
      ad_user_data: g(c.ads),
      ad_personalization: g(c.personalization)
    };
  }

  function bannerState(s) {
    return (s.choice || s.gpc || s.redirecting) ? 'hidden' : 'banner';
  }

  /* ---- Cookies of a withdrawn category (research R10) ---- */

  var COOKIE_GROUPS = { analytics: /^_ga(_|$)/, ads: /^_gcl_/ };

  /* Names (of `names`) that belong to a category that is denied in `next` and
     was granted in `prev`; with clearAll, every denied category is cleared. */
  function cookiesToRemove(prev, next, names, clearAll) {
    var out = [];
    for (var cat in COOKIE_GROUPS) {
      var was = clearAll || !!(prev && prev[cat]);
      if (!was || next[cat]) continue;
      for (var i = 0; i < names.length; i++) {
        if (COOKIE_GROUPS[cat].test(names[i])) out.push(names[i]);
      }
    }
    return out;
  }

  /* Domain attributes a cookie may have been written with: none (host-only),
     the host, and the registrable domain where GA writes by default. */
  function cookieDomains(hostname, domain) {
    var host = hostname.toLowerCase();
    if (host !== domain && host.slice(-(domain.length + 1)) !== '.' + domain) return [''];
    var list = [''];
    if (list.indexOf(host) < 0) list.push(host);
    if (list.indexOf('.' + domain) < 0) list.push('.' + domain);
    return list;
  }

  /* ---- Events (contracts/measurement-events.md, research R9) ---- */

  /* What a click on a link to `href` means, by its URL: one of the download
     files (key events) or another link into the GitHub repository. */
  function classifyLink(href, cfg) {
    if (!href || !cfg.repo) return null;
    var url = String(href).split('#')[0].split('?')[0];
    if (url.indexOf(cfg.repo) !== 0) return null;
    var rest = url.slice(cfg.repo.length);
    if (rest !== '' && rest.charAt(0) !== '/') return null; /* another repository */
    if (/^\/releases\/download\/.*-x64-setup\.exe$/.test(rest)) return { event: 'download_installer' };
    if (/^\/releases\/download\/.*-x64-portable\.zip$/.test(rest)) return { event: 'download_portable' };
    var kind = 'repo';
    if (/^\/issues(\/|$)/.test(rest)) kind = 'issues';
    else if (/^\/releases\/tag\//.test(rest)) kind = 'release_notes';
    else if (/^\/releases\/?$/.test(rest)) kind = 'releases';
    return { event: 'github_click', link_kind: kind };
  }

  /* Where on the page a click happened: header, footer, the id of the nearest
     section, or "other". `chain` lists {tag, id} from the element upwards. */
  function placementOf(chain) {
    for (var i = 0; i < chain.length; i++) {
      var el = chain[i];
      if (el.tag === 'header' || el.tag === 'footer') return el.tag;
      if (el.tag === 'section' && el.id) return el.id;
    }
    return 'other';
  }

  var api = {
    readChoice: readChoice,
    normalize: normalize,
    serialize: serialize,
    toSignals: toSignals,
    bannerState: bannerState,
    cookiesToRemove: cookiesToRemove,
    cookieDomains: cookieDomains,
    classifyLink: classifyLink,
    placementOf: placementOf
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
    return;
  }

  /* =================== Browser =================== */

  var cfgEl = document.getElementById('tc-analytics');
  var box = document.getElementById('consent');
  if (!cfgEl || !box) return;
  var cfg;
  try { cfg = JSON.parse(cfgEl.textContent); } catch (e) { return; }

  var redirecting = !!window.tcRedirecting;
  var gpc = navigator.globalPrivacyControl === true;
  var raw = null;
  try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) { /* storage blocked */ }
  /* The visitor's valid choice; null = none yet. Kept in memory as well, so a
     choice made with storage blocked holds for this page. */
  var choice = readChoice(raw, cfg.cv, cfg.months, new Date());

  var views = {
    banner: box.querySelector('[data-consent-view="banner"]'),
    settings: box.querySelector('[data-consent-view="settings"]')
  };
  var settingsBtn = box.querySelector('[data-consent-action="settings"]');
  var boxes = {
    analytics: box.querySelector('input[name="analytics"]'),
    ads: box.querySelector('input[name="ads"]'),
    personalization: box.querySelector('input[name="personalization"]')
  };
  var opener = null; /* the footer/policy control that opened the settings */

  function showView(name) {
    views.banner.hidden = name !== 'banner';
    views.settings.hidden = name !== 'settings';
    if (settingsBtn) settingsBtn.setAttribute('aria-expanded', name === 'settings' ? 'true' : 'false');
  }

  function current() {
    return choice || { analytics: false, ads: false, personalization: false };
  }

  function fill(c) {
    boxes.analytics.checked = c.analytics;
    boxes.ads.checked = c.ads;
    boxes.personalization.checked = c.personalization;
  }

  function cookieNames() {
    var out = [];
    var parts = document.cookie ? document.cookie.split(';') : [];
    for (var i = 0; i < parts.length; i++) {
      var name = parts[i].split('=')[0].replace(/^\s+|\s+$/g, '');
      if (name) out.push(name);
    }
    return out;
  }

  function removeCookies(names) {
    var domains = cookieDomains(location.hostname, cfg.domain);
    for (var i = 0; i < names.length; i++) {
      for (var j = 0; j < domains.length; j++) {
        document.cookie = names[i] + '=; Max-Age=0; path=/' + (domains[j] ? '; domain=' + domains[j] : '');
      }
    }
  }

  function close() {
    var hadFocus = box.contains(document.activeElement);
    box.hidden = true;
    showView('banner');
    if (opener) {
      opener.focus();
    } else if (hadFocus) {
      var main = document.querySelector('main');
      if (main) {
        if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
        main.focus({ preventScroll: true });
      }
    }
    opener = null;
  }

  function apply(next) {
    next = normalize(next);
    choice = next;
    try { localStorage.setItem(STORAGE_KEY, serialize(next, cfg.cv, new Date())); } catch (e) { /* this page only */ }
    if (typeof window.gtag === 'function') window.gtag('consent', 'update', toSignals(next));
    removeCookies(cookiesToRemove(null, next, cookieNames(), true));
    close();
  }

  function openSettings(from) {
    opener = from || null;
    fill(current());
    box.hidden = false;
    showView('settings');
    boxes.analytics.focus();
  }

  /* Back from the settings: to the banner if it was showing, else closed. */
  function back() {
    if (opener || choice || gpc) {
      close();
    } else {
      showView('banner');
      if (settingsBtn) settingsBtn.focus();
    }
  }

  box.addEventListener('click', function (event) {
    var btn = event.target.closest && event.target.closest('[data-consent-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-consent-action');
    if (action === 'accept') apply({ analytics: true, ads: true, personalization: true });
    else if (action === 'reject') apply({ analytics: false, ads: false, personalization: false });
    else if (action === 'settings') openSettings(null);
    else if (action === 'save') apply({ analytics: boxes.analytics.checked, ads: boxes.ads.checked, personalization: boxes.personalization.checked });
    else if (action === 'close') back();
  });

  /* Remarketing needs ad measurement (FR-007). */
  boxes.personalization.addEventListener('change', function () {
    if (boxes.personalization.checked) boxes.ads.checked = true;
  });
  boxes.ads.addEventListener('change', function () {
    if (!boxes.ads.checked) boxes.personalization.checked = false;
  });

  box.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !views.settings.hidden) back();
  });

  /* Footer "Cookie settings" and the button on the privacy page. */
  Array.prototype.forEach.call(document.querySelectorAll('[data-consent-open]'), function (btn) {
    btn.hidden = false;
    btn.addEventListener('click', function () { openSettings(btn); });
  });

  window.tcConsent = { open: function () { openSettings(null); } };

  /* ---- Events ----
     Sent only through the Google tag, which applies the consent state itself
     (full measurement with consent, identifier-free pings without). Never
     delays or blocks the click: no preventDefault, no stopPropagation. */
  function track(name, params) {
    if (typeof window.gtag !== 'function') return;
    params = params || {};
    params.page_language = cfg.lang;
    window.gtag('event', name, params);
  }

  function chainOf(el) {
    var chain = [];
    for (; el && el.nodeType === 1; el = el.parentNode) {
      chain.push({ tag: el.tagName.toLowerCase(), id: el.id || '' });
    }
    return chain;
  }

  function onLinkClick(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    var target = event.target;
    if (!target || !target.closest) return;
    var link = target.closest('a[href]');
    if (!link) return;
    if (link.hasAttribute('data-pswp-width')) {
      if (link.closest('[data-gallery], [data-showcase]')) {
        var holder = link.closest('[data-scene]');
        track('gallery_open', { scene: holder ? holder.getAttribute('data-scene') : '' });
      }
      return;
    }
    var hit = classifyLink(link.href, cfg);
    if (!hit) return;
    var params = { placement: placementOf(chainOf(link)) };
    if (hit.event === 'github_click') params.link_kind = hit.link_kind;
    else params.app_version = cfg.version;
    track(hit.event, params);
  }
  document.addEventListener('click', onLinkClick, true);
  document.addEventListener('auxclick', onLinkClick, true);

  document.addEventListener('click', function (event) {
    var btn = event.target && event.target.closest && event.target.closest('[data-copy-target="winget-cmd"]');
    if (btn) track('winget_copy', { app_version: cfg.version, placement: placementOf(chainOf(btn)) });
  }, true);

  /* "toggle" does not bubble; capture it on its way down. */
  document.addEventListener('toggle', function (event) {
    var d = event.target;
    if (d && d.tagName === 'DETAILS' && d.open && d.classList.contains('release-shots')) {
      track('release_shots_open', { version: d.getAttribute('data-version') || '' });
    }
  }, true);

  if (!redirecting && bannerState({ choice: choice, gpc: gpc, redirecting: redirecting }) === 'banner') {
    showView('banner');
    box.hidden = false;
  }
})();
