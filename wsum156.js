// v156: ملخص الأسبوع — أرقام الأسبوع اللي هو سجّلها بس، من غير أي تعليق.
(function () {
  'use strict';
  if (typeof BUILTIN === 'undefined') return;

  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function fmtN(n) { return num(String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function arDate(isoStr) { var p = String(isoStr || '').split('-'); return p.length === 3 ? num(+p[2]) + ' / ' + num(+p[1]) : '—'; }
  function parseISO(s) { var p = String(s || '').split('-'); if (p.length !== 3) return null; var d = new Date(+p[0], (+p[1]) - 1, +p[2]); return isNaN(d.getTime()) ? null : d; }
  function parseAmt(a) { return Number(String(a == null ? 0 : a).replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })) || 0; }
  var NAMES = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  // الأسبوع عندنا من السبت للجمعة
  function weekStart(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() - ((x.getDay() + 1) % 7));
    return x;
  }

  function weeklySec() {
    var out = h('div', {});
    var now = new Date();
    var ws = weekStart(now);
    var we = new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + 6);
    var wsIso = iso(ws), weIso = iso(we);
    var wsT = ws.getTime(), weT = we.getTime();
    var inWeek = function (dstr) {
      var d = parseISO(dstr); if (!d) return false;
      var t = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      return t >= wsT && t <= weT;
    };

    var exp = (((store.get('expenses', { items: [] }) || {}).items) || []).filter(function (x) { return x && inWeek(x.d); });
    var expTotal = exp.reduce(function (a, x) { return a + (Number(x.amt) || 0); }, 0);
    var byCat = {};
    exp.forEach(function (x) { var c = x.cat || 'من غير تصنيف'; byCat[c] = (byCat[c] || 0) + (Number(x.amt) || 0); });
    var topCat = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; })[0] || null;

    // الدخل المسجل للشهر الحالي (التطبيق بيسجل الدخل بالشهر مش بالأسبوع)
    var md = ((store.get('money3', {}) || {}).months) || {};
    var mk = now.getFullYear() + '-' + (now.getMonth() + 1);
    var inc = ((md[mk] || {}).income) || [];
    var incTotal = inc.reduce(function (a, x) { return a + parseAmt(x.a); }, 0);

    // المشتريات اللي اتعلّم عليها الأسبوع ده
    var buy = (((store.get('buylist', {}) || {}).items) || []).filter(function (i) {
      return i && i.state === 'bought' && inWeek(i.boughtAt || i.d);
    });
    var buyTotal = buy.reduce(function (a, i) { return a + (Number(i.price) || 0); }, 0);

    // التطعيم الجاي
    var ch = store.get('child', {}) || {};
    var dob = parseISO(ch.dob || '');
    var nv = null;
    try { if (dob && typeof window.__NEXT_VACC === 'function') nv = window.__NEXT_VACC(dob, ((store.get('vacc', {}) || {}).given2) || {}); } catch (e) { nv = null; }
    var nvDays = null;
    if (nv) {
      var t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      nvDays = Math.round((nv.due - t0) / 86400000);
    }

    var kids = [];
    kids.push(h('div', { class: 'card' },
      h('h3', {}, 'الأسبوع من ' + arDate(wsIso) + ' لـ ' + arDate(weIso)),
      h('div', { class: 'grid' },
        h('div', { class: 'stat' }, h('small', {}, 'مصاريف الأسبوع'), h('b', {}, fmtN(expTotal) + ' جنيه')),
        h('div', { class: 'stat' }, h('small', {}, 'عدد المصاريف'), h('b', {}, num(exp.length))),
        h('div', { class: 'stat' }, h('small', {}, 'أكبر بند'), h('b', {}, topCat ? topCat : '—')))));

    kids.push(h('div', { class: 'card', style: 'margin-top:10px' },
      h('h3', {}, 'الدخل المسجل'),
      h('div', { class: 'grid' },
        h('div', { class: 'stat' }, h('small', {}, 'دخل ' + NAMES[now.getMonth()] + ' ' + num(now.getFullYear())), h('b', {}, fmtN(incTotal) + ' جنيه')),
        h('div', { class: 'stat' }, h('small', {}, 'عدد المصادر'), h('b', {}, num(inc.length)))),
      h('p', { class: 'note' }, 'الدخل في التطبيق بيتسجل بالشهر، فده إجمالي الشهر الحالي.')));

    kids.push(h('div', { class: 'card', style: 'margin-top:10px' },
      h('h3', {}, 'التطعيم الجاي'),
      nv
        ? h('div', {},
          h('p', { style: 'font-size:16px;margin:6px 0 2px' }, h('b', {}, nv.name)),
          h('p', { class: 'note' }, 'ميعادها في الجدول: ' + arDate(iso(nv.due)) + (nvDays > 0 ? ' — بعد ' + num(nvDays) + ' يوم' : nvDays === 0 ? ' — النهاردة' : '')),
          h('button', { type: 'button', class: 'btn', style: 'margin-top:8px', onclick: function () { try { showSection('vacc'); } catch (e) {} } }, 'افتح جدول التطعيمات'))
        : h('p', { class: 'note' }, 'مفيش زيارة جاية في الجدول المسجل (أو مفيش تاريخ ميلاد مسجل).')));

    kids.push(h('div', { class: 'card', style: 'margin-top:10px' },
      h('h3', {}, 'اشتريته الأسبوع ده'),
      buy.length
        ? h('div', {},
          h('div', { class: 'grid' },
            h('div', { class: 'stat' }, h('small', {}, 'عدد الحاجات'), h('b', {}, num(buy.length))),
            h('div', { class: 'stat' }, h('small', {}, 'إجمالي أسعارها'), h('b', {}, fmtN(buyTotal) + ' جنيه'))),
          h('div', {}, buy.slice(0, 8).map(function (i) {
            return h('div', { style: 'display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.07)' },
              h('span', { style: 'opacity:.9' }, i.n || '—'),
              h('span', {}, (Number(i.price) ? fmtN(i.price) + ' جنيه' : 'من غير سعر') + ' · ' + arDate(i.boughtAt || i.d)));
          })))
        : h('p', { class: 'note' }, 'مفيش حاجة اتعلّم عليها إنها اتشريت الأسبوع ده.')));

    kids.push(h('p', { class: 'note', style: 'margin-top:12px' }, 'كله من اللي انت سجلته في التطبيق. مفيش تعليق ولا نصايح.'));
    out.replaceChildren.apply(out, kids);
    return out;
  }

  BUILTIN.weeklysum = weeklySec;
  try { TITLES.weeklysum = 'ملخص الأسبوع'; } catch (e) {}
  try { if (typeof AREAS !== 'undefined' && AREAS.track && AREAS.track.secs.indexOf('weeklysum') < 0) AREAS.track.secs.unshift('weeklysum'); } catch (e) {}
  try { if (typeof MODULES !== 'undefined' && MODULES.track && MODULES.track.secs.indexOf('weeklysum') < 0) MODULES.track.secs.unshift('weeklysum'); } catch (e) {}
})();
