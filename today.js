// شاشة «النهاردة» — كارت واحد فوق الرئيسية بيجمع: الصلاة الجاية، المية، أهم مهمة، وورد القرآن (v80)
(function () {
  var ID = 'todaycard';

  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function ls(k, dflt) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? dflt : v; } catch (e) { return dflt; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function go(app) { try { if (typeof openApp === 'function') openApp(app); } catch (e) {} }

  function tile(caption, value, sub, app) {
    return h('button', { type: 'button', class: 'stat tctile', onclick: function () { go(app); } },
      h('small', {}, caption),
      h('b', {}, value),
      sub ? h('small', { class: 'tcsub' }, sub) : null);
  }

  function prayerTile() {
    try {
      if (typeof nextPrayer !== 'function') return tile('الصلاة الجاية', '—', '', 'faith');
      var np = nextPrayer(new Date());
      var name = (typeof PRAYER_NAMES !== 'undefined' && PRAYER_NAMES[np.key]) ? PRAYER_NAMES[np.key] : '';
      var clock = (typeof fmtClock === 'function') ? fmtClock(np.at) : '';
      var left = (typeof fmtLeft === 'function') ? fmtLeft(np.left) : '';
      return tile('الصلاة الجاية' + (np.tomorrow ? ' (بكرة)' : ''), name, left, 'faith');
    } catch (e) { return tile('الصلاة الجاية', '—', '', 'faith'); }
  }

  function waterTile() {
    var w = ls('mk.water', { date: '', cups: 0 });
    var cups = (w && w.date === todayKey()) ? (Number(w.cups) || 0) : 0;
    return tile('المية', num(cups) + ' من ' + num(8), cups >= 8 ? 'خلصت هدف النهاردة ✓' : 'فاضل ' + num(8 - cups), 'health');
  }

  function taskTile() {
    var all = ls('mk.tasks2', []);
    if (!Array.isArray(all)) all = [];
    var open = all.filter(function (t) { return t && !t.done && t.t; });
    var today = todayKey();
    var rank = function (p) { return p === 'high' ? 0 : p === 'low' ? 2 : 1; };
    var pick = open.filter(function (t) { return t.due === today; });
    if (!pick.length) pick = open.filter(function (t) { return t.p === 'high'; });
    if (!pick.length) pick = open;
    if (!pick.length) return tile('أهم مهمة النهاردة', 'مفيش مهمة', 'ضيف واحدة من تبويب المهام', 'tasks');
    pick.sort(function (a, b) { return rank(a.p) - rank(b.p); });
    var t = pick[0];
    var txt = String(t.t).trim();
    if (txt.length > 20) txt = txt.slice(0, 20) + '…';
    var late = t.due && t.due < today;
    return tile('أهم مهمة النهاردة', txt, (t.due === today ? 'مستحقة النهاردة' : late ? 'متأخرة' : (open.length > 1 ? 'وعندك ' + num(open.length - 1) + ' كمان' : '')), 'tasks');
  }

  function wirdTile() {
    var w = ls('mk.wird', { unit: 'page', total: '604', per: '5', done: 0, date: '' });
    var per = Number(w && w.per) || 5;
    var doneToday = (w && w.date === todayKey()) ? (Number(w.done) || 0) : 0;
    if (doneToday >= per) return tile('ورد القرآن', 'خلصته ✓', num(doneToday) + ' من ' + num(per), 'quran');
    return tile('ورد القرآن', num(per) + ' صفحة', 'لسه ما خلصش النهاردة', 'quran');
  }

  function content() {
    return [
      h('p', { class: 'label' }, 'النهاردة'),
      h('div', { class: 'tkgrid tcgrid' }, prayerTile(), waterTile(), taskTile(), wirdTile())
    ];
  }

  function buildCard() {
    var card = document.createElement('section');
    card.className = 'card';
    card.id = ID;
    card.dataset.area = 'home';
    card.append.apply(card, content());
    return card;
  }

  function sync() {
    var el = document.getElementById(ID);
    if (!el) return;
    try {
      var show = (typeof currentArea !== 'undefined' && currentArea === 'home') && !(typeof menuMode !== 'undefined' && menuMode);
      el.style.display = show ? '' : 'none';
    } catch (e) {}
    el.replaceChildren.apply(el, content());
  }

  function ensure() {
    try {
      if (!document.getElementById(ID)) {
        var main = document.querySelector('main');
        if (!main) return;
        var anchor = document.getElementById('homeapps') || document.getElementById('ach');
        main.insertBefore(buildCard(), anchor || main.firstChild);
      }
      sync();
    } catch (e) {}
  }

  function patchPaint() {
    try {
      var orig = window.paint;
      if (typeof orig !== 'function' || orig.__tcPatched) return;
      var wrapped = function () { var r = orig.apply(this, arguments); ensure(); return r; };
      wrapped.__tcPatched = true;
      window.paint = wrapped;
    } catch (e) {}
  }

  function boot() { patchPaint(); ensure(); setTimeout(ensure, 400); setTimeout(ensure, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
