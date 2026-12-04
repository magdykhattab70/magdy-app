// تحسين رسم الفلوس — الدائرة بقت دونت وفي نصها إجمالي الشهر، واللجند بيوضح النسبة (v82)
(function () {
  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function parseNum(s) { return Number(String(s == null ? '' : s).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[^\d.-]/g, '')) || 0; }
  function fmtAr(v) { try { return (typeof fmt === 'function') ? fmt(v) : num(v); } catch (e) { return num(v); } }
  function monthKey() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }
  function monthItems() {
    var v = {};
    try { v = JSON.parse(localStorage.getItem('mk.expenses') || '{}') || {}; } catch (e) { v = {}; }
    var mk = monthKey();
    return (v.items || []).filter(function (x) { return x && String(x.d || '').slice(0, 7) === mk; });
  }

  function enhance() {
    try {
      var pie = document.querySelector('.pie');
      if (!pie) return;
      if (pie.dataset.donut === '1' && pie.querySelector('.pietotal')) return;
      pie.dataset.donut = '1';
      pie.classList.add('donut');

      var items = monthItems();
      var total = items.reduce(function (a, x) { return a + (Number(x.amt) || 0); }, 0);
      var byCat = {};
      items.forEach(function (x) { byCat[x.cat] = (byCat[x.cat] || 0) + (Number(x.amt) || 0); });

      var center = document.createElement('span');
      center.className = 'pietotal';
      center.textContent = total ? fmtAr(total) : '';
      if (total) {
        var cap = document.createElement('small');
        cap.textContent = 'الشهر';
        center.append(cap);
      }
      pie.appendChild(center);

      var legend = document.querySelector('.legend');
      if (legend && total > 0) {
        Array.prototype.forEach.call(legend.children, function (row) {
          if (row.dataset.pct === '1') return;
          row.dataset.pct = '1';
          var txt = (row.textContent || '').trim();
          var name = null;
          Object.keys(byCat).forEach(function (k) { if (name === null && txt.indexOf(k) === 0) name = k; });
          if (name === null) return;
          var amt = byCat[name];
          if (amt == null) return;
          var pct = Math.round(amt / total * 100);
          var s = document.createElement('small');
          s.className = 'lgpct';
          s.textContent = num(pct) + '٪';
          row.appendChild(s);
        });
      }
    } catch (e) {}
  }

  function boot() {
    enhance();
    try {
      var mo = new MutationObserver(function () { enhance(); });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
    setTimeout(enhance, 400); setTimeout(enhance, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
