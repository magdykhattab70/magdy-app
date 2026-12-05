// v132: لصق قايمة مصاريف مرة واحدة وتتوزّع على البنود وتتسجل في مصاريف اليوم.
// كله على الجهاز. مفيش أي بيانات مالية جوه الكود — القايمة هي اللي بيلزقها المستخدم.
(function () {
  'use strict';
  if (typeof BUILTIN === 'undefined' || typeof AREAS === 'undefined') return;
  function ar2en(s) {
    return String(s == null ? '' : s)
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })
      .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); });
  }
  var CATS = (typeof EXP_CATS !== 'undefined') ? EXP_CATS : ['أكل', 'مواصلات', 'بيت وفواتير', 'صحة', 'ترفيه', 'عيلة', 'جمعية', 'ادخار', 'دهب', 'تاني'];
  var RULES = [
    ['جمعية', ['جمعية', 'الجمعيه', 'الجمعية']],
    ['ادخار', ['ادخار', 'توفير', 'شهادات', 'شهادة', 'بنك']],
    ['دهب', ['دهب', 'ذهب']],
    ['أكل', ['أكل', 'اكل', 'بقالة', 'بقاله', 'خضار', 'فاكهة', 'لحمة', 'لحمه', 'فراخ', 'سمك', 'سوق', 'سوبر', 'عيش', 'زيت', 'لبن', 'جبنة', 'مطعم', 'قهوة']],
    ['مواصلات', ['مواصلات', 'بنزين', 'سولار', 'تاكسي', 'أوبر', 'اوبر', 'ميكروباص', 'مترو', 'أتوبيس', 'اتوبيس', 'صيانة عربية', 'زيت عربية']],
    ['بيت وفواتير', ['كهربا', 'كهرباء', 'غاز', 'نت', 'إنترنت', 'انترنت', 'مياه', 'مية', 'فاتورة', 'إيجار', 'ايجار', 'تليفون', 'موبايل', 'شحن', 'بوتاجاز', 'سباك', 'نجار', 'كهربائي']],
    ['صحة', ['دوا', 'دواء', 'دكتور', 'دكتورة', 'صيدلية', 'صيدليه', 'علاج', 'تحاليل', 'عيادة', 'عياده', 'مستشفى', 'أشعة', 'اشعه', 'أسنان', 'اسنان']],
    ['ترفيه', ['سينما', 'خروجة', 'خروجه', 'كافيه', 'كافي', 'نزهة', 'لعبة', 'ألعاب', 'العاب', 'اشتراك']],
    ['عيلة', ['هدية', 'هديه', 'لبس', 'ملابس', 'مدرسة', 'مدرسه', 'حضانة', 'حضانه', 'بنت', 'عيال', 'هدوم', 'جزمة', 'كوتشي', 'توزيعات']]
  ];
  function guessCat(txt) {
    var t = ar2en(txt);
    for (var i = 0; i < RULES.length; i++) {
      var c = RULES[i][0], words = RULES[i][1];
      for (var j = 0; j < words.length; j++) if (t.indexOf(words[j]) >= 0) return c;
    }
    return 'تاني';
  }
  // سطر فيه بند ومبلغ: بياخد آخر رقم في السطر، وبيشيل الكلمة من النص
  function parseLine(line) {
    var raw = String(line || '').trim();
    if (!raw) return null;
    var t = ar2en(raw).replace(/[،]/g, ',').replace(/جنيه|ج\.م|EGP|LE/gi, ' ');
    t = t.replace(/(\d),(\d{3})(?!\d)/g, '$1$2').replace(/(\d),(\d{3})(?!\d)/g, '$1$2');
    var nums = t.match(/\d+(?:[.,]\d{1,2})?/g);
    if (!nums || !nums.length) return null;
    var last = nums[nums.length - 1].replace(',', '.');
    var amt = Math.round(parseFloat(last) * 100) / 100;
    if (!(amt > 0)) return null;
    var idx = t.lastIndexOf(nums[nums.length - 1]);
    var note = (t.slice(0, idx) + ' ' + t.slice(idx + nums[nums.length - 1].length))
      .replace(/[:=+\-–—]/g, ' ').replace(/\s+/g, ' ').trim();
    return { note: note || 'بند', amt: amt, cat: guessCat(note) };
  }

  function bulkexpSec() {
    var rows = [];
    var ta = h('textarea', { 'aria-label': 'قايمة المصاريف', placeholder: 'الصق القايمة هنا، كل بند في سطر:\nكهربا ٣٥٠\nبقالة ١٢٠٠\nمواصلات ٤٠٠', style: 'min-height:120px' });
    var dt = h('input', { type: 'date', 'aria-label': 'تاريخ المصاريف' });
    try { dt.value = today(); } catch (e) {}
    var out = h('div', {});
    var stat = h('p', { class: 'note' });

    function total() { return rows.reduce(function (a, r) { return a + (r.amt || 0); }, 0); }

    function drawRows() {
      if (!rows.length) { out.replaceChildren(h('p', { class: 'note' }, 'لسه مفيش بنود. الصق القايمة ودوس «اقرا القايمة».')); stat.textContent = ''; return; }
      var box = h('div', {});
      rows.forEach(function (r, i) {
        var amtIn = h('input', { type: 'text', inputmode: 'decimal', value: String(r.amt), style: 'flex:0 0 104px;text-align:center' });
        amtIn.addEventListener('input', function () { var v = parseFloat(ar2en(amtIn.value).replace(',', '.')); r.amt = isNaN(v) ? 0 : v; stat.textContent = 'الإجمالي: ' + fmt(total()) + ' جنيه في ' + fmt(rows.length) + ' بند'; });
        var sel = h('select', {}, CATS.map(function (c) { return h('option', { value: c }, c); }));
        sel.value = r.cat;
        sel.addEventListener('change', function () { r.cat = sel.value; });
        var nameIn = h('input', { type: 'text', value: r.note, style: 'flex:1;min-width:0' });
        nameIn.addEventListener('input', function () { r.note = nameIn.value; });
        var del = h('button', { type: 'button', class: 'x', 'aria-label': 'امسح البند', onclick: function () { rows.splice(i, 1); drawRows(); } }, '✕');
        var card = h('div', { style: 'display:grid;gap:8px;margin-bottom:10px;padding:10px;border-radius:14px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.03);box-shadow:0 6px 14px rgba(0,0,0,.18),inset 0 1px 0 rgba(255,255,255,.05)' },
          h('div', { style: 'display:flex;gap:8px;align-items:center' }, nameIn, del),
          h('div', { style: 'display:flex;gap:8px;align-items:center' }, amtIn, sel));
        sel.style.flex = '1';
        sel.style.minWidth = '0';
        box.append(card);
      });
      out.replaceChildren(box);
      stat.textContent = 'الإجمالي: ' + fmt(total()) + ' جنيه في ' + fmt(rows.length) + ' بند';
    }

    function parse() {
      rows = [];
      String(ta.value || '').split(/\r?\n/).forEach(function (l) { var r = parseLine(l); if (r) rows.push(r); });
      drawRows();
      if (!rows.length) stat.textContent = 'مفيش أرقام في الكلام اللي لزقته. كل سطر لازم يكون فيه مبلغ.';
    }
    function commit() {
      if (!rows.length) { stat.textContent = 'مفيش بنود تتسجل.'; return; }
      var d = dt.value || today();
      var v = store.get('expenses', { items: [] });
      v.items = v.items || [];
      rows.forEach(function (r) { if (r.amt > 0) v.items.push({ d: d, amt: r.amt, cat: r.cat, note: r.note }); });
      store.set('expenses', v);
      stat.textContent = 'تم ✓ — اتسجل ' + fmt(rows.length) + ' بند بإجمالي ' + fmt(total()) + ' جنيه على ' + d + '.';
      rows = []; ta.value = ''; out.replaceChildren(h('p', { class: 'note' }, 'اتسجلوا. تقدر تلزق قايمة تانية.')); 
    }

    drawRows();
    return sec('bulkexp', 'لصق قايمة مصاريف', 'قايمة كاملة مرة واحدة',
      h('p', { class: 'note' }, 'الصق القايمة زي ما هي (كل بند في سطر). التطبيق بيقرا المبلغ ويقترح النوع، وتقدر تعدّل أي سطر قبل الحفظ. مفيش حاجة بتطلع من جهازك.'),
      h('label', { class: 'f' }, 'القايمة', ta),
      h('label', { class: 'f' }, 'تاريخ المصاريف', dt),
      h('button', { type: 'button', class: 'btn main', onclick: parse }, 'اقرا القايمة'),
      out, stat,
      h('button', { type: 'button', class: 'btn', onclick: commit }, 'ضيفهم للمصاريف'),
      h('p', { class: 'note' }, 'بعد الحفظ بيظهروا في «مصاريف اليوم» وفي توزيع الشهر على حسب التاريخ اللي اخترته.'));
  }

  if (AREAS.money && AREAS.money.secs.indexOf('bulkexp') < 0) AREAS.money.secs.push('bulkexp');
  if (typeof MODULES !== 'undefined' && MODULES.money && MODULES.money.secs.indexOf('bulkexp') < 0) MODULES.money.secs.push('bulkexp');
  if (typeof TITLES !== 'undefined') TITLES.bulkexp = 'لصق قايمة مصاريف';
  BUILTIN.bulkexp = bulkexpSec;
})();
