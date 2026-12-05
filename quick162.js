// v162: بحث سريع في التطبيق + آخر الأقسام اللي اتفتحت + زر «فوق»
(function () {
  'use strict';
  if (typeof h !== 'function' || typeof showSection !== 'function') return;

  function hz(s) {
    return String(s == null ? '' : s)
      .replace(/[\u0617-\u061A\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/\s+/g, ' ').trim().toLowerCase();
  }

  var ALIAS = {
    money: ['فلوس', 'راتب', 'دخل', 'ميزانيه', 'حساب الشهر'],
    expenses: ['مصاريف', 'صرف', 'فواتير'],
    commit: ['التزامات', 'اقساط'],
    debts: ['ديون', 'سلف'],
    zakat: ['زكاه'],
    goal: ['هدف', 'الهدف'],
    goals: ['اهداف'],
    quran: ['قران', 'مصحف', 'ختمه'],
    khatma: ['ختمه', 'ورد القران'],
    am: ['اذكار الصباح', 'صباح'],
    pm: ['اذكار المساء', 'مساء'],
    full: ['اذكار كامله', 'اذكار'],
    duas: ['ادعيه', 'دعاء'],
    kid: ['البنت', 'طفله', 'بنتي'],
    kidgrow: ['نمو', 'قياسات'],
    kidgrowchart: ['رسم النمو', 'رسمه النمو'],
    kidfile: ['ملف البنت'],
    doses: ['تطعيم', 'تطعيمات'],
    wife: ['مراتي', 'الست'],
    meals: ['اكل', 'غدا', 'فطار', 'عشا'],
    lunch: ['غدا', 'فطار'],
    gym: ['جيم', 'تمرين', 'تمارين'],
    weight: ['وزن'],
    sleep: ['نوم', 'نومي'],
    salah: ['صلاه', 'مواقيت', 'مواعيد الصلاه'],
    wird: ['ورد'],
    library: ['كتب', 'مكتبه'],
    reading: ['قراءه', 'قرايه'],
    cinema: ['افلام', 'مسلسلات', 'فيلم'],
    games: ['ماتشات', 'كوره'],
    notes: ['ملاحظات', 'نوتس'],
    calc: ['حاسبه'],
    settings: ['اعدادات', 'ضبط'],
    backup: ['نسخه احتياطيه', 'باك اب']
  };

  function sectionIds() {
    var ids = [];
    try { if (typeof TITLES !== 'undefined') ids = Object.keys(TITLES); } catch (e) {}
    try {
      if (typeof SECTIONS !== 'undefined') SECTIONS.forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
    } catch (e) {}
    return ids.filter(function (id) { return typeof BUILTIN !== 'undefined' && typeof BUILTIN[id] === 'function'; });
  }

  var INDEX = null;
  function index() {
    if (INDEX) return INDEX;
    INDEX = sectionIds().map(function (id) {
      var t = '';
      try { t = titleOf(id); } catch (e) { t = (TITLES && TITLES[id]) || id; }
      var keys = [hz(t)].concat((ALIAS[id] || []).map(hz));
      return { id: id, t: t, k: keys.join(' ') };
    });
    return INDEX;
  }

  var RECENT_KEY = 'mk.recent162';
  function recents() {
    try { var a = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function pushRecent(id) {
    try {
      if (!id || typeof BUILTIN === 'undefined' || typeof BUILTIN[id] !== 'function') return;
      var a = recents().filter(function (x) { return x !== id; });
      a.unshift(id);
      localStorage.setItem(RECENT_KEY, JSON.stringify(a.slice(0, 6)));
    } catch (e) {}
  }

  var box, input, results, chipWrap, topBtn;

  function areaName(id) {
    try {
      var a = areaOf(id);
      if (a && AREAS[a]) return AREAS[a].t;
    } catch (e) {}
    return '';
  }

  function open(id) {
    try { showSection(id); } catch (e) {}
    if (input) input.value = '';
    if (results) { results.replaceChildren(); results.style.display = 'none'; }
    drawRecent();
  }

  function drawResults(q) {
    if (!results) return;
    var qq = hz(q);
    if (!qq) { results.replaceChildren(); results.style.display = 'none'; return; }
    var words = qq.split(' ').filter(Boolean);
    var hits = index().filter(function (it) {
      return words.every(function (w) { return it.k.indexOf(w) >= 0; });
    }).sort(function (a, b) {
      var as = hz(a.t).indexOf(words[0]) === 0 ? 0 : 1, bs = hz(b.t).indexOf(words[0]) === 0 ? 0 : 1;
      return as - bs || a.t.length - b.t.length;
    }).slice(0, 8);
    if (!hits.length) {
      results.replaceChildren(h('p', { class: 'note', style: 'margin:6px 2px' }, 'مفيش قسم بالاسم ده. جرّب كلمة تانية زي «فلوس» أو «قرآن».'));
      results.style.display = '';
      return;
    }
    results.replaceChildren.apply(results, hits.map(function (it) {
      return h('button', { type: 'button', class: 'q162res', onclick: function () { open(it.id); } },
        h('span', {}, it.t),
        h('span', { class: 'q162ar' }, areaName(it.id)));
    }));
    results.style.display = '';
  }

  function drawRecent() {
    if (!chipWrap) return;
    var ids = recents().filter(function (id) { return typeof BUILTIN !== 'undefined' && typeof BUILTIN[id] === 'function'; });
    if (!ids.length) { chipWrap.replaceChildren(); chipWrap.style.display = 'none'; return; }
    var kids = [h('span', { class: 'q162lbl' }, 'آخر ما فتحت')];
    ids.forEach(function (id) {
      var t = '';
      try { t = titleOf(id); } catch (e) { t = id; }
      kids.push(h('button', { type: 'button', class: 'q162chip', onclick: function () { open(id); } }, t));
    });
    chipWrap.replaceChildren.apply(chipWrap, kids);
    chipWrap.style.display = '';
  }

  function style() {
    if (document.getElementById('q162css')) return;
    var s = document.createElement('style');
    s.id = 'q162css';
    s.textContent = [
      '.q162{margin:0 0 12px}',
      'body:not([data-area="home"]) #q162bar{display:none !important}',
      '.q162 .q162in{width:100%;box-sizing:border-box;padding:11px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:inherit;font:inherit;font-size:15px}',
      '.q162 .q162in::placeholder{color:rgba(255,255,255,.45)}',
      '.q162 .q162reswrap{margin-top:8px;display:flex;flex-direction:column;gap:6px}',
      '.q162 .q162res{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;text-align:right;padding:11px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.10);background:rgba(255,255,255,.04);color:inherit;font:inherit;font-size:15px}',
      '.q162 .q162res:active{background:rgba(255,255,255,.10)}',
      '.q162 .q162ar{font-size:12px;opacity:.55}',
      '.q162 .q162chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;align-items:center}',
      '.q162 .q162lbl{font-size:12px;opacity:.55}',
      '.q162 .q162chip{padding:6px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:13px}',
      '#q162top{position:fixed;inset-inline-start:12px;bottom:96px;z-index:40;width:42px;height:42px;border-radius:50%;display:none;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.16);background:rgba(20,20,24,.82);color:#fff;backdrop-filter:blur(6px)}',
      '#q162top.on{display:flex}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function mount() {
    style();
    var main = document.querySelector('main');
    var menu = document.getElementById('menu');
    if (!main || !menu || document.getElementById('q162bar')) return;
    input = h('input', { type: 'search', class: 'q162in', placeholder: 'دوّر على أي قسم في التطبيق', 'aria-label': 'بحث في أقسام التطبيق', oninput: function () { drawResults(input.value); } });
    results = h('div', { class: 'q162reswrap', style: 'display:none' });
    chipWrap = h('div', { class: 'q162chips', style: 'display:none' });
    box = h('div', { class: 'q162', id: 'q162bar' }, input, results, chipWrap);
    main.insertBefore(box, menu);
    drawRecent();
    topBtn = h('button', { type: 'button', id: 'q162top', 'aria-label': 'فوق', onclick: function () { window.scrollTo({ top: 0, behavior: 'smooth' }); } }, '↑');
    document.body.appendChild(topBtn);
    window.addEventListener('scroll', function () {
      if (!topBtn) return;
      topBtn.classList.toggle('on', window.scrollY > 700);
    }, { passive: true });
  }

  // تسجيل آخر الأقسام: بنتابع العنوان (#اسم القسم) اللي بيتغير مع كل فتح
  if (!window.__q162watch) {
    var lastHash = '';
    setInterval(function () {
      try {
        var hsh = String(location.hash || '').replace(/^#/, '');
        if (hsh === lastHash) return;
        lastHash = hsh;
        if (!hsh || typeof BUILTIN === 'undefined' || typeof BUILTIN[hsh] !== 'function') return;
        pushRecent(hsh);
        drawRecent();
      } catch (e) {}
    }, 700);
    window.__q162watch = true;
  }

  function boot() { try { mount(); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
  try { window.__q162 = { index: function () { return index().length; }, recents: recents, has: function (id) { return typeof BUILTIN[id]; }, chips: function () { return document.querySelectorAll('.q162chip').length; } }; } catch (e) {}
})();
