// v113: قسم «زوجتي» جوه ركن العيلة — 7 تبويبات. كل حاجة على الجهاز، من غير أي إرسال تلقائي.
(function () {
  'use strict';
  var KEY = 'wife113';
  var TABS = ['تواريخها', 'حاجات بتحبها', 'لمسة اليوم', 'خروجة الأسبوع', 'هدايا', 'رسايل ليها', 'مفاجآت'];
  var cur = 0, body = null;

  var TOUCH = [
    'ابعت لها رسالة صغيرة الصبح من غير مناسبة.',
    'هات لها حاجة بتحبها وهي مش مستنية.',
    'خد البنت شوية وخلّيها ترتاح لوحدها نص ساعة.',
    'حضّر لها كوباية شاي أو قهوة من غير ما تطلب.',
    'قعدة عشر دقايق من غير موبايل، تسمعها بس.',
    'قول حاجة بتعملها وبتعجبك، قدام الناس كمان.',
    'اعمل حاجة في البيت من غير ما حد يطلب.',
    'جهّز لها فطار يوم الأجازة.',
    'صوّرها صورة حلوة وابعتها لها.',
    'اسألها إيه اللي مضايقها النهاردة واسمعه لآخره.',
    'هيّئ لها مكان هادي تقعد فيه لوحدها.',
    'هات حاجة صغيرة من حاجتها الشخصية وهي مش طالبة.',
    'ساعدها في حاجة البنت من غير ما تستنى طلب.',
    'اطبخ حاجة هي بتحبها.',
    'قول لها شكرًا على حاجة معينة عملتها.',
    'خطّطوا لفيلم أو مسلسل في البيت بعد ما البنت تنام.'
  ];
  var OUT_HOME = [
    'عشاء على الأرض مع فيلم.',
    'حلويات نعملها مع بعض في البيت.',
    'قعدة على البلكونة أو السطح بالليل.',
    'لعبة كوتشينة أو لعبة ورق.',
    'مشوار قصير بالعربية مع آيس كريم.',
    'ساعة من غير موبايلات بعد ما البنت تنام.',
    'تغيير ترتيب أوضة النوم شوية.',
    'فطار بدري في البيت مع بعض.'
  ];
  var OUT_GO = [
    'قهوة ساعة والبنت معاكم.',
    'مشي في مول قريب.',
    'زيارة عيلة قريبة.',
    'حديقة أو كورنيش وقت الغروب.',
    'أكل بره حاجة بسيطة.',
    'سوبر ماركت مع بعض واختاروا حاجات جديدة.',
    'زيارة صاحبة ليها.',
    'رحلة يوم واحد لمكان قريب.'
  ];
  var MSGS = [
    'صباح الخير يا أحلى حاجة في يومي.',
    'وحشتيني.',
    'أنا فخور بيكي.',
    'شكرًا إنك بتعملي كل ده.',
    'إنتي أحسن حاجة حصلتلي.',
    'هاتي لي وقت لما تفضي، عايز أقعد معاكي.',
    'بحب ضحكتك.',
    'يومي يبقى أحسن لما بتكلميني.',
    'إنتي أم رائعة.',
    'قلبي معاكي.',
    'تعالي نعمل حاجة حلوة النهاردة.',
    'خدي راحتك، أنا مع البنت.',
    'بحبك وبحب كل تفصيلة فيكي.',
    'إنتي مش لوحدك.'
  ];

  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function ymd(d) { var m = d.getMonth() + 1, y = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (y < 10 ? '0' : '') + y; }
  function todayISO() { var t = new Date(); return ymd(new Date(t.getFullYear(), t.getMonth(), t.getDate())); }
  function diff(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000); }
  function nextYearly(dstr) {
    var t = new Date(), d0 = new Date(dstr + 'T00:00:00');
    var base = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    var cand = new Date(t.getFullYear(), d0.getMonth(), d0.getDate());
    if (cand < base) cand = new Date(t.getFullYear() + 1, d0.getMonth(), d0.getDate());
    return ymd(cand);
  }
  function db() {
    var d = store.get(KEY, null);
    if (!d || typeof d !== 'object') d = {};
    d.dates = d.dates || []; d.loves = d.loves || []; d.gifts = d.gifts || [];
    d.msgs = d.msgs || []; d.sur = d.sur || []; d.touch = d.touch || {}; d.out = d.out || {};
    return d;
  }
  function save(d) { store.set(KEY, d); }
  function btn(t, f, main) { return h('button', { type: 'button', class: 'btn' + (main ? ' main' : ''), onclick: f }, t); }
  function rerender() { if (body) body.replaceChildren(tabBody()); }
  function empty(t) { return h('p', { class: 'note' }, t); }
  function card(title, ...kids) { return h('div', { class: 'goal' }, title ? h('div', { class: 'goalhead' }, h('b', {}, title)) : null, ...kids); }

  // ---------- ١) تواريخها ----------
  function tabDates() {
    var d = db(), out = [];
    var nm = h('input', { type: 'text', placeholder: 'اسم المناسبة (مثلًا: عيد جوازنا)' });
    var dt = h('input', { type: 'date' });
    var kind = 'yearly';
    var add = function () {
      var n = nm.value.trim(), v = dt.value;
      if (!n || !v) { toast('اكتب الاسم والتاريخ'); return; }
      var x = db(); x.dates.push({ id: 'd' + Date.now(), n: n, d: v, k: kind }); save(x); rerender();
    };
    out.push(card('ضيف تاريخ',
      h('label', { class: 'f' }, 'الاسم', nm),
      h('label', { class: 'f' }, 'التاريخ', dt),
      h('p', { class: 'label' }, 'النوع'),
      seg([['yearly', 'ذكرى كل سنة'], ['once', 'عدّاد من يوم']], kind, function (v) { kind = v; }),
      btn('ضيف', add, true)));
    out.push(h('p', { class: 'note' }, 'التواريخ دي انت اللي بتكتبها. مفيش أي تاريخ جاي من عندنا.'));

    if (!d.dates.length) out.push(empty('مفيش تواريخ لسه. ابدأ بتاريخ واحد مهم.'));
    d.dates.forEach(function (x) {
      var line, rem = null;
      if (x.k === 'yearly') {
        var nx = nextYearly(x.d), n = diff(todayISO(), nx);
        line = n === 0 ? 'النهاردة' : 'باقي ' + num(n) + ' يوم';
        if (n === 0) rem = 'النهاردة المناسبة. ';
        else if (n === 1) rem = 'بكرة. ';
        else if (n <= 7) rem = 'فاضل أسبوع أو أقل. ';
      } else {
        var n2 = diff(x.d, todayISO());
        line = n2 >= 0 ? 'عدّى ' + num(n2) + ' يوم' : 'باقي ' + num(-n2) + ' يوم';
      }
      out.push(card(x.n,
        h('p', { class: 'note' }, 'التاريخ: ' + x.d + ' · ' + line),
        rem ? h('div', { class: 'callout' }, h('b', {}, 'تنبيه'), h('p', { class: 'note', style: 'color:var(--ink);margin:4px 0' }, rem + 'جهّز حاجة صغيرة.')) : null,
        h('div', { class: 'lc-row' }, btn('امسح', function () { var z = db(); z.dates = z.dates.filter(function (y) { return y.id !== x.id; }); save(z); rerender(); }))));
    });
    return out;
  }

  // ---------- ٢) حاجات بتحبها ----------
  function tabLoves() {
    var d = db(), out = [];
    var inp = h('input', { type: 'text', placeholder: 'حاجة بتحبها (أكل، مكان، حاجة بتفرحها)' });
    var add = function () {
      var v = inp.value.trim(); if (!v) return;
      var x = db(); x.loves.push({ id: 'l' + Date.now(), t: v }); save(x); rerender();
    };
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    out.push(card('ضيف حاجة', h('label', { class: 'f' }, 'الحاجة', inp), btn('ضيف', add, true)));
    if (!d.loves.length) out.push(empty('لسه مفيش حاجات. اكتب أول حاجة بتحبها.'));
    else out.push(h('div', {}, d.loves.map(function (x) {
      return h('div', { class: 'row' }, h('b', {}, x.t), btn('امسح', function () { var z = db(); z.loves = z.loves.filter(function (y) { return y.id !== x.id; }); save(z); rerender(); }));
    })));
    return out;
  }

  // ---------- ٣) لمسة اليوم ----------
  function tabTouch() {
    var d = db(), out = [];
    var t = todayISO();
    var seed = Math.floor((new Date(t + 'T00:00:00') - new Date('2026-01-01T00:00:00')) / 86400000);
    var idx = ((d.touch.idx || 0) + seed) % TOUCH.length;
    var done = d.touch[t] === true;
    out.push(card('لمسة النهاردة',
      h('p', { style: 'margin:6px 0;line-height:1.9' }, TOUCH[idx]),
      h('div', { class: 'lc-row' },
        btn(done ? 'اتعملت ✓' : 'عملتها النهاردة', function () { var z = db(); z.touch[t] = !done; save(z); rerender(); }, !done),
        btn('فكرة تانية', function () { var z = db(); z.touch.idx = (z.touch.idx || 0) + 1; save(z); rerender(); }))));
    out.push(h('p', { class: 'note' }, 'أفكار بسيطة من عندنا، انت اللي تختار اللي يناسبكم.'));
    return out;
  }

  // ---------- ٤) خروجة الأسبوع ----------
  function tabOut() {
    var d = db(), out = [];
    var last = d.out.last || '';
    var pick = d.out.pick || '';
    var sug = function (which) {
      var z = db();
      var list = which === 'home' ? OUT_HOME : OUT_GO;
      z.out.pick = which + '::' + list[Math.floor(Math.random() * list.length)];
      save(z); rerender();
    };
    out.push(card('اقترح لي واحدة',
      h('div', { class: 'lc-row' }, btn('في البيت', function () { sug('home'); }, true), btn('بره البيت', function () { sug('go'); }, true)),
      pick ? h('div', { class: 'callout' }, h('b', {}, pick.indexOf('home::') === 0 ? 'فكرة في البيت' : 'فكرة بره'),
        h('p', { class: 'note', style: 'color:var(--ink);margin:4px 0' }, pick.split('::')[1]),
        btn('سجّلها كخروجة الأسبوع', function () { var z = db(); z.out.last = z.out.pick.split('::')[1]; z.out.when = todayISO(); save(z); rerender(); }, true)) : null,
      last ? h('p', { class: 'note' }, 'آخر خروجة: ' + last + (d.out.when ? ' · ' + d.out.when : '')) : null));
    out.push(card('أفكار في البيت (مناسبة وأم بتدي رضاعة)', ...OUT_HOME.map(function (x) { return h('p', { class: 'note', style: 'margin:2px 0' }, '• ' + x); })));
    out.push(card('أفكار بره البيت', ...OUT_GO.map(function (x) { return h('p', { class: 'note', style: 'margin:2px 0' }, '• ' + x); })));
    return out;
  }

  // ---------- ٥) هدايا ----------
  function tabGifts() {
    var d = db(), out = [];
    var nm = h('input', { type: 'text', placeholder: 'الهدية' });
    var bg = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'الميزانية (جنيه)' });
    var dt = h('input', { type: 'date' });
    var add = function () {
      var n = nm.value.trim(); if (!n) { toast('اكتب اسم الهدية'); return; }
      var x = db(); x.gifts.push({ id: 'g' + Date.now(), t: n, b: Number(bg.value) || 0, d: dt.value, done: false }); save(x); rerender();
    };
    var total = d.gifts.reduce(function (s, g) { return s + (Number(g.b) || 0); }, 0);
    out.push(card('ضيف هدية', h('label', { class: 'f' }, 'الهدية', nm), h('label', { class: 'f' }, 'الميزانية', bg), h('label', { class: 'f' }, 'تاريخ مناسب', dt), btn('ضيف', add, true)));
    out.push(h('p', { class: 'note' }, 'إجمالي الميزانية: ' + num(total) + ' جنيه'));
    if (!d.gifts.length) out.push(empty('مفيش هدايا مسجلة.'));
    d.gifts.forEach(function (g) {
      out.push(card(g.t,
        h('p', { class: 'note' }, (g.b ? num(g.b) + ' جنيه' : 'من غير ميزانية') + (g.d ? ' · ' + g.d : '')),
        h('div', { class: 'lc-row' },
          btn(g.done ? 'اتجابت ✓' : 'اتجابت', function () { var z = db(); z.gifts.forEach(function (y) { if (y.id === g.id) y.done = !y.done; }); save(z); rerender(); }, !g.done),
          btn('امسح', function () { var z = db(); z.gifts = z.gifts.filter(function (y) { return y.id !== g.id; }); save(z); rerender(); }))));
    });
    return out;
  }

  // ---------- ٦) رسايل ليها ----------
  function tabMsgs() {
    var d = db(), out = [];
    var all = MSGS.concat(d.msgs);
    var copy = function (txt) {
      try {
        navigator.clipboard.writeText(txt).then(function () { toast('اتنسخت — ابعتها بنفسك'); }, function () { toast('مقدرتش أنسخ، اختار النص بصباعك'); });
      } catch (e) { toast('مقدرتش أنسخ، اختار النص بصباعك'); }
    };
    out.push(h('p', { class: 'note' }, 'كل الرسايل دي بتتنسخ بس. مفيش أي رسالة بتتبعت لوحدها.'));
    out.push(h('div', {}, all.map(function (m) {
      return h('div', { class: 'row' }, h('b', { style: 'font-weight:400' }, m), btn('انسخ', function () { copy(m); }));
    })));
    var inp = h('input', { type: 'text', placeholder: 'اكتب رسالة بكلامك' });
    var add = function () {
      var v = inp.value.trim(); if (!v) return;
      var x = db(); x.msgs.push(v); save(x); rerender();
    };
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    out.push(card('ضيف رسالة من عندك', h('label', { class: 'f' }, 'الرسالة', inp), btn('ضيف', add, true)));
    return out;
  }

  // ---------- ٧) مفاجآت ----------
  function tabSur() {
    var d = db(), out = [];
    var nm = h('input', { type: 'text', placeholder: 'اسم المفاجأة (مثلًا: عشاء على السطح)' });
    var dt = h('input', { type: 'date' });
    var st = h('textarea', { rows: '3', placeholder: 'خطوة في كل سطر' });
    var add = function () {
      var n = nm.value.trim(); if (!n) { toast('اكتب اسم المفاجأة'); return; }
      var steps = st.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean).map(function (s) { return { t: s, done: false }; });
      var x = db(); x.sur.push({ id: 's' + Date.now(), t: n, d: dt.value, steps: steps }); save(x); rerender();
    };
    out.push(card('مفاجأة جديدة', h('label', { class: 'f' }, 'الاسم', nm), h('label', { class: 'f' }, 'اليوم', dt), h('label', { class: 'f' }, 'الخطوات', st), btn('ضيف', add, true)));
    if (!d.sur.length) out.push(empty('مفيش مفاجآت مخططة.'));
    d.sur.forEach(function (s) {
      var left = s.d ? diff(todayISO(), s.d) : null;
      var doneN = s.steps.filter(function (x) { return x.done; }).length;
      out.push(card(s.t,
        h('p', { class: 'note' }, (s.d ? 'اليوم: ' + s.d : 'من غير تاريخ') + ' · الخطوات: ' + num(doneN) + ' من ' + num(s.steps.length)),
        left != null && left >= 0 && left <= 7 ? h('div', { class: 'callout' }, h('p', { class: 'note', style: 'color:var(--ink);margin:2px 0' }, left === 0 ? 'المفاجأة النهاردة.' : 'فاضل ' + num(left) + ' يوم.')) : null,
        s.steps.length ? h('div', {}, s.steps.map(function (x, i) {
          return check(x.t, x.done, function (on) { var z = db(); z.sur.forEach(function (y) { if (y.id === s.id) y.steps[i].done = on; }); save(z); rerender(); });
        })) : null,
        h('div', { class: 'lc-row' }, btn('امسح', function () { var z = db(); z.sur = z.sur.filter(function (y) { return y.id !== s.id; }); save(z); rerender(); }))));
    });
    return out;
  }

  function tabBody() {
    if (cur === 0) return tabDates();
    if (cur === 1) return tabLoves();
    if (cur === 2) return tabTouch();
    if (cur === 3) return tabOut();
    if (cur === 4) return tabGifts();
    if (cur === 5) return tabMsgs();
    return tabSur();
  }

  function build() {
    var tabs = h('div', { class: 'subtabs', style: 'flex-wrap:nowrap;overflow-x:auto;padding:2px 0 6px;white-space:nowrap' });
    body = h('div', {});
    function drawTabs() {
      tabs.replaceChildren.apply(tabs, TABS.map(function (t, i) {
        return h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(i === cur), onclick: function () { if (i === cur) return; cur = i; drawTabs(); rerender(); } }, t);
      }));
    }
    drawTabs();
    rerender();
    return sec('wife', 'زوجتي', 'كل حاجة عنها في مكان واحد — على جهازك بس', tabs, body);
  }

  function install() {
    if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined' || !MODULES.family) return false;
    if (BUILTIN.wife) return true;
    BUILTIN.wife = build;
    try { TITLES.wife = 'زوجتي'; } catch (e) {}
    if (MODULES.family.secs.indexOf('wife') < 0) MODULES.family.secs.splice(2, 0, 'wife');
    return true;
  }
  function boot() { install(); setTimeout(install, 0); setTimeout(install, 300); setTimeout(install, 1200); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
