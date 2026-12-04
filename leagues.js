// ترتيب الدوريات — جدول الترتيب من ESPN لكل دوري في قائمة LEAGUES، بيتحفظ على الجهاز ويتشتغل من غيره
(function () {
  var KEY = 'mk.leagues';
  var TTL = 30 * 60 * 1000;
  var cur = '';

  function num(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function leagues() { try { return (typeof LEAGUES !== 'undefined' && Array.isArray(LEAGUES)) ? LEAGUES : []; } catch (e) { return []; } }
  function labelOf(slug) { var L = leagues().filter(function (x) { return x[0] === slug; })[0]; return L ? L[1] : slug; }
  function teamName(en) { try { return (typeof teamLabel === 'function') ? teamLabel(en) : en; } catch (e) { return en; } }
  function urlOf(slug) { return 'https://site.api.espn.com/apis/v2/sports/soccer/' + slug + '/standings'; }

  function parseTable(d) {
    var rows = [];
    ((d && d.children) || []).forEach(function (ch) {
      var ents = (ch.standings && ch.standings.entries) || [];
      ents.forEach(function (e) {
        var s = {};
        (e.stats || []).forEach(function (x) { s[x.name] = x.value; });
        rows.push({
          rank: s.rank || (rows.length + 1),
          team: (e.team && (e.team.displayName || e.team.name)) || '',
          gp: s.gamesPlayed || 0, w: s.wins || 0, d: s.ties || 0, l: s.losses || 0,
          gf: s.pointsFor || 0, ga: s.pointsAgainst || 0, pts: s.points || 0
        });
      });
    });
    rows.sort(function (a, b) { return (a.rank || 99) - (b.rank || 99); });
    return rows;
  }

  function fetchTable(slug) {
    var all = load();
    var c = all[slug];
    if (c && c.rows && c.rows.length && (Date.now() - (c.ts || 0) < TTL)) {
      return Promise.resolve({ rows: c.rows, cached: true });
    }
    return fetch(urlOf(slug), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) {
        var rows = parseTable(d);
        if (!rows.length) { var e = new Error('empty'); e.empty = true; throw e; }
        all[slug] = { ts: Date.now(), rows: rows };
        save(all);
        return { rows: rows, cached: false };
      })
      .catch(function (err) {
        if (c && c.rows && c.rows.length) return { rows: c.rows, cached: true, stale: true };
        throw err;
      });
  }

  function rowEl(r, i) {
    var top = i < 4;
    return h('div', { class: 'lgtrow' + (top ? ' top' : '') },
      h('span', { class: 'lgtrank' }, num(r.rank)),
      h('span', { class: 'lgtteam' }, teamName(r.team)),
      h('span', {}, num(r.gp)),
      h('span', {}, num(r.w)),
      h('span', {}, num(r.d)),
      h('span', {}, num(r.l)),
      h('b', {}, num(r.pts)));
  }

  function build() {
    var list = leagues();
    if (!list.length) return sec('leagues', 'ترتيب الدوريات', 'جدول الترتيب', h('p', { class: 'note' }, 'قايمة الدوريات مش موجودة.'));

    if (!cur) {
      var saved = load();
      cur = saved.__last || 'eng.1';
      if (!list.some(function (x) { return x[0] === cur; })) cur = list[0][0];
    }

    var box = h('div', {});
    var chips = h('div', { class: 'tkfilter' }, list.map(function (L) {
      return h('button', {
        type: 'button', class: 'subtab', 'aria-pressed': String(L[0] === cur),
        onclick: function () { if (L[0] === cur) return; cur = L[0]; var s = load(); s.__last = cur; save(s); rerender(); }
      }, L[1]);
    }));

    function paintTable(res) {
      var head = h('div', { class: 'lgtrow head' },
        h('span', {}, '#'), h('span', {}, 'الفريق'),
        h('span', {}, 'لعب'), h('span', {}, 'ف'), h('span', {}, 'ت'), h('span', {}, 'خ'), h('span', {}, 'نقاط'));
      box.replaceChildren(
        h('div', { class: 'lgt' }, head, res.rows.map(rowEl)),
        h('p', { class: 'note' }, (res.stale ? 'النت جاي بنسخة محفوظة من آخر مرة. ' : '') + 'المصدر: ESPN (غير رسمي). الترتيب بيتحدث كل نص ساعة، وبيتحفظ على الجهاز عشان يفتح من غير نت.'));
    }

    box.replaceChildren(h('p', { class: 'note' }, 'بجيب ترتيب ' + labelOf(cur) + '...'));
    fetchTable(cur).then(paintTable).catch(function (err) {
        var msg = (err && err.empty)
        ? 'البطولة دي مفيش لها جدول ترتيب — يمكن تكون كأس بخروج المغلوب. تقدر تشوف مبارياتها من تبويب «الماتشات».'
        : 'مش عارف أجيب الترتيب دلوقتي' + (err && err.message ? ' (' + err.message + ')' : '') + '. جرّب تاني بعد شوية أو شوف النت.';
      box.replaceChildren(
        h('p', { class: 'note' }, msg),
        h('a', { class: 'btn main', href: 'https://www.espn.com/soccer/table/_/league/' + cur, target: '_blank', rel: 'noopener', style: 'display:inline-block;text-decoration:none' }, 'افتح الجدول على ESPN'));
    });

    return sec('leagues', 'ترتيب الدوريات', 'جدول الترتيب من ESPN، بيتحفظ على الجهاز',
      h('p', { class: 'label' }, 'الدوري'), chips, box);
  }

  function rerender() {
    try {
      var app = document.getElementById('appview');
      if (app) { var b = app.querySelector('.appbody'); if (b && BUILTIN.leagues) b.replaceChildren(BUILTIN.leagues()); }
    } catch (e) {}
  }

  var installed = false;
  function install() {
    if (installed) return;
    try {
      if (typeof BUILTIN === 'undefined' || typeof MODULES === 'undefined') return;
      BUILTIN.leagues = build;
      try { TITLES.leagues = 'ترتيب الدوريات'; } catch (e) {}
      var m = MODULES.games;
      if (m && m.secs && m.secs.indexOf('leagues') < 0) m.secs.unshift('leagues');
      installed = true;
    } catch (e) {}
  }
  function boot() { install(); setTimeout(install, 0); setTimeout(install, 300); setTimeout(install, 1200); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
