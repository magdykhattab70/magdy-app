// بحث في كل حاجة — بحث واحد بيلف على المهام والملاحظات وخطة المحتوى والتقويم وكتب المكتبة
(function () {
  var q = '';
  var LIMIT = 8;

  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function norm(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }
  function ls(key, dflt) {
    try { var v = JSON.parse(localStorage.getItem(key) || 'null'); return v == null ? dflt : v; } catch (e) { return dflt; }
  }
  function txt() {
    var out = [];
    for (var i = 0; i < arguments.length; i++) { var a = arguments[i]; if (a != null) out.push(String(a)); }
    return out.join(' ');
  }

  function jumpTo(mod, secId) {
    try {
      if (typeof openApp !== 'function' || !MODULES[mod]) return;
      openApp(mod);
      var idx = (MODULES[mod].secs || []).indexOf(secId);
      if (idx <= 0) return;
      var tabs = [].slice.call(document.querySelectorAll('#appview .subtabs button'));
      if (tabs[idx]) tabs[idx].click();
    } catch (e) {}
  }
  function openBookRow(title) {
    try {
      if (typeof openApp === 'function') openApp('reading');
      var tries = 0, tabbed = 0;
      (function look() {
        tries++;
        var cards = [].slice.call(document.querySelectorAll('#reading .goal'));
        for (var i = 0; i < cards.length; i++) {
          var b = cards[i].querySelector('b');
          if (b && b.textContent.trim() === title) {
            var btns = [].slice.call(cards[i].querySelectorAll('button')).filter(function (x) { return x.textContent.indexOf('اقرا') >= 0; });
            if (btns.length) { btns[0].click(); return; }
          }
        }
        if (!cards.length && tabbed < 3) {
          var tabs = [].slice.call(document.querySelectorAll('#appview .subtabs button'));
          var rt = tabs.filter(function (x) { return x.textContent.trim() === 'القراءة'; })[0];
          if (rt) { tabbed++; rt.click(); }
        }
        if (tries < 16) setTimeout(look, 180);
      })();
    } catch (e) {}
  }

  function sources() {
    var out = [];
    var tasks = ls('mk.tasks2', []);
    if (Array.isArray(tasks)) tasks.forEach(function (t) {
      if (!t || !t.t) return;
      out.push({ type: 'مهمة', text: t.t, meta: (t.done ? 'خلصت' : 'مفتوحة') + (t.due ? ' · ' + t.due : ''), mod: 'tasks', sec: 'matrix' });
    });
    var notes = ls('mk.notes2', []);
    if (Array.isArray(notes)) notes.forEach(function (n) {
      if (!n) return;
      var body = txt(n.t, n.body, n.text);
      if (!body.trim()) return;
      out.push({ type: 'ملاحظة', text: (n.t || n.body || '').slice(0, 90), meta: (n.t && n.body ? 'فيها تفاصيل' : ''), mod: 'notes', sec: 'notes', extra: body });
    });
    var plan = ls('mk.planner2', []);
    if (Array.isArray(plan)) plan.forEach(function (p) {
      if (!p || !p.t) return;
      out.push({ type: 'محتوى', text: p.t, meta: (p.plat || '') + (p.date ? ' · ' + p.date : ''), mod: 'planner', sec: 'myplan' });
    });
    var evs = ls('mk.events', {});
    if (evs && typeof evs === 'object') Object.keys(evs).forEach(function (k) {
      (evs[k] || []).forEach(function (ev) {
        if (!ev || !ev.t) return;
        out.push({ type: 'موعد', text: ev.t, meta: k + (ev.time ? ' · ' + ev.time : ''), mod: 'calendar', sec: 'calendar' });
      });
    });
    var lib = [];
    try { lib = (typeof LIBRARY !== 'undefined' && Array.isArray(LIBRARY)) ? LIBRARY : []; } catch (e) { lib = []; }
    lib.forEach(function (b) {
      out.push({ type: 'كتاب', text: b.t, meta: b.a + ' · ' + b.c, book: b.t });
    });
    return out;
  }

  function rerender() {
    try {
      var app = document.getElementById('appview');
      if (app) { var b = app.querySelector('.appbody'); if (b && BUILTIN.gsearch) b.replaceChildren(BUILTIN.gsearch()); }
    } catch (e) {}
  }

  function build() {
    var all = sources();
    var inp = h('input', { type: 'text', class: 'tkin', value: q, placeholder: 'اكتب كلمة: مهمة، ملاحظة، موعد، كتاب', 'aria-label': 'بحث في كل حاجة' });
    var box = h('div', {});
    var TYPES = [{ t: 'مهمة', l: 'مهام' }, { t: 'ملاحظة', l: 'ملاحظات' }, { t: 'محتوى', l: 'محتوى' }, { t: 'كتاب', l: 'كتب' }];
    var tiles = {};

    function tile(spec) {
      var b = h('b', {}, '٠');
      tiles[spec.t] = b;
      return h('div', { class: 'stat' }, h('small', {}, spec.l), b);
    }
    function hitsNow() {
      var nq = norm(q);
      if (nq.length < 2) return null;
      var words = nq.split(' ').filter(Boolean);
      return all.filter(function (x) {
        var hay = norm(txt(x.text, x.meta, x.extra));
        for (var i = 0; i < words.length; i++) { if (hay.indexOf(words[i]) < 0) return false; }
        return true;
      });
    }
    function render(hits) {
      if (!hits) return [h('p', { class: 'note' }, 'اكتب حرفين على الأقل، والبحث بيلف على المهام والملاحظات وخطة المحتوى والمواعيد وكتب المكتبة.')];
      if (!hits.length) return [h('p', { class: 'note' }, 'مفيش حاجة بالكلمة دي. جرّب كلمة أقصر أو من غير «ال».')];
      var byType = {};
      hits.forEach(function (x) { byType[x.type] = (byType[x.type] || 0) + 1; });
      var chips = h('div', { class: 'tkfilter' }, Object.keys(byType).map(function (t) {
        return h('span', { class: 'tkflag' }, t + ' ' + num(byType[t]));
      }));
      var rows = hits.slice(0, 40).map(function (x) {
        return h('div', { class: 'goal' },
          h('div', { class: 'goalhead' }, h('b', {}, x.text), h('span', { class: 'tkflag' }, x.type)),
          x.meta ? h('p', { class: 'note' }, x.meta) : null,
          h('button', {
            type: 'button', class: 'btn main',
            onclick: function () { if (x.book) openBookRow(x.book); else jumpTo(x.mod, x.sec); }
          }, x.book ? 'افتح الكتاب' : 'روح للقسم'));
      });
      return [chips, h('p', { class: 'note' }, 'النتايج: ' + num(hits.length) + (hits.length > 40 ? ' (بوريك أول ٤٠)' : '')), h('div', {}, rows)];
    }
    function paintResults() {
      var hits = hitsNow();
      TYPES.forEach(function (spec) {
        var n = 0;
        if (hits) hits.forEach(function (x) { if (x.type === spec.t) n++; });
        else n = all.filter(function (x) { return x.type === spec.t; }).length;
        if (tiles[spec.t]) tiles[spec.t].textContent = num(n);
      });
      box.replaceChildren.apply(box, render(hits));
    }
    var tileEls = TYPES.map(tile);
    inp.addEventListener('input', function () { q = inp.value; paintResults(); });
    paintResults();

    return sec('gsearch', 'بحث في كل حاجة', 'كلمة واحدة تدور في التطبيق كله',
      h('label', { class: 'f' }, 'الكلمة'), inp,
      h('div', { class: 'tkgrid' }, tileEls),
      h('p', { class: 'note' }, 'الأرقام فوق دي نتايج البحث بالنوع؛ من غير بحث بتبيّن اللي عندك في التطبيق.'),
      box,
      h('p', { class: 'note' }, 'البحث بيشتغل على الجهاز من غير نت، وبيتجاهل فروق الهمزة والتاء المربوطة.'));
  }

  var installed = false;
  function install() {
    if (installed) return;
    try {
      if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return;
      BUILTIN.gsearch = build;
      try { TITLES.gsearch = 'بحث في كل حاجة'; } catch (e) {}
      var m = MODULES.tools;
      if (m && m.secs && m.secs.indexOf('gsearch') < 0) m.secs.unshift('gsearch');
      installed = true;
    } catch (e) {}
  }
  function boot() { install(); setTimeout(install, 0); setTimeout(install, 300); setTimeout(install, 1200); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
