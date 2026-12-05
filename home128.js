// الرئيسية الجديدة: كروت مجسمة متراكبة + بانوهات حالة + أزرار الاستخدام اليومي.
// الفكرة: البحث فوق، ٣ بانوهات حالة، كارت المجموعة بعمق وطبقات، شريط مفضلة، شبكة أزرار يومية.
// كل حاجة بتتنفذ من نفس دوال التطبيق (showSection / showArea / openApp) — مفيش نسخة تانية للبيانات.
(function () {
  var GI = { home: 'home', money: 'money', faith: 'mosque', health: 'dumbbell', learn: 'openbook', family: 'family', media: 'film', football: 'ball', history: 'column', track: 'chart', tools: 'calc', play: 'games' };
  var ORDER = ['money', 'faith', 'health', 'family', 'learn', 'track', 'tools', 'media', 'football', 'history', 'home'];
  var DAILY = ['salah', 'water', 'expenses', 'baby', 'am', 'workout', 'calendar', 'calc'];
  var GS = [], cur = 0, deck = null, chipsEl = null, panelsEl = null, timer = null, lastSwipe = 0;

  function groups() {
    var out = [];
    ORDER.forEach(function (k) { if (AREAS[k]) out.push(mk(k)); });
    Object.keys(AREAS).forEach(function (k) { if (ORDER.indexOf(k) < 0) out.push(mk(k)); });
    return out;
  }
  function mk(k) { return { k: k, t: AREAS[k].t, ic: GI[k] || AREAS[k].icon || 'grid', secs: AREAS[k].secs }; }
  function totalSections() {
    var seen = {};
    Object.keys(AREAS).forEach(function (k) { AREAS[k].secs.forEach(function (id) { seen[id] = 1; }); });
    return Object.keys(seen).length;
  }

  function style() {
    var st = document.createElement('style');
    st.id = 'h5style';
    st.textContent = [
      '.hero .heroimg{height:172px !important}',
      '.h5{position:relative;margin:0 -12px 6px;padding:14px 14px 18px;border-radius:0 0 30px 30px;overflow:hidden;background:radial-gradient(120% 70% at 50% 0%,#173f42 0%,#0e1619 52%,#0a0f12 100%);box-shadow:0 24px 40px -28px rgba(10,20,20,.7)}',
      '.h5 *{box-sizing:border-box}',
      '.h5-halo{position:absolute;top:-120px;left:50%;transform:translateX(-50%);width:460px;height:300px;border-radius:50%;background:radial-gradient(closest-side,rgba(64,214,178,.32),rgba(64,214,178,0) 70%);pointer-events:none}',
      '.h5-search{position:relative;display:flex;align-items:center;gap:10px;width:100%;margin:0 0 12px;padding:13px 14px;border-radius:18px;border:1px solid rgba(255,255,255,.16);background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.03));color:#cfe4df;font:inherit;font-size:13.5px;text-align:right;box-shadow:0 18px 30px -18px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.22),inset 0 -2px 6px rgba(0,0,0,.5)}',
      '.h5-search svg{width:19px;height:19px;flex:none;color:#7ff0d2}',
      '.h5-search .ph{flex:1;color:#87a6a1}',
      '.h5-search .cnt{font-size:10.5px;font-weight:800;color:#0a1416;background:linear-gradient(180deg,#7ff0d2,#2fb69a);padding:3px 8px;border-radius:999px;box-shadow:0 6px 14px -6px rgba(47,182,154,.8)}',
      '.h5-panels{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
      '.h5-panel{position:relative;overflow:hidden;min-height:82px;border-radius:16px;padding:10px 9px 9px;text-align:right;font:inherit;color:#eef7f5;border:1px solid rgba(255,255,255,.11);background:linear-gradient(165deg,#2c444b 0%,#1a262c 60%,#141d22 100%);box-shadow:0 18px 26px -18px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.2),inset 0 -10px 18px rgba(0,0,0,.45)}',
      '.h5-panel:after{content:"";position:absolute;top:-45%;left:-25%;width:150%;height:80%;background:radial-gradient(closest-side,rgba(255,255,255,.13),transparent 70%);pointer-events:none}',
      '.h5-panel .lb{display:flex;align-items:center;gap:4px;font-size:10.5px;color:#9db8b3;white-space:nowrap}',
      '.h5-panel .lb svg{width:13px;height:13px;flex:none}',
      '.h5-panel b{display:block;margin-top:4px;font-size:13.5px;color:#f2fbf9;letter-spacing:.2px;white-space:nowrap}',
      '.h5-panel i{display:block;font-style:normal;font-size:10px;color:#9db8b3;margin-top:2px;white-space:nowrap}',
      '.h5-hint{display:flex;align-items:center;justify-content:space-between;margin:16px 2px 6px;font-size:11px;color:#8fb0aa}',
      '.h5-deck{position:relative;height:206px;perspective:1000px}',
      '.h5-card{position:absolute;top:0;left:2%;right:2%;height:196px;border-radius:22px}',
      '.h5-card.c1{transform-origin:50% 0;transform:translateY(-30px) scale(.89);opacity:.5}',
      '.h5-card.c2{transform-origin:50% 0;transform:translateY(-15px) scale(.945);opacity:.8}',
      '.h5-card.c3{transform:rotateX(3deg) rotateY(-5deg);animation:h5in .34s cubic-bezier(.2,.9,.3,1.1)}',
      '.h5-card.c1>*, .h5-card.c2>*{visibility:hidden}',
      '@keyframes h5in{from{opacity:.35;transform:rotateX(3deg) rotateY(-5deg) translateY(10px) scale(.97)}to{opacity:1;transform:rotateX(3deg) rotateY(-5deg) translateY(0) scale(1)}}',
      '.h5-face{height:100%;border-radius:22px;padding:13px;background:linear-gradient(160deg,#2b3f47 0%,#17242a 55%,#111a1f 100%);border:1px solid rgba(255,255,255,.1);box-shadow:0 30px 50px -26px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.2),inset 0 -14px 26px rgba(0,0,0,.55)}',
      '.h5-chead{display:flex;align-items:center;gap:9px;margin-bottom:10px}',
      '.h5-chead .ic{display:grid;place-items:center;width:34px;height:34px;border-radius:12px;flex:none;color:#0c1a18;background:linear-gradient(180deg,#8bf3d8,#33b99c);box-shadow:0 8px 16px -8px rgba(51,185,156,.9),inset 0 1px 0 rgba(255,255,255,.7)}',
      '.h5-chead .ic svg{width:19px;height:19px}',
      '.h5-chead b{display:block;font-size:14.5px;color:#f0faf8}',
      '.h5-chead i{display:block;font-style:normal;font-size:10px;color:#87a6a1}',
      '.h5-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}',
      '.h5-tile{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 3px 8px;border-radius:15px;font:inherit;color:#d9ebe7;border:1px solid rgba(255,255,255,.09);background:linear-gradient(180deg,#31474f,#1b2930);box-shadow:0 12px 18px -12px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.22),inset 0 -6px 12px rgba(0,0,0,.45)}',
      '.h5-tile:active{transform:translateY(1px)}',
      '.h5-tile svg{width:22px;height:22px;color:#7ff0d2}',
      '.h5-tile span{font-size:9.8px;line-height:1.25;text-align:center}',
      '.h5-more{display:block;width:100%;margin-top:9px;padding:8px;border-radius:13px;font:inherit;font-size:11.5px;font-weight:700;color:#0c1a18;border:0;background:linear-gradient(180deg,#7ff0d2,#2fb69a);box-shadow:0 10px 18px -12px rgba(47,182,154,.9),inset 0 1px 0 rgba(255,255,255,.6)}',
      '.h5-chips{display:flex;gap:8px;overflow-x:auto;padding:12px 2px 4px;-webkit-mask-image:linear-gradient(to left,#000 88%,rgba(0,0,0,.2));mask-image:linear-gradient(to left,#000 88%,rgba(0,0,0,.2))}',
      '.h5-chip{flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;font:inherit;font-size:11.5px;color:#cfe4df;border:1px solid rgba(255,255,255,.13);background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.02));box-shadow:inset 0 1px 0 rgba(255,255,255,.2)}',
      '.h5-chip svg{width:15px;height:15px;color:#7ff0d2}',
      '.h5-chip[aria-pressed=true]{color:#1b1305;border-color:transparent;background:linear-gradient(180deg,#ffd479,#c98f2a);box-shadow:0 8px 16px -8px rgba(255,190,80,.7),inset 0 1px 0 rgba(255,255,255,.7)}',
      '.h5-chip[aria-pressed=true] svg{color:#1b1305}',
      '.h5-chips{scrollbar-width:none}',
      '.h5-chips::-webkit-scrollbar{display:none;height:0}',
      '.h5-keys{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin-top:12px}',
      '.h5-key{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;padding:12px 3px 10px;border-radius:16px;font:inherit;color:#e2eaf0;border:1px solid rgba(255,255,255,.1);background:linear-gradient(180deg,#39434f,#1c222b);box-shadow:0 5px 0 #0c1015,0 18px 24px -16px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.26)}',
      '.h5-key:active{transform:translateY(3px);box-shadow:0 2px 0 #0c1015,0 10px 16px -14px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.26)}',
      '.h5-key svg{width:22px;height:22px;color:#a8d8cd}',
      '.h5-key span{font-size:10px;line-height:1.2;text-align:center}',
      '.h5-all{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:14px;padding:14px;border-radius:18px;font:inherit;font-size:13.5px;font-weight:800;color:#04110d;border:0;background:linear-gradient(180deg,#3ad0ad,#1d8f77);box-shadow:0 22px 34px -20px rgba(58,208,173,.9),inset 0 1px 0 rgba(255,255,255,.6),inset 0 -6px 14px rgba(0,0,0,.2)}',
      '.h5-all svg{width:19px;height:19px}',
      '@media (prefers-reduced-motion: reduce){.h5-card.c3{animation:none}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function searchRow() {
    return h('button', { type: 'button', class: 'h5-search', onclick: function () { openApp('tools'); } },
      svgIcon('search', 'h5si'),
      h('span', { class: 'ph' }, 'دوّر في كل حاجة… قسم، كتاب، ذكر، دوا'),
      h('span', { class: 'cnt' }, fmt(totalSections())));
  }

  function panels() {
    var box = h('div', { class: 'h5-panels' });
    var np = null;
    try { np = nextPrayer(new Date()); } catch (e) { np = null; }
    box.append(h('button', { type: 'button', class: 'h5-panel', onclick: function () { showSection('salah'); } },
      h('span', { class: 'lb' }, svgIcon('mosque', 'h5pi'), 'الصلاة'),
      h('b', {}, np ? fmtClock(np.at) : '—'),
      h('i', {}, np ? (PRAYER_NAMES[np.key] + (np.tomorrow ? ' بكرة' : '')) : '')));

    var cups = 0;
    try { var w = store.get('water', { date: '', cups: 0 }); cups = (w.date === today()) ? (w.cups || 0) : 0; } catch (e) {}
    box.append(h('button', { type: 'button', class: 'h5-panel', onclick: function () { showSection('water'); } },
      h('span', { class: 'lb' }, svgIcon('drop', 'h5pi'), 'المية'),
      h('b', {}, fmt(cups) + ' كوباية'),
      h('i', {}, cups ? 'النهاردة' : 'لسه مفيش')));

    var open = 0, late = 0;
    try {
      var all = JSON.parse(localStorage.getItem('mk.tasks2') || '[]');
      var td = today();
      all.forEach(function (t) { if (!t.done) { open++; if (t.due && t.due < td) late++; } });
    } catch (e) {}
    box.append(h('button', { type: 'button', class: 'h5-panel', onclick: function () { openApp('tasks'); } },
      h('span', { class: 'lb' }, svgIcon('check', 'h5pi'), 'المهام'),
      h('b', {}, fmt(open) + ' مفتوحة'),
      h('i', {}, late ? fmt(late) + ' متأخرة' : 'مفيش متأخر')));
    panelsEl = box;
    return box;
  }

  function deckCard(g, cls) {
    return h('div', { class: 'h5-card ' + cls },
      h('div', { class: 'h5-face' },
        h('div', { class: 'h5-chead' },
          h('span', { class: 'ic' }, svgIcon(g.ic, 'h5ci')),
          h('div', {}, h('b', {}, g.t), h('i', {}, fmt(g.secs.length) + ' قسم'))),
        h('div', { class: 'h5-tiles' }, g.secs.slice(0, 4).map(function (id) {
          return h('button', { type: 'button', class: 'h5-tile', onclick: function () { go(id); } },
            svgIcon(id, 'h5ti'), h('span', {}, titleOf(id)));
        })),
        h('button', { type: 'button', class: 'h5-more', onclick: function () { showArea(g.k); } },
          'كل أقسام المجموعة · ' + fmt(g.secs.length))));
  }

  function drawChips() {
    chipsEl.replaceChildren.apply(chipsEl, GS.map(function (g, i) {
      return h('button', { type: 'button', class: 'h5-chip', 'aria-pressed': String(i === cur), onclick: function () { cur = i; drawDeck(); } },
        svgIcon(g.ic, 'h5gi'), h('span', {}, g.t));
    }));
  }
  function drawDeck() {
    var n = GS.length;
    deck.replaceChildren(deckCard(GS[(cur + 2) % n], 'c1'), deckCard(GS[(cur + 1) % n], 'c2'), deckCard(GS[cur], 'c3'));
    drawChips();
    try { localStorage.setItem('h5.grp', GS[cur].k); } catch (e) {}
  }
  function swipe(dx) {
    if (Math.abs(dx) < 34) return;
    var now = Date.now();
    if (now - lastSwipe < 350) return;
    lastSwipe = now;
    cur = (cur + (dx < 0 ? 1 : GS.length - 1)) % GS.length;
    drawDeck();
  }

  function usage() { try { return JSON.parse(localStorage.getItem('h5.use') || '{}') || {}; } catch (e) { return {}; } }
  function bump(id) { try { var u = usage(); u[id] = (u[id] || 0) + 1; localStorage.setItem('h5.use', JSON.stringify(u)); } catch (e) {} }
  function go(id) { bump(id); showSection(id); }
  // الأزرار اليومية بتترتب حسب اللي بيتفتح أكتر، وبترجع لترتيبها الافتراضي لو مفيش استخدام.
  function keys() {
    var u = usage();
    var list = DAILY.slice().sort(function (a, b) { return (u[b] || 0) - (u[a] || 0); });
    return h('div', { class: 'h5-keys' }, list.map(function (id) {
      return h('button', { type: 'button', class: 'h5-key', onclick: function () { go(id); } },
        svgIcon(id, 'h5ki'), h('span', {}, titleOf(id)));
    }));
  }

  window.homeMenu = function () {
    style();
    GS = groups();
    try {
      var sg = localStorage.getItem('h5.grp');
      for (var i = 0; i < GS.length; i++) if (GS[i].k === sg) { cur = i; break; }
    } catch (e) {}
    var wrap = h('div', { class: 'h5', id: 'h5' });
    wrap.append(h('div', { class: 'h5-halo' }));
    wrap.append(searchRow());
    wrap.append(panels());
    wrap.append(h('div', { class: 'h5-hint' },
      h('span', {}, 'المجموعات · اسحب الكارت'),
      h('span', { class: 'h5-dots', id: 'h5dots' }, fmt(cur + 1) + ' / ' + fmt(GS.length))));
    deck = h('div', { class: 'h5-deck' });
    var sx = null;
    deck.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    deck.addEventListener('pointerup', function (e) { if (sx === null) return; var dx = e.clientX - sx; sx = null; swipe(dx); });
    deck.addEventListener('touchstart', function (e) { if (e.touches && e.touches[0]) sx = e.touches[0].clientX; }, { passive: true });
    deck.addEventListener('touchend', function (e) { if (sx === null || !e.changedTouches || !e.changedTouches[0]) return; var dx = e.changedTouches[0].clientX - sx; sx = null; swipe(dx); });
    wrap.append(deck);
    chipsEl = h('div', { class: 'h5-chips' });
    wrap.append(chipsEl);
    wrap.append(keys());
    wrap.append(h('button', { type: 'button', class: 'h5-all', onclick: function () { showArea('more'); } },
      svgIcon('grid', 'h5ai'), 'كل الأقسام · ' + fmt(totalSections()) + ' قسم في ' + fmt(GS.length) + ' مجموعات'));
    drawDeck();

    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      if (!panelsEl || !document.getElementById('h5')) return;
      var fresh = panels();
      panelsEl.replaceWith(fresh);
    }, 45000);
    return wrap;
  };

  // التركيب: بنحط الرئيسية الجديدة جوه #menu (اللي paint بتظهره/تخفيه)،
  // وبعدين نراقبه: unify93 بيفضّي #menu عن قصد، فبنرجّعها تاني.
  function fill() {
    var m = document.getElementById('menu');
    if (!m || m.querySelector('#h5')) return false;
    try { m.append(window.homeMenu()); return true; }
    catch (e) { console.error('home128', e); return false; }
  }
  function mount() {
    var main = document.querySelector('main');
    if (!main) return;
    var m = document.getElementById('menu');
    if (m && main.firstElementChild !== m) main.insertBefore(m, main.firstElementChild);
    var achEl = document.getElementById('ach');
    var apps = document.getElementById('homeapps');
    if (achEl && apps && achEl.nextElementSibling !== apps) achEl.after(apps);
    var pc = document.getElementById('prayercard');
    if (pc) pc.remove();
    fill();
    var host = document.getElementById('menu');
    if (host && !host.__h5watch) {
      host.__h5watch = 1;
      new MutationObserver(function () {
        if (!host.querySelector('#h5')) setTimeout(fill, 30);
      }).observe(host, { childList: true });
    }
  }
  window.__h5mount = mount;
  document.addEventListener('DOMContentLoaded', mount);
  window.addEventListener('load', mount);
  // شبكة أمان: لو التطبيق بنى الرئيسية بعدنا بأي ترتيب، بنحاول تاني لحد ما تظهر.
  var tries = 0;
  (function tick() {
    if (document.getElementById('h5')) return;
    if (document.getElementById('menu')) mount();
    if (document.getElementById('h5') || ++tries > 60) return;
    setTimeout(tick, 100);
  })();
})();
