// v158: رسم نمو البنت — خط بسيط للوزن والطول من القياسات اللي هو مسجلها. أرقامه بس، من غير أي تقييم.
(function () {
  'use strict';
  if (typeof BUILTIN === 'undefined') return;
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function one(n) { return new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 1 }).format(n); }
  function parseISO(s) { var p = String(s || '').split('-'); if (p.length !== 3) return null; var d = new Date(+p[0], (+p[1]) - 1, +p[2]); return isNaN(d.getTime()) ? null : d; }
  function arDate(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? num(+p[2]) + ' / ' + num(+p[1]) : '—'; }

  var NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }

  function chart(rows, field, unit, color) {
    var pts = rows.filter(function (r) { return r[field] != null && !isNaN(r[field]); });
    if (pts.length < 2) return h('p', { class: 'note' }, 'محتاج قياسين على الأقل عشان يترسم خط ' + unit + '.');
    var W = 600, H = 240, P = 40;
    var vals = pts.map(function (r) { return Number(r[field]); });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    if (hi - lo < 1) { lo -= 0.5; hi += 0.5; }
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: '240', role: 'img', 'aria-label': 'رسم ' + unit + ' من ' + pts.length + ' قياسات' });
    svg.style.display = 'block';
    // شبكة أفقية
    [0, 0.5, 1].forEach(function (f) {
      var y = P + (H - P * 2) * f;
      svg.appendChild(svgEl('line', { x1: P, y1: y, x2: W - P, y2: y, stroke: 'rgba(255,255,255,.12)', 'stroke-width': 1 }));
      var t = svgEl('text', { x: W - P + 6, y: y + 4, fill: 'rgba(255,255,255,.6)', 'font-size': 12 });
      t.textContent = one(hi - (hi - lo) * f);
      svg.appendChild(t);
    });
    var X = function (i) { return P + (W - P * 2) * (pts.length === 1 ? 0.5 : i / (pts.length - 1)); };
    var Y = function (v) { return H - P - (H - P * 2) * (v - lo) / (hi - lo); };
    var d = pts.map(function (r, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(Number(r[field])).toFixed(1); }).join(' ');
    svg.appendChild(svgEl('path', { d: d, fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
    pts.forEach(function (r, i) {
      svg.appendChild(svgEl('circle', { cx: X(i), cy: Y(Number(r[field])), r: 4.5, fill: color, stroke: 'rgba(0,0,0,.35)', 'stroke-width': 1 }));
    });
    // أول وآخر تاريخ
    var t1 = svgEl('text', { x: P, y: H - 10, fill: 'rgba(255,255,255,.6)', 'font-size': 12 });
    t1.textContent = arDate(pts[0].d);
    svg.appendChild(t1);
    var t2 = svgEl('text', { x: W - P, y: H - 10, fill: 'rgba(255,255,255,.6)', 'font-size': 12, 'text-anchor': 'end' });
    t2.textContent = arDate(pts[pts.length - 1].d);
    svg.appendChild(t2);
    return svg;
  }

  function growChartSec() {
    var out = h('div', {});
    var ch = store.get('child', {}) || {};
    var log = Array.isArray(ch.log) ? ch.log.slice() : [];
    var rows = log.filter(function (r) { return r && parseISO(r.d); }).sort(function (a, b) { return String(a.d) < String(b.d) ? -1 : 1; });
    var kids = [];
    kids.push(h('div', { class: 'card' },
      h('h3', {}, 'الوزن'),
      h('p', { class: 'note' }, 'كل نقطة قياس سجلتها. ' + (rows.length ? 'آخر وزن: ' + one(rows[rows.length - 1].w != null ? rows[rows.length - 1].w : 0) + ' كجم في ' + arDate(rows[rows.length - 1].d) : '')),
      chart(rows, 'w', 'كجم', '#5fd6a5')));
    kids.push(h('div', { class: 'card', style: 'margin-top:10px' },
      h('h3', {}, 'الطول'),
      chart(rows, 'h', 'سم', '#7fb6ff')));
    var last = rows.slice(-6).reverse();
    kids.push(h('div', { class: 'card', style: 'margin-top:10px' },
      h('h3', {}, 'آخر القياسات'),
      last.length ? h('div', {}, last.map(function (r) {
        return h('div', { style: 'display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.07)' },
          h('span', {}, arDate(r.d)),
          h('span', {}, (r.w != null ? one(r.w) + ' كجم' : '—') + ' · ' + (r.h != null ? one(r.h) + ' سم' : '—')));
      })) : h('p', { class: 'note' }, 'لسه مفيش قياسات. سجلها من «سجل النمو».'),
      h('button', { type: 'button', class: 'btn', style: 'margin-top:8px', onclick: function () { try { showSection('kidgrow'); } catch (e) {} } }, 'افتح سجل النمو')));
    kids.push(h('p', { class: 'note', style: 'margin-top:12px' }, 'الرسم ده من قياساتك انت بس. مفيش منحنيات مرجعية ولا تقييم طبي — ده موجود في «سجل النمو».'));
    out.replaceChildren.apply(out, kids);
    return out;
  }

  BUILTIN.kidgrowchart = growChartSec;
  try { TITLES.kidgrowchart = 'رسم نمو البنت'; } catch (e) {}
  try { if (typeof AREAS !== 'undefined' && AREAS.family && AREAS.family.secs.indexOf('kidgrowchart') < 0) AREAS.family.secs.splice(1, 0, 'kidgrowchart'); } catch (e) {}
  try { if (typeof MODULES !== 'undefined' && MODULES.family && MODULES.family.secs.indexOf('kidgrowchart') < 0) MODULES.family.secs.splice(1, 0, 'kidgrowchart'); } catch (e) {}
})();
