/* ShopMate downloads: lists every GitHub release of the site repo, newest first.
   Text is added with textContent only (never innerHTML) and download links are only accepted
   if they point at this repository's own release files. */
(function () {
  'use strict';
  var REPO = 'swastikpandey1818-stack/shopmate-site';
  var API = 'https://api.github.com/repos/' + REPO + '/releases?per_page=30&page=';
  var PREFIX = 'https://github.com/' + REPO + '/releases/download/';
  var ALL = 'https://github.com/' + REPO + '/releases';
  var list = document.getElementById('rel-list');
  var status = document.getElementById('rel-status');
  var more = document.getElementById('rel-more');
  var jump = document.getElementById('rel-jump');
  var jumpWrap = document.getElementById('rel-jump-wrap');
  if (!list || !status || !more) return;
  var page = 0, latestDone = false, busy = false;

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function version(r) {
    var m = /(\d+\.\d+(?:\.\d+)?)/.exec(r.tag_name || '') || /(\d+\.\d+(?:\.\d+)?)/.exec(r.name || '');
    return m ? m[1] : (r.tag_name || r.name || 'Unnamed');
  }
  function size(b) {
    return b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  }
  function day(s) {
    try { return new Date(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
    catch (e) { return String(s || '').slice(0, 10); }
  }
  function label(n) {
    var l = String(n).toLowerCase();
    if (/\.apk$/.test(l)) {
      if (/32/.test(l)) return 'Older 32-bit phones (APK)';
      return 'Most phones, 64-bit (APK)';
    }
    if (/sha256|\.sha|checksum/.test(l)) return 'Checksum file';
    return n;
  }
  function note(msg, withLink) {
    status.textContent = msg + ' ';
    if (withLink) {
      var a = el('a', null, 'Open all releases on GitHub');
      a.href = ALL; a.rel = 'noopener';
      status.appendChild(a);
    }
  }
  function card(r, isLatest) {
    var v = version(r);
    var art = el('article', 'rel');
    art.id = 'v-' + v.replace(/[^0-9a-z.]+/gi, '-');
    var h = el('h2', null, 'Version ' + v);
    if (isLatest) h.appendChild(el('span', 'badge', 'Latest'));
    if (r.prerelease) h.appendChild(el('span', 'badge', 'Pre-release'));
    art.appendChild(h);
    art.appendChild(el('p', 'small', 'Published ' + day(r.published_at || r.created_at) + (r.name && r.name !== 'ShopMate ' + v ? ' · ' + r.name : '')));
    var assets = (r.assets || []).slice().sort(function (a, b) {
      function rk(n) { return /\.apk$/i.test(n) ? (/32/.test(n) ? 1 : 0) : 2; }
      var A = rk(a.name), B = rk(b.name);
      return A - B || a.name.localeCompare(b.name);
    });
    if (!assets.length) art.appendChild(el('p', null, 'No files are attached to this version.'));
    assets.forEach(function (a) {
      var row = el('div', 'asset');
      var meta = el('div', 'meta');
      meta.appendChild(el('strong', null, label(a.name)));
      meta.appendChild(el('span', 'small', ' ' + a.name + ' · ' + size(a.size || 0) + (typeof a.download_count === 'number' ? ' · ' + a.download_count + ' downloads' : '')));
      var dg = String(a.digest || '');
      if (/^sha256:[0-9a-f]{64}$/i.test(dg)) {
        meta.appendChild(el('span', 'small', 'SHA-256:'));
        meta.appendChild(el('code', 'sha', dg.slice(7)));
      } else if (/\.apk$/i.test(a.name)) {
        meta.appendChild(el('span', 'small', 'SHA-256: not shown for this file. Check the checksum file of this version, if it has one.'));
      }
      row.appendChild(meta);
      var url = String(a.browser_download_url || '');
      if (url.indexOf(PREFIX) === 0) {
        var dl = el('a', 'btn sm', 'Download');
        dl.href = url; dl.rel = 'noopener';
        dl.setAttribute('aria-label', 'Download ' + label(a.name) + ' for ShopMate version ' + v);
        row.appendChild(dl);
      }
      art.appendChild(row);
    });
    var body = String(r.body || '').trim();
    if (body) {
      var d = el('details', 'notes');
      d.appendChild(el('summary', null, 'What changed in this version'));
      d.appendChild(el('p', 'notes-text', body.length > 2000 ? body.slice(0, 2000) + '…' : body));
      art.appendChild(d);
    }
    return { node: art, v: v, id: art.id };
  }
  function addJump(items) {
    if (!jump) return;
    items.forEach(function (it) {
      var o = document.createElement('option');
      o.value = it.id; o.textContent = 'Version ' + it.v;
      jump.appendChild(o);
    });
    if (jumpWrap) jumpWrap.hidden = jump.options.length < 3;
  }
  function fetchPage(n) {
    var key = 'sm_rel_' + n;
    try {
      var c = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (c && Date.now() - c.t < 600000) return Promise.resolve(c.d);
    } catch (e) {}
    return fetch(API + n, { headers: { Accept: 'application/vnd.github+json' } }).then(function (res) {
      if (res.status === 403 || res.status === 429) throw new Error('limit');
      if (!res.ok) throw new Error('http');
      return res.json();
    }).then(function (d) {
      try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
      return d;
    });
  }
  function load() {
    if (busy) return;
    busy = true; more.disabled = true;
    note('Loading versions…', false);
    page += 1;
    fetchPage(page).then(function (data) {
      if (!Array.isArray(data)) throw new Error('shape');
      var rels = data.filter(function (r) { return r && !r.draft; });
      var added = [];
      rels.forEach(function (r) {
        var isLatest = !latestDone && !r.prerelease && page === 1;
        if (isLatest) latestDone = true;
        var c = card(r, isLatest);
        list.appendChild(c.node); added.push(c);
      });
      addJump(added);
      if (!list.children.length) note('No versions have been published yet.', true);
      else note('Showing ' + list.children.length + ' version' + (list.children.length === 1 ? '' : 's') + '.', false);
      more.textContent = 'Show older versions';
      more.hidden = data.length < 30;
    }).catch(function (e) {
      page -= 1;
      note(e && e.message === 'limit' ? 'GitHub is limiting requests right now. Please try again in a few minutes.' : 'The list of versions could not be loaded.', true);
      more.textContent = 'Try again';
      more.hidden = false;
    }).then(function () { busy = false; more.disabled = false; });
  }
  more.addEventListener('click', load);
  if (jump) jump.addEventListener('change', function () {
    var t = document.getElementById(jump.value);
    if (t) { t.scrollIntoView(); t.setAttribute('tabindex', '-1'); t.focus(); }
  });
  more.hidden = true;
  load();
})();
