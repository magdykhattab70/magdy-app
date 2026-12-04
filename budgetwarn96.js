// فكرة ١١ (v96): تنبيه لما مصروف أي خانة يوصل ٨٠٪ من ميزانيتها أو يعدّيها. بيظهر فوق شاشة «مصاريف اليوم».
(function () {
  'use strict';
  function warnings() {
    var out = [];
    try {
      var db = moneyDB(), cur = mKey(today()), m = db.months[cur] || {}, b = m.budgets || {};
      var items = (store.get('expenses', { items: [] }).items || []).filter(function (x) { return String(x.d).split('-').slice(0, 2).join('-') === today().split('-').slice(0, 2).join('-'); });
      var by = {}; items.forEach(function (x) { by[x.cat] = (by[x.cat] || 0) + x.amt; });
      EXP_CATS.forEach(function (c) {
        var bud = num(b[c] || '٠'), act = by[c] || 0;
        if (bud <= 0) return;
        var pct = Math.round(act / bud * 100);
        if (pct >= 100) out.push({ over: true, t: 'ميزانية «' + c + '» اتعدّت بـ ' + fmt(act - bud) + ' جنيه (' + fmt(act) + ' من ' + fmt(bud) + ').' });
        else if (pct >= 80) out.push({ over: false, t: 'ميزانية «' + c + '» وصلت ' + fmt(pct) + '٪: فاضل ' + fmt(bud - act) + ' جنيه من ' + fmt(bud) + '.' });
      });
    } catch (e) {}
    return out;
  }
  function install() {
    if (typeof BUILTIN !== 'object' || typeof moneyDB !== 'function' || !BUILTIN.expenses) return false;
    if (BUILTIN.expenses.__bw) return true;
    var orig = BUILTIN.expenses;
    BUILTIN.expenses = function () {
      var el = orig();
      var box = h('div', { class: 'budwarn' });
      var paint = function () {
        var w = warnings();
        box.replaceChildren.apply(box, w.map(function (x) {
          return h('div', { class: 'callout', style: 'margin:0 0 8px;border-inline-start:4px solid ' + (x.over ? '#c0504d' : '#d9a441') }, x.t);
        }));
      };
      paint();
      var head = el.querySelector('h2');
      el.insertBefore(box, head ? head.nextSibling : el.firstChild);
      el.addEventListener('click', function () { setTimeout(paint, 80); });
      return el;
    };
    BUILTIN.expenses.__bw = 1;
    return true;
  }
  var n = 0; (function t() { if (install() || ++n > 60) return; setTimeout(t, 100); })();
})();
