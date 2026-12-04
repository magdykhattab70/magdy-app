// توحيد شاشات الدين/الفلوس/الصحة (v91): الأقسام الجديدة كانت بتتضاف لتطبيقات الرئيسية بس (MODULES)
// والشريط السفلي والمزيد بيقروا من AREAS / MORE_GROUPS، فكانوا بيعرضوا نسخة قديمة. هنا بنزامنهم.
(function () {
  'use strict';
  function sync() {
    if (typeof AREAS !== 'object' || typeof MODULES !== 'object') return false;
    var changed = false;
    function setFaith() {
      var want = (MODULES.faith ? MODULES.faith.secs.slice() : []);
      if (want.indexOf('quran') < 0) { var i = want.indexOf('wird'); want.splice(i < 0 ? want.length : i + 1, 0, 'quran'); }
      if (MODULES.faith) MODULES.faith.secs = want.slice();
      if (JSON.stringify(AREAS.faith.secs) !== JSON.stringify(want)) { AREAS.faith.secs = want.slice(); changed = true; }
    }
    if (AREAS.faith) setFaith();
    ['money', 'health'].forEach(function (a) {
      if (!AREAS[a] || !MODULES[a]) return;
      MODULES[a].secs.forEach(function (id) { if (AREAS[a].secs.indexOf(id) < 0) { AREAS[a].secs.push(id); changed = true; } });
    });
    if (typeof MORE_GROUPS === 'object') {
      var map = { 'دين': 'faith', 'فلوس': 'money', 'صحة': 'health' };
      MORE_GROUPS.forEach(function (g) { var a = map[g.t]; if (!a || !AREAS[a]) return;
        AREAS[a].secs.forEach(function (id) { if (g.secs.indexOf(id) < 0) { g.secs.push(id); changed = true; } }); });
    }
    return changed;
  }
  function versionLine() {
    var g = document.getElementById('moregrid'); if (!g || document.getElementById('verline')) return;
    g.appendChild(h('p', { id: 'verline', class: 'note', style: 'text-align:center;margin:18px 0 6px;font-size:14px' }, 'نسختك: ' + 'v' + (window.__BUILD || '')));
  }
  function run() {
    var c = sync();
    if (c && typeof buildMore === 'function') { try { buildMore(); } catch (e) {} }
    var v = document.getElementById('verline'); if (v) v.remove(); versionLine();
    try { if (typeof currentArea !== 'undefined' && typeof paint === 'function' && (currentArea === 'faith' || currentArea === 'health' || currentArea === 'money') && c) paint(); } catch (e) {}
  }
  [200, 700, 1500, 3000].forEach(function (t) { setTimeout(run, t); });
  window.addEventListener('load', function () { setTimeout(run, 100); });
})();
