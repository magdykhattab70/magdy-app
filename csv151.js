// v151: تصدير مصاريف الشهر CSV — ملف يفتح في إكسل، من بيانات الجهاز بس.
(function () {
  'use strict';
  if (typeof BUILTIN === 'undefined') return;

  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function one(n) { return new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 2 }).format(n); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function monthKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function arMonth(mk) {
    var p = String(mk || '').split('-');
    if (p.length !== 2) return '—';
    var names = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return names[(+p[1]) - 1] + ' ' + num(p[0]);
  }
  function arDate(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? num(+p[2]) + ' / ' + num(+p[1]) : String(iso || ''); }
  function csvCell(v) {
    var s = String(v == null ? '' : v);
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function expCsvSec() {
    var out = h('div', {});
    function draw() {
      var all = (store.get('expenses', { items: [] }) || {}).items || [];
      var mk = monthKey(new Date());
      var opts = [];
      var base = new Date();
      for (var i = 0; i < 13; i++) {
        var dd = new Date(base.getFullYear(), base.getMonth() - i, 1);
        var key = monthKey(dd);
        opts.push(h('option', { value: key }, arMonth(key)));
      }
      var monthIn = h('select', { 'aria-label': 'الشهر' }, opts);
      var msg = h('p', { class: 'note' });
      var table = h('div', {});
      var totals = h('div', { class: 'grid' });
      var dlBtn = h('button', { type: 'button', class: 'btn main', style: 'margin-top:10px' }, 'نزّل ملف CSV');

      function rows() {
        var m = monthIn.value || mk;
        var list = all.filter(function (x) { return x && String(x.d || '').slice(0, 7) === m; });
        list.sort(function (a, b) { return String(a.d) < String(b.d) ? -1 : String(a.d) > String(b.d) ? 1 : 0; });
        return { m: m, list: list };
      }

      function refresh() {
        var r = rows();
        var total = 0, byCat = {};
        r.list.forEach(function (x) { var a = Number(x.amt) || 0; total += a; var c = x.cat || 'من غير تصنيف'; byCat[c] = (byCat[c] || 0) + a; });
        var top = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; }).slice(0, 3);

        totals.replaceChildren(
          h('div', { class: 'stat' }, h('small', {}, 'عدد المصاريف'), h('b', {}, num(r.list.length))),
          h('div', { class: 'stat' }, h('small', {}, 'إجمالي الشهر'), h('b', {}, one(total) + ' جنيه')),
          h('div', { class: 'stat' }, h('small', {}, 'أكبر بند'), h('b', {}, top.length ? top[0] + ' · ' + one(byCat[top[0]]) : '—')));

        var preview = r.list.slice(-8).reverse();
        table.replaceChildren(
          h('h3', { style: 'margin-top:14px' }, 'آخر اللي اتسجل في ' + arMonth(r.m)),
          preview.length
            ? h('div', {}, preview.map(function (x) {
              return h('div', { class: 'row', style: 'display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.08)' },
                h('span', { style: 'opacity:.85' }, arDate(x.d) + ' · ' + (x.cat || '—')),
                h('span', {}, (x.note ? x.note + ' · ' : '') + one(Number(x.amt) || 0) + ' جنيه'));
            }))
            : h('p', { class: 'note' }, 'مفيش مصاريف مسجلة في الشهر ده.'));
        dlBtn.disabled = r.list.length === 0;
        dlBtn.style.opacity = r.list.length === 0 ? '.5' : '';
        msg.textContent = '';
      }

      monthIn.addEventListener('change', refresh);

      dlBtn.addEventListener('click', function () {
        var r = rows();
        if (!r.list.length) { msg.textContent = 'مفيش مصاريف في الشهر ده.'; return; }
        var lines = ['التاريخ,البند,المبلغ,ملاحظة'];
        var total = 0;
        r.list.forEach(function (x) {
          var a = Number(x.amt) || 0; total += a;
          lines.push([csvCell(x.d), csvCell(x.cat || 'من غير تصنيف'), csvCell(a), csvCell(x.note || '')].join(','));
        });
        lines.push(['', 'الإجمالي', csvCell(total), ''].join(','));
        var txt = '\uFEFF' + lines.join('\r\n');
        var name = 'masareef-' + r.m + '.csv';
        var ok = false;
        try {
          var blob = new Blob([txt], { type: 'text/csv;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = h('a', { href: url, download: name, style: 'display:none' });
          document.body.appendChild(a);
          a.click();
          setTimeout(function () { try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (e) {} }, 4000);
          ok = true;
        } catch (e) { ok = false; }
        msg.textContent = ok
          ? 'الملف ' + name + ' نزل — يفتح في إكسل والأرقام والعربي هيطلعوا صح.'
          : 'المتصفح منع التنزيل. جرّب من سفاري.';
      });

      out.replaceChildren(
        h('div', { class: 'card' },
          h('h3', {}, 'مصاريف الشهر كملف'),
          h('p', { class: 'note' }, 'بيطلع ملف CSV فيه كل مصاريف الشهر: التاريخ، البند، المبلغ، الملاحظة، وسطر إجمالي في الآخر. يفتح في إكسل أو جوجل شيتس على طول.'),
          h('label', { class: 'f' }, 'الشهر', monthIn),
          totals,
          dlBtn,
          msg),
        h('div', { class: 'card', style: 'margin-top:10px' }, table),
        h('p', { class: 'note' }, 'الملف بيتعمل على جهازك من اللي انت سجلته — مفيش أي حاجة بتترفع لأي سيرفر.'));
      refresh();
    }
    draw();
    return out;
  }

  BUILTIN.expcsv = expCsvSec;
  try { TITLES.expcsv = 'تصدير مصاريف الشهر'; } catch (e) {}
  try { if (typeof AREAS !== 'undefined' && AREAS.money && AREAS.money.secs.indexOf('expcsv') < 0) AREAS.money.secs.push('expcsv'); } catch (e) {}
  try { if (typeof MODULES !== 'undefined' && MODULES.money && MODULES.money.secs.indexOf('expcsv') < 0) MODULES.money.secs.push('expcsv'); } catch (e) {}
})();
