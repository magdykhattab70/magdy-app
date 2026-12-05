// v158: وضع القراءة — حجم خط وتباعد للمصحف والأذكار، محفوظ بين الزيارات، وزرار رجوع للحجم العادي.
(function () {
  'use strict';
  if (typeof BUILTIN === 'undefined') return;
  var KEY = 'readmode';
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function get() {
    var v = store.get(KEY, null);
    if (!v || typeof v !== 'object') v = {};
    if (v.a == null) v.a = 1;      // ٠ صغير · ١ عادي · ٢ كبير · ٣ أكبر
    if (v.q == null) v.q = 0;      // تكبير صفحة المصحف
    if (v.lh == null) v.lh = false; // تباعد مريح
    return v;
  }
  function set(v) { store.set(KEY, v); apply(); }
  var SIZES = [15, 17, 20, 23];
  var ZOOMS = [100, 130, 160];

  function css() {
    if (document.getElementById('rmcss')) return;
    var st = document.createElement('style');
    st.id = 'rmcss';
    st.textContent =
      'html.rm-a0 .tap.wide{font-size:15px;line-height:1.95}' +
      'html.rm-a1 .tap.wide{font-size:17px;line-height:2}' +
      'html.rm-a2 .tap.wide{font-size:20px;line-height:2.1}' +
      'html.rm-a3 .tap.wide{font-size:23px;line-height:2.2}' +
      'html.rm-lh .tap.wide{line-height:2.5}' +
      'html.rm-lh .ayat,html.rm-lh .mbs{line-height:2.6}' +
      'html.rm-q1 .mushaf,html.rm-q2 .mushaf{overflow-x:auto}' +
      'html.rm-q1 .mushaf .mfr{width:132%;max-width:none}' +
      'html.rm-q2 .mushaf .mfr{width:162%;max-width:none}';
    document.head.appendChild(st);
  }

  function apply() {
    var v = get();
    css();
    var el = document.documentElement;
    el.classList.remove('rm-a0', 'rm-a1', 'rm-a2', 'rm-a3', 'rm-q1', 'rm-q2', 'rm-lh');
    el.classList.add('rm-a' + v.a);
    if (v.q > 0) el.classList.add('rm-q' + v.q);
    if (v.lh) el.classList.add('rm-lh');
    if (window.__khatma && typeof window.__khatma.rerender === 'function') {
      try { window.__khatma.rerender(); } catch (e) {}
    }
  }

  function bar() {
    var v = get();
    var lbl = h('span', { class: 'note', style: 'margin:0;min-width:70px;text-align:center' }, 'الخط ' + num(SIZES[v.a]) + ' · ' + (v.q ? 'تكبير ' + num(ZOOMS[v.q]) + '٪' : 'حجم الصفحة عادي'));
    function redrawBar() { var fresh = bar(); if (lbl.parentNode) lbl.parentNode.replaceWith(fresh); }
    function bump(d) {
      var x = get();
      x.a = Math.max(0, Math.min(3, x.a + d));
      set(x);
      var fresh = bar();
      if (lbl.parentNode) lbl.parentNode.replaceWith(fresh);
    }
    function zoom(d) {
      var x = get();
      x.q = Math.max(0, Math.min(2, x.q + d));
      set(x);
      var fresh = bar();
      if (lbl.parentNode) lbl.parentNode.replaceWith(fresh);
    }
    function reset() {
      set({ a: 1, q: 0, lh: false });
      var fresh = bar();
      if (lbl.parentNode) lbl.parentNode.replaceWith(fresh);
    }
    function toggleLh() {
      var x = get(); x.lh = !x.lh; set(x);
      var fresh = bar();
      if (lbl.parentNode) lbl.parentNode.replaceWith(fresh);
    }
    return h('div', { class: 'seg', style: 'justify-content:center;flex-wrap:wrap;gap:6px;margin:6px 0' },
      h('button', { type: 'button', onclick: function () { bump(-1); }, 'aria-label': 'تصغير الخط' }, 'أ−'),
      lbl,
      h('button', { type: 'button', onclick: function () { bump(1); }, 'aria-label': 'تكبير الخط' }, 'أ+'),
      h('button', { type: 'button', onclick: function () { zoom(1); }, 'aria-label': 'تكبير صفحة المصحف' }, 'الصفحة ＋'),
      h('button', { type: 'button', onclick: toggleLh, 'aria-pressed': String(!!v.lh) }, 'تباعد مريح'),
      h('button', { type: 'button', onclick: reset }, 'عادي'));
  }

  function wrap(id) {
    var orig = BUILTIN[id];
    if (typeof orig !== 'function' || orig.__rmw) return;
    var fn = function () {
      var el = orig.apply(this, arguments);
      try { if (el && el.insertBefore) el.insertBefore(bar(), el.firstChild); } catch (e) {}
      return el;
    };
    fn.__rmw = true;
    BUILTIN[id] = fn;
  }

  function install() {
    ['am', 'pm', 'full', 'quran'].forEach(wrap);
  }
  install();
  if (document.readyState !== 'complete') window.addEventListener('load', function () { setTimeout(install, 60); });
  else setTimeout(install, 60);
  apply();
})();
