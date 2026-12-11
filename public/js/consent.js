/* Cookie bar and measurement events - one purpose (Analytics), Google consent
   mode basic (spec: specs/014-analytics-basic-consent/ - contracts/
   consent-ui.md, contracts/measurement.md, data-model.md §3; the events are
   unchanged from specs/013-analytics-consent/contracts/measurement-events.md).

   Loaded (deferred) only when a measurement ID is configured. Google's tag is
   loaded by window.tcMeasure.load(), defined by the inline head bootstrap
   (_includes/scripts/analytics-head.js) only on the production hosts and on a
   page that is not being redirected: there it runs at once for a stored
   "yes", here on Accept. Elsewhere (localhost, previews) tcMeasure is absent -
   the bar and the stored choice still work, nothing is loaded or sent.

   The pure functions at the top are exported when the file is require()d by
   Node (tests/consent.logic.test.js); the browser part runs only in a page. */
(function () {
  'use strict';

  var STORAGE_KEY = 'tc-consent';

  /* ---- Stored choice (data-model §3) ---- */

  function isoDate(d) {
    return d.toISOString().slice(0, 10);
  }

  /* The stored choice {analytics} if it is well-formed, of the current consent
     version and younger than `months` months - otherwise null (= no choice). */
  function readChoice(raw, cv, months, today) {
    var c;
    try { c = JSON.parse(raw); } catch (e) { return null; }
    if (!c || typeof c !== 'object' || c.v !== cv || typeof c.at !== 'string') return null;
    if (typeof c.analytics !== 'boolean') return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(c.at);
    if (!m) return null;
    var until = new Date(Date.UTC(+m[1], +m[2] - 1 + months, +m[3]));
    if (isNaN(until.getTime()) || today.getTime() >= until.getTime()) return null;
    return { analytics: c.analytics };
  }

  function serialize(analytics, cv, today) {
    return JSON.stringify({ v: cv, at: isoDate(today), analytics: !!analytics });
  }

  function bannerState(s) {
    return (s.choice || s.gpc || s.redirecting) ? 'hidden' : 'banner';
  }

  /* The current state shown when the bar is reopened: GPC and "no choice"
     count as not allowed. */
  function statusOf(choice) {
    return choice && choice.analytics === true ? 'on' : 'off';
  }

  /* ---- Cookies removed on refusal (research R4, R6) ----
     Only Google Analytics' own cookies; Google Ads cookies (_gcl_*) left by the
     earlier three-purpose version are never touched (spec 014 FR-009). */
  function cookiesToRemove(names) {
    var out = [];
    for (var i = 0; i < names.length; i++) {
      if (/^_ga(_|$)/.test(names[i])) out.push(names[i]);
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

  /* ---- Events (spec 013 contracts/measurement-events.md, research R9) ---- */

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
    serialize: serialize,
    bannerState: bannerState,
    statusOf: statusOf,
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

  var status = box.querySelector('[data-consent-status]');
  var states = {
    on: box.querySelector('[data-consent-state="on"]'),
    off: box.querySelector('[data-consent-state="off"]')
  };
  var closeBtn = box.querySelector('[data-consent-action="close"]');
  var acceptBtn = box.querySelector('[data-consent-action="accept"]');
  var opener = null; /* the footer/policy control that reopened the bar */

  /* reopened: with the current state and Close (from "Cookie settings");
     otherwise the plain first-visit bar. */
  function show(reopened) {
    status.hidden = !reopened;
    closeBtn.hidden = !reopened;
    if (reopened) {
      var s = statusOf(choice);
      states.on.hidden = s !== 'on';
      states.off.hidden = s !== 'off';
    }
    box.hidden = false;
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

  function focusAfterClose(hadFocus) {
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

  /* Accept (true) or Reject (false). */
  function apply(analytics) {
    var hadFocus = box.contains(document.activeElement);
    choice = { analytics: analytics };
    try { localStorage.setItem(STORAGE_KEY, serialize(analytics, cfg.cv, new Date())); } catch (e) { /* this page only */ }
    var m = window.tcMeasure;
    if (analytics) {
      if (m) m.load(); /* records the current page view; no reload */
    } else {
      if (m && m.loaded) {
        /* Basic mode: once loaded, the tag would keep sending cookieless pings
           with analytics_storage denied - the opt-out flag stops it entirely. */
        window['ga-disable-' + cfg.id] = true;
        if (typeof window.gtag === 'function') window.gtag('consent', 'update', { analytics_storage: 'denied' });
      }
      removeCookies(cookiesToRemove(cookieNames()));
    }
    box.hidden = true;
    focusAfterClose(hadFocus);
  }

  /* Escape / Close of the reopened bar: no change. Back to the first-visit
     bar if that was showing, otherwise hidden. */
  function back() {
    if (bannerState({ choice: choice, gpc: gpc, redirecting: redirecting }) === 'banner') show(false);
    else box.hidden = true;
    focusAfterClose(false);
  }

  box.addEventListener('click', function (event) {
    var btn = event.target.closest && event.target.closest('[data-consent-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-consent-action');
    if (action === 'accept') apply(true);
    else if (action === 'reject') apply(false);
    else if (action === 'close') back();
  });

  box.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !closeBtn.hidden) back();
  });

  function reopen(from) {
    opener = from || null;
    show(true);
    acceptBtn.focus();
  }

  /* Footer "Cookie settings" and the button on the privacy page. */
  Array.prototype.forEach.call(document.querySelectorAll('[data-consent-open]'), function (btn) {
    btn.hidden = false;
    btn.addEventListener('click', function () { reopen(btn); });
  });

  window.tcConsent = { open: function () { reopen(null); } };

  /* ---- Events ----
     Sent only with consent and only through the loaded tag. Never delays or
     blocks the click: no preventDefault, no stopPropagation. */
  function track(name, params) {
    if (!choice || !choice.analytics || typeof window.gtag !== 'function') return;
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

  if (bannerState({ choice: choice, gpc: gpc, redirecting: redirecting }) === 'banner') show(false);
})();
