// v149: ملف البنت — صفحة واحدة تجمع: العمر، الزيارة الجاية، آخر وزن، آخر أكل.
// كل الأرقام من اللي المستخدم سجله على الجهاز. مفيش أي تشخيص ولا أحكام.
(function () {
  'use strict';
  if (typeof BUILTIN === 'undefined') return;

  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function one(n) { return new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 1 }).format(n); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function parseISO(s) { var p = String(s || '').split('-'); if (p.length !== 3) return null; var d = new Date(+p[0], (+p[1]) - 1, +p[2]); return isNaN(d.getTime()) ? null : d; }
  function mid(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function arDate(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? num(+p[2]) + ' / ' + num(+p[1]) + ' / ' + num(p[0]) : '—'; }
  function daysBetween(a, b) { return Math.round((mid(b) - mid(a)) / 86400000); }

  // العمر بالسنة والشهر واليوم
  function ageParts(dob, now) {
    var y = now.getFullYear() - dob.getFullYear();
    var m = now.getMonth() - dob.getMonth();
    var d = now.getDate() - dob.getDate();
    if (d < 0) { m -= 1; var pm = new Date(now.getFullYear(), now.getMonth(), 0); d += pm.getDate(); }
    if (m < 0) { y -= 1; m += 12; }
    return { y: y, m: m, d: d };
  }
  function ageText(p) {
    var bits = [];
    if (p.y) bits.push(p.y === 1 ? 'سنة' : p.y === 2 ? 'سنتين' : num(p.y) + ' سنين');
    if (p.m) bits.push(p.m === 1 ? 'شهر' : p.m === 2 ? 'شهرين' : num(p.m) + ' شهور');
    if (p.d) bits.push(p.d === 1 ? 'يوم' : p.d === 2 ? 'يومين' : num(p.d) + ' أيام');
    return bits.length ? bits.join(' و') : 'النهاردة';
  }
  function monthsTotal(dob, now) {
    var m = (now.getFullYear() - dob.getFullYear()) * 12 + (now.getMonth() - dob.getMonth());
    if (now.getDate() < dob.getDate()) m -= 1;
    return m;
  }

  function stat(l, v, sub) {
    return h('div', { class: 'stat' }, h('small', {}, l), h('b', {}, v), sub ? h('i', { style: 'font-style:normal;opacity:.7;font-size:11px;display:block;margin-top:2px' }, sub) : null);
  }
  function go(sec, label) {
    return h('button', { type: 'button', class: 'btn', style: 'margin-top:8px', onclick: function () { try { showSection(sec); } catch (e) {} } }, label);
  }

  function nextVacc(dob, given) {
    var VT = (typeof window !== 'undefined') ? window.__VACC : null;
    if (!VT || !VT.main) return null;
    var rows = VT.main.slice();
    (VT.supp || []).forEach(function (sp) { rows.push(['supp' + sp[1], sp[0] + ' (' + sp[2] + ')', sp[1], '']); });
    var today = mid(new Date());
    var best = null;
    rows.forEach(function (row) {
      if (given[row[0]]) return;
      var due = new Date(dob.getFullYear(), dob.getMonth() + (+row[2]), dob.getDate());
      due.setHours(0, 0, 0, 0);
      if (due < today) return;
      if (!best || due < best.due) best = { id: row[0], name: row[1], due: due };
    });
    return best;
  }

  function kidFileSec() {
    var out = h('div', {});
    function draw() {
      var ch = store.get('child', {}) || {};
      var dob = parseISO(ch.dob || '');
      var now = mid(new Date());
      var log = Array.isArray(ch.log) ? ch.log : [];
      var food = (store.get('kidfood', {}) || {}).entries || [];
      var given = ((store.get('vacc', {}) || {}).given2) || {};

      if (!dob) {
        out.replaceChildren(
          h('div', { class: 'card' },
            h('h3', {}, 'محتاج تاريخ الميلاد الأول'),
            h('p', { class: 'note' }, 'اكتب تاريخ ميلادها في سجل البنت، وبعد كده الصفحة دي هتجمع العمر والزيارة الجاية وآخر وزن وآخر أكل لوحدها.'),
            go('kidgrow', 'افتح سجل البنت')));
        return;
      }

      var ap = ageParts(dob, now);
      var mo = monthsTotal(dob, now);

      // آخر وزن مسجل
      var lastW = null;
      log.forEach(function (r) { if (r && r.w != null && (!lastW || String(r.d) > String(lastW.d))) lastW = r; });

      // آخر أكل مسجل
      var lastF = null;
      food.forEach(function (e) { if (e && e.d && (!lastF || String(e.d) > String(lastF.d))) lastF = e; });

      var nv = nextVacc(dob, given);
      var nvDays = nv ? daysBetween(now, nv.due) : null;

      var cards = [];

      cards.push(h('div', { class: 'card' },
        h('h3', {}, 'العمر'),
        h('p', { style: 'font-size:22px;font-weight:800;margin:8px 0 10px;line-height:1.5' }, ageText(ap)),
        h('div', { class: 'grid' },
          stat('بالشهور', num(mo) + ' شهر', 'لو الطبيب سأل'),
          stat('تاريخ الميلاد', arDate(ch.dob)))));

      if (nv) {
        cards.push(h('div', { class: 'card', style: 'margin-top:10px' },
          h('h3', {}, 'الزيارة الجاية'),
          h('p', { style: 'font-size:16px;margin:6px 0 2px' }, h('b', {}, nv.name)),
          h('p', { class: 'note' }, 'ميعادها في الجدول الرسمي: ' + arDate(nv.due.getFullYear() + '-' + pad(nv.due.getMonth() + 1) + '-' + pad(nv.due.getDate())) +
            (nvDays > 0 ? ' — بعد ' + num(nvDays) + ' يوم' : nvDays === 0 ? ' — النهاردة' : '')),
          h('p', { class: 'note' }, 'ده ميعاد من الجدول بس. الكارت أو الوحدة الصحية هي المرجع في اللي اتاخد واللي لسه.'),
          go('vacc', 'افتح جدول التطعيمات')));
      } else {
        cards.push(h('div', { class: 'card', style: 'margin-top:10px' },
          h('h3', {}, 'الزيارة الجاية'),
          h('p', { class: 'note' }, 'مفيش زيارة جاية في الجدول المسجل عندك. راجع الكارت أو الوحدة الصحية لو محتاج تعرف الجاي.'),
          go('vacc', 'افتح جدول التطعيمات')));
      }

      cards.push(h('div', { class: 'card', style: 'margin-top:10px' },
        h('h3', {}, 'آخر وزن'),
        lastW
          ? h('div', {},
            h('div', { class: 'grid' },
              stat('الوزن', one(lastW.w) + ' كجم'),
              stat('الطول', lastW.h != null ? one(lastW.h) + ' سم' : '—'),
              stat('تاريخ القياس', arDate(lastW.d))),
            h('p', { class: 'note' }, 'عمرها وقت القياس: ' + num(lastW.m != null ? lastW.m : monthsTotal(dob, parseISO(lastW.d) || now)) + ' شهر.'))
          : h('p', { class: 'note' }, 'لسه مفيش وزن مسجل.'),
        go('kidgrow', 'افتح سجل النمو')));

      cards.push(h('div', { class: 'card', style: 'margin-top:10px' },
        h('h3', {}, 'آخر أكل'),
        lastF
          ? h('div', {},
            h('div', { class: 'grid' },
              stat('الأكلة', lastF.n || '—'),
              stat('ردّها', lastF.r || '—'),
              stat('التاريخ', arDate(lastF.d))),
            lastF.note ? h('p', { class: 'note' }, 'ملاحظة: ' + lastF.note) : null)
          : h('p', { class: 'note' }, 'لسه مفيش أكل مسجل.'),
        go('kidfood', 'افتح أكل البنت')));

      out.replaceChildren.apply(out, cards.concat([
        h('p', { class: 'note', style: 'margin-top:12px' }, 'كل اللي فوق من اللي انت سجلته على الجهاز ده. مفيش أي تشخيص ولا تقييم طبي هنا.')
      ]));
    }
    draw();
    return out;
  }

  try { window.__NEXT_VACC = nextVacc; } catch (e) {}
  BUILTIN.kidfile = kidFileSec;
  try { TITLES.kidfile = 'ملف البنت'; } catch (e) {}
  try {
    if (typeof AREAS !== 'undefined' && AREAS.family && AREAS.family.secs.indexOf('kidfile') < 0) AREAS.family.secs.unshift('kidfile');
  } catch (e) {}
  try {
    if (typeof MODULES !== 'undefined' && MODULES.family && MODULES.family.secs.indexOf('kidfile') < 0) MODULES.family.secs.unshift('kidfile');
  } catch (e) {}
})();
