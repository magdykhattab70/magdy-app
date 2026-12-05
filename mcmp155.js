// v155: مقارنة الشهر بالشهر — أعلى ٣ بنود زادت وأعلى ٣ قلّت، أرقام بس من غير أي نصايح.
(function () {
  'use strict';
  if (typeof BUILTIN === 'undefined') return;

  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function fmtN(n) { return num(String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var NAMES = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function mLabel(y, m) { return NAMES[m] + ' ' + num(y); }
  function key(y, m) { return y + '-' + (m + 1); }
  function parseAmt(a) { return Number(String(a == null ? 0 : a).replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })) || 0; }

  function monthStats(y, m) {
    var k = key(y, m), pre = k + '-';
    var items = ((store.get('expenses', { items: [] }) || {}).items) || [];
    var byCat = {}, total = 0, n = 0;
    items.forEach(function (x) {
      if (!x || String(x.d || '').indexOf(pre) !== 0) return;
      var a = Number(x.amt) || 0;
      var c = x.cat || 'من غير تصنيف';
      byCat[c] = (byCat[c] || 0) + a;
      total += a; n++;
    });
    var md = ((store.get('money3', {}) || {}).months) || {};
    var inc = ((md[k] || {}).income) || [];
    var income = inc.reduce(function (a, x) { return a + parseAmt(x.a); }, 0);
    return { k: k, label: mLabel(y, m), byCat: byCat, total: total, n: n, income: income, incomeN: inc.length };
  }

  function row(cat, prev, cur, diff, up) {
    return h('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07)' },
      h('div', { style: 'flex:1;min-width:0' },
        h('b', { style: 'display:block;font-size:14px' }, cat),
        h('small', { class: 'note' }, fmtN(prev) + ' ← ' + fmtN(cur) + ' جنيه')),
      h('b', { style: 'font-size:15px;color:' + (up ? '#ff8f8f' : '#5fd6a5') }, (up ? '+' : '−') + fmtN(Math.abs(diff))));
  }

  function moneyCmpSec() {
    var out = h('div', {});
    var d = new Date();
    var cy = d.getFullYear(), cm = d.getMonth();
    var py = cm === 0 ? cy - 1 : cy, pm = cm === 0 ? 11 : cm - 1;
    var cur = monthStats(cy, cm), prev = monthStats(py, pm);

    var cats = {};
    Object.keys(cur.byCat).forEach(function (c) { cats[c] = 1; });
    Object.keys(prev.byCat).forEach(function (c) { cats[c] = 1; });
    var diffs = Object.keys(cats).map(function (c) {
      var a = prev.byCat[c] || 0, b = cur.byCat[c] || 0;
      return { c: c, prev: a, cur: b, diff: b - a };
    }).filter(function (x) { return x.diff !== 0; });
    var up = diffs.filter(function (x) { return x.diff > 0; }).sort(function (a, b) { return b.diff - a.diff; }).slice(0, 3);
    var down = diffs.filter(function (x) { return x.diff < 0; }).sort(function (a, b) { return a.diff - b.diff; }).slice(0, 3);
    var totalDiff = cur.total - prev.total;

    var kids = [];
    kids.push(h('div', { class: 'card' },
      h('h3', {}, 'مصروف ' + cur.label + ' مقابل ' + prev.label),
      h('div', { class: 'grid' },
        h('div', { class: 'stat' }, h('small', {}, cur.label), h('b', {}, fmtN(cur.total) + ' جنيه')),
        h('div', { class: 'stat' }, h('small', {}, prev.label), h('b', {}, fmtN(prev.total) + ' جنيه')),
        h('div', { class: 'stat' }, h('small', {}, 'الفرق'), h('b', {}, (totalDiff > 0 ? '+' : totalDiff < 0 ? '−' : '') + fmtN(Math.abs(totalDiff)))))));

    kids.push(h('div', { class: 'card', style: 'margin-top:10px' },
      h('h3', {}, 'زادوا'),
      up.length ? h('div', {}, up.map(function (x) { return row(x.c, x.prev, x.cur, x.diff, true); }))
        : h('p', { class: 'note' }, 'مفيش بند زاد بين الشهرين.')));

    kids.push(h('div', { class: 'card', style: 'margin-top:10px' },
      h('h3', {}, 'قلّوا'),
      down.length ? h('div', {}, down.map(function (x) { return row(x.c, x.prev, x.cur, x.diff, false); }))
        : h('p', { class: 'note' }, 'مفيش بند قل بين الشهرين.')));

    kids.push(h('div', { class: 'card', style: 'margin-top:10px' },
      h('h3', {}, 'الدخل المسجل'),
      h('div', { class: 'grid' },
        h('div', { class: 'stat' }, h('small', {}, cur.label), h('b', {}, fmtN(cur.income) + ' جنيه'), h('i', { style: 'font-style:normal;opacity:.7;font-size:11px;display:block' }, num(cur.incomeN) + ' مصدر')),
        h('div', { class: 'stat' }, h('small', {}, prev.label), h('b', {}, fmtN(prev.income) + ' جنيه'), h('i', { style: 'font-style:normal;opacity:.7;font-size:11px;display:block' }, num(prev.incomeN) + ' مصدر')))));

    kids.push(h('p', { class: 'note', style: 'margin-top:12px' }, 'كل الأرقام دي من اللي انت مسجله في «مصاريف اليوم» و«مصادر الدخل». مقارنة أرقام بس — مفيش توقعات ولا نصايح.'));

    out.replaceChildren.apply(out, kids);
    return out;
  }

  BUILTIN.moneycmp = moneyCmpSec;
  try { TITLES.moneycmp = 'الشهر ده مقابل اللي فات'; } catch (e) {}
  try { if (typeof AREAS !== 'undefined' && AREAS.money && AREAS.money.secs.indexOf('moneycmp') < 0) AREAS.money.secs.push('moneycmp'); } catch (e) {}
  try { if (typeof MODULES !== 'undefined' && MODULES.money && MODULES.money.secs.indexOf('moneycmp') < 0) MODULES.money.secs.push('moneycmp'); } catch (e) {}
})();
