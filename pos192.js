/* v192 — استعادة المكان: آخر تطبيق/قسم مفتوح + موضع التمرير جواه.
   بيشتغل من غير أي تعديل في app.js: بيلف openApp/closeApp ويحفظ الحالة في mk.lastPos. */
(function () {
  var K = 'mk.lastPos', T = 0, MAX_AGE = 6 * 3600 * 1000, ready = false;

  function get() { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { return null; } }
  function put(o) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }
  function view() { return document.getElementById('appview'); }
  function curIdx(v) {
    var bs = v ? v.querySelectorAll('.subtabs .subtab') : [];
    for (var i = 0; i < bs.length; i++) if (bs[i].getAttribute('aria-pressed') === 'true') return i;
    return 0;
  }
  function arNum(x) {
    return String(x == null ? '' : x).replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
  }
  // عدّاد الأذكار: «١ من ٢٣» = واقف على الذكر الأول
  function deckPos(v) {
    var c = v ? v.querySelector('.cnt .note') : null;
    if (!c) return 0;
    var m = arNum(c.textContent).match(/(\d+)\s*من\s*(\d+)/);
    return m ? (+m[1] || 0) : 0;
  }
  function save(extra) {
    if (!ready) return; // قبل الاستعادة مبنكتبش فوق الحالة المحفوظة
    var v = view();
    var o = {
      t: Date.now(),
      hash: location.hash || '',
      y: Math.round(window.scrollY || 0),
      app: v ? (v.dataset.app || '') : '',
      cur: v ? curIdx(v) : 0,
      ay: v ? Math.round(v.scrollTop || 0) : 0,
      di: v ? deckPos(v) : 0
    };
    if (extra) for (var k in extra) o[k] = extra[k];
    put(o);
  }
  function soon() { var n = Date.now(); if (n - T < 400) return; T = n; save(); }

  var _open = window.openApp, _close = window.closeApp;
  if (typeof _open === 'function') {
    window.openApp = function (key) {
      var r = _open.apply(this, arguments);
      var v = view();
      if (v) { v.dataset.app = key; v.addEventListener('scroll', soon, { passive: true }); }
      save();
      return r;
    };
  }
  if (typeof _close === 'function') {
    window.closeApp = function () {
      var r = _close.apply(this, arguments);
      save({ app: '', cur: 0, ay: 0 });
      return r;
    };
  }

  document.addEventListener('click', function (e) {
    var t = e.target, v = view();
    while (t && t !== document.body) {
      if (t.classList && t.classList.contains('subtab') && v && v.contains(t)) { setTimeout(save, 60); return; }
      if (t.tagName === 'BUTTON' && v && v.contains(t)) { setTimeout(save, 120); return; }
      t = t.parentElement;
    }
  }, true);

  window.addEventListener('scroll', soon, { passive: true });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') save(); });
  window.addEventListener('pagehide', function () { save(); });

  function restore() {
    var p = get();
    try { if (p && p.t && (Date.now() - p.t) <= MAX_AGE) doRestore(p); } catch (e) {}
    ready = true;
    save();
  }
  function doRestore(p) {
    if (!p || !p.t || (Date.now() - p.t) > MAX_AGE) return;
    if (p.app && typeof window.openApp === 'function') {
      try {
        window.openApp(p.app);
        var v = view();
        if (!v) return;
        v.dataset.app = p.app;
        var ci = Number(p.cur || 0);
        if (ci) { var b = v.querySelectorAll('.subtabs .subtab')[ci]; if (b) b.click(); }
        // رجّع عدّاد الأذكار لنفس الذكر
        var want = Number(p.di || 0);
        if (want > 1) {
          for (var k = 1; k < want; k++) {
            var nb = null;
            var btns = v.querySelectorAll('button');
            for (var q = 0; q < btns.length; q++) { if (btns[q].textContent.indexOf('اللي بعده') > -1) { nb = btns[q]; break; } }
            if (!nb) break;
            nb.click();
          }
        }
        // المحتوى بيرسم على مراحل، فبنعيد التمرير كذا مرة بدل مرة واحدة
        var y = Math.max(0, Math.round(p.ay || 0));
        var wy = Math.max(0, Math.round(p.y || 0));
        var setY = function () {
          if (y && v.scrollTop !== y) v.scrollTop = y;
          if (wy && Math.abs(Math.round(window.scrollY) - wy) > 2) window.scrollTo(0, wy);
        };
        [0, 80, 200, 400, 700, 1100, 1600, 2200].forEach(function (ms) { setTimeout(setY, ms); });
        return;
      } catch (e) {}
    }
    if (!p.app && p.hash === (location.hash || '')) {
      var sy = Math.max(0, Math.round(p.y || 0));
      if (sy) setTimeout(function () { window.scrollTo(0, sy); }, 150);
    }
  }

  if (document.readyState === 'complete') setTimeout(restore, 60);
  else window.addEventListener('load', function () { setTimeout(restore, 60); });
})();
