// v93: مصدر واحد للأقسام (MODULES) ومسار عرض واحد (openApp).
// الشريط السفلي والرئيسية والمزيد والبحث كلهم بيفتحوا نفس الشاشة من نفس التعريف.
(function () {
  'use strict';
  var BAR = { money: 'money', faith: 'faith', health: 'health' };
  var ORPHAN_TO = { home: 'goals', money: 'money', faith: 'faith', health: 'health', learn: 'reading', family: 'family', media: 'media', football: 'games', history: 'planner', track: 'calendar', tools: 'tools' };
  function modOf(id, prefer) {
    if (prefer && MODULES[prefer] && MODULES[prefer].secs.indexOf(id) >= 0) return prefer;
    for (var k in MODULES) if (MODULES[k].secs.indexOf(id) >= 0) return k;
    return null;
  }
  function pressBar(tab) {
    try { document.querySelectorAll('.tabbar .navtab').forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.tab === tab)); }); document.body.dataset.area = tab; } catch (e) {}
  }
  function install() {
    if (typeof openApp !== 'function' || typeof showArea !== 'function' || typeof MODULES !== 'object' || typeof AREAS !== 'object' || !document.querySelector('.tabbar') || typeof buildMore !== 'function') return false;
    if (window.__u93) return true; window.__u93 = 1;
    // 1) أي قسم كان في AREAS وملهوش شاشة، يتضاف لوحدته
    if (MODULES.faith.secs.indexOf('quran') < 0) { var fi = MODULES.faith.secs.indexOf('wird'); MODULES.faith.secs.splice(fi < 0 ? MODULES.faith.secs.length : fi + 1, 0, 'quran'); }
    Object.keys(AREAS).forEach(function (a) {
      AREAS[a].secs.forEach(function (id) {
        if (modOf(id)) return;
        var m = MODULES[ORPHAN_TO[a] || 'tools']; if (m) m.secs.push(id);
      });
    });
    // 2) فتح قسم جوه شاشته
    window.openAppAt = function (mod, id) {
      openApp(mod);
      var idx = MODULES[mod].secs.indexOf(id);
      if (idx > 0) { var tabs = [].slice.call(document.querySelectorAll('#appview .subtabs button')); if (tabs[idx]) tabs[idx].click(); }
    };
    // 3) الشريط السفلي
    var oShowArea = window.showArea, oOpen = window.openApp, oClose = window.closeApp, opening = false;
    window.openApp = function (key) {
      opening = true; try { oOpen(key); } finally { opening = false; }
      var bar = null; for (var a in BAR) if (BAR[a] === key) bar = a;
      pressBar(bar || 'home');
    };
    window.closeApp = function () {
      oClose();
      if (!opening) pressBar('home');
    };
    window.showArea = function (a, s) {
      if (BAR[a]) { oShowArea('home', false); window.openApp(BAR[a]); try { history.replaceState(null, '', '#' + a); } catch (e) {} return; }
      oClose(); oShowArea(a, s); pressBar(a === 'more' ? 'more' : (a === 'home' ? 'home' : 'more'));
    };
    window.showSection = (function (o) {
      return function (id) {
        var m = modOf(id, BAR[areaOf(id)]);
        if (m) { window.openAppAt(m, id); return; }
        o(id);
      };
    })(window.showSection);
    // 4) المزيد: من نفس الوحدات
    window.buildMore = function () {
      moreGrid.replaceChildren();
      var inp = h('input', { type: 'search', class: 'moreinp', placeholder: 'دوّر على قسم… (مثال: ضهر، مصاريف، أذكار)', 'aria-label': 'بحث في الأقسام' });
      moreGrid.append(h('div', { class: 'moresearch' }, inp));
      var groups = [];
      HOME_APPS.forEach(function (ap) {
        var M = MODULES[ap.app]; if (!M) return;
        var grid = h('div', { class: 'menugrid' }), btns = [];
        M.secs.forEach(function (id) {
          var b = h('button', { type: 'button', class: 'menubtn', onclick: function () { window.openAppAt(ap.app, id); } }, svgIcon(id), h('span', { class: 't' }, titleOf(id)));
          b.dataset.k = (titleOf(id) + ' ' + id).toLowerCase(); btns.push(b); grid.append(b);
        });
        var wrap = h('div', { class: 'moregroup' }, h('h3', { class: 'menuh' }, M.t), grid);
        groups.push({ wrap: wrap, btns: btns }); moreGrid.append(wrap);
      });
      inp.addEventListener('input', function () {
        var q = inp.value.trim().toLowerCase();
        groups.forEach(function (g) { var any = false; g.btns.forEach(function (b) { var m = !q || b.dataset.k.indexOf(q) >= 0; b.style.display = m ? '' : 'none'; if (m) any = true; }); g.wrap.style.display = any ? '' : 'none'; });
      });
      var v = h('p', { id: 'verline', class: 'note', style: 'text-align:center;margin:18px 0 6px;font-size:14px' }, 'نسخة التطبيق: v' + (window.__BUILD || ''));
      moreGrid.append(v);
    };
    try { window.buildMore(); } catch (e) {}
    // 5) القايمة القديمة تحت الرئيسية (نسخة تانية من نفس الأقسام) اتشالت
    try { if (typeof menuEl !== 'undefined' && menuEl) menuEl.replaceChildren(); } catch (e) {}
    // 6) الإعدادات: رقم النسخة + زرار التحديث
    var oSet = BUILTIN.settings;
    BUILTIN.settings = function () {
      var el = oSet();
      var row = h('div', { class: 'card verrow', style: 'margin:10px 0;text-align:center' },
        h('div', { style: 'font-size:20px;font-weight:700' }, 'نسخة التطبيق: v' + (window.__BUILD || '')),
        h('button', { type: 'button', class: 'btn main', style: 'margin-top:10px', onclick: function (ev) {
          var b = ev.currentTarget; b.textContent = 'بيتحدّث...';
          var done = function () { location.replace(location.pathname + '?f=' + Date.now() + location.hash); };
          Promise.resolve().then(function () { return navigator.serviceWorker ? navigator.serviceWorker.getRegistrations() : []; })
            .then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); })
            .then(function () { return window.caches ? caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }) : 0; })
            .then(done, done);
        } }, 'حدّث التطبيق'),
        h('p', { class: 'note' }, 'بيمسح النسخة المحفوظة ويحمّل آخر نسخة. بياناتك مش بتتمسح.'));
      [].slice.call(el.querySelectorAll('p.note')).forEach(function (p) { if (/^النسخة\s/.test(p.textContent)) p.remove(); });
      var anchor = el.children[1] || el.firstChild;
      el.insertBefore(row, anchor ? anchor.nextSibling || null : null);
      return el;
    };

    // 7) أيقونات بعمق حقيقي: طبقة ضل تحت الرمز نفسه + بلاطة لامعة (CSS). مصدر واحد: svgIcon.
    function deep(svg) {
      if (!svg || svg.querySelector('g.ish')) return svg;
      var inner = svg.innerHTML;
      svg.innerHTML = '<g class="ish" transform="translate(0 .9)" stroke="rgba(0,0,0,.34)" stroke-width="2.3" fill="none">' + inner.replace(/currentColor/g, 'rgba(0,0,0,.34)') + '</g><g class="imain">' + inner + '</g>';
      return svg;
    }
    var oSvg = window.svgIcon;
    window.svgIcon = function (key, cls) { return deep(oSvg(key, cls)); };
    [].slice.call(document.querySelectorAll('svg.svgic, svg.appic')).forEach(deep);
    pressBar('home');
    return true;
  }
  var n = 0; (function t() { if (install() || ++n > 60) return; setTimeout(t, 100); })();
})();
