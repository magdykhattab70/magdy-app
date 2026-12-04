// v122: فكرة ٢٠ من قائمة الخمسين — سجل الوزن برسم بياني (Canvas) من بيانات الجهاز.
(function () {
  'use strict';
  var numW = function (n) { return new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 1 }).format(n); };
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  function db() {
    var d = store.get('weightlog', null);
    if (!d || typeof d !== 'object') d = {};
    d.e = d.e || {};
    return d;
  }
  function save(d) { store.set('weightlog', d); }
  function sorted(d) { return Object.keys(d.e).sort().map(function (k) { return { d: k, w: d.e[k] }; }); }

  function drawChart(cv, rows) {
    if (!cv || !cv.getContext) return;
    var W = 600, H = 220, P = 34;
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    var accent = '#0b7a4b', grid = '#d8e2dc', ink = '#43534a';
    try {
      var cs = getComputedStyle(document.documentElement);
      accent = (cs.getPropertyValue('--accent') || '').trim() || accent;
      ink = (cs.getPropertyValue('--mut') || '').trim() || ink;
    } catch (e) {}
    ctx.clearRect(0, 0, W, H);
    if (rows.length < 2) return;
    var ws = rows.map(function (r) { return r.w; });
    var lo = Math.min.apply(null, ws), hi = Math.max.apply(null, ws);
    if (hi - lo < 1) { lo -= 0.5; hi += 0.5; }
    var X = function (i) { return P + (W - P * 2) * (rows.length === 1 ? 0.5 : i / (rows.length - 1)); };
    var Y = function (w) { return H - P - (H - P * 2) * (w - lo) / (hi - lo); };
    ctx.strokeStyle = grid; ctx.lineWidth = 1;
    ctx.font = '13px IBM Plex Sans Arabic, sans-serif'; ctx.fillStyle = ink; ctx.textAlign = 'left';
    [lo, (lo + hi) / 2, hi].forEach(function (w) {
      var y = Y(w);
      ctx.beginPath(); ctx.moveTo(P, y); ctx.lineTo(W - P, y); ctx.stroke();
      ctx.fillText(numW(Math.round(w * 10) / 10), 2, y + 4);
    });
    ctx.strokeStyle = accent; ctx.lineWidth = 2.5; ctx.beginPath();
    rows.forEach(function (r, i) { var x = X(i), y = Y(r.w); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    ctx.stroke();
    ctx.fillStyle = accent;
    rows.forEach(function (r, i) { ctx.beginPath(); ctx.arc(X(i), Y(r.w), i === rows.length - 1 ? 5 : 3, 0, 7); ctx.fill(); });
    ctx.textAlign = 'right';
    ctx.fillText(numW(rows[rows.length - 1].w), W - 2, Y(rows[rows.length - 1].w) - 8);
  }

  function weightSec() {
    var inp = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'مثلًا ٨٥٫٥', style: 'max-width:140px' });
    var cv = h('canvas', { style: 'width:100%;height:auto;display:block' });
    var stats = h('div', {});
    var listBox = h('div', {});
    var msg = h('p', { class: 'note', style: 'margin:0' });

    function refresh() {
      var d = db(), rows = sorted(d);
      drawChart(cv, rows.slice(-45));
      if (!rows.length) {
        stats.replaceChildren(h('p', { class: 'note' }, 'سجّل وزنك أول مرة، وبعد كام تسجيل يظهر الرسم البياني.'));
      } else {
        var cur = rows[rows.length - 1].w, first = rows[0].w;
        var last7 = rows.slice(-7);
        var avg = last7.reduce(function (a, r) { return a + r.w; }, 0) / last7.length;
        var diff = Math.round((cur - first) * 10) / 10;
        var st = function (l, x) { return h('div', { class: 'stat' }, h('small', {}, l), h('b', {}, x)); };
        stats.replaceChildren(h('div', { class: 'tkgrid' },
          st('الحالي', numW(cur) + ' كجم'),
          st('من أول تسجيل', (diff > 0 ? '+' : diff < 0 ? '−' : '') + numW(Math.abs(diff)) + ' كجم'),
          st('متوسط آخر ' + num(last7.length), numW(Math.round(avg * 10) / 10) + ' كجم')));
      }
      var recent = rows.slice(-5).reverse();
      listBox.replaceChildren.apply(listBox, recent.map(function (r) {
        return h('div', { class: 'row' },
          h('b', { style: 'flex:1;min-width:0' }, r.d), h('span', {}, numW(r.w) + ' كجم'),
          h('button', { type: 'button', class: 'btn', style: 'padding:4px 10px', onclick: function () {
            var z = db(); delete z.e[r.d]; save(z); refresh();
          } }, 'امسح'));
      }));
      if (!recent.length) listBox.replaceChildren();
    }
    function add() {
      var raw = (inp.value || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[٫,]/g, '.');
      var w = parseFloat(raw);
      if (!isFinite(w) || w < 25 || w > 300) { msg.textContent = 'اكتب وزن صحيح بالكيلو (من ٢٥ لـ ٣٠٠).'; return; }
      w = Math.round(w * 10) / 10;
      var z = db(); z.e[ymd(new Date())] = w; save(z);
      inp.value = ''; msg.textContent = 'اتسجل وزن النهاردة: ' + numW(w) + ' كجم.';
      refresh();
    }
    inp.addEventListener('keydown', function (e) { if (e && e.key === 'Enter') add(); });
    refresh();
    return sec('weight', 'سجل الوزن', 'تسجيل يومي ورسم بياني على جهازك',
      h('div', { class: 'lc-row', style: 'align-items:center' },
        h('span', { class: 'note', style: 'margin:0' }, 'وزن النهاردة بالكيلو:'), inp,
        h('button', { type: 'button', class: 'btn main', onclick: add }, 'سجّل')),
      msg, cv, stats, listBox,
      h('p', { class: 'note' }, 'تسجيل واحد لكل يوم — لو سجلت تاني في نفس اليوم بيتحدّث. البيانات كلها على جهازك.'));
  }

  var installed = false;
  function install() {
    if (installed) return true;
    if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return false;
    BUILTIN.weight = weightSec;
    try { TITLES.weight = 'سجل الوزن'; } catch (e) {}
    try { if (MODULES.health && MODULES.health.secs.indexOf('weight') < 0) MODULES.health.secs.push('weight'); } catch (e) {}
    installed = true;
    return true;
  }
  function boot() { install(); setTimeout(install, 0); setTimeout(install, 400); setTimeout(install, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
