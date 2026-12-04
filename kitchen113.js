// v113: تطبيق «المطبخ» — 8 تبويبات. كل حاجة على الجهاز، والأفكار دي بتاعتنا (مفيش وصفات منقولة).
(function () {
  'use strict';
  var KEY = 'kitchen113';
  var DAYS = ['السبت', 'الحد الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة'];
  var PLACES = [['pantry', 'مخزن'], ['fridge', 'تلاجة'], ['freezer', 'فريزر']];
  var BASE = ['بيض', 'طماطم', 'بصل', 'بطاطس', 'مكرونة', 'أرز', 'فراخ', 'لحمة', 'تونة', 'جبنة', 'عدس', 'فول', 'خضار', 'عيش', 'لبن'];
  var IDEAS = [
    { n: 'بيض بالطماطم', need: ['بيض', 'طماطم'], h: 'بصل وطماطم على النار وبعدين البيض.' },
    { n: 'مكرونة بالصلصة', need: ['مكرونة', 'طماطم'], h: 'صلصة بسيطة بالبصل والطماطم.' },
    { n: 'أرز بالشعرية', need: ['أرز'], h: 'شعرية محمرة وبعدين الأرز.' },
    { n: 'بطاطس بالفرن', need: ['بطاطس'], h: 'شرايح بطاطس بزيت وملح في الفرن.' },
    { n: 'بيتزا بيتي', need: ['دقيق', 'جبنة', 'صلصة'], h: 'عجينة بيتزا بصلصة وموتزاريلا على فرن ساخن.' },
    { n: 'فول مدمس', need: ['فول'], h: 'فول بزيت وليمون وكمون.' },
    { n: 'ساندوتش جبنة', need: ['جبنة', 'عيش'], h: 'جبنة وعيش، ومعاها طماطم لو فيه.' },
    { n: 'تونة بالليمون', need: ['تونة'], h: 'تونة بليمون وزيت، ومعاها عيش.' },
    { n: 'فراخ بالفرن', need: ['فراخ'], h: 'فراخ بتوابل وليمون في الفرن.' },
    { n: 'أرز باللبن', need: ['أرز', 'لبن'], h: 'أرز بلبن على النار الهادية.' },
    { n: 'مكرونة بالجبنة', need: ['مكرونة', 'جبنة'], h: 'مكرونة مسلوقة وجبنة على الوجه.' },
    { n: 'سلطة طماطم وخيار', need: ['طماطم', 'خضار'], h: 'طماطم وخيار وبصل وليمون.' }
  ];
  var DRINKS = [
    ['ليمون بالنعناع', 'ليمون ونعناع وسكر ومياه باردة.'],
    ['كركديه بارد', 'كركديه منقوع في مياه مغلية وبعدين يتبرد.'],
    ['تمر هندي', 'تمر هندي منقوع ومصفّى بسكر.'],
    ['عصير برتقال', 'برتقال طازة من غير سكر زيادة.'],
    ['لبن بالموز', 'لبن وموز في الخلاط.'],
    ['شاي بالحليب', 'شاي قوي وشوية لبن.'],
    ['قرفة باللبن', 'لبن دافيء وقرفة وعسل.'],
    ['مياه بالخيار والنعناع', 'خيار مقطع ونعناع في مياه باردة.']
  ];
  var SWEETS = [
    ['مهلبية', 'لبن ونشا وسكر على النار الهادية.'],
    ['رز بلبن', 'أرز ولبن وسكر على نار هادية.'],
    ['بسكوت الشاي', 'بسكوت جاهز مع شاي أو لبن.'],
    ['كيك بسيط بالكاكاو', 'كيك بالكاكاو في قالب صغير.'],
    ['بسبوسة سريعة', 'سميد ولبن وسكر وشوية سمن.'],
    ['شوكولاتة بالبسكوت', 'بسكوت مكسر وشوكولاتة سايحة.'],
    ['فواكه بالعسل', 'فواكه مقطعة وشوية عسل.'],
    ['كنافة سريعة', 'كنافة بالمكسرات وشربات خفيف.']
  ];
  var BABY = [
    'أفكار عامة، مش نصيحة طبية:',
    'صنف جديد كل كام يوم، وواحد في المرة.',
    'أكل طري ومهروس في الأول، وبعدين قطع صغيرة.',
    'من غير ملح أو سكر زيادة.',
    'لو فيه حساسية في العيلة، اسأل الدكتور قبل أي صنف جديد.',
    'أي حاجة مقلقة في الأكل أو الوزن، الدكتور هو المرجع.'
  ];

  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function ymd(d) { var m = d.getMonth() + 1, y = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (y < 10 ? '0' : '') + y; }
  function todayISO() { var t = new Date(); return ymd(new Date(t.getFullYear(), t.getMonth(), t.getDate())); }
  function diff(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000); }
  function db() {
    var d = store.get(KEY, null);
    if (!d || typeof d !== 'object') d = {};
    d.plan = d.plan || {}; d.rec = d.rec || []; d.shop = d.shop || []; d.pan = d.pan || [];
    d.fav = d.fav || { drinks: [], sweets: [] }; d.taste = d.taste || []; d.cook = d.cook || [];
    return d;
  }
  function save(d) { store.set(KEY, d); }
  function btn(t, f, main) { return h('button', { type: 'button', class: 'btn' + (main ? ' main' : ''), onclick: f }, t); }
  function card(title, ...kids) { return h('div', { class: 'goal' }, title ? h('div', { class: 'goalhead' }, h('b', {}, title)) : null, ...kids); }
  function empty(t) { return h('p', { class: 'note' }, t); }
  var R = {};
  function redraw(k) { var el = R[k]; if (el) el.replaceChildren.apply(el, el._build()); }

  // ---------- ١) جدول الأسبوع ----------
  function kplan() {
    var d = db(), out = [];
    out.push(h('p', { class: 'note' }, 'اكتب الغدا والعشا لكل يوم. زرار «غدا عند حمايا» بيملّي العشا لوحده.'));
    DAYS.forEach(function (day) {
      var p = d.plan[day] || { l: '', dn: '' };
      var l = h('input', { type: 'text', value: p.l || '', placeholder: 'الغدا' });
      var dn = h('input', { type: 'text', value: p.dn || '', placeholder: 'العشا' });
      var set = function () { var z = db(); z.plan[day] = { l: l.value, dn: dn.value }; save(z); };
      l.addEventListener('input', set); dn.addEventListener('input', set);
      out.push(card(day, h('label', { class: 'f' }, 'الغدا', l), h('label', { class: 'f' }, 'العشا', dn),
        h('div', { class: 'lc-row' }, btn('غدا عند حمايا', function () { var z = db(); var cur = z.plan[day] || { l: '', dn: '' }; z.plan[day] = { l: cur.l, dn: 'غدا عند حمايا' }; save(z); redraw('kplan'); }))));
    });
    return out;
  }

  // ---------- ٢) وصفاتي ----------
  function krecipes() {
    var d = db(), out = [];
    var nm = h('input', { type: 'text', placeholder: 'اسم الوصفة' });
    var ing = h('textarea', { rows: '2', placeholder: 'المكونات، سطر لكل مكوّن' });
    var st = h('textarea', { rows: '3', placeholder: 'الخطوات بكلامك' });
    var add = function () {
      var n = nm.value.trim(); if (!n) { toast('اكتب اسم الوصفة'); return; }
      var z = db(); z.rec.push({ id: 'r' + Date.now(), t: n, ing: ing.value, st: st.value }); save(z); redraw('krecipes');
    };
    out.push(card('وصفة جديدة', h('label', { class: 'f' }, 'الاسم', nm), h('label', { class: 'f' }, 'المكونات', ing), h('label', { class: 'f' }, 'الخطوات', st), btn('ضيف', add, true)));
    out.push(h('p', { class: 'note' }, 'الوصفات اللي بتتكتب هنا هي بتاعتك. مفيش أي وصفة منقولة من مكان تاني.'));
    if (!d.rec.length) out.push(empty('لسه مفيش وصفات.'));
    d.rec.forEach(function (r) {
      out.push(card(r.t,
        r.ing ? h('p', { class: 'note', style: 'white-space:pre-wrap' }, r.ing) : null,
        r.st ? h('p', { class: 'note', style: 'white-space:pre-wrap' }, r.st) : null,
        h('div', { class: 'lc-row' }, btn('زوّد المكونات للمشتريات', function () {
          var z = db();
          r.ing.split('\n').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (s) { z.shop.push({ id: 's' + Math.random().toString(36).slice(2, 8), t: s, done: false }); });
          save(z); toast('اتزادت في قايمة المشتريات');
        }), btn('امسح', function () { var z = db(); z.rec = z.rec.filter(function (y) { return y.id !== r.id; }); save(z); redraw('krecipes'); }))));
    });
    return out;
  }

  // ---------- ٣) قايمة مشتريات ----------
  function kshop() {
    var d = db(), out = [];
    var inp = h('input', { type: 'text', placeholder: 'حاجة نشتريها' });
    var add = function () { var v = inp.value.trim(); if (!v) return; var z = db(); z.shop.push({ id: 's' + Date.now(), t: v, done: false }); save(z); redraw('kshop'); };
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    var left = d.shop.filter(function (x) { return !x.done; }).length;
    out.push(card('ضيف حاجة', h('label', { class: 'f' }, 'الحاجة', inp), btn('ضيف', add, true)));
    out.push(h('div', { class: 'lc-row' },
      btn('زوّد الناقص من المخزن', function () {
        var z = db(), n = 0;
        z.pan.forEach(function (p) { if ((Number(p.qty) || 0) <= 0) { z.shop.push({ id: 's' + Math.random().toString(36).slice(2, 8), t: p.t, done: false }); n++; } });
        save(z); redraw('kshop'); toast(n ? 'اتزاد ' + num(n) + ' صنف' : 'مفيش حاجة ناقصة');
      }),
      btn('امسح المشترى', function () { var z = db(); z.shop = z.shop.filter(function (x) { return !x.done; }); save(z); redraw('kshop'); })));
    out.push(h('p', { class: 'note' }, 'فاضل ' + num(left) + ' حاجة من ' + num(d.shop.length)));
    if (!d.shop.length) out.push(empty('القايمة فاضية.'));
    else out.push(h('div', {}, d.shop.map(function (x) {
      return check(x.t, x.done, function (on) { var z = db(); z.shop.forEach(function (y) { if (y.id === x.id) y.done = on; }); save(z); redraw('kshop'); });
    })));
    return out;
  }

  // ---------- ٤) المخزن والتلاجة ----------
  function kpantry() {
    var d = db(), out = [];
    var nm = h('input', { type: 'text', placeholder: 'الصنف' });
    var qty = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'الكمية' });
    var exp = h('input', { type: 'date' });
    var place = 'pantry';
    var add = function () {
      var n = nm.value.trim(); if (!n) { toast('اكتب اسم الصنف'); return; }
      var z = db(); z.pan.push({ id: 'p' + Date.now(), t: n, qty: Number(qty.value) || 0, exp: exp.value, pl: place }); save(z); redraw('kpantry');
    };
    out.push(card('ضيف صنف', h('label', { class: 'f' }, 'الصنف', nm), h('label', { class: 'f' }, 'الكمية', qty), h('label', { class: 'f' }, 'ينتهي في', exp),
      h('p', { class: 'label' }, 'المكان'), seg(PLACES, place, function (v) { place = v; }), btn('ضيف', add, true)));
    if (!d.pan.length) out.push(empty('المخزن فاضي في السجل.'));
    var sorted = d.pan.slice().sort(function (a, b) { return (a.exp || '9999') < (b.exp || '9999') ? -1 : 1; });
    sorted.forEach(function (p) {
      var pl = (PLACES.filter(function (x) { return x[0] === p.pl; })[0] || ['', 'مخزن'])[1];
      var dl = p.exp ? diff(todayISO(), p.exp) : null;
      var warn = dl != null && dl <= 3;
      out.push(card(p.t,
        h('p', { class: 'note' }, pl + ' · الكمية: ' + num(p.qty || 0) + (p.exp ? ' · ينتهي: ' + p.exp : '') + (dl != null ? (dl < 0 ? ' · خلص من ' + num(-dl) + ' يوم' : dl === 0 ? ' · ينتهي النهاردة' : ' · فاضل ' + num(dl) + ' يوم') : '')),
        warn ? h('div', { class: 'callout' }, h('p', { class: 'note', style: 'color:var(--ink);margin:2px 0' }, 'قرب يخلص — زوّده في المشتريات.')) : null,
        h('div', { class: 'lc-row' },
          btn('زوّده للمشتريات', function () { var z = db(); z.shop.push({ id: 's' + Math.random().toString(36).slice(2, 8), t: p.t, done: false }); save(z); toast('اتزاد في المشتريات'); }),
          btn('خلص', function () { var z = db(); z.pan = z.pan.filter(function (y) { return y.id !== p.id; }); save(z); redraw('kpantry'); }))));
    });
    return out;
  }

  // ---------- ٥) أطبخ إيه النهارده ----------
  var cookOpen = false; // v122: خانة اختيار المكونات ورا زرار — الاقتراح الجاهز هو الأساسي
  function kcook() {
    var d = db(), out = [];
    var names = BASE.concat(d.pan.map(function (p) { return p.t; }));
    var uniq = [];
    names.forEach(function (n) { if (uniq.indexOf(n) < 0) uniq.push(n); });
    var sel = (d.cook || []).slice();
    out.push(h('div', { class: 'lc-row' },
      btn(cookOpen ? 'قفل اختيار المكونات' : 'اختار من اللي عندك' + (sel.length ? ' (' + num(sel.length) + ')' : ''), function () { cookOpen = !cookOpen; redraw('kcook'); }, true),
      (!cookOpen && sel.length) ? btn('امسح الاختيار', function () { var z = db(); z.cook = []; save(z); redraw('kcook'); }) : null));
    if (cookOpen) {
      out.push(h('p', { class: 'note' }, 'اختار اللي موجود عندك، وهنجيب لك أفكار بسيطة.'));
      out.push(h('div', { class: 'tkfilter', style: 'flex-wrap:wrap;white-space:normal' }, uniq.map(function (n) {
        return h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(sel.indexOf(n) >= 0), onclick: function () {
          var i = sel.indexOf(n); if (i >= 0) sel.splice(i, 1); else sel.push(n);
          var z = db(); z.cook = sel; save(z); redraw('kcook');
        } }, n);
      })));
    } else if (sel.length) {
      out.push(h('p', { class: 'note' }, 'مختار: ' + sel.join('، ')));
    }
    if (cookOpen || sel.length) {
      var picks = IDEAS.map(function (x) {
        var hits = x.need.filter(function (n) { return sel.indexOf(n) >= 0; }).length;
        return { x: x, s: sel.length ? hits / x.need.length : 0 };
      }).filter(function (p) { return sel.length ? p.s > 0 : true; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 3);
      out.push(h('p', { class: 'label' }, sel.length ? 'أفكار من اللي اختارته' : 'أفكار عامة'));
      if (!picks.length) out.push(empty('مفيش فكرة من اللي اختارته. جرّب حاجات أكتر.'));
      picks.forEach(function (p) {
        out.push(card(p.x.n, h('p', { class: 'note' }, p.x.h),
          h('div', { class: 'lc-row' }, btn('سجّلها في وصفاتي', function () {
            var z = db(); z.rec.push({ id: 'r' + Date.now(), t: p.x.n, ing: p.x.need.join('\n'), st: p.x.h }); save(z); toast('اتسجلت في وصفاتي');
          }))));
      });
    }
    return out;
  }

  // ---------- ٦) مشروبات / ٧) حلويات ----------
  function lib(key, list, secKey) {
    var d = db(), out = [];
    var favs = d.fav[key] || [];
    out.push(h('p', { class: 'note' }, 'أفكار بسيطة من عندنا — الطريقة سطر واحد بس، والتفاصيل على مزاجك.'));
    list.forEach(function (it) {
      var on = favs.indexOf(it[0]) >= 0;
      out.push(card(it[0], h('p', { class: 'note' }, it[1]),
        h('div', { class: 'lc-row' }, btn(on ? 'في المفضلة ✓' : 'ضيفه للمفضلة', function () {
          var z = db(); z.fav[key] = z.fav[key] || [];
          var i = z.fav[key].indexOf(it[0]); if (i >= 0) z.fav[key].splice(i, 1); else z.fav[key].push(it[0]);
          save(z); redraw(secKey);
        }, !on))));
    });
    if (favs.length) out.push(h('p', { class: 'note' }, 'المفضلة: ' + favs.join(' · ')));
    return out;
  }
  function kdrinks() { return lib('drinks', DRINKS, 'kdrinks'); }
  function ksweets() { return lib('sweets', SWEETS, 'ksweets'); }

  // ---------- ٨) ذوق العيلة ----------
  function ktaste() {
    var d = db(), out = [];
    var who = h('input', { type: 'text', placeholder: 'مين؟ (مثلًا: زوجتي)' });
    var yes = h('input', { type: 'text', placeholder: 'بيحب' });
    var no = h('input', { type: 'text', placeholder: 'مش بيحب' });
    var add = function () {
      var w = who.value.trim(); if (!w) { toast('اكتب الاسم'); return; }
      var z = db(); z.taste.push({ id: 't' + Date.now(), w: w, y: yes.value.trim(), n: no.value.trim() }); save(z); redraw('ktaste');
    };
    out.push(card('ضيف ذوق حد', h('label', { class: 'f' }, 'مين', who), h('label', { class: 'f' }, 'بيحب', yes), h('label', { class: 'f' }, 'مش بيحب', no), btn('ضيف', add, true)));
    if (!d.taste.length) out.push(empty('لسه مفيش حاجات مسجلة.'));
    d.taste.forEach(function (t) {
      out.push(card(t.w,
        h('p', { class: 'note' }, 'بيحب: ' + (t.y || '—') + ' · مش بيحب: ' + (t.n || '—')),
        h('div', { class: 'lc-row' }, btn('امسح', function () { var z = db(); z.taste = z.taste.filter(function (y) { return y.id !== t.id; }); save(z); redraw('ktaste'); }))));
    });
    out.push(card('أكل البيبي', ...BABY.map(function (b, i) { return h('p', { class: 'note', style: 'margin:2px 0' + (i === 0 ? ';color:var(--ink)' : '') }, (i === 0 ? '' : '• ') + b); })));
    return out;
  }

  var SECS = [
    ['kplan', 'جدول الأسبوع', kplan], ['krecipes', 'وصفاتي', krecipes], ['kshop', 'قايمة مشتريات', kshop],
    ['kpantry', 'المخزن والتلاجة', kpantry], ['kcook', 'أطبخ إيه النهارده', kcook], ['kdrinks', 'مشروبات', kdrinks],
    ['ksweets', 'حلويات', ksweets], ['ktaste', 'ذوق العيلة', ktaste]
  ];

  function make(key, title, fn) {
    return function () {
      var box = h('div', {});
      box._build = fn;
      R[key] = box;
      box.replaceChildren.apply(box, fn());
      return sec(key, title, 'على جهازك بس', box);
    };
  }

  function install() {
    if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return false;
    if (BUILTIN.kplan) return true;
    SECS.forEach(function (s) {
      BUILTIN[s[0]] = make(s[0], s[1], s[2]);
      try { TITLES[s[0]] = s[1]; } catch (e) {}
    });
    try {
      MODULES.kitchen = { t: 'المطبخ', icon: 'pot', secs: SECS.map(function (s) { return s[0]; }) };
      if (Array.isArray(HOME_APPS) && !HOME_APPS.filter(function (a) { return a.app === 'kitchen'; }).length) {
        HOME_APPS.splice(8, 0, { t: 'المطبخ', icon: 'pot', app: 'kitchen' });
      }
    } catch (e) {}
    try {
      var g = document.querySelector('#homeapps .appgrid');
      if (g && !g.querySelector('.appbtn[data-kitchen]')) {
        var b = h('button', { type: 'button', class: 'menubtn appbtn', 'data-kitchen': '1', onclick: function () { openApp('kitchen'); } },
          svgIcon('pot', 'appic'), h('span', { class: 't' }, 'المطبخ'));
        g.append(b);
      }
    } catch (e) {}
    return true;
  }
  try { Object.assign(SVGS, { pot: '<path d="M4 9h16v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M2 9h20M8 5c0 1.5 1 2 1 3M13 5c0 1.5 1 2 1 3"/>' }); } catch (e) {}
  function boot() { install(); setTimeout(install, 0); setTimeout(install, 400); setTimeout(install, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
