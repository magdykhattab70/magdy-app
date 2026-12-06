// v137: حاسبة التضخم + كاش ولا تقسيط — أدوات حساب بس، مفيش أرقام من النت ولا نصايح مالية.
(function () {
  'use strict';
  if (typeof BUILTIN === 'undefined') return;
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function money(n) { try { return new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 }).format(Math.round(n)); } catch (e) { return num(Math.round(n)); } }
  function val(el) {
    var t = String(el.value || '').replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
    t = t.replace(/(\d),(\d{3})(?!\d)/g, '$1$2').replace(/(\d),(\d{3})(?!\d)/g, '$1$2').replace(/,/g, '.');
    var v = parseFloat(t);
    return isNaN(v) ? 0 : v;
  }
  function box(rows) {
    return h('div', { class: 'grid' }, ...rows.map(function (r) {
      return h('div', { class: 'stat' }, h('small', {}, r[0]), h('b', {}, r[1]));
    }));
  }

  // ===== حاسبة التضخم =====
  function inflSec() {
    var saved = store.get('infl', { rate: '12', years: '5' });
    var amt = h('input', { type: 'text', inputmode: 'decimal', value: '10000' });
    var rate = h('input', { type: 'text', inputmode: 'decimal', value: String(saved.rate || '12') });
    var yrs = h('input', { type: 'text', inputmode: 'decimal', value: String(saved.years || '5') });
    var out = h('div', {});
    function calc() {
      var a = val(amt), r = val(rate) / 100, n = val(yrs);
      if (!(a > 0) || !(n > 0)) { out.replaceChildren(h('p', { class: 'note' }, 'اكتب مبلغ وعدد سنين أكبر من صفر.')); return; }
      store.set('infl', { rate: rate.value, years: yrs.value });
      var future = a * Math.pow(1 + r, n);
      var power = a / Math.pow(1 + r, n);
      var lose = a - power;
      out.replaceChildren(
        box([
          ['نفس المبلغ بعد ' + num(n) + ' سنة', money(power) + ' جنيه'],
          ['اللي هتحتاجه بعد ' + num(n) + ' سنة', money(future) + ' جنيه'],
          ['فرق القوة الشرائية', money(lose) + ' جنيه']
        ]),
        h('p', { class: 'note' }, 'يعني ' + money(a) + ' جنيه النهاردة، قوتهم الشرائية بعد ' + num(n) + ' سنة بمعدل ' + num(rate.value || 0) + '٪ في السنة تساوي حوالي ' + money(power) + ' جنيه بمقاس النهاردة.')
      );
    }
    return sec('infl', 'حاسبة التضخم', 'قيمة الفلوس بعد سنين',
      h('p', { class: 'note' }, 'بتدخل المبلغ والمعدل وعدد السنين، والحاسبة تقولك قوة المبلغ الشرائية بعدهم، والمبلغ اللي هتحتاجه لنفس الحاجة.'),
      h('label', { class: 'f' }, 'المبلغ النهاردة (جنيه)', amt),
      h('label', { class: 'f' }, 'معدل التضخم السنوي ٪', rate),
      h('label', { class: 'f' }, 'عدد السنين', yrs),
      h('button', { type: 'button', class: 'btn main', onclick: calc }, 'احسب'),
      out,
      h('p', { class: 'note' }, 'المعدل انت اللي بتكتبه (ممكن تجيبه من إعلان الجهاز المركزي للتعبئة). التطبيق مش بيجيب أرقام من النت ولا بيقولك تستثمر فين.'));
  }

  // ===== كاش ولا تقسيط =====
  function instSec() {
    var cash = h('input', { type: 'text', inputmode: 'decimal', value: '20000' });
    var down = h('input', { type: 'text', inputmode: 'decimal', value: '5000' });
    var mon = h('input', { type: 'text', inputmode: 'decimal', value: '1000' });
    var months = h('input', { type: 'text', inputmode: 'decimal', value: '24' });
    var fees = h('input', { type: 'text', inputmode: 'decimal', value: '0' });
    var out = h('div', {});

    function irrMonthly(pv, pmt, n) {
      // معدل الفايدة الشهرية اللي بتساوي القيمة الحالية بالتدفق الشهري (بحث ثنائي)
      function npv(i) { var s = 0; for (var k = 1; k <= n; k++) s += pmt / Math.pow(1 + i, k); return s - pv; }
      var lo = 0, hi = 1;
      if (npv(0) <= 0) return 0;
      for (var j = 0; j < 80; j++) { var mid = (lo + hi) / 2; if (npv(mid) > 0) lo = mid; else hi = mid; }
      return (lo + hi) / 2;
    }

    function calc() {
      var c = val(cash), d = val(down), m = val(mon), n = Math.round(val(months)), f = val(fees);
      if (!(c > 0) || !(n > 0) || !(m > 0)) { out.replaceChildren(h('p', { class: 'note' }, 'اكتب سعر الكاش والمقدم والقسط وعدد الشهور.')); return; }
      var total = d + m * n + f;
      var diff = total - c;
      var pct = c > 0 ? (diff / c) * 100 : 0;
      var fin = c - d;                       // اللي بيتقسم على الشهور
      var i = fin > 0 ? irrMonthly(fin, m, n) : 0;
      var annual = i * 12 * 100;
      out.replaceChildren(
        box([
          ['إجمالي التقسيط', money(total) + ' جنيه'],
          ['الفرق عن الكاش', money(diff) + ' جنيه'],
          ['نسبة الزيادة', num(Math.round(pct)) + '٪']
        ]),
        h('p', { class: 'note' }, diff > 0
          ? 'التقسيط أغلى من الكاش بـ ' + money(diff) + ' جنيه. المبلغ اللي بيتقسم على ' + num(n) + ' شهر هو ' + money(fin) + ' جنيه، والفايدة الشهرية التقديرية حوالي ' + num((Math.round(i * 10000) / 100)) + '٪ (سنوي تقريبي ' + num(Math.round(annual)) + '٪).'
          : 'التقسيط هنا مش أغلى من الكاش (' + money(Math.abs(diff)) + ' جنيه فرق لصالحك). راجع الأرقام لو ده مش منطقي.'),
        h('p', { class: 'note' }, 'الحساب بيفترض إن القسط ثابت ومفيش غرامات تأخير. الفايدة رقم تقديري من الأرقام اللي كتبتها، مش عرض بنك.')
      );
    }
    return sec('inst', 'كاش ولا تقسيط', 'التكلفة الحقيقية',
      h('p', { class: 'note' }, 'بتدخل سعر الكاش والمقدم والقسط وعدد الشهور، وتشوف إجمالي التقسيط والفرق والفايدة التقديرية.'),
      h('label', { class: 'f' }, 'سعر الكاش (جنيه)', cash),
      h('label', { class: 'f' }, 'المقدم (جنيه)', down),
      h('label', { class: 'f' }, 'القسط الشهري (جنيه)', mon),
      h('label', { class: 'f' }, 'عدد الشهور', months),
      h('label', { class: 'f' }, 'مصاريف إدارية (جنيه، اختياري)', fees),
      h('button', { type: 'button', class: 'btn main', onclick: calc }, 'قارن'),
      out,
      h('p', { class: 'note' }, 'أرقام حساب بس. مفيش توصية بشراء أو تقسيط، والقرار ليك.'));
  }

  BUILTIN.infl = inflSec;
  BUILTIN.inst = instSec;
  try { TITLES.infl = 'حاسبة التضخم'; TITLES.inst = 'كاش ولا تقسيط'; } catch (e) {}
  try {
    if (typeof AREAS !== 'undefined' && AREAS.money) {
      if (AREAS.money.secs.indexOf('infl') < 0) AREAS.money.secs.push('infl');
      if (AREAS.money.secs.indexOf('inst') < 0) AREAS.money.secs.push('inst');
    }
  } catch (e) {}
  try {
    if (typeof MODULES !== 'undefined' && MODULES.money) {
      if (MODULES.money.secs.indexOf('infl') < 0) MODULES.money.secs.push('infl');
      if (MODULES.money.secs.indexOf('inst') < 0) MODULES.money.secs.push('inst');
    }
  } catch (e) {}
})();
