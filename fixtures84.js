// ماتشات الدوري المصري — من TheSportsDB (مجاني ومن غير مفتاح شخصي)، بتتحفظ على الجهاز ٣٠ دقيقة وبتشتغل من غير نت.
(function () {
  'use strict';
  var KEY = 'mk.egfix';
  var TTL = 30 * 60 * 1000;
  var LEAGUE_ID = 4829; // Egyptian Premier League
  var NEXT_URL = 'https://www.thesportsdb.com/api/v1/json/123/eventsnextleague.php?id=' + LEAGUE_ID;
  var PAST_URL = 'https://www.thesportsdb.com/api/v1/json/123/eventspastleague.php?id=' + LEAGUE_ID;

  var AR_TEAMS = [
    ['Al Ahly', 'الأهلي'], ['Zamalek', 'الزمالك'], ['Pyramids', 'بيراميدز'], ['Al Masry', 'المصري'],
    ['Ismaily', 'الإسماعيلي'], ['Al Ittihad', 'الاتحاد السكندري'], ['Ittihad Alexandria', 'الاتحاد السكندري'],
    ['Ghazl El Mahalla', 'غزل المحلة'], ['Baladeyet El Mahalla', 'بلدية المحلة'], ['Petrojet', 'بتروجت'],
    ['Tala\'ea El Gaish', 'طلائع الجيش'], ['Wadi Degla', 'وادي دجلة'], ['Ceramica Cleopatra', 'سيراميكا كليوباترا'],
    ['National Bank', 'البنك الأهلي'], ['Enppi', 'إنبي'], ['Smouha', 'سموحة'], ['El Gouna', 'الجونة'],
    ['Pharco', 'فاركو'], ['Modern Future', 'مودرن فيوتشر'], ['Al Mokawloon', 'المقاولون العرب'],
    ['Olympic', 'الأولمبي'], ['Aswan', 'أسوان'], ['Dakhleya', 'الداخلية'], ['Zed', 'زد'],
    ['Haras El Hodood', 'حرس الحدود'], ['El Sekka El Hadid', 'السكة الحديد'], ['Proxy', 'بروكسي'],
    ['Kahraba', 'كهرباء الإسماعيلية'], ['Al Nasr', 'النصر'], ['Sporting', 'سبورتنج'], ['El Entag', 'الإنتاج الحربي'],
    ['Misr Lel Makkasa', 'مصر المقاصة'], ['Al Ragaa', 'الرجاء'], ['Nogoom', 'نجوم'], ['Aluminium', 'الألومنيوم'],
    ['Telephonat', 'التليفونات'], ['El Minya', 'المنيا'], ['Suez', 'السويس'], ['Gomhoria', 'الجمهورية']
    ,['Modern Sport', 'مودرن سبورت'], ['El Qanah', 'القناة'], ['Asyut Petroleum', 'بترول أسيوط']
    ,['Abou Qir', 'أبو قير للأسمدة'], ['El Geish', 'طلائع الجيش'], ['National Bank of Egypt', 'البنك الأهلي']
    ,['Baladeyet', 'بلدية المحلة']
  ];
  function arTeam(en) {
    var s = String(en || '');
    var best = null;
    AR_TEAMS.forEach(function (t) { if (s.toLowerCase().indexOf(t[0].toLowerCase()) >= 0 && (!best || t[0].length > best[0].length)) best = t; });
    return best ? best[1] : s;
  }
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }

  function whenOf(e) {
    var iso = e.strTimestamp ? e.strTimestamp + 'Z' : (e.dateEvent || '') + 'T' + (e.strTime || '00:00:00') + 'Z';
    var t = Date.parse(iso);
    if (!isFinite(t)) return { t: 0, txt: e.dateEvent || '' };
    var d = new Date(t);
    var day = new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Cairo' }).format(d);
    var hm = new Intl.DateTimeFormat('ar-EG', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Africa/Cairo' }).format(d);
    return { t: t, txt: day + ' · ' + hm };
  }

  function fixtureRow(e, past) {
    var w = whenOf(e);
    var home = arTeam(e.strHomeTeam), away = arTeam(e.strAwayTeam);
    var score = (past && e.intHomeScore != null && e.intHomeScore !== '') ? (e.intHomeScore + ' - ' + e.intAwayScore) : '';
    return h('div', { class: 'row', style: 'align-items:flex-start' },
      h('b', { style: 'min-width:0' }, home + ' × ' + away),
      h('span', { style: 'font-size:12px;color:var(--ink3)' }, w.txt + (e.strVenue ? ' · ' + e.strVenue : '')),
      score ? h('b', { style: 'color:var(--teal-d)' }, score) : h('span', {}, ''));
  }

  function pad2(n) { return String(n).padStart(2, '0'); }
  function dayStr(offset) {
    var d = new Date(Date.now() + offset * 86400000);
    return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
  }
  // لو المصدر رجّع ماتشات قليلة، بنلف على الأيام الجاية واحدة واحدة، وبنقف لو حصل خطأين ورا بعض
  function sweepDays(n) {
    var out = [], fails = 0;
    var chain = Promise.resolve();
    for (var i = 0; i < n; i++) {
      (function (ds) {
        chain = chain.then(function () {
          if (fails >= 2) return;
          return fetch('https://www.thesportsdb.com/api/v1/json/123/eventsday.php?d=' + ds + '&l=' + LEAGUE_ID, { cache: 'no-store' })
            .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
            .then(function (j) { fails = 0; if (j && j.events) out = out.concat(j.events); })
            .catch(function () { fails += 1; })
            .then(function () { return new Promise(function (res) { setTimeout(res, 250); }); });
        });
      })(dayStr(i));
    }
    return chain.then(function () { return out; });
  }

  function dedupe(list) {
    var seen = {}, out = [];
    list.forEach(function (e) {
      var k = e.idEvent || (e.strHomeTeam + '|' + e.strAwayTeam + '|' + (e.strTimestamp || e.dateEvent));
      if (seen[k]) return;
      seen[k] = 1; out.push(e);
    });
    out.sort(function (a, b) { return String(a.strTimestamp || a.dateEvent).localeCompare(String(b.strTimestamp || b.dateEvent)); });
    return out;
  }

  function build() {
    var box = h('div', {});
    var state = h('p', { class: 'note' }, 'بنجيب الماتشات...');
    var refresh = h('button', { type: 'button', class: 'btn' }, 'حدّث');

    function render(d, note) {
      var next = (d && d.next) || [], past = (d && d.past) || [];
      var parts = [];
      if (next.length) parts.push(h('p', { class: 'label' }, 'الجاي'), ...next.slice(0, 8).map(function (e) { return fixtureRow(e, false); }));
      else parts.push(h('p', { class: 'note' }, 'مفيش ماتشات جاية متسجلة في المصدر دلوقتي.'));
      if (past.length) parts.push(h('p', { class: 'label', style: 'margin-top:12px' }, 'آخر النتايج'), ...past.slice(0, 6).map(function (e) { return fixtureRow(e, true); }));
      box.replaceChildren(...parts);
      state.textContent = note || '';
      state.style.display = note ? '' : 'none';
    }

    function grab() {
      state.style.display = '';
      state.textContent = 'بنجيب الماتشات...';
      var jobs = [
        fetch(NEXT_URL, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }),
        fetch(PAST_URL, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      ];
      Promise.all(jobs).then(function (res) {
        var next = res[0].events || [], past = res[1].events || [];
        if (next.length >= 2) return { ts: Date.now(), next: dedupe(next), past: past };
        return sweepDays(8).then(function (extra) {
          return { ts: Date.now(), next: dedupe(next.concat(extra)), past: past };
        });
      }).then(function (d) {
        if (!d.next.length && !d.past.length) throw new Error('empty');
        save(d);
        render(d, '');
      }).catch(function () {
        var old = load();
        if (old && (old.next || old.past)) {
          var mins = Math.round((Date.now() - (old.ts || 0)) / 60000);
          render(old, 'مفيش نت دلوقتي — دي آخر نسخة محفوظة على الجهاز (قبل ' + new Intl.NumberFormat('ar-EG').format(mins) + ' دقيقة).');
        } else {
          box.replaceChildren();
          state.style.display = '';
          state.textContent = 'مش قادر يجيب ماتشات الدوري المصري دلوقتي، ومفيش نسخة محفوظة على الجهاز. جرّب تحديث لما النت يرجع.';
        }
      });
    }

    refresh.addEventListener('click', grab);
    var cached = load();
    if (cached && (cached.next || cached.past)) {
      render(cached, Date.now() - (cached.ts || 0) < TTL ? '' : 'البيانات المحفوظة بقالها شوية — بحدّثها.');
      if (Date.now() - (cached.ts || 0) >= TTL) grab();
    } else {
      grab();
    }

    return sec('egfixtures', 'ماتشات الدوري المصري', 'الجاي وآخر النتايج', box, state,
      h('div', { style: 'margin-top:10px' }, refresh),
      h('p', { class: 'note' }, 'المصدر TheSportsDB (مجاني). الجدول بيتحدث كل نص ساعة، وآخر نسخة بتفضل على جهازك لو النت قطع. المواعيد بتوقيت القاهرة.'));
  }

  function install() {
    if (typeof BUILTIN !== 'object' || typeof MODULES !== 'object') return false;
    BUILTIN.egfixtures = build;
    if (MODULES.games && MODULES.games.secs && MODULES.games.secs.indexOf('egfixtures') < 0) MODULES.games.secs.push('egfixtures');
    if (typeof TITLES === 'object' && !TITLES.egfixtures) TITLES.egfixtures = 'ماتشات الدوري المصري';
    return true;
  }
  if (!install()) { setTimeout(install, 300); setTimeout(install, 1200); }
  window.addEventListener('load', install);
})();
