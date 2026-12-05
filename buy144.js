// v144: «قبل ما تشتري» — قايمة انتظار شهر قبل أي شراء، وبعدها مراجعة: اشتريتها ولا مش محتاجها.
// تسجيل محلي بحت. مفيش نصايح مالية ولا توصيات شراء.
(function () {
  'use strict';
  if (typeof BUILTIN === 'undefined') return;
  var KEY = 'buylist';
  var WAIT = 30;

  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function isoOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseISO(s) { var p = String(s || '').split('-'); if (p.length !== 3) return null; var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); return isNaN(d.getTime()) ? null : d; }
  function arDate(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? num(Number(p[2])) + ' / ' + num(Number(p[1])) + ' / ' + num(p[0]) : ''; }
  function mid(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function daysTo(a, b) { return Math.round((mid(b) - mid(a)) / 86400000); }
  function money(n) { return num(String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')); }

  function db() { var s = store.get(KEY, null); if (!s || typeof s !== 'object') s = {}; if (!Array.isArray(s.items)) s.items = []; return s; }
  function save(s) { store.set(KEY, s); }

  // حاجة اتحولت «اشتريتها» وليها سعر => بتتسجل مصروف تلقائي في «مصاريف اليوم» (مرة واحدة بس).
  function logExpense(it) {
    var p = Number(it && it.price) || 0;
    if (p <= 0) return null;
    var ex = store.get('expenses', { items: [] });
    if (!ex || typeof ex !== 'object') ex = { items: [] };
    if (!Array.isArray(ex.items)) ex.items = [];
    var id = 'buy-' + (it.id || Date.now());
    if (ex.items.some(function (x) { return x && x.id === id; })) return id;
    var td = new Date();
    var dstr = td.getFullYear() + '-' + (td.getMonth() + 1) + '-' + td.getDate(); // نفس صيغة today() في التطبيق
    ex.items.push({ id: id, d: dstr, amt: p, cat: 'مشتريات', note: String(it.n || '').slice(0, 80) });
    store.set('expenses', ex);
    try { if (typeof rebuildSection === 'function') rebuildSection('expenses'); } catch (e) {}
    return id;
  }

  function buySec() {
    var out = h('div', {});

    function draw() {
      var s = db();
      var now = new Date();
      var name = h('input', { type: 'text', placeholder: 'مثال: سماعة جديدة', 'aria-label': 'اسم الحاجة' });
      var price = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'السعر (جنيه)', 'aria-label': 'السعر' });
      var why = h('input', { type: 'text', placeholder: 'محتاجها ليه؟ (اختياري)', 'aria-label': 'السبب' });

      function add(state) {
        var n = String(name.value || '').trim();
        if (!n) { toast('اكتب اسم الحاجة الأول'); return; }
        var p = parseFloat(String(price.value || '').replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); }).replace(/,/g, '.')) || 0;
        var z = db();
        var d0 = mid(new Date());
        z.items.unshift({
          id: String(Date.now()), n: n, price: p, why: String(why.value || '').trim(),
          state: state, d: isoOf(d0), decide: isoOf(new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + WAIT)),
          boughtAt: state === 'bought' ? isoOf(d0) : null
        });
        save(z);
        var logged = state === 'bought' ? logExpense(z.items[0]) : null;
        name.value = ''; price.value = ''; why.value = '';
        draw();
        toast(state === 'wait' ? 'دخلت قايمة الانتظار' : (logged ? 'اتسجلت كمشتريات ومصروف' : 'اتسجلت كمشتريات'));
      }

      var wait = s.items.filter(function (i) { return i.state === 'wait'; });
      var due = wait.filter(function (i) { return daysTo(now, parseISO(i.decide) || now) <= 0; });
      var pending = wait.filter(function (i) { return daysTo(now, parseISO(i.decide) || now) > 0; });
      var bought = s.items.filter(function (i) { return i.state === 'bought'; });
      var skipped = s.items.filter(function (i) { return i.state === 'skipped'; });
      var savedSum = skipped.reduce(function (a, i) { return a + (i.price || 0); }, 0);

      function actRow(i, label, onAct) {
        return h('button', { type: 'button', class: 'btn', style: 'font-size:12px;padding:6px 10px', onclick: onAct }, label);
      }

      function setState(i, st) {
        var z = db();
        z.items = z.items.map(function (x) { return x.id === i.id ? Object.assign({}, x, { state: st, boughtAt: st === 'bought' ? (x.boughtAt || isoOf(new Date())) : x.boughtAt }) : x; });
        save(z);
        if (st === 'bought') {
          var it = z.items.filter(function (x) { return x.id === i.id; })[0];
          if (it && logExpense(it)) toast('اتسجلت مصروف في مصاريف اليوم');
        }
        draw();
      }

      out.replaceChildren(
        h('div', { class: 'card' },
          h('h3', {}, 'حاجة نفسك فيها؟'),
          h('label', { class: 'f' }, 'الحاجة', name),
          h('label', { class: 'f' }, 'السعر', price),
          h('label', { class: 'f' }, 'السبب', why),
          h('div', { class: 'row', style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:8px' },
            h('button', { type: 'button', class: 'btn main', onclick: function () { add('wait'); } }, 'استنى ' + num(WAIT) + ' يوم'),
            h('button', { type: 'button', class: 'btn', onclick: function () { add('bought'); } }, 'اشتريتها خلاص')),
          h('p', { class: 'note' }, 'أي حاجة ليها سعر وبتعلّم إنك اشتريتها، بتتسجل مصروف لوحدها في «مصاريف اليوم» تحت بند «مشتريات».')),
        h('div', { class: 'card', style: 'margin-top:10px' },
          h('h3', {}, 'الحصيلة'),
          h('div', { class: 'grid' },
            h('div', { class: 'stat' }, h('small', {}, 'في الانتظار'), h('b', {}, num(wait.length))),
            h('div', { class: 'stat' }, h('small', {}, 'مستنية قرار'), h('b', {}, num(due.length))),
            h('div', { class: 'stat' }, h('small', {}, 'وفّرت'), h('b', {}, money(savedSum) + ' جنيه')))),
        due.length ? h('div', { class: 'card', style: 'margin-top:10px' },
          h('h3', {}, 'عدّى الشهر — قرارك إيه؟'),
          ...due.map(function (i) {
            return h('div', { style: 'display:flex;gap:8px;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07)' },
              h('div', { style: 'flex:1;min-width:0' },
                h('b', { style: 'display:block;font-size:14px' }, i.n + (i.price ? ' · ' + money(i.price) + ' جنيه' : '')),
                h('small', { class: 'note' }, 'دخلت ' + arDate(i.d) + (i.why ? ' · ' + i.why : ''))),
              h('div', { style: 'display:flex;gap:6px' },
                actRow(i, 'اشتريتها', function () { setState(i, 'bought'); }),
                actRow(i, 'مش محتاجها', function () { setState(i, 'skipped'); })));
          })) : null,
        pending.length ? h('div', { class: 'card', style: 'margin-top:10px' },
          h('h3', {}, 'في الانتظار'),
          ...pending.map(function (i) {
            return h('div', { style: 'display:flex;gap:8px;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07)' },
              h('div', { style: 'flex:1;min-width:0' },
                h('b', { style: 'display:block;font-size:14px' }, i.n + (i.price ? ' · ' + money(i.price) + ' جنيه' : '')),
                h('small', { class: 'note' }, 'باقي ' + num(daysTo(now, parseISO(i.decide) || now)) + ' يوم · ' + (i.why || 'من غير سبب مكتوب'))),
              h('div', { style: 'display:flex;gap:6px' },
                actRow(i, 'اشتريتها', function () { setState(i, 'bought'); }),
                actRow(i, 'امسح', function () { var z = db(); z.items = z.items.filter(function (x) { return x.id !== i.id; }); save(z); draw(); })));
          })) : null,
        (bought.length || skipped.length) ? h('div', { class: 'card', style: 'margin-top:10px' },
          h('h3', {}, 'القرارات اللي خلصت'),
          h('p', { class: 'note' }, 'اشتريت ' + num(bought.length) + ' · مش محتاجها ' + num(skipped.length)),
          ...s.items.filter(function (i) { return i.state === 'bought' || i.state === 'skipped'; }).slice(0, 10).map(function (i) {
            return h('div', { style: 'display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.05)' },
              h('small', {}, i.n + (i.price ? ' · ' + money(i.price) + ' جنيه' : '')),
              h('small', { class: 'note' }, i.state === 'bought' ? 'اتشريت' : 'استغنى عنها'));
          })) : null,
        h('p', { class: 'note' }, 'الفكرة إن القرار الكبير يستنى شهر. الأرقام والملاحظات بتتحفظ على جهازك بس، ومفيش أي توصية شراء أو نصيحة مالية هنا.'));
    }
    draw();
    return out;
  }

  BUILTIN.buylist = buySec;
  try { TITLES.buylist = 'قبل ما تشتري'; } catch (e) {}
  try { if (typeof AREAS !== 'undefined' && AREAS.money && AREAS.money.secs.indexOf('buylist') < 0) AREAS.money.secs.push('buylist'); } catch (e) {}
  try { if (typeof MODULES !== 'undefined' && MODULES.money && MODULES.money.secs.indexOf('buylist') < 0) MODULES.money.secs.push('buylist'); } catch (e) {}
})();
