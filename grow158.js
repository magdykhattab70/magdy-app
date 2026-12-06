// v186: رسم نمو البنت على منحنيات منظمة الصحة العالمية — الوزن والطول، بنات من الميلاد لـ٢٤ شهر.
// الأرقام من جداول المئين الرسمية (WHO Child Growth Standards). مفيش تشخيص ولا تقييم طبي.
(function () {
  'use strict';
  if (typeof BUILTIN === 'undefined') return;

  // [P3, P15, P50, P85, P97] — صف لكل شهر من ٠ لـ٢٤
  var WFA = [
    [2.4, 2.8, 3.2, 3.7, 4.2],
    [3.2, 3.6, 4.2, 4.8, 5.4],
    [4.0, 4.5, 5.1, 5.9, 6.5],
    [4.6, 5.1, 5.8, 6.7, 7.4],
    [5.1, 5.6, 6.4, 7.3, 8.1],
    [5.5, 6.1, 6.9, 7.8, 8.7],
    [5.8, 6.4, 7.3, 8.3, 9.2],
    [6.1, 6.7, 7.6, 8.7, 9.6],
    [6.3, 7.0, 7.9, 9.0, 10.0],
    [6.6, 7.3, 8.2, 9.3, 10.4],
    [6.8, 7.5, 8.5, 9.6, 10.7],
    [7.0, 7.7, 8.7, 9.9, 11.0],
    [7.1, 7.9, 8.9, 10.2, 11.3],
    [7.3, 8.1, 9.2, 10.4, 11.6],
    [7.5, 8.3, 9.4, 10.7, 11.9],
    [7.7, 8.5, 9.6, 10.9, 12.2],
    [7.8, 8.7, 9.8, 11.2, 12.5],
    [8.0, 8.8, 10.0, 11.4, 12.7],
    [8.2, 9.0, 10.2, 11.6, 13.0],
    [8.3, 9.2, 10.4, 11.9, 13.3],
    [8.5, 9.4, 10.6, 12.1, 13.5],
    [8.7, 9.6, 10.9, 12.4, 13.8],
    [8.8, 9.8, 11.1, 12.6, 14.1],
    [9.0, 9.9, 11.3, 12.8, 14.3],
    [9.2, 10.1, 11.5, 13.1, 14.6]
  ];
  var LHFA = [
    [45.6, 47.2, 49.1, 51.1, 52.7],
    [50.0, 51.7, 53.7, 55.7, 57.4],
    [53.2, 55.0, 57.1, 59.2, 60.9],
    [55.8, 57.6, 59.8, 62.0, 63.8],
    [58.0, 59.8, 62.1, 64.3, 66.2],
    [59.9, 61.7, 64.0, 66.3, 68.2],
    [61.5, 63.4, 65.7, 68.1, 70.0],
    [62.9, 64.9, 67.3, 69.7, 71.6],
    [64.3, 66.3, 68.7, 71.2, 73.2],
    [65.6, 67.6, 70.1, 72.6, 74.7],
    [66.8, 68.9, 71.5, 74.0, 76.1],
    [68.0, 70.2, 72.8, 75.4, 77.5],
    [69.2, 71.3, 74.0, 76.7, 78.9],
    [70.3, 72.5, 75.2, 77.9, 80.2],
    [71.3, 73.6, 76.4, 79.2, 81.4],
    [72.4, 74.7, 77.5, 80.3, 82.7],
    [73.3, 75.7, 78.6, 81.5, 83.9],
    [74.3, 76.7, 79.7, 82.6, 85.0],
    [75.2, 77.7, 80.7, 83.7, 86.2],
    [76.2, 78.7, 81.7, 84.8, 87.3],
    [77.0, 79.6, 82.7, 85.8, 88.4],
    [77.9, 80.5, 83.7, 86.8, 89.4],
    [78.7, 81.4, 84.6, 87.8, 90.5],
    [79.6, 82.2, 85.5, 88.8, 91.5],
    [80.3, 83.1, 86.4, 89.8, 92.5]
  ];
  var PC = [3, 15, 50, 85, 97];

  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function one(n) { return new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 1 }).format(n); }
  function parseISO(s) { var p = String(s || '').split('-'); if (p.length !== 3) return null; var d = new Date(+p[0], (+p[1]) - 1, +p[2]); return isNaN(d.getTime()) ? null : d; }
  function mid(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function arDate(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? num(+p[2]) + ' / ' + num(+p[1]) : '—'; }
  function monthsBetween(d0, d1) { var m = (d1.getFullYear() - d0.getFullYear()) * 12 + (d1.getMonth() - d0.getMonth()); if (d1.getDate() < d0.getDate()) m -= 1; return Math.max(0, m); }
  function exactMonths(d0, d1) {
    var m = monthsBetween(d0, d1);
    var a = new Date(d0.getFullYear(), d0.getMonth() + m, d0.getDate());
    var nx = new Date(d0.getFullYear(), d0.getMonth() + m + 1, d0.getDate());
    var sp = (nx - a) / 86400000;
    return m + (sp > 0 ? Math.min(0.99, (d1 - a) / 86400000 / sp) : 0);
  }
  function ageTxt(d0, d) {
    var m = monthsBetween(d0, d);
    var a = new Date(d0.getFullYear(), d0.getMonth() + m, d0.getDate());
    var dd = Math.round((mid(d) - mid(a)) / 86400000);
    return num(m) + ' شهر' + (dd > 0 ? ' و' + num(dd) + ' يوم' : '');
  }

  var NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  function niceStep(x) {
    if (!(x > 0)) return 1;
    var base = Math.pow(10, Math.floor(Math.log(x) / Math.LN10));
    var r = x / base;
    var m = r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10;
    return m * base;
  }
  // مدى ضيق: الحد الأدنى والأعلى هما أقل وأعلى قيمة في الجدول + هامش صغير، والأرقام جوه المدى
  function niceScale(lo, hi) {
    if (!(hi > lo)) { hi = lo + 1; }
    var step = niceStep((hi - lo) / 4);
    var ticks = [], k = Math.ceil(lo / step);
    for (var v = k * step; v <= hi + 1e-9; v = (++k) * step) { ticks.push(Math.round(v * 1000) / 1000); }
    return { lo: lo, hi: hi, ticks: ticks, step: step };
  }
  function tickTxt(v, step) { return step >= 1 ? num(Math.round(v)) : one(Math.round(v * 10) / 10); }

  function rowAt(table, m) {
    var lo = Math.floor(m), hi = Math.ceil(m);
    if (lo < 0) lo = 0;
    if (hi > 24) hi = 24;
    if (lo > 24) lo = 24;
    var a = table[lo], b = table[hi], t = hi === lo ? 0 : m - lo;
    return a.map(function (v, i) { return v + (b[i] - v) * t; });
  }
  function bandOf(v, row) {
    if (v < row[0]) return 'تحت المئين ٣';
    if (v < row[1]) return 'بين المئين ٣ و١٥';
    if (v < row[2]) return 'بين المئين ١٥ و٥٠';
    if (v < row[3]) return 'بين المئين ٥٠ و٨٥';
    if (v < row[4]) return 'بين المئين ٨٥ و٩٧';
    return 'فوق المئين ٩٧';
  }
  function outside(v, row) { return v < row[0] || v > row[4]; }

  function chart(pts, table, field, unit, xmax) {
    var W = 420, H = 272, PL = 32, PR = 64, PT = 20, PB = 26;
    var plotW = W - PL - PR, plotH = H - PT - PB;
    var lo = Infinity, hi = -Infinity, m, r;
    for (m = 0; m <= xmax; m++) { r = rowAt(table, m); if (r[0] < lo) lo = r[0]; if (r[4] > hi) hi = r[4]; }
    pts.forEach(function (p) { var v = Number(p[field]); if (v > 0) { if (v < lo) lo = v; if (v > hi) hi = v; } });
    var padY = (hi - lo) * 0.06;
    var sc = niceScale(lo - padY, hi + padY);
    var X = function (mm) { return PL + plotW * Math.max(0, Math.min(xmax, mm)) / xmax; };
    var Y = function (v) { return PT + plotH - plotH * (v - sc.lo) / (sc.hi - sc.lo); };
    var svg = svgEl('svg', {
      viewBox: '0 0 ' + W + ' ' + H, width: '100%', role: 'img',
      'aria-label': 'منحنى ' + unit + ' مع منحنيات منظمة الصحة العالمية من الميلاد لـ' + num(xmax) + ' شهر'
    });
    svg.style.display = 'block';
    sc.ticks.forEach(function (v) {
      var y = Y(v);
      svg.appendChild(svgEl('line', { x1: PL, y1: y, x2: PL + plotW, y2: y, stroke: 'rgba(255,255,255,.08)', 'stroke-width': 1 }));
      var t = svgEl('text', { x: PL - 8, y: y + 4, fill: 'rgba(255,255,255,.6)', 'font-size': 12, 'text-anchor': 'end' });
      t.textContent = tickTxt(v, sc.step);
      svg.appendChild(t);
    });
    var xs = xmax === 12 ? [0, 3, 6, 9, 12] : [0, 6, 12, 18, 24];
    xs.forEach(function (mm) {
      var t = svgEl('text', { x: X(mm), y: H - 8, fill: 'rgba(255,255,255,.55)', 'font-size': 12, 'text-anchor': 'middle' });
      t.textContent = num(mm);
      svg.appendChild(t);
    });
    var lastRow = rowAt(table, xmax);
    [0, 1, 2, 3, 4].forEach(function (i) {
      var d = '';
      for (var k = 0; k <= xmax; k++) { var rr = rowAt(table, k); d += (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(rr[i]).toFixed(1); }
      var strong = i === 2;
      svg.appendChild(svgEl('path', {
        d: d, fill: 'none',
        stroke: strong ? 'rgba(95,214,165,.95)' : (i === 1 || i === 3 ? 'rgba(255,255,255,.34)' : 'rgba(255,255,255,.2)'),
        'stroke-width': strong ? 2.6 : 1.4, 'stroke-linejoin': 'round'
      }));
    });
    // أرقام المئين بره منطقة الرسم، وكل رقم قصاد خطه بمسافة كافية
    var labs = [0, 1, 2, 3, 4].map(function (i) { return { i: i, y: Y(lastRow[i]) }; });
    labs.sort(function (a, b) { return a.y - b.y; });
    var GAP = 13;
    for (var li = 1; li < labs.length; li++) { if (labs[li].y - labs[li - 1].y < GAP) labs[li].y = labs[li - 1].y + GAP; }
    var over = labs[labs.length - 1].y - (PT + plotH);
    if (over > 0) { for (var lj = 0; lj < labs.length; lj++) labs[lj].y -= over; }
    if (labs[0].y < PT) { var up = PT - labs[0].y; for (var lk = 0; lk < labs.length; lk++) labs[lk].y += up; }
    labs.forEach(function (L) {
      var strong = L.i === 2;
      var t2 = svgEl('text', {
        x: PL + plotW + 16, y: (L.y + 4).toFixed(1),
        fill: strong ? 'rgba(95,214,165,.95)' : 'rgba(255,255,255,.55)', 'font-size': 11
      });
      t2.textContent = num(PC[L.i]) + '٪';
      svg.appendChild(t2);
    });
    var vp = pts.filter(function (p) { return Number(p[field]) > 0; });
    if (vp.length) {
      var dp = vp.map(function (p, i) { return (i ? 'L' : 'M') + X(p.age).toFixed(1) + ' ' + Y(Number(p[field])).toFixed(1); }).join(' ');
      svg.appendChild(svgEl('path', { d: dp, fill: 'none', stroke: '#ffd76e', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
      vp.forEach(function (p, i) {
        var c = svgEl('circle', { cx: X(p.age).toFixed(1), cy: Y(Number(p[field])).toFixed(1), r: i === vp.length - 1 ? 6 : 4.5, fill: '#ffd76e', stroke: 'rgba(0,0,0,.35)', 'stroke-width': 1 });
        var ti = svgEl('title', {});
        ti.textContent = arDate(p.d) + ' · ' + num(Number(p[field]).toFixed(1)) + ' ' + unit + ' · عمرها ' + num(p.age.toFixed(1)) + ' شهر';
        c.appendChild(ti);
        svg.appendChild(c);
      });
    }
    return svg;
  }

  function growChartSec() {
    var out = h('div', {});
    var xmax = 12;

    function chipRow() {
      return h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px' },
        [12, 24].map(function (v) {
          var on = xmax === v;
          return h('button', {
            type: 'button', class: 'btn', 'aria-pressed': String(on),
            style: 'flex:1;min-width:130px;' + (on ? 'outline:2px solid rgba(95,214,165,.75);font-weight:700' : ''),
            onclick: function () { xmax = v; draw(); }
          }, 'من الميلاد لـ' + num(v) + ' شهر');
        }));
    }

    function latest(rows, field) {
      var have = rows.filter(function (r) { return Number(r[field]) > 0; });
      return have.length ? have[have.length - 1] : null;
    }

    function explain(rows, table, field, unit, label) {
      var p = latest(rows, field);
      if (!p) return h('p', { class: 'note' }, 'لسه مفيش ' + label + ' متسجل. سجّله من «سجل النمو» وهيتحط هنا على المنحنى.');
      var row = rowAt(table, p.age);
      var band = bandOf(Number(p[field]), row);
      var med = num(one(row[2])) + ' ' + unit;
      var head = 'آخر ' + label + ': ' + num(Number(p[field]).toFixed(1)) + ' ' + unit + ' يوم ' + arDate(p.d) + ' (عمرها ' + p.ageText + ').';
      var body = 'على منحنى منظمة الصحة العالمية، ده ' + band + ' لسنّها. الوسيط لنفس السن ' + med + '.';
      var kids = [
        h('p', { style: 'margin:8px 0 4px;font-size:14px;line-height:1.7' }, head),
        h('p', { style: 'margin:0;font-size:14px;line-height:1.7' }, body)
      ];
      if (outside(Number(p[field]), row)) {
        kids.push(h('p', { class: 'note', style: 'margin-top:6px' }, 'بره المئين ٣–٩٧: القياس ده لوحده مش معناه إن فيه مشكلة، بس يستاهل تعرضه على الدكتور.'));
      }
      return h('div', {}, kids);
    }

    function draw() {
      var ch = store.get('child', {}) || {};
      var dob = parseISO(ch.dob);
      var log = Array.isArray(ch.log) ? ch.log.slice() : [];
      var rows = [], late = 0;
      log.forEach(function (r) {
        if (!r) return;
        var d = parseISO(r.d);
        if (!d) return;
        var age = dob ? exactMonths(dob, d) : (r.m != null ? Number(r.m) : null);
        if (age == null || isNaN(age)) return;
        if (age > 24) { late++; return; }
        rows.push({
          d: r.d, date: d, w: r.w, h: r.h, age: age,
          ageText: dob ? ageTxt(dob, d) : num(Math.round(age)) + ' شهر (وقت التسجيل)'
        });
      });
      rows.sort(function (a, b) { return a.age - b.age; });

      var kids = [chipRow()];

      kids.push(h('div', { class: 'card' },
        h('h3', {}, 'الوزن على منحنى منظمة الصحة العالمية'),
        chart(rows, WFA, 'w', 'كجم', xmax),
        explain(rows, WFA, 'w', 'كجم', 'وزن')));

      kids.push(h('div', { class: 'card', style: 'margin-top:10px' },
        h('h3', {}, 'الطول على منحنى منظمة الصحة العالمية'),
        chart(rows, LHFA, 'h', 'سم', xmax),
        explain(rows, LHFA, 'h', 'سم', 'طول')));

      var last = rows.slice(-6).reverse();
      kids.push(h('div', { class: 'card', style: 'margin-top:10px' },
        h('h3', {}, 'آخر القياسات'),
        last.length ? h('div', {}, last.map(function (r) {
          var bits = [];
          if (Number(r.w) > 0) bits.push(num(Number(r.w).toFixed(1)) + ' كجم · ' + bandOf(Number(r.w), rowAt(WFA, r.age)));
          if (Number(r.h) > 0) bits.push(num(Number(r.h).toFixed(1)) + ' سم · ' + bandOf(Number(r.h), rowAt(LHFA, r.age)));
          return h('div', { style: 'display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.07)' },
            h('span', { style: 'white-space:nowrap' }, arDate(r.d)),
            h('span', { style: 'text-align:left;font-size:13px;line-height:1.6' }, bits.join(' / ')));
        })) : h('p', { class: 'note' }, 'لسه مفيش قياسات مسجلة.'),
        h('button', { type: 'button', class: 'btn', style: 'margin-top:8px', onclick: function () { try { showSection('kidgrow'); } catch (e) {} } }, 'افتح سجل النمو')));

      if (!dob) {
        kids.push(h('p', { class: 'note', style: 'margin-top:10px' }, 'تاريخ الميلاد مش متسجل، فالعمر محسوب من وقت تسجيل القياس. سجّل تاريخ الميلاد في «نمو البنت» عشان النقط تتظبط على السن بالظبط.'));
      }
      if (late) {
        kids.push(h('p', { class: 'note', style: 'margin-top:10px' }, num(late) + ' قياس بعد ٢٤ شهر مش على الرسم، لأن الجدول لحد ٢٤ شهر.'));
      }
      kids.push(h('p', { class: 'note', style: 'margin-top:12px;line-height:1.8' },
        'المنحنى ده مرجع منظمة الصحة العالمية للبنات من الميلاد لـ٢٤ شهر، والمهم اتجاه النمو مع الوقت مش قياس واحد. الرسم مش تشخيص ولا تقييم طبي — الدكتور هو المرجع.'));
      kids.push(h('p', { class: 'note', style: 'margin-top:6px;line-height:1.8' },
        'المصدر: WHO Child Growth Standards — Weight-for-age و Length-for-age، بنات ٠–٢٤ شهر، جداول المئين ٣ / ١٥ / ٥٠ / ٨٥ / ٩٧. ',
        h('a', { href: 'https://www.who.int/tools/child-growth-standards/standards/weight-for-age', target: '_blank', rel: 'noopener', style: 'color:#5fd6a5' }, 'who.int')));

      out.replaceChildren.apply(out, kids);
    }

    draw();
    return out;
  }

  BUILTIN.kidgrowchart = growChartSec;
  try { TITLES.kidgrowchart = 'رسم نمو البنت'; } catch (e) {}
  try { if (typeof AREAS !== 'undefined' && AREAS.family && AREAS.family.secs.indexOf('kidgrowchart') < 0) AREAS.family.secs.splice(1, 0, 'kidgrowchart'); } catch (e) {}
  try { if (typeof MODULES !== 'undefined' && MODULES.family && MODULES.family.secs.indexOf('kidgrowchart') < 0) MODULES.family.secs.splice(1, 0, 'kidgrowchart'); } catch (e) {}
})();
