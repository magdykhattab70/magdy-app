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


  var WX_KEY = 'mk.wx';
  var WX_TTL = 20 * 60 * 1000;
  var WX_NAMES = { 0: 'صافي', 1: 'صافي أغلب الوقت', 2: 'غايم شوية', 3: 'غايم', 45: 'شبورة', 48: 'شبورة', 51: 'رشة خفيفة', 53: 'رشة', 55: 'رشة تقيلة', 61: 'مطر خفيف', 63: 'مطر', 65: 'مطر غزير', 71: 'تلج خفيف', 73: 'تلج', 75: 'تلج تقيل', 80: 'زخات مطر', 81: 'زخات مطر', 82: 'زخات قوية', 95: 'رعد ومطر', 96: 'رعد ومطر', 99: 'رعد ومطر' };
  function wxName(code) { return WX_NAMES[code] || 'حالة الجو'; }
  function wxCached() {
    try { var c = JSON.parse(localStorage.getItem(WX_KEY) || 'null'); return (c && c.ts && (Date.now() - c.ts < WX_TTL)) ? c : null; } catch (e) { return null; }
  }
  function wxFetch() {
    try {
      var city = (typeof CITY !== 'undefined' && CITY) ? CITY : { lat: 30.7865, lon: 31.0004 };
      var u = 'https://api.open-meteo.com/v1/forecast?latitude=' + city.lat + '&longitude=' + city.lon +
        '&current=temperature_2m,weather_code&daily=precipitation_probability_max,temperature_2m_max,temperature_2m_min' +
        '&timezone=Africa%2FCairo&forecast_days=1';
      return fetch(u, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (j) {
          var d = {
            ts: Date.now(),
            t: j.current && j.current.temperature_2m,
            code: j.current && j.current.weather_code,
            rain: (j.daily && j.daily.precipitation_probability_max && j.daily.precipitation_probability_max[0]) || 0,
            hi: (j.daily && j.daily.temperature_2m_max && j.daily.temperature_2m_max[0]),
            lo: (j.daily && j.daily.temperature_2m_min && j.daily.temperature_2m_min[0])
          };
          try { localStorage.setItem(WX_KEY, JSON.stringify(d)); } catch (e) {}
          return d;
        });
    } catch (e) { return Promise.resolve(null); }
  }
  var wxData = wxCached();
  var wxPending = false;
  function wxStrip() {
    if (!wxData) return null;
    var t = Math.round(Number(wxData.t));
    var line = ((typeof CITY !== 'undefined' && CITY.name) ? CITY.name : 'الجو') + ' · ' + num(t) + '° · ' + wxName(wxData.code);
    var kids = [h('span', { class: 'tcwx-main' }, line)];
    if (wxData.hi != null && wxData.lo != null) kids.push(h('span', { class: 'tcwx-sub' }, 'من ' + num(Math.round(wxData.lo)) + '° لـ ' + num(Math.round(wxData.hi)) + '°'));
    if (Number(wxData.rain) >= 40) kids.push(h('span', { class: 'tcwx-rain' }, 'ممكن مطر النهاردة (' + num(Math.round(wxData.rain)) + '٪)'));
    return h('div', { class: 'tcwx' }, kids);
  }
  function wxStart() {
    if (wxPending || wxCached()) return;
    wxPending = true;
    wxFetch().then(function (d) { wxPending = false; if (d) { wxData = d; sync(); } }).catch(function () { wxPending = false; });
  }

  function content() {
    return [
      h('p', { class: 'label' }, 'النهاردة'),
      wxStrip(),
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

  function boot() { patchPaint(); ensure(); wxStart(); setTimeout(ensure, 400); setTimeout(ensure, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
