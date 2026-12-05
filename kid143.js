// v143: أكل البنت (يوميات الأكل) + عدّاد المناسبات — تسجيل محلي بحت، مفيش نصايح طبية ولا تغذية.
(function () {
  'use strict';
  if (typeof BUILTIN === 'undefined') return;
  var KEYF = 'kidfood', KEYO = 'occas';

  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function isoOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function arDate(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? num(Number(p[2])) + ' / ' + num(Number(p[1])) + ' / ' + num(p[0]) : ''; }
  function mid(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function daysTo(a, b) { return Math.round((mid(b) - mid(a)) / 86400000); }
  function parseISO(s) { var p = String(s || '').split('-'); if (p.length !== 3) return null; var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); return isNaN(d.getTime()) ? null : d; }
  function stat(l, v) { return h('div', { class: 'stat' }, h('small', {}, l), h('b', {}, v)); }

  // ===== يوميات أكل البنت =====
  function foodSec() {
    var out = h('div', {});
    function db() { var s = store.get(KEYF, null); if (!s || typeof s !== 'object') s = {}; if (!Array.isArray(s.entries)) s.entries = []; return s; }
    function save(s) { store.set(KEYF, s); }

    function draw() {
      var s = db();
      var food = h('input', { type: 'text', placeholder: 'مثال: بطاطس مهروسة', 'aria-label': 'اسم الأكل' });
      var amount = h('select', { 'aria-label': 'الكمية' }, ['لسه بتدوق', 'نص وجبة', 'وجبة كاملة'].map(function (t) { return h('option', { value: t }, t); }));
      var react = h('select', { 'aria-label': 'ردّها' }, ['حبتها', 'قبلتها', 'رفضتها', 'تحسّس'].map(function (t) { return h('option', { value: t }, t); }));
      var note = h('input', { type: 'text', placeholder: 'ملاحظة (اختياري)', 'aria-label': 'ملاحظة' });
      var when = h('input', { type: 'date', value: isoOf(new Date()), 'aria-label': 'تاريخ الأكلة' });

      function add() {
        var name = String(food.value || '').trim();
        if (!name) { toast('اكتب اسم الأكل الأول'); return; }
        var z = db();
        z.entries.unshift({ id: String(Date.now()), d: when.value || isoOf(new Date()), n: name, a: amount.value, r: react.value, note: String(note.value || '').trim() });
        z.entries = z.entries.slice(0, 200);
        save(z);
        food.value = ''; note.value = '';
        draw();
        toast('اتسجل');
      }

      var kinds = {};
      s.entries.forEach(function (e) { kinds[e.n] = 1; });
      var last7 = s.entries.filter(function (e) { return daysTo(parseISO(e.d) || new Date(), new Date()) <= 7; }).length;

      out.replaceChildren(
        h('div', { class: 'card' },
          h('h3', {}, 'سجّل أكلة'),
          h('label', { class: 'f' }, 'الأكل', food),
          h('div', { class: 'row', style: 'display:flex;gap:8px;flex-wrap:wrap' },
            h('label', { class: 'f', style: 'flex:1;min-width:130px' }, 'الكمية', amount),
            h('label', { class: 'f', style: 'flex:1;min-width:130px' }, 'ردّها', react)),
          h('label', { class: 'f' }, 'ملاحظة', note),
          h('label', { class: 'f' }, 'التاريخ', when),
          h('button', { type: 'button', class: 'btn main', style: 'margin-top:8px', onclick: add }, 'ضيف الأكلة')),
        h('div', { class: 'card', style: 'margin-top:10px' },
          h('h3', {}, 'الحصيلة'),
          h('div', { class: 'grid' },
            stat('عدد التسجيلات', num(s.entries.length)),
            stat('أنواع مختلفة', num(Object.keys(kinds).length)),
            stat('آخر ٧ أيام', num(last7)))),
        h('div', { class: 'card', style: 'margin-top:10px' },
          h('h3', {}, 'آخر اللي اتسجل'),
          s.entries.length ? h('div', {}, ...s.entries.slice(0, 12).map(function (e) {
            return h('div', { style: 'display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.07)' },
              h('div', { style: 'flex:1;min-width:0' },
                h('b', { style: 'display:block;font-size:14px' }, e.n),
                h('small', { class: 'note' }, arDate(e.d) + ' · ' + e.a + ' · ' + e.r + (e.note ? ' · ' + e.note : ''))),
              h('button', {
                type: 'button', class: 'x', 'aria-label': 'امسح ' + e.n,
                onclick: function () { var z = db(); z.entries = z.entries.filter(function (x) { return x.id !== e.id; }); save(z); draw(); }
              }, '✕'));
          })) : h('p', { class: 'note' }, 'لسه مفيش حاجة متسجلة.')),
        h('p', { class: 'note' }, 'ده سجل لملاحظاتك انت، مش نظام تغذية ولا حساب سعرات. أي تحسّس أو قلق في الأكل، الدكتور هو المرجع.'));
    }
    draw();
    return out;
  }

  // ===== عدّاد المناسبات =====
  function occasSec() {
    var out = h('div', {});
    function db() { var s = store.get(KEYO, null); if (!s || typeof s !== 'object') s = {}; if (!Array.isArray(s.items)) s.items = []; return s; }
    function save(s) { store.set(KEYO, s); }

    function nextOf(it) {
      var d = parseISO(it.date);
      if (!d) return null;
      var now = mid(new Date());
      var n = mid(d);
      if (it.yearly) {
        n = new Date(now.getFullYear(), d.getMonth(), d.getDate());
        if (n < now) n = new Date(now.getFullYear() + 1, d.getMonth(), d.getDate());
      }
      return { when: n, dd: daysTo(now, n), age: it.yearly ? n.getFullYear() - d.getFullYear() : null };
    }

    function draw() {
      var s = db();
      var name = h('input', { type: 'text', placeholder: 'مثال: عيد ميلاد ماما', 'aria-label': 'اسم المناسبة' });
      var date = h('input', { type: 'date', 'aria-label': 'تاريخ المناسبة' });
      var yearly = h('input', { type: 'checkbox', checked: 'checked' });

      function add() {
        var n = String(name.value || '').trim();
        if (!n || !date.value) { toast('اكتب الاسم والتاريخ'); return; }
        var z = db();
        z.items.push({ id: String(Date.now()), n: n, date: date.value, yearly: !!yearly.checked });
        save(z);
        name.value = ''; date.value = '';
        draw();
        toast('اتضافت');
      }

      var child = store.get('child', {}) || {};
      var hasBday = s.items.some(function (i) { return i.k === 'childbday'; });
      function addChildBday() {
        var z = db();
        z.items.push({ id: String(Date.now()), k: 'childbday', n: 'عيد ميلاد البنت', date: child.dob, yearly: true });
        save(z); draw(); toast('اتضافت');
      }

      var rows = s.items.map(function (i) { var nx = nextOf(i); return { i: i, nx: nx }; })
        .filter(function (r) { return !!r.nx; })
        .sort(function (a, b) { return a.nx.dd - b.nx.dd; });

      out.replaceChildren(
        h('div', { class: 'card' },
          h('h3', {}, 'ضيف مناسبة'),
          h('label', { class: 'f' }, 'الاسم', name),
          h('label', { class: 'f' }, 'التاريخ', date),
          h('label', { class: 'row', style: 'display:flex;gap:8px;align-items:center;margin-top:8px' }, yearly, h('span', {}, 'بتتكرر كل سنة')),
          h('button', { type: 'button', class: 'btn main', style: 'margin-top:8px', onclick: add }, 'ضيف')),
        (child.dob && !hasBday) ? h('div', { class: 'card', style: 'margin-top:10px' },
          h('p', { class: 'note' }, 'تاريخ ميلاد البنت متسجل، تحب تضيف عيد ميلادها للعدّاد؟'),
          h('button', { type: 'button', class: 'btn', onclick: addChildBday }, 'ضيف عيد ميلاد البنت')) : null,
        h('div', { class: 'card', style: 'margin-top:10px' },
          h('h3', {}, 'المناسبات الجاية'),
          rows.length ? h('div', {}, ...rows.map(function (r) {
            var dd = r.nx.dd;
            var chip = dd === 0 ? 'النهاردة' : 'بعد ' + num(dd) + ' يوم';
            var color = dd <= 7 ? '#c98a3a' : 'var(--ink3)';
            return h('div', { style: 'display:flex;gap:8px;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07)' },
              h('div', { style: 'flex:1;min-width:0' },
                h('b', { style: 'display:block;font-size:14px' }, r.i.n),
                h('small', { class: 'note' }, arDate(isoOf(r.nx.when)) + (r.nx.age != null && r.nx.age > 0 ? ' · هيكمل ' + num(r.nx.age) + ' سنة' : ''))),
              h('div', { style: 'display:flex;gap:6px;align-items:center' },
                h('span', { style: 'font-weight:700;color:' + color + ';font-size:13px' }, chip),
                h('button', {
                  type: 'button', class: 'x', 'aria-label': 'امسح ' + r.i.n,
                  onclick: function () { var z = db(); z.items = z.items.filter(function (x) { return x.id !== r.i.id; }); save(z); draw(); }
                }, '✕')));
          })) : h('p', { class: 'note' }, 'لسه مفيش مناسبات.')),
        h('p', { class: 'note' }, 'التواريخ بتتحفظ على جهازك بس، والمناسبات المتكررة بتتحسب على السنة الجاية لوحدها.'));
    }
    draw();
    return out;
  }

  BUILTIN.kidfood = foodSec;
  BUILTIN.occas = occasSec;
  try { TITLES.kidfood = 'أكل البنت'; } catch (e) {}
  try { TITLES.occas = 'عدّاد المناسبات'; } catch (e) {}
  try { if (typeof AREAS !== 'undefined' && AREAS.family && AREAS.family.secs.indexOf('kidfood') < 0) { AREAS.family.secs.push('kidfood'); AREAS.family.secs.push('occas'); } } catch (e) {}
  try { if (typeof MODULES !== 'undefined' && MODULES.family && MODULES.family.secs.indexOf('kidfood') < 0) { MODULES.family.secs.push('kidfood'); MODULES.family.secs.push('occas'); } } catch (e) {}
})();
