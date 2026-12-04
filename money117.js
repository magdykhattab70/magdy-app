// v117: فكرة ١٠ (ميزانية الأسبوع) وفكرة ١١ (تنبيه ٨٠٪ من خانة) من قائمة الخمسين.
(function () {
  'use strict';
  var installed = false;
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function parseNum(s) {
    if (typeof s === 'number') return s;
    var t = String(s == null ? '' : s).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[^\d.-]/g, '');
    return Number(t) || 0;
  }
  function money(v) {
    var r = Math.round(v);
    try { if (typeof fmt === 'function') return fmt(r); } catch (e) {}
    return num(r);
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function mkey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1); }

  // الأسبوع يبدأ السبت
  function weekStart(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var back = (x.getDay() + 1) % 7;
    x.setDate(x.getDate() - back);
    return x;
  }
  function monthBudgets() {
    var db = null;
    try { db = store.get('money3', null); } catch (e) { db = null; }
    var k = mkey(new Date());
    var m = db && db.months ? db.months[k] : null;
    return (m && m.budgets) || {};
  }
  function monthItems() {
    var v = null;
    try { v = store.get('expenses', { items: [] }); } catch (e) { v = { items: [] }; }
    var k = mkey(new Date());
    return (v.items || []).filter(function (x) { return x && String(x.d || '').slice(0, 7) === k; });
  }

  function weekSec() {
    var today = new Date();
    var ws = weekStart(today);
    var wsKey = ymd(ws), todayKey = ymd(today);
    var dim = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    var bud = monthBudgets();
    var cats = Object.keys(bud);
    var monthTotal = cats.reduce(function (a, c) { return a + parseNum(bud[c]); }, 0);
    var items = monthItems();

    var spentMonth = items.reduce(function (a, x) { return a + (Number(x.amt) || 0); }, 0);
    var spentWeek = items.filter(function (x) { return String(x.d) >= wsKey && String(x.d) <= todayKey; })
      .reduce(function (a, x) { return a + (Number(x.amt) || 0); }, 0);
    var weeks = dim / 7;
    var allow = monthTotal ? monthTotal / weeks : 0;
    var left = allow - spentWeek;
    var daysLeft = 7 - Math.round((new Date(todayKey) - new Date(wsKey)) / 86400000);

    var rows = cats.map(function (c) {
      var b = parseNum(bud[c]);
      var s = items.filter(function (x) { return x.cat === c; }).reduce(function (a, x) { return a + (Number(x.amt) || 0); }, 0);
      var pct = b > 0 ? Math.round((s / b) * 100) : 0;
      var col = pct >= 100 ? '#d4544b' : (pct >= 80 ? '#d99a2b' : '#2f7d8a');
      return { c: c, b: b, s: s, pct: pct, col: col };
    }).sort(function (a, b) { return b.pct - a.pct; });

    var hot = rows.filter(function (r) { return r.pct >= 80; });
    var head = hot.length
      ? h('div', { style: 'background:rgba(212,84,75,.12);border:1px solid rgba(212,84,75,.45);border-radius:14px;padding:10px 12px;margin:10px 0' },
        h('b', { style: 'display:block;margin-bottom:4px' }, hot.some(function (r) { return r.pct >= 100; }) ? 'خلاص عدّيت الميزانية' : 'قربت تخلص'),
        h('small', {}, 'الخانات: ' + hot.map(function (r) { return r.c + ' ' + num(r.pct) + '٪'; }).join(' · ')))
      : null;

    var bars = rows.length
      ? h('div', { style: 'display:flex;flex-direction:column;gap:10px;margin:12px 0' }, rows.map(function (r) {
        return h('div', {},
          h('div', { style: 'display:flex;justify-content:space-between;font-size:12px;opacity:.85;margin-bottom:4px' },
            h('span', {}, r.c),
            h('span', {}, money(r.s) + ' من ' + money(r.b) + ' · ' + num(r.pct) + '٪')),
          h('div', { style: 'height:9px;background:rgba(127,127,127,.22);border-radius:6px;overflow:hidden' },
            h('div', { style: 'height:100%;width:' + Math.min(100, r.pct) + '%;background:' + r.col + ';border-radius:6px' })));
      }))
      : h('p', { class: 'note' }, 'لسه مفيش ميزانية محددة للشهر. حددها من كارت «الفلوس» الأول، وبعدها الحساب هنا بيمشي لوحده.');

    return sec('wbudget', 'ميزانية الأسبوع', 'تقسيم الشهر على أسابيعه، وتنبيه قبل ما الخانة تخلص',
      h('div', { class: 'tkgrid' },
        h('div', { class: 'stat' }, h('small', {}, 'ميزانية الشهر'), h('b', {}, monthTotal ? money(monthTotal) : '—')),
        h('div', { class: 'stat' }, h('small', {}, 'مخصص الأسبوع'), h('b', {}, allow ? money(allow) : '—')),
        h('div', { class: 'stat' }, h('small', {}, 'صرفت الأسبوع ده'), h('b', {}, money(spentWeek))),
        h('div', { class: 'stat' }, h('small', {}, left >= 0 ? 'فاضل للأسبوع' : 'زيادة عن الأسبوع'), h('b', { style: left < 0 ? 'color:#d4544b' : '' }, money(Math.abs(left))))),
      head,
      h('p', { class: 'note' }, 'الأسبوع من السبت للجمعة، وفاضل ' + num(Math.max(0, daysLeft)) + ' يوم. صرفت الشهر كله ' + money(spentMonth) + '.'),
      bars,
      h('p', { class: 'note' }, 'الخانة بتبقى برتقالي عند ٨٠٪ وأحمر لما تعدي الميزانية. الحساب من مصاريفك وميزانيتك اللي على الجهاز.'));
  }

  function install() {
    if (installed) return true;
    if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return false;
    BUILTIN.wbudget = weekSec;
    try { TITLES.wbudget = 'ميزانية الأسبوع'; } catch (e) {}
    try { if (MODULES.money && MODULES.money.secs.indexOf('wbudget') < 0) MODULES.money.secs.push('wbudget'); } catch (e) {}
    installed = true;
    return true;
  }
  function boot() {
    install();
    setTimeout(install, 0); setTimeout(install, 400); setTimeout(install, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
