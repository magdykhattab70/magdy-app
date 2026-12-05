// v139: بيانات البنت — العمر بالتفصيل والمناسبة الجاية + النمو مقابل جدول منظمة الصحة العالمية.
// الأرقام المرجعية من جداول WHO Child Growth Standards (بنات، ٠–٢٤ شهر). مفيش تشخيص ولا نصايح طبية.
(function () {
  'use strict';
  if (typeof BUILTIN === 'undefined') return;
  var KEY = 'child';

  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function ar(s) { return String(s == null ? '' : s).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function db() { var s = store.get(KEY, null); if (!s || typeof s !== 'object') s = {}; if (!Array.isArray(s.log)) s.log = []; return s; }
  function save(s) { store.set(KEY, s); }

  function dobOf() {
    var s = db();
    if (!s.dob) return null;
    var p = String(s.dob).split('-');
    if (p.length !== 3) return null;
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return isNaN(d.getTime()) ? null : d;
  }

  // ===== جداول منظمة الصحة العالمية — بنات، الشهور ٠..٢٤ =====
  // كل صف: [-3SD, -2SD, -1SD, الوسيط, +1SD, +2SD, +3SD]
  var W = [
    [2.0, 2.4, 2.8, 3.2, 3.7, 4.2, 4.8],
    [2.7, 3.2, 3.6, 4.2, 4.8, 5.5, 6.2],
    [3.4, 3.9, 4.5, 5.1, 5.8, 6.6, 7.5],
    [4.0, 4.5, 5.2, 5.8, 6.6, 7.5, 8.5],
    [4.4, 5.0, 5.7, 6.4, 7.3, 8.2, 9.3],
    [4.8, 5.4, 6.1, 6.9, 7.8, 8.8, 10.0],
    [5.1, 5.7, 6.5, 7.3, 8.2, 9.3, 10.6],
    [5.3, 6.0, 6.8, 7.6, 8.6, 9.8, 11.1],
    [5.6, 6.3, 7.0, 7.9, 9.0, 10.2, 11.6],
    [5.8, 6.5, 7.3, 8.2, 9.3, 10.5, 12.0],
    [5.9, 6.7, 7.5, 8.5, 9.6, 10.9, 12.4],
    [6.1, 6.9, 7.7, 8.7, 9.9, 11.2, 12.8],
    [6.3, 7.0, 7.9, 8.9, 10.1, 11.5, 13.1],
    [6.4, 7.2, 8.1, 9.2, 10.4, 11.8, 13.5],
    [6.6, 7.4, 8.3, 9.4, 10.6, 12.1, 13.8],
    [6.7, 7.6, 8.5, 9.6, 10.9, 12.4, 14.1],
    [6.9, 7.7, 8.7, 9.8, 11.1, 12.6, 14.5],
    [7.0, 7.9, 8.9, 10.0, 11.4, 12.9, 14.8],
    [7.2, 8.1, 9.1, 10.2, 11.6, 13.2, 15.1],
    [7.3, 8.2, 9.2, 10.4, 11.8, 13.5, 15.4],
    [7.5, 8.4, 9.4, 10.6, 12.1, 13.7, 15.7],
    [7.6, 8.6, 9.6, 10.9, 12.3, 14.0, 16.0],
    [7.8, 8.7, 9.8, 11.1, 12.5, 14.3, 16.4],
    [7.9, 8.9, 10.0, 11.3, 12.8, 14.6, 16.7],
    [8.1, 9.0, 10.2, 11.5, 13.0, 14.8, 17.0]
  ];
  var L = [
    [43.6, 45.4, 47.3, 49.1, 51.0, 52.9, 54.7],
    [47.8, 49.8, 51.7, 53.7, 55.6, 57.6, 59.5],
    [51.0, 53.0, 55.0, 57.1, 59.1, 61.1, 63.2],
    [53.5, 55.6, 57.7, 59.8, 61.9, 64.0, 66.1],
    [55.6, 57.8, 59.9, 62.1, 64.3, 66.4, 68.6],
    [57.4, 59.6, 61.8, 64.0, 66.2, 68.5, 70.7],
    [58.9, 61.2, 63.5, 65.7, 68.0, 70.3, 72.5],
    [60.3, 62.7, 65.0, 67.3, 69.6, 71.9, 74.2],
    [61.7, 64.0, 66.4, 68.7, 71.1, 73.5, 75.8],
    [62.9, 65.3, 67.7, 70.1, 72.6, 75.0, 77.4],
    [64.1, 66.5, 69.0, 71.5, 73.9, 76.4, 78.9],
    [65.2, 67.7, 70.3, 72.8, 75.3, 77.8, 80.3],
    [66.3, 68.9, 71.4, 74.0, 76.6, 79.2, 81.7],
    [67.3, 70.0, 72.6, 75.2, 77.8, 80.5, 83.1],
    [68.3, 71.0, 73.7, 76.4, 79.1, 81.7, 84.4],
    [69.3, 72.0, 74.8, 77.5, 80.2, 83.0, 85.7],
    [70.2, 73.0, 75.8, 78.6, 81.4, 84.2, 87.0],
    [71.1, 74.0, 76.8, 79.7, 82.5, 85.4, 88.2],
    [72.0, 74.9, 77.8, 80.7, 83.6, 86.5, 89.4],
    [72.8, 75.8, 78.8, 81.7, 84.7, 87.6, 90.6],
    [73.7, 76.7, 79.7, 82.7, 85.7, 88.7, 91.7],
    [74.5, 77.5, 80.6, 83.7, 86.7, 89.8, 92.9],
    [75.2, 78.4, 81.5, 84.6, 87.7, 90.8, 94.0],
    [76.0, 79.2, 82.3, 85.5, 88.7, 91.9, 95.0],
    [76.7, 80.0, 83.2, 86.4, 89.6, 92.9, 96.1]
  ];

  function rowAt(table, m) {
    var lo = Math.floor(m), hi = Math.ceil(m);
    if (lo < 0) lo = 0;
    if (hi > 24) hi = 24;
    if (lo > 24) lo = 24;
    var a = table[lo], b = table[hi], t = hi === lo ? 0 : m - lo;
    return a.map(function (v, i) { return v + (b[i] - v) * t; });
  }
  function zOf(v, row) {
    if (v <= row[0]) return -3;
    if (v >= row[6]) return 3;
    for (var i = 0; i < 6; i++) {
      if (v >= row[i] && v <= row[i + 1]) {
        var span = row[i + 1] - row[i];
        return (i - 3) + (span ? (v - row[i]) / span : 0);
      }
    }
    return 0;
  }
  // Φ(z) — تقريب قياسي لدالة التوزيع الطبيعي
  function pctOf(z) {
    var t = 1 / (1 + 0.2316419 * Math.abs(z));
    var d = 0.3989423 * Math.exp(-z * z / 2);
    var p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return Math.round((z > 0 ? 1 - p : p) * 1000) / 10;
  }
  function band(p) {
    if (p < 3) return 'تحت المئين ٣';
    if (p < 15) return 'بين المئين ٣ و١٥';
    if (p < 50) return 'بين المئين ١٥ و٥٠';
    if (p < 85) return 'بين المئين ٥٠ و٨٥';
    if (p < 97) return 'بين المئين ٨٥ و٩٧';
    return 'فوق المئين ٩٧';
  }

  function monthsBetween(d0, d1) {
    var m = (d1.getFullYear() - d0.getFullYear()) * 12 + (d1.getMonth() - d0.getMonth());
    if (d1.getDate() < d0.getDate()) m -= 1;
    return Math.max(0, m);
  }
  function ageParts(d0, d1) {
    var y = d1.getFullYear() - d0.getFullYear();
    var mo = d1.getMonth() - d0.getMonth();
    var d = d1.getDate() - d0.getDate();
    if (d < 0) { mo -= 1; var prev = new Date(d1.getFullYear(), d1.getMonth(), 0); d += prev.getDate(); }
    if (mo < 0) { y -= 1; mo += 12; }
    return { y: y, m: mo, d: d };
  }
  function exactMonths(d0, d1) {
    var m = monthsBetween(d0, d1);
    var anchor = new Date(d0.getFullYear(), d0.getMonth() + m, d0.getDate());
    var next = new Date(d0.getFullYear(), d0.getMonth() + m + 1, d0.getDate());
    var span = (next - anchor) / 86400000;
    return m + (span > 0 ? Math.min(0.99, (d1 - anchor) / 86400000 / span) : 0);
  }
  function mid(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function daysTo(d1, d2) { return Math.round((mid(d2) - mid(d1)) / 86400000); }
  function fmtDate(d) { return num(d.getDate()) + ' / ' + num(d.getMonth() + 1) + ' / ' + num(d.getFullYear()); }

  function dateField(onDone) {
    var s = db();
    var inp = h('input', { type: 'date', value: s.dob || '', 'aria-label': 'تاريخ ميلاد البنت' });
    var nameIn = h('input', { type: 'text', value: s.name || '', placeholder: 'الاسم (اختياري)', 'aria-label': 'اسم البنت' });
    return h('div', {},
      h('label', { class: 'f' }, 'تاريخ الميلاد', inp),
      h('label', { class: 'f' }, 'الاسم', nameIn),
      h('div', { class: 'row', style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:8px' },
        h('button', {
          type: 'button', class: 'btn main', onclick: function () {
            if (!inp.value) { toast('اختار تاريخ الميلاد الأول'); return; }
            var z = db(); z.dob = inp.value; z.name = String(nameIn.value || '').trim(); save(z); toast('اتحفظ'); onDone();
          }
        }, 'احفظ'),
        s.dob ? h('button', { type: 'button', class: 'btn', onclick: function () { var z = db(); z.dob = ''; save(z); onDone(); } }, 'امسح التاريخ') : null),
      h('p', { class: 'note' }, 'التاريخ بيتحفظ على جهازك بس، ومش بيطلع منه حاجة.'));
  }

  // ===== العمر والمناسبة الجاية =====
  function ageSec() {
    var out = h('div', {});
    function draw() {
      var s = db(), d0 = dobOf();
      if (!d0) {
        out.replaceChildren(h('div', { class: 'card' },
          h('h3', {}, 'بيانات البنت'),
          dateField(draw)));
        return;
      }
      var now = new Date();
      var a = ageParts(d0, now);
      var totalDays = daysTo(d0, now);
      var totalMonths = monthsBetween(d0, now);
      var nm = new Date(d0.getFullYear(), d0.getMonth() + totalMonths + 1, d0.getDate());
      var nb = new Date(now.getFullYear(), d0.getMonth(), d0.getDate());
      if (nb < new Date(now.getFullYear(), now.getMonth(), now.getDate())) nb = new Date(now.getFullYear() + 1, d0.getMonth(), d0.getDate());
      var years = now.getFullYear() - d0.getFullYear();
      out.replaceChildren(
        h('div', { class: 'grid' },
          h('div', { class: 'stat' }, h('small', {}, 'العمر'), h('b', {}, num(a.y) + ' سنة و' + num(a.m) + ' شهر و' + num(a.d) + ' يوم')),
          h('div', { class: 'stat' }, h('small', {}, 'بالشهور الكاملة'), h('b', {}, num(totalMonths) + ' شهر')),
          h('div', { class: 'stat' }, h('small', {}, 'عدد الأيام'), h('b', {}, num(totalDays) + ' يوم'))),
        h('div', { class: 'card', style: 'margin-top:10px' },
          h('h3', {}, 'المناسبة الجاية'),
          h('div', { class: 'grid' },
            h('div', { class: 'stat' }, h('small', {}, 'الشهرية الجاية'), h('b', {}, 'بعد ' + num(daysTo(now, nm)) + ' يوم')),
            h('div', { class: 'stat' }, h('small', {}, 'عيد الميلاد'), h('b', {}, 'بعد ' + num(daysTo(now, nb)) + ' يوم'))),
          h('p', { class: 'note' }, 'الشهرية الجاية: ' + fmtDate(nm) + ' · عيد الميلاد: ' + fmtDate(nb) + ' (هيكمل ' + num(years + (nb.getFullYear() - now.getFullYear())) + ' سنة)')),
        h('div', { class: 'card', style: 'margin-top:10px' },
          h('h3', {}, 'بيانات البنت'),
          dateField(draw)));
    }
    draw();
    return out;
  }

  // ===== النمو مقابل جدول منظمة الصحة العالمية =====
  function growSec() {
    var out = h('div', {});
    function bar(row, z, label) {
      var pos = Math.max(0, Math.min(100, ((z + 3) / 6) * 100));
      var marks = [-1.88, -1.04, 0, 1.04, 1.88].map(function (zz) {
        return h('span', { style: 'position:absolute;top:0;bottom:0;width:1px;background:rgba(255,255,255,.18);right:' + (((zz + 3) / 6) * 100).toFixed(1) + '%' });
      });
      return h('div', { style: 'margin-top:10px' },
        h('small', { class: 'note' }, label),
        h('div', {
          style: 'position:relative;height:14px;border-radius:8px;margin-top:6px;background:linear-gradient(90deg,#7a3d3d 0%,#6b5a2f 18%,#2f6b5a 50%,#6b5a2f 82%,#7a3d3d 100%);box-shadow:inset 0 1px 2px rgba(0,0,0,.5)'
        }, marks.concat([h('span', {
          style: 'position:absolute;top:-4px;right:' + pos.toFixed(1) + '%;width:4px;height:22px;border-radius:3px;background:#ffd76e;box-shadow:0 0 8px rgba(255,215,110,.9);transform:translateX(2px)'
        })])),
        h('div', { class: 'row', style: 'display:flex;justify-content:space-between;margin-top:4px' },
          h('small', { class: 'note' }, '٣٪'), h('small', { class: 'note' }, '٥٠٪'), h('small', { class: 'note' }, '٩٧٪')));
    }

    function draw() {
      var s = db(), d0 = dobOf();
      if (!d0) {
        out.replaceChildren(h('div', { class: 'card' },
          h('h3', {}, 'محتاج تاريخ الميلاد الأول'),
          dateField(draw)));
        return;
      }
      var m = Math.min(24, exactMonths(d0, new Date()));
      var wIn = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'مثال: ٨.٢', 'aria-label': 'الوزن بالكيلو' });
      var hIn = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'مثال: ٧٠', 'aria-label': 'الطول بالسنتيمتر' });
      var res = h('div', {});
      var hist = h('div', {});

      function calc() {
        var wv = parseFloat(ar(wIn.value).replace(',', '.'));
        var hv = parseFloat(ar(hIn.value).replace(',', '.'));
        var parts = [];
        if (!isNaN(wv) && wv > 0) {
          var rw = rowAt(W, m);
          var zw = zOf(wv, rw);
          var pw = pctOf(zw);
          parts.push(h('div', { class: 'card', style: 'margin-top:10px' },
            h('h3', {}, 'الوزن'),
            h('div', { class: 'grid' },
              h('div', { class: 'stat' }, h('small', {}, 'وزنها'), h('b', {}, num(wv.toFixed(1)) + ' كجم')),
              h('div', { class: 'stat' }, h('small', {}, 'الوسيط لسنها'), h('b', {}, num(rw[3].toFixed(1)) + ' كجم')),
              h('div', { class: 'stat' }, h('small', {}, 'المكان'), h('b', {}, band(pw)))),
            bar(rw, zw, 'المئين التقريبي: ' + num(Math.round(pw)) + '٪')));
        }
        if (!isNaN(hv) && hv > 0) {
          var rl = rowAt(L, m);
          var zl = zOf(hv, rl);
          var pl = pctOf(zl);
          parts.push(h('div', { class: 'card', style: 'margin-top:10px' },
            h('h3', {}, 'الطول'),
            h('div', { class: 'grid' },
              h('div', { class: 'stat' }, h('small', {}, 'طولها'), h('b', {}, num(hv.toFixed(1)) + ' سم')),
              h('div', { class: 'stat' }, h('small', {}, 'الوسيط لسنها'), h('b', {}, num(rl[3].toFixed(1)) + ' سم')),
              h('div', { class: 'stat' }, h('small', {}, 'المكان'), h('b', {}, band(pl)))),
            bar(rl, zl, 'المئين التقريبي: ' + num(Math.round(pl)) + '٪')));
        }
        if (!parts.length) parts.push(h('p', { class: 'note' }, 'اكتب الوزن أو الطول الأول.'));
        res.replaceChildren.apply(res, parts);
      }

      function log() {
        var z = db();
        var wv = parseFloat(ar(wIn.value).replace(',', '.'));
        var hv = parseFloat(ar(hIn.value).replace(',', '.'));
        if (isNaN(wv) && isNaN(hv)) { toast('اكتب قياس الأول'); return; }
        z.log.unshift({ d: keyOf(new Date()), w: isNaN(wv) ? null : wv, h: isNaN(hv) ? null : hv, m: Math.round(m) });
        z.log = z.log.slice(0, 40);
        save(z);
        drawHist();
        toast('اتسجل القياس');
      }

      function drawHist() {
        var z = db();
        if (!z.log.length) { hist.replaceChildren(h('p', { class: 'note' }, 'لسه مفيش قياسات مسجلة.')); return; }
        hist.replaceChildren(h('div', { class: 'card', style: 'margin-top:10px' },
          h('h3', {}, 'آخر القياسات'),
          ...z.log.slice(0, 8).map(function (r) {
            var bits = [];
            if (r.w != null) bits.push(num(r.w.toFixed(1)) + ' كجم');
            if (r.h != null) bits.push(num(r.h.toFixed(1)) + ' سم');
            return h('div', { class: 'row', style: 'display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.06)' },
              h('small', {}, ar(String(r.d).split('-').reverse().join(' / '))),
              h('small', {}, bits.join(' · ')));
          })));
      }

      out.replaceChildren(
        h('div', { class: 'card' },
          h('h3', {}, 'قياس جديد'),
          h('p', { class: 'note' }, 'العمر الحالي: ' + num(m) + ' شهر. الجداول بتغطي من الميلاد لحد ٢٤ شهر.'),
          h('label', { class: 'f' }, 'الوزن (كجم)', wIn),
          h('label', { class: 'f' }, 'الطول (سم)', hIn),
          h('div', { class: 'row', style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:8px' },
            h('button', { type: 'button', class: 'btn main', onclick: calc }, 'قارن'),
            h('button', { type: 'button', class: 'btn', onclick: log }, 'سجّل القياس')),
          h('p', { class: 'note' }, 'المصدر: WHO Child Growth Standards — Weight-for-age و Length-for-age للبنات (٠–٢٤ شهر)، جداول z-scores. الحساب مقارنة بالجدول بس، مش تشخيص ولا تقييم طبي، والدكتور هو اللي يقيّم النمو.')),
        res,
        hist);
      drawHist();
    }
    draw();
    return out;
  }

  BUILTIN.kidage = ageSec;
  BUILTIN.kidgrow = growSec;
  try { TITLES.kidage = 'عمر البنت والمناسبات'; } catch (e) {}
  try { TITLES.kidgrow = 'نمو البنت'; } catch (e) {}
  try { if (typeof AREAS !== 'undefined' && AREAS.family && AREAS.family.secs.indexOf('kidage') < 0) { AREAS.family.secs.push('kidage'); AREAS.family.secs.push('kidgrow'); } } catch (e) {}
  try { if (typeof MODULES !== 'undefined' && MODULES.family && MODULES.family.secs.indexOf('kidage') < 0) { MODULES.family.secs.push('kidage'); MODULES.family.secs.push('kidgrow'); } } catch (e) {}
})();
