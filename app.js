'use strict';
const APP_V = 'v58';
// ---------- helpers ----------
const _rc = Element.prototype.replaceChildren;
Element.prototype.replaceChildren = function (...k) { _rc.apply(this, k.flat(Infinity).filter(x => x != null && x !== false)); };
const DIG = '٠١٢٣٤٥٦٧٨٩';
const num = s => { const t = String(s).replace(/[٠-٩]/g, d => String(DIG.indexOf(d))).replace(/[^0-9.]/g, ''); const n = parseFloat(t); return Number.isFinite(n) ? n : 0; };
const fmt = n => new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 }).format(Math.round(n));
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const dayIndex = () => Math.floor(Date.now() / 86400000);
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
  return e;
}
const link = (href, text) => h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, text);

// ---------- storage (localStorage, falls back to memory if the browser blocks it) ----------
const mem = {}; let storageOK = true;
try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); } catch (e) { storageOK = false; }
const PFX = 'mk.';
const store = {
  get(k, d) { try { const v = storageOK ? localStorage.getItem(PFX + k) : mem[k]; return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { const s = JSON.stringify(v); try { if (storageOK) localStorage.setItem(PFX + k, s); else mem[k] = s; } catch (e) { storageOK = false; mem[k] = s; } },
  all() { const o = {}; if (!storageOK) return o; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(PFX)) o[k.slice(PFX.length)] = JSON.parse(localStorage.getItem(k)); } return o; },
};

// ---------- achievement: every finished daily task = +1% (cap 100%) ----------
let achEl;
function ach() { return store.get('ach', { date: '', keys: [], total: 0 }); }
function credit(key, on) {
  let a = ach();
  if (a.date !== today()) a = { date: today(), keys: [], total: a.total };
  const has = a.keys.includes(key);
  if (on && !has) { a.keys.push(key); a.total += 1; }
  if (!on && has) { a.keys = a.keys.filter(k => k !== key); a.total = Math.max(0, a.total - 1); }
  store.set('ach', a); renderAch();
  const sc = store.get('score', { days: {} }); sc.days[today()] = a.keys.length; store.set('score', sc);
}
function renderAch() {
  const a = ach(); const p = Math.min(100, a.total); const todayN = a.date === today() ? a.keys.length : 0;
  if (typeof treeStrip !== 'undefined' && treeStrip) {
    const st = a.total < 20 ? 'بذرة' : a.total < 60 ? 'شتلة' : a.total < 150 ? 'نبتة' : a.total < 400 ? 'شجرة' : 'شجرة كبيرة';
    treeStrip.replaceChildren(svgIcon('tree', 'svgic'), h('span', { class: 'ts-t' }, 'شجرتك: ' + st + ' (' + fmt(a.total) + ' نقطة)'), h('span', { class: 'ts-bar' }, h('span', { style: 'width:' + Math.min(100, a.total / 4) + '%' })));
  }
  achEl.replaceChildren(
    h('p', { class: 'label' }, 'كل حاجة بتخلصها بتزود واحد في المية'),
    h('h2', {}, 'إنجازك'),
    h('p', { class: 'big' }, fmt(p) + '٪'),
    h('div', { class: 'bar', role: 'img', 'aria-label': 'الإنجاز ' + p + ' في المية' }, h('span', { style: 'width:' + p + '%' })),
    h('p', { class: 'note' }, 'النهاردة: ' + fmt(todayN) + ' مهمة. كل مهمة بتتحسب مرة في اليوم، ولو شلت العلامة النقطة بتتشال.'));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const b = achEl.querySelector('.big'); if (b) b.animate([{ transform: 'scale(1.22)', opacity: .3 }, { transform: 'scale(1)', opacity: 1 }], { duration: 550, easing: 'cubic-bezier(.2,.9,.3,1.15)' });
    const sp = achEl.querySelector('.bar > span'); if (sp) sp.animate([{ width: '0%' }, { width: sp.style.width }], { duration: 900, easing: 'cubic-bezier(.25,.8,.3,1)' });
  }
}

// ---------- widgets ----------
// Enter في خانة كتابة = نفس زرار الإضافة
function inpEnter(el, fn) { if (!el) return; el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); fn(); } }); }
function check(label, on, onClick) {
  const b = h('button', { type: 'button', class: 'check', 'aria-pressed': String(on), onclick: () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); b.querySelector('.box').textContent = v ? '✓' : ''; onClick(v); } },
    h('span', { class: 'box', 'aria-hidden': 'true' }, on ? '✓' : ''), h('span', { class: 't' }, label));
  return b;
}
function field(label, value, onInput, opts = {}) {
  const inp = h(opts.area ? 'textarea' : 'input', opts.area ? {} : { type: 'text', inputmode: opts.numeric ? 'decimal' : 'text' });
  inp.value = value; inp.addEventListener('input', () => onInput(inp.value));
  return h('label', { class: 'f' }, label, inp);
}
function stepper(label, value, min, max, onChange, fmtFn) {
  let v = value; const out = h('b', { class: 'stepval' });
  const draw = () => { out.textContent = (fmtFn || fmt)(v); };
  const go = d => { v = Math.max(min, Math.min(max, v + d)); draw(); onChange(v); };
  draw();
  return h('div', { class: 'f' }, label, h('div', { class: 'stepper' }, h('button', { type: 'button', class: 'btn', 'aria-label': 'زوّد', onclick: () => go(1) }, '＋'), out, h('button', { type: 'button', class: 'btn', 'aria-label': 'قلّل', onclick: () => go(-1) }, '－')));
}
function seg(options, value, onPick) {
  const wrap = h('div', { class: 'seg' });
  const draw = v => wrap.replaceChildren(...options.map(([val, lab]) => h('button', { type: 'button', 'aria-pressed': String(val === v), onclick: () => { draw(val); onPick(val); } }, lab)));
  draw(value); return wrap;
}
function sec(id, heading, label, ...kids) { return h('section', { class: 'card', id }, h('p', { class: 'label' }, label), h('h2', {}, heading), ...kids); }

// ---------- sections ----------
const BUILTIN = {};

// ----- money: ميزانية شهرية بالشهر الحالي + تاريخ الشهور -----
const MONTH_NAMES = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
function mKey(iso) { return iso.slice(0, 7); }
function ar(n) { return String(n).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]); }
function mName(k) { return ar(+k.split('-')[1]); }
function mLabel(k) { return mName(k) + ' / ' + ar(+k.split('-')[0]); }
function moneyDB() {
  const cur = mKey(today());
  let db = store.get('money3', null);
  if (!db) {
    const old = store.get('money2', null) || {};
    db = { months: {}, order: [] };
    db.months[cur] = {
      income: old.income || [], budgets: old.budgets || {},
      certs: old.certs || '٠', gold: old.gold || '٠', reserve: old.reserve || '٠', other: old.other || '٠', gam3eya: old.gam3eya || '٠',
    };
    db.order.push(cur);
    store.set('money3', db);
  }
  if (!db.months[cur]) {
    const lastKey = db.order[db.order.length - 1];
    const src = db.months[lastKey] || { income: [], budgets: {} };
    db.months[cur] = {
      income: (src.income || []).map(x => ({ t: x.t, a: x.a })),
      budgets: Object.assign({}, src.budgets || {}),
      certs: src.certs || '٠', gold: src.gold || '٠', reserve: src.reserve || '٠', other: src.other || '٠', gam3eya: src.gam3eya || '٠',
    };
    db.order.push(cur);
    store.set('money3', db);
  }
  return db;
}
BUILTIN.money = () => {
  const db = moneyDB();
  const cur = mKey(today());
  let view = cur;
  let panel = null;
  const wrap = h('div', {});
  const exp = store.get('expenses', { items: [] });
  const SAVINGS_CATS = ['جمعية', 'ادخار', 'دهب'];
  const m = () => db.months[view] || db.months[cur];
  const isCur = () => view === cur;
  const monthExp = () => exp.items.filter(x => (x.d || '').startsWith(view));
  const spentOf = () => monthExp().reduce((a, x) => a + x.amt, 0);
  const incomeTotal = () => (m().income || []).reduce((a, x) => a + num(x.a), 0);
  const budgetTotal = () => EXP_CATS.reduce((a, c) => a + num((m().budgets || {})[c] || '٠'), 0);

  const st = (l, x, note) => h('div', { class: 'stat' }, h('small', {}, l), h('b', {}, x), note ? h('small', { style: 'color:var(--teal-d)' }, note) : null);

  const draw = () => {
    const kids = [];
    // مفتاح الشهور
    const keys = db.order.slice().reverse().slice(0, 6);
    kids.push(h('div', { class: 'subtabs', style: 'margin:2px 0 8px' }, ...keys.map(k =>
      h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(k === view), onclick: () => { view = k; panel = null; draw(); window.scrollTo(0, 0); } }, h('span', {}, mLabel(k))))));
    if (!isCur()) kids.push(h('p', { class: 'note', style: 'margin:0 0 6px' }, 'ده شهر فات — بتشوف أرقامه زي ما كانت، والتعديل على شهر ' + mName(cur) + ' بس.'));

    // الملخص
    const inc = incomeTotal(), spent = spentOf(), bud = budgetTotal();
    const savSpend = monthExp().filter(x => !SAVINGS_CATS.includes(x.cat)).reduce((a, x) => a + x.amt, 0);
    const rate = inc > 0 ? Math.round((inc - savSpend) / inc * 100) : 0;
    kids.push(h('div', { class: 'grid' },
      st('دخل الشهر', fmt(inc)),
      st('مصروف فعلي', fmt(spent)),
      st('الباقي', fmt(inc - spent), inc - spent < 0 ? 'عدّيت الدخل' : ''),
      st('معدل الادخار (تقدير)', fmt(rate) + '٪')));
    kids.push(h('p', { class: 'note', style: 'margin:2px 0 8px' }, 'المصروف بيتجمع أوتوماتيك من "مصاريف اليوم". لسه متوزّع: ' + fmt(inc - bud) + ' جنيه.'));

    // أزرار الأقسام (واحد مفتوح بس)
    const toggle = (k, label) => h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(panel === k), onclick: () => { panel = panel === k ? null : k; draw(); } }, h('span', {}, label));
    kids.push(h('div', { class: 'subtabs', style: 'margin:0 0 8px' }, toggle('income', 'مصادر الدخل'), toggle('budget', 'ميزانية الخانات'), toggle('worth', 'صافي الثروة')));

    if (panel === 'income') {
      const box = h('div', {});
      const drawInc = () => box.replaceChildren(...(m().income || []).map((x, i) => h('div', { class: 'goal' },
        h('div', { class: 'goalhead' }, h('b', {}, x.t), isCur() ? h('button', { type: 'button', class: 'x', 'aria-label': 'مسح', onclick: () => { m().income.splice(i, 1); store.set('money3', db); draw(); } }, '✕') : null),
        isCur() ? field('المبلغ الشهري', x.a, t => { x.a = t; store.set('money3', db); draw(); }, { numeric: 1 })
          : h('p', { class: 'note' }, fmt(num(x.a)) + ' جنيه'))));
      if (!(m().income || []).length) box.replaceChildren(h('p', { class: 'note' }, 'مفيش مصادر دخل مسجلة للشهر ده.'));
      drawInc();
      kids.push(h('div', { class: 'era' }, 'مصادر الدخل'));
      kids.push(box);
      if (isCur()) {
        const t = h('input', { type: 'text', placeholder: 'مصدر الدخل (مثال: مرتب، شغل حر)' });
        const add = () => { const n = t.value.trim(); if (!n) return; m().income.push({ t: n, a: '٠' }); store.set('money3', db); t.value = ''; draw(); };
        inpEnter(t, add);
        kids.push(h('label', { class: 'f' }, 'إضافة مصدر', t), h('button', { type: 'button', class: 'btn main', onclick: add }, 'أضف'));
      }
    }

    if (panel === 'budget') {
      const byCat = {}; for (const x of monthExp()) byCat[x.cat] = (byCat[x.cat] || 0) + x.amt;
      const b = m().budgets || (m().budgets = {});
      kids.push(h('div', { class: 'era' }, 'ميزانية شهر ' + mName(view) + ' مقابل الفعلي'));
      kids.push(...EXP_CATS.map(c => {
        const bud = num(b[c] || '٠'), act = byCat[c] || 0, left = bud - act;
        const pct = bud > 0 ? Math.min(100, act / bud * 100) : (act > 0 ? 100 : 0);
        return h('div', { class: 'budrow' },
          h('div', { class: 'cnt', style: 'justify-content:space-between' }, h('b', {}, c), h('span', { class: 'note', style: 'margin:0' }, fmt(act) + (bud > 0 ? ' / ' + fmt(bud) : ''))),
          h('div', { class: 'bar' }, h('span', { style: 'width:' + pct + '%' + (left < 0 ? ';background:linear-gradient(90deg,#b35c5c,#c98989)' : '') })),
          left < 0 ? h('p', { class: 'note', style: 'color:#b35c5c' }, 'عدّيت الميزانية بـ ' + fmt(-left)) : null,
          isCur() ? field('ميزانية الشهر', b[c] || '', t => { b[c] = t; store.set('money3', db); draw(); }, { numeric: 1 }) : null);
      }));
    }

    if (panel === 'worth') {
      const parts = [['شهادات', 'certs'], ['دهب', 'gold'], ['كاش احتياطي', 'reserve'], ['أصول تانية', 'other']];
      const total = parts.reduce((a, [, k]) => a + num(m()[k]), 0);
      kids.push(h('div', { class: 'era' }, 'صافي الثروة (تقدير)'));
      kids.push(...parts.map(([l, k]) => isCur()
        ? field(l, m()[k], t => { m()[k] = t; store.set('money3', db); draw(); }, { numeric: 1 })
        : h('div', { class: 'row' }, h('span', {}, l), h('b', {}, fmt(num(m()[k]))))));
      kids.push(h('div', { class: 'row' }, h('b', {}, 'الإجمالي: ' + fmt(total) + ' جنيه')));
      kids.push(isCur() ? field('قسط الجمعية الشهري', m().gam3eya, t => { m().gam3eya = t; store.set('money3', db); draw(); }, { numeric: 1 })
        : h('div', { class: 'row' }, h('span', {}, 'قسط الجمعية'), h('b', {}, fmt(num(m().gam3eya)))));
    }

    kids.push(h('p', { class: 'note' }, 'كل شهر لوحده، والشهور اللي فاتت محفوظة هنا كتاريخ. أول ما يبدأ شهر جديد بيبدأ فاضي وبياخد مصادر الدخل وخانات الميزانية من الشهر اللي قبله. كل الأرقام تقديرات تعليمية على جهازك، مش توصية مالية.'));
    wrap.replaceChildren(...kids);
  };
  draw();
  return sec('money', 'ميزانية شهر ' + mName(cur), 'الفلوس', wrap,
    h('div', { class: 'callout' }, 'الشهر بيتغيّر لوحده: العنوان دايماً على شهر ' + mLabel(cur) + '، والشهور اللي فاتت بتتحفظ وبتتقري من الأزرار فوق.'));
};

// ----- 10-year goal: progress toward 20-25k EGP/month net (estimates clearly marked) -----
BUILTIN.goal = () => {
  const old = store.get('goal', {});
  const v = store.get('goal2', { capital: old.now || '٣٥٠٠٠٠', monthly: '٥٠٠٠', target: '٢٥٠٠٠', years: '١٠', ret: '٨' });
  const out = h('div', {});
  const draw = () => {
    const cap = num(v.capital), m = num(v.monthly), t = num(v.target), yrs = Math.max(1, Math.round(num(v.years))), r = num(v.ret) / 100;
    const rm = r / 12, n = yrs * 12;
    const fv = rm > 0 ? cap * Math.pow(1 + rm, n) + m * ((Math.pow(1 + rm, n) - 1) / rm) : cap + m * n;
    const passive = fv * 0.04 / 12;
    const pct = t > 0 ? Math.min(100, passive / t * 100) : 0;
    const needed = t * 12 / 0.04;
    const st = (l, x) => h('div', { class: 'stat' }, h('small', {}, l), h('b', {}, x));
    out.replaceChildren(
      h('div', { class: 'grid' },
        st('المتوقع بعد ' + fmt(yrs) + ' سنين', fmt(fv)),
        st('دخل شهري متوقع (تقدير)', fmt(passive)),
        st('الهدف الشهري', fmt(t)),
        st('رأس المال المطلوب (تقدير)', fmt(needed))),
      h('div', { class: 'bar' }, h('span', { style: 'width:' + pct + '%' })),
      h('p', { class: 'note' }, 'وصلت ' + fmt(pct) + '٪ من الهدف بالتقديرات الحالية. الفرض: عائد ' + fmt(num(v.ret)) + '٪ سنوي، وسحب آمن ٤٪ في السنة.'));
  };
  const set = k => x => { v[k] = x; store.set('goal2', v); draw(); };
  draw();
  return sec('goal', 'هدف العشر سنين', '٢٠ ل٢٥ ألف جنيه صافي في الشهر',
    h('div', { class: 'callout' }, 'الهدف: دخل يمشي لوحده ٢٠ ل٢٥ ألف جنيه في الشهر خلال ١٠ سنين. الأرقام تحت كلها قابلة للتعديل، وأي نتيجة هي تقدير تقريبي مش وعد ولا توصية مالية.'),
    out,
    field('رأس المال دلوقتي', v.capital, set('capital'), { numeric: 1 }),
    field('إيداع شهري ثابت', v.monthly, set('monthly'), { numeric: 1 }),
    field('الهدف الشهري', v.target, set('target'), { numeric: 1 }),
    field('عدد السنين', v.years, set('years'), { numeric: 1 }),
    field('العائد السنوي المتوقع ٪', v.ret, set('ret'), { numeric: 1 }));
};

function dailyChecklist(storeKey, items, creditPrefix) {
  const get = () => { const v = store.get(storeKey, { date: '', done: [] }); return v.date === today() ? v : { date: today(), done: [] }; };
  const cnt = h('p', {});
  const draw = () => { cnt.textContent = fmt(get().done.length) + ' من ' + fmt(items.length) + '. بتبدأ من الأول كل يوم.'; };
  draw();
  const list = items.map((t, i) => check(t, get().done.includes(i), on => { const v = get(); v.done = on ? [...v.done, i] : v.done.filter(x => x !== i); store.set(storeKey, v); credit(creditPrefix + i, on); draw(); }));
  return [cnt, ...list];
}
BUILTIN.back = () => {
  const v = store.get('pt', { date: '', reps: 0 });
  if (v.date !== today()) { v.date = today(); v.reps = 0; }
  const ex = STRETCHES[dayIndex() % STRETCHES.length];
  const out = h('b', { class: 'big', style: 'font-size:34px' });
  const draw = () => { out.textContent = fmt(v.reps) + ' \u200e/\u200e ' + fmt(30); };
  draw();
  return sec('back', 'تمارين الضهر النهاردة', '٥ دقايق قبل النوم',
    h('p', {}, 'تمرين النهاردة: ', h('b', {}, ex)),
    h('button', { type: 'button', class: 'tap wide', onclick: () => { v.reps = Math.min(99, v.reps + 1); credit('pt', v.reps >= 30); store.set('pt', v); draw(); } }, out),
    h('p', { class: 'note' }, 'اضغط على العدّاد مع كل عدّة. الهدف ٣٠ عدّة في اليوم (أو زي ما دكتورك قال)، وبيتصفّر كل يوم.'),
    ...dailyChecklist('back', STRETCHES, 'back'));
};

// ----- football fixtures (ESPN public scoreboard + TheSportsDB free key). No secret keys. -----
const dayKey = d => new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE }).format(d);
const hhmm = d => new Intl.DateTimeFormat('ar-EG', { timeZone: TIMEZONE, hour: 'numeric', minute: '2-digit', hour12: true }).format(d);
const ymd = d => d.toISOString().slice(0, 10);
const teamRank = name => TEAMS.findIndex(t => name.toLowerCase().includes(t[0].toLowerCase()));
const teamLabel = name => { const i = teamRank(name); return i >= 0 ? TEAMS[i][1] : name; };
async function loadDay(key) {
  const base = new Date(key + 'T00:00:00Z'), prev = new Date(base.getTime() - 86400000);
  const failed = [], list = [], jobs = [];
  for (const [slug, name, only] of LEAGUES) for (const d of [prev, base]) {
    jobs.push(fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/' + slug + '/scoreboard?dates=' + ymd(d).replace(/-/g, ''))
      .then(r => { if (!r.ok) throw 0; return r.json(); })
      .then(j => { for (const e of j.events || []) {
        const c = e.competitions && e.competitions[0]; if (!c) continue;
        const hm = c.competitors.find(x => x.homeAway === 'home'), aw = c.competitors.find(x => x.homeAway === 'away');
        const st = (c.status && c.status.type && c.status.type.state) || 'pre';
        const f = { t: Date.parse(e.date), home: hm.team.displayName, away: aw.team.displayName, league: name, state: st, score: st === 'pre' ? '' : (hm.score || 0) + ' - ' + (aw.score || 0) };
        if (only && teamRank(f.home) < 0 && teamRank(f.away) < 0) continue;
        list.push(f);
      } }).catch(() => { if (!failed.includes(name)) failed.push(name); }));
  }
  jobs.push(fetch('https://www.thesportsdb.com/api/v1/json/123/eventsday.php?d=' + key + '&l=4829').then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => {
    for (const e of j.events || []) {
      const st = !e.strStatus || e.strStatus === 'NS' ? 'pre' : (e.strStatus === 'FT' ? 'post' : 'in');
      list.push({ t: Date.parse(e.strTimestamp + 'Z'), home: e.strHomeTeam, away: e.strAwayTeam, league: 'الدوري المصري', state: st, score: e.intHomeScore == null ? '' : e.intHomeScore + ' - ' + e.intAwayScore });
    } }).catch(() => failed.push('الدوري المصري')));
  await Promise.all(jobs);
  const seen = new Set();
  const out = list.filter(f => dayKey(new Date(f.t)) === key).filter(f => { const k = f.t + f.home; if (seen.has(k)) return false; seen.add(k); return true; });
  for (const f of out) { const r = [teamRank(f.home), teamRank(f.away)].filter(x => x >= 0); f.rank = r.length ? Math.min(...r) : -1; }
  return { failed, list: out };
}
// ===== الجسم كامل: خطة أسبوعية بالمجموعات العضلية، تمارين بيت، ومتابعة يومية =====
const BODY_GROUPS = {
  chest: { t: 'صدر', icon: 'dumbbell', ex: [['ضغط عادي', '٣ × ١٠'], ['ضغط واسع', '٣ × ٨'], ['ضغط مائل (إيدك على كنبة)', '٣ × ١٠'], ['فتح بالدمبل أو ازازة مية', '٣ × ١٢']] },
  back: { t: 'ظهر', icon: 'spine', ex: [['سحب بمطاطة أو فوطة', '٣ × ١٢'], ['تجديف بالدمبل', '٣ × ١٠'], ['سوبرمان على الأرض', '٣ × ١٢'], ['عقلة (أو تعليق ٢٠ ثانية)', '٣ × ٥']] },
  legs: { t: 'رجل', icon: 'person', ex: [['سكوات', '٣ × ١٥'], ['لانجز', '٣ × ١٠ لكل رجل'], ['رفع الحوض (جسر)', '٣ × ١٥'], ['رفع السمانة', '٣ × ٢٠']] },
  shoulders: { t: 'كتف', icon: 'dumbbell', ex: [['ضغط كتف بالدمبل', '٣ × ١٠'], ['رفرفة جانبي', '٣ × ١٢'], ['رفرفة أمامي', '٣ × ١٢'], ['سحب الحبل للوش', '٣ × ١٢']] },
  arms: { t: 'ذراع', icon: 'dumbbell', ex: [['بايسبس بالدمبل', '٣ × ١٢'], ['ترايسبس خلف الراس', '٣ × ١٢'], ['ديب على الكرسي', '٣ × ١٠'], ['قبضة ضيقة (ضغط)', '٣ × ١٠']] },
  core: { t: 'بطن', icon: 'target', ex: [['بلانك', '٣ × ٣٠ ثانية'], ['كرانش', '٣ × ١٥'], ['رفع رجل', '٣ × ١٢'], ['ماونتن كلايمر', '٣ × ٢٠']] },
  cardio: { t: 'كارديو', icon: 'pulse', ex: [['مشي سريع', '٢٠ دقيقة'], ['نطة حبل أو نطة بالراحة', '٣ × ٦٠ ثانية'], ['درج سلم', '٥ أدوار']] },
};
// ترتيب الأسبوع: ٠ = الأحد
const BODY_PLAN = ['chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'cardio'];
const BODY_NAMES = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
// ===== العيادة: المرضى والمواعيد وملاحظات الكشف =====
function clinicData() {
  const v = store.get('clinic', { p: [], a: [], v: [] });
  if (!Array.isArray(v.p)) v.p = []; if (!Array.isArray(v.a)) v.a = []; if (!Array.isArray(v.v)) v.v = [];
  return v;
}
function clinicSave(v) { store.set('clinic', v); }
BUILTIN.clinic = () => {
  const wrap = h('div', {});
  let tab = 'today', openId = null;
  const apptRow = (D, a, redraw) => {
    const pt = D.p.find(x => x.id === a.pid);
    return h('div', { class: 'goal' },
      h('div', { class: 'goalhead' }, h('b', {}, (pt ? pt.name : 'مريض')), h('span', { class: 'note', style: 'margin:0' }, a.d + (a.t ? ' · ' + a.t : ''))),
      a.note ? h('p', { class: 'note' }, a.note) : null,
      h('div', { class: 'cnt', style: 'gap:6px' },
        h('button', { type: 'button', class: 'btn', style: 'padding:6px 10px', onclick: () => {
          D.v.push({ id: 'v' + Date.now(), pid: a.pid, d: a.d, note: a.note || '' });
          const i = D.a.indexOf(a); if (i >= 0) D.a.splice(i, 1);
          clinicSave(D); redraw();
        } }, 'خلص الكشف ✓'),
        h('button', { type: 'button', class: 'btn', style: 'padding:6px 10px', onclick: () => {
          const i = D.a.indexOf(a); if (i >= 0) D.a.splice(i, 1); clinicSave(D); redraw();
        } }, 'شيل')));
  };
  const patientCard = (D, id) => {
    const pt = D.p.find(x => x.id === id) || { name: 'مريض', phone: '' };
    const vs = D.v.filter(x => x.pid === id).sort((x, y) => (y.d || '').localeCompare(x.d || ''));
    const as = D.a.filter(x => x.pid === id).sort((x, y) => (x.d + x.t).localeCompare(y.d + y.t));
    const note = h('input', { type: 'text', placeholder: 'ملاحظة الكشف' });
    const date = h('input', { type: 'date', value: today() });
    const addV = () => {
      if (!note.value.trim()) return;
      D.v.push({ id: 'v' + Date.now(), pid: id, d: date.value || today(), note: note.value.trim() });
      clinicSave(D); note.value = ''; draw();
    };
    inpEnter(note, addV);
    return [
      h('div', { class: 'cnt' }, h('button', { type: 'button', class: 'btn', onclick: () => { openId = null; draw(); } }, 'رجوع')),
      h('div', { class: 'era' }, pt.name),
      h('p', { class: 'note' }, pt.phone || 'من غير تليفون'),
      h('div', { class: 'era' }, 'زيارة جديدة'),
      h('label', { class: 'f' }, 'التاريخ', date),
      h('label', { class: 'f' }, 'الملاحظة', note),
      h('button', { type: 'button', class: 'btn main', onclick: addV }, 'سجّل الزيارة'),
      h('div', { class: 'era' }, 'المواعيد · ' + fmt(as.length)),
      ...(as.length ? as.map(a => h('div', { class: 'row' }, h('b', {}, a.d + (a.t ? ' · ' + a.t : '')), h('span', {}, a.note || ''))) : [h('p', { class: 'note' }, 'مفيش مواعيد.')]),
      h('div', { class: 'era' }, 'الزيارات · ' + fmt(vs.length)),
      ...(vs.length ? vs.map(v => h('div', { class: 'goal' }, h('div', { class: 'goalhead' }, h('b', {}, v.d), h('span', { class: 'note', style: 'margin:0' }, 'زيارة')), h('p', { class: 'note' }, v.note || ''))) : [h('p', { class: 'note' }, 'مفيش زيارات.')]),
    ];
  };
  const draw = () => {
    const D = clinicData();
    const kids = [];
    kids.push(h('div', { class: 'subtabs', style: 'flex-wrap:nowrap;overflow-x:auto;padding:2px 0 6px;scrollbar-width:none;white-space:nowrap' },
      ...[['today', 'النهاردة'], ['appts', 'المواعيد'], ['pat', 'المرضى']].map(([k, l]) => h('button', {
        type: 'button', class: 'subtab', 'aria-pressed': String(tab === k && !openId),
        onclick: () => { tab = k; openId = null; draw(); },
      }, l))));
    if (openId) { kids.push(...patientCard(D, openId)); wrap.replaceChildren(...kids); return; }
    if (tab === 'today') {
      const d = today();
      const list = D.a.filter(a => a.d === d).sort((x, y) => (x.t || '').localeCompare(y.t || ''));
      kids.push(h('div', { class: 'era' }, 'مواعيد النهاردة · ' + fmt(list.length)));
      if (!list.length) kids.push(h('p', { class: 'note' }, 'مفيش مواعيد النهاردة. ضيف من تاب «المواعيد».'));
      for (const a of list) kids.push(apptRow(D, a, draw));
      kids.push(h('div', { class: 'era' }, 'آخر زيارات'));
      const vs = D.v.slice().sort((x, y) => (y.d || '').localeCompare(x.d || '')).slice(0, 5);
      if (!vs.length) kids.push(h('p', { class: 'note' }, 'لسه مفيش زيارات متسجلة.'));
      for (const v of vs) {
        const pt = D.p.find(x => x.id === v.pid);
        kids.push(h('div', { class: 'row' }, h('b', {}, (pt ? pt.name : 'مريض') + ' · ' + v.d), h('span', {}, (v.note || '').slice(0, 40))));
      }
    }
    if (tab === 'appts') {
      const d = today();
      const up = D.a.filter(a => a.d >= d).sort((x, y) => (x.d + x.t).localeCompare(y.d + y.t));
      const name = h('input', { type: 'text', placeholder: 'اسم المريض' });
      const date = h('input', { type: 'date', value: d });
      const time = h('input', { type: 'time', value: '18:00' });
      const note = h('input', { type: 'text', placeholder: 'ملاحظة (اختياري)' });
      const add = () => {
        const n = name.value.trim(); if (!n) return;
        let pt = D.p.find(x => x.name === n);
        if (!pt) { pt = { id: 'p' + Date.now(), name: n, phone: '' }; D.p.push(pt); }
        D.a.push({ id: 'a' + Date.now(), pid: pt.id, d: date.value || d, t: time.value || '', note: note.value.trim() });
        clinicSave(D); name.value = ''; note.value = ''; draw();
      };
      inpEnter(name, add); inpEnter(note, add);
      kids.push(h('div', { class: 'era' }, 'موعد جديد'),
        h('label', { class: 'f' }, 'المريض', name),
        h('label', { class: 'f' }, 'التاريخ', date),
        h('label', { class: 'f' }, 'الساعة', time),
        h('label', { class: 'f' }, 'ملاحظة', note),
        h('button', { type: 'button', class: 'btn main', onclick: add }, 'أضف الموعد'));
      kids.push(h('div', { class: 'era' }, 'المواعيد الجاية · ' + fmt(up.length)));
      if (!up.length) kids.push(h('p', { class: 'note' }, 'مفيش مواعيد جاية.'));
      for (const a of up) kids.push(apptRow(D, a, draw));
    }
    if (tab === 'pat') {
      const nIn = h('input', { type: 'text', placeholder: 'اسم المريض' });
      const phIn = h('input', { type: 'text', inputmode: 'tel', placeholder: 'التليفون (اختياري)' });
      const add = () => {
        const n = nIn.value.trim(); if (!n) return;
        D.p.push({ id: 'p' + Date.now(), name: n, phone: phIn.value.trim() });
        clinicSave(D); nIn.value = ''; phIn.value = ''; draw();
      };
      inpEnter(nIn, add); inpEnter(phIn, add);
      kids.push(h('div', { class: 'era' }, 'مريض جديد'),
        h('label', { class: 'f' }, 'الاسم', nIn), h('label', { class: 'f' }, 'التليفون', phIn),
        h('button', { type: 'button', class: 'btn main', onclick: add }, 'أضف المريض'));
      kids.push(h('div', { class: 'era' }, 'المرضى · ' + fmt(D.p.length)));
      if (!D.p.length) kids.push(h('p', { class: 'note' }, 'لسه مفيش مرضى مسجلين.'));
      for (const pt of D.p) {
        const vc = D.v.filter(x => x.pid === pt.id).length;
        kids.push(h('div', { class: 'goal' },
          h('div', { class: 'goalhead' }, h('b', {}, pt.name), h('span', { class: 'note', style: 'margin:0' }, fmt(vc) + ' زيارة')),
          h('p', { class: 'note' }, pt.phone || 'من غير تليفون'),
          h('div', { class: 'cnt', style: 'gap:6px' },
            h('button', { type: 'button', class: 'btn', style: 'padding:6px 10px', onclick: () => { openId = pt.id; draw(); } }, 'ملف المريض'),
            h('button', { type: 'button', class: 'btn', style: 'padding:6px 10px', onclick: () => {
              D.a.push({ id: 'a' + Date.now(), pid: pt.id, d: today(), t: '', note: 'كشف' }); clinicSave(D); tab = 'today'; draw();
            } }, 'موعد النهاردة'))));
      }
    }
    kids.push(h('p', { class: 'note' }, 'كل البيانات على جهازك بس. امسح نسخة احتياطية من الإعدادات لو عايز تنقلها.'));
    wrap.replaceChildren(...kids);
  };
  draw();
  return sec('clinic', 'العيادة', 'المرضى والمواعيد وملاحظات الكشف — كله على جهازك', wrap);
};
BUILTIN.body = () => {
  const log = store.get('body.log', {});
  const key = today();
  const day = new Date().getDay();
  const gid = BODY_PLAN[day];
  const G = BODY_GROUPS[gid];
  const done = log[key] || {};
  const box = h('div', {});
  const draw = () => {
    const ticked = G.ex.filter((_, i) => done[gid + ':' + i]).length;
    const pct = Math.round(ticked / G.ex.length * 100);
    box.replaceChildren(
      h('div', { class: 'goal' },
        h('div', { class: 'goalhead' }, h('b', { style: 'display:inline-flex;align-items:center;gap:6px' }, svgIcon(G.icon, 'appic'), G.t + ' النهاردة'), h('span', { class: 'note', style: 'margin:0' }, BODY_NAMES[day])),
        h('div', { class: 'bar' }, h('span', { style: 'width:' + pct + '%' })),
        h('p', { class: 'note' }, fmt(ticked) + ' من ' + fmt(G.ex.length) + ' (' + fmt(pct) + '٪)')),
      ...G.ex.map(([name, reps], i) => {
        const k = gid + ':' + i;
        const on = !!done[k];
        return h('div', { class: 'goal', style: 'display:flex;gap:10px;align-items:center' },
          h('button', { type: 'button', class: 'btn' + (on ? ' main' : ''), style: 'padding:6px 10px', onclick: () => {
            done[k] = !done[k]; log[key] = done; store.set('body.log', log); draw();
          } }, on ? '✓' : '○'),
          h('div', { style: 'min-width:0;flex:1' },
            h('b', {}, name),
            h('p', { class: 'note', style: 'margin:0' }, reps)));
      }),
      h('p', { class: 'note' }, 'التمارين كلها في البيت من غير جيم. لو عندك ألم في الضهر أو الركبة، وقّف وارجع لدكتور.'));
  };
  draw();
  const weekBox = h('div', {});
  const drawWeek = () => {
    weekBox.replaceChildren(...BODY_PLAN.map((g, i) => h('div', { class: 'row' + (i === day ? ' star' : '') },
      h('b', { style: 'display:inline-flex;align-items:center;gap:6px;flex:1;min-width:0' }, svgIcon(BODY_GROUPS[g].icon, 'appic'), BODY_NAMES[i] + ' · ' + BODY_GROUPS[g].t),
      h('span', {}, i === day ? 'النهاردة' : BODY_GROUPS[g].ex.length + ' تمارين'))));
  };
  drawWeek();
  return sec('body', 'الجسم كامل', 'خطة الأسبوع بالمجموعات العضلية، تمارين بيت، ومتابعة يومية', box,
    h('div', { class: 'era' }, 'خطة الأسبوع'), weekBox,
    h('p', { class: 'note' }, 'كل يوم مجموعة عضلية مختلفة. اللي مش لاحق عليه، امشي ٢٠ دقيقة بدل التمرين.'));
};
BUILTIN.games = () => {
  const out = h('div', {}); const cache = {}; let off = 0, onlyTop = false, comp = 'كل البطولات';
  const chipsBox = h('div', { class: 'subtabs', style: 'flex-wrap:nowrap;overflow-x:auto;padding:2px 0 6px;scrollbar-width:none;white-space:nowrap' });
  const row = (f, hideLeague) => h('div', { class: 'row' + (f.rank >= 0 ? ' star' : '') }, h('b', {}, (f.rank >= 0 ? '★ ' : '') + teamLabel(f.home) + ' × ' + teamLabel(f.away)),
    h('span', {}, hhmm(new Date(f.t)) + (hideLeague ? '' : ' · ' + f.league) + (f.score ? ' · ' + f.score + (f.state === 'in' ? ' (لسه شغال)' : '') : '')));
  const show = async () => {
    const key = dayKey(new Date(Date.now() + off * 86400000));
    out.replaceChildren(h('p', {}, 'بجيب الماتشات...'));
    if (!cache[key]) cache[key] = loadDay(key);
    const r = await cache[key];
    if (dayKey(new Date(Date.now() + off * 86400000)) !== key) return;
    const l = r.list.slice().sort((a, b) => (a.rank < 0 ? 999 : a.rank) - (b.rank < 0 ? 999 : b.rank) || a.t - b.t);
    const counts = {}; l.forEach(f => { counts[f.league] = (counts[f.league] || 0) + 1; });
    const comps = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b, 'ar'));
    if (comp !== 'كل البطولات' && !counts[comp]) comp = 'كل البطولات';
    chipsBox.replaceChildren(...['كل البطولات'].concat(comps).map(c => h('button', {
      type: 'button', class: 'subtab', 'aria-pressed': String(comp === c),
      onclick: () => { if (comp === c) return; comp = c; show(); },
    }, c === 'كل البطولات' ? c : c + ' (' + counts[c] + ')')));
    const top = l.filter(f => f.rank >= 0);
    const kids = [];
    if (comp === 'كل البطولات') {
      if (top.length) kids.push(h('div', {}, h('div', { class: 'era' }, 'الماتشات المهمة'), ...top.map(f => row(f, false))));
      if (!onlyTop) {
        for (const c of comps) {
          const list = l.filter(f => f.league === c && f.rank < 0).sort((a, b) => a.t - b.t);
          if (!list.length) continue;
          kids.push(h('div', {}, h('div', { class: 'era' }, c + ' · ' + list.length), ...list.map(f => row(f, true))));
        }
      }
      if (!l.length) kids.push(h('p', {}, onlyTop ? 'مفيش ماتشات مهمة في اليوم ده.' : 'مفيش ماتشات من البطولات دي في اليوم ده.'));
    } else {
      const list = l.filter(f => f.league === comp).sort((a, b) => a.t - b.t);
      kids.push(h('div', { class: 'era' }, comp + ' · ' + list.length + ' ماتش'), ...list.map(f => row(f, true)));
    }
    if (r.failed.length) kids.push(h('div', { class: 'callout' }, 'مقدرتش أجيب: ' + r.failed.join('، ') + '. جرب تاني بعد شوية، أو افتح الروابط تحت.'));
    out.replaceChildren(...kids);
  };
  show();
  return sec('games', 'ماتشات الأيام الجاية', 'مرتبة بالبطولات، بتوقيت القاهرة، الأهلي والفرق الكبيرة فوق',
    seg([[0, 'النهاردة'], [1, 'بكرة'], [2, 'بعد بكرة']], 0, v => { off = Number(v); show(); }),
    seg([['all', 'كل الماتشات'], ['top', 'المهمة بس']], 'all', v => { onlyTop = v === 'top'; show(); }),
    chipsBox, out,
    h('p', { class: 'note' }, 'اضغط على اسم البطولة تشوف ماتشاتها لوحدها. المصدر: ESPN (غير رسمي) و TheSportsDB المجاني: ٢٨ دوري وكأس حوالين العالم، والدوري المصري بيظهر بحد أقصى ٣ ماتشات في اليوم. لو المصدر وقف الموقع بيقولك وتفتح الروابط. الفرق المهمة بتتعدل من config.js.'),
    h('p', { class: 'note' }, link('https://www.espn.com/soccer/schedule', 'ESPN'), ' · ', link('https://www.filgoal.com/matches', 'FilGoal'), ' · ', link('https://www.yallakora.com/match-center', 'يلا كورة'), ' · ', link('https://www.youtube.com/results?search_query=ملخص+ماتشات+اليوم', 'ملخصات على يوتيوب')));
};

BUILTIN.lunch = () => {
  const v = store.get('lunch', { shift: 0 }); const box = h('div', { class: 'row' });
  const draw = () => { const i = (dayIndex() + v.shift) % LUNCH.length; box.replaceChildren(h('b', {}, LUNCH[i][0]), h('span', {}, LUNCH[i][1])); }; draw();
  return sec('lunch', 'غداء النهاردة', 'شرقي وغربي، من غير شوربة العدس ومكرونة البشاميل', box, h('button', { type: 'button', class: 'btn', onclick: () => { v.shift++; store.set('lunch', v); draw(); } }, 'فكرة تانية'), h('p', { class: 'note' }, 'القايمة بتتعدل من ملف config.js.'));
};

// ----- rotating weekly money lessons -----
const LESSONS = [
  { t: 'الدرس ١: المثلث المالي', body: ['أي مكان تحط فيه فلوسك ليه تلات حاجات: الأمان، والعائد، وسهولة السحب. غالبًا مش هتلاقي الثلاثة كاملين مع بعض.', 'قاعدة ال٧٢: اقسم ٧٢ على العائد السنوي بالمية، والناتج عدد السنين اللي فلوسك بتتضاعف فيها تقريبًا.'] },
  { t: 'الدرس ٢: ادفع لنفسك الأول', body: ['أول ما الدخل يوصل، حوّل جزء الادخار قبل ما تصرف أي حاجة. اللي بيفضل آخر الشهر مش بيتدخر.', 'نسبة بسيطة ثابتة كل شهر أحسن من نسبة كبيرة مرة واحدة ومترجعش.'] },
  { t: 'الدرس ٣: صندوق الطوارئ', body: ['قبل أي استثمار، كوّن احتياطي كاش يكفي من ٣ ل٦ شهور مصاريف.', 'الاحتياطي ده مكانه فلوس سائلة سهلة السحب، مش استثمار. هدفه الأمان مش العائد.'] },
  { t: 'الدرس ٤: التضخم', body: ['الفلوس القاعدة بتخسر من قيمتها مع الوقت. لو التضخم ١٠٪ وفلوسك بتجيب ٥٪، انت بتخسر فعليًا ٥٪ في السنة.', 'قارن أي عائد بالتضخم عشان تعرف العائد الحقيقي.'] },
];
BUILTIN.lesson = () => {
  const wk = Math.floor(dayIndex() / 7);
  const L = LESSONS[wk % LESSONS.length];
  let yrs = 8; const out = h('p', { class: 'big', style: 'font-size:22px' });
  const drawCalc = () => { out.textContent = fmt(yrs) + '٪ يضاعف الفلوس في حوالي ' + fmt(72 / yrs) + ' سنة'; };
  drawCalc();
  const get = () => store.get('lesson', { week: -1 });
  const done = get().week === wk;
  return sec('lesson', 'درس الفلوس', 'درس جديد كل أسبوع',
    h('p', { class: 'era' }, L.t), ...L.body.map(p => h('p', {}, p)),
    stepper('العائد السنوي بالمية (مثال)', yrs, 2, 30, x => { yrs = x; drawCalc(); }), out,
    h('p', { class: 'note' }, 'تقدير تعليمي مش وعد بعائد.'),
    check('خلصت درس الأسبوع', done, on => { store.set('lesson', { week: on ? wk : -1 }); credit('lesson', on); }));
};


// @question
BUILTIN.question = () => {
  const q = QUESTIONS[dayIndex() % QUESTIONS.length];
  const v = store.get('q', { date: '', a: '' });
  const hist = store.get('qh', { list: [] });
  const past = h('div', {});
  const drawPast = () => past.replaceChildren(hist.list.filter(x => x.d !== today()).slice(-7).reverse().map(x => h('div', { class: 'row' }, h('b', {}, x.q), h('span', {}, x.a))));
  drawPast();
  return sec('question', 'سؤال اليوم', 'سؤال بسيط كل يوم', h('p', {}, q),
    field('إجابتك', v.date === today() ? v.a : '', x => {
      store.set('q', { date: today(), a: x }); credit('question', x.trim().length > 0);
      const i = hist.list.findIndex(r => r.d === today());
      if (x.trim()) { const rec = { d: today(), q, a: x }; if (i >= 0) hist.list[i] = rec; else hist.list.push(rec); store.set('qh', hist); drawPast(); }
    }, { area: 1 }),
    h('p', { class: 'note' }, 'الإجابة بتتحفظ على جهازك بس.'),
    hist.list.filter(x => x.d !== today()).length ? h('div', {}, h('div', { class: 'era' }, 'ملخص إجاباتك الأسبوع ده'), past) : null);
};


function notesSection(id, title, label, store_key, fields, intro) {
  const v = store.get(store_key, {});
  return sec(id, title, label, intro ? h('p', {}, intro) : null, ...fields.map(([k, l]) => field(l, v[k] || '', x => { v[k] = x; store.set(store_key, v); }, { area: 1 })));
}
BUILTIN.fb = () => notesSection('fb', 'فيسبوك', 'جدول النشر والأفكار', 'fb', [['ideas', 'أفكار بوستات'], ['sched', 'جدول النشر']]);
BUILTIN.kid = () => notesSection('kid', 'ركن البنت', 'ملاحظات وذكريات', 'kid', [['note', 'ملاحظة']], 'اكتب هنا اللي تحب تفتكره: حاجة جديدة عملتها، أكلة جربتها، سؤال لدكتورها. أي قرار في أكلها أو صحتها لدكتورها.');
// @week
BUILTIN.week = () => {
  const v = store.get('week', {});
  const save = () => { store.set('week', v); credit('week', !!((v.win || '').trim() && (v.hard || '').trim() && (v.next || '').trim())); };
  return sec('week', 'مراجعة الأسبوع', 'كل جمعة',
    h('p', { class: 'note' }, 'يوم الجمعة تحديدًا: راجع أسبوعك في ٣ سطور. لو كتبتهم بتتحسب مهمة (+١٪).'),
    field('إيه اللي مشي كويس؟', v.win || '', x => { v.win = x; save(); }, { area: 1 }),
    field('إيه اللي وقف؟', v.hard || '', x => { v.hard = x; save(); }, { area: 1 }),
    field('هعمل إيه الأسبوع الجاي؟', v.next || '', x => { v.next = x; save(); }, { area: 1 }));
};

// ----- history: links, and a button that embeds a YouTube playlist (works over http/https only) -----
function ytId(url) { const m = /[?&]list=([\w-]+)/.exec(url); return m ? m[1] : null; }
BUILTIN.history = () => {
  const sv = store.get('hstory', { shift: 0 });
  const storyBox = h('div', {});
  const drawStory = () => {
    const st = HISTORY_STORIES[(dayIndex() + sv.shift) % HISTORY_STORIES.length];
    storyBox.replaceChildren(
      h('div', { class: 'suggest', style: 'border-style:solid' },
        h('p', { class: 'label' }, 'قصة النهاردة من التاريخ — ' + st.era),
        h('p', { class: 'sg-t' }, st.t),
        h('p', { class: 'note', style: 'font-size:14px;line-height:1.9' }, st.txt),
        h('button', { type: 'button', class: 'btn', onclick: () => { sv.shift++; store.set('hstory', sv); drawStory(); } }, 'قصة تانية')));
  };
  drawStory();
  const kids = [storyBox, h('p', { class: 'note' }, 'قوايم يوتيوب بتتشغل جوه الموقع بزرار "شغّل هنا" (لما الموقع يتفتح من إنترنت). لو الزرار ماشتغلش افتح اللينك.')];
  for (const era of HISTORY) {
    kids.push(h('div', { class: 'era' }, era.era));
    for (const it of era.items) {
      const id = ytId(it.url) && /youtube\.com/.test(it.url) ? ytId(it.url) : null;
      const slot = h('div', {});
      const row = h('div', { class: 'row' }, h('b', {}, link(it.url, it.name)), h('span', {}, it.note));
      if (id) row.append(h('div', {}, h('button', { type: 'button', class: 'btn', onclick: ev => {
        if (slot.firstChild) { slot.replaceChildren(); ev.target.textContent = 'شغّل هنا'; return; }
        slot.append(h('div', { class: 'ytwrap' }, h('iframe', { src: 'https://www.youtube-nocookie.com/embed/videoseries?list=' + id, title: it.name, allow: 'accelerometer; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' })));
        ev.target.textContent = 'اقفل';
      } }, 'شغّل هنا')), slot);
      kids.push(row);
    }
  }
  return sec('history', 'تاريخ', 'سلاسل بالعربي حسب الحقبة', ...kids);
};

// ----- ideas list: add / tick / delete -----
BUILTIN.ideas = () => {
  const v = store.get('ideas', { list: IDEAS.map(t => ({ t, d: false })) });
  const box = h('div', {}); const inp = h('input', { type: 'text', placeholder: 'فكرة جديدة...' });
  const draw = () => box.replaceChildren(...v.list.map((x, i) => h('div', { style: 'display:flex;align-items:center' }, h('div', { style: 'flex:1' }, check(x.t, x.d, on => { x.d = on; store.set('ideas', v); })), h('button', { type: 'button', class: 'x', 'aria-label': 'مسح', onclick: () => { v.list.splice(i, 1); store.set('ideas', v); draw(); } }, '✕'))));
  const add = () => { const t = inp.value.trim(); if (!t) return; v.list.push({ t, d: false }); store.set('ideas', v); inp.value = ''; draw(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') add(); }); draw();
  return sec('ideas', 'أفكارنا الجديدة', 'زوّد أي فكرة', box, h('label', { class: 'f' }, 'إضافة', inp), h('button', { type: 'button', class: 'btn main', onclick: add }, 'أضف'),
    h('p', { class: 'note' }, 'عشان تضيف قسم كامل جديد، افتح config.js وشوف CUSTOM.'));
};

// ----- Quran reader (Tanzil text, shipped inside the site) + wird -----
const Q = window.QURAN;
const pageRange = p => { const s = Q.pages[p - 1], e = Q.pages[p] || [115, 1]; return { s, e }; };
const pageOf = (sura, aya) => { let lo = 1, hi = 604; while (lo < hi) { const mid = (lo + hi + 1) >> 1; const [s, a] = Q.pages[mid - 1]; if (s < sura || (s === sura && a <= aya)) lo = mid; else hi = mid - 1; } return lo; };
function unitPage(unit, n, total) {
  if (unit === 'page') return n;
  if (unit === 'juz') { const [s, a] = Q.juz[n - 1]; return pageOf(s, a); }
  if (unit === 'hizb') { const [s, a] = Q.hizbQuarters[(n - 1) * 4]; return pageOf(s, a); }
  return Math.min(604, Math.max(1, Math.floor((n - 1) / total * 604) + 1));
}
let reader = { page: store.get('read', { page: 1 }).page, end: null, fs: store.get('fs', { v: 24 }).v };
let readerBox;
let drawReader = () => {};
function juzOf(p) { let j = 1; for (let i = 0; i < 30; i++) if (pageOf(Q.juz[i][0], Q.juz[i][1]) <= p) j = i + 1; return j; }
function openReader(start, end) { reader.page = start; reader.start = start; reader.end = end; store.set('read', { page: start }); drawReader(); const el = document.getElementById('quran'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }
const UNITS = { page: { label: 'صفحة', total: 604 }, juz: { label: 'جزء', total: 30 }, hizb: { label: 'حزب', total: 60 }, custom: { label: 'وحدة مخصصة', total: 100 } };
BUILTIN.wird = () => {
  const w = store.get('wird', { unit: 'page', total: '604', per: '5', done: 0, date: '' });
  const view = h('div', {}), inputs = h('div', {});
  const draw = () => {
    const u = UNITS[w.unit] || UNITS.page;
    const total = w.unit === 'custom' ? Math.max(1, Math.round(num(w.total))) : u.total, per = Math.max(1, Math.round(num(w.per)));
    const pos = w.done % total, kh = Math.floor(w.done / total), doneToday = w.date === today(), start = pos + 1, end = Math.min(total, pos + per), left = Math.ceil((total - pos) / per);
    const st = (l, x) => h('div', { class: 'stat' }, h('small', {}, l), h('b', {}, x));
    const pct = Math.round(pos / total * 100);
    const sp = unitPage(w.unit, start, total), ep = Math.max(sp, w.unit === 'page' ? end : (end >= total ? 604 : unitPage(w.unit, end + 1, total) - 1));
    view.replaceChildren(
      h('div', { class: 'grid' }, st('مكانك', u.label + ' ' + fmt(start)), st('ورد النهاردة', 'من ' + fmt(start) + ' إلى ' + fmt(end)), st('الباقي للختمة', fmt(left) + ' يوم'), st('الختمات', fmt(kh))),
      h('div', { class: 'bar' }, h('span', { style: 'width:' + pct + '%' })), h('p', { class: 'note' }, 'تقدمك في الختمة الحالية: ' + fmt(pct) + '٪'),
      h('button', { type: 'button', class: 'btn main wide', onclick: () => openReader(sp, ep) }, 'اقرأ ورد النهاردة (صفحات ' + fmt(sp) + ' إلى ' + fmt(ep) + ')'),
      check('خلصت ورد النهاردة', doneToday, on => { if (on) { w.done += per; w.date = today(); } else { w.done = Math.max(0, w.done - per); w.date = ''; } store.set('wird', w); credit('wird', on); draw(); }));
  };
  const drawInputs = () => inputs.replaceChildren(
    seg(Object.entries(UNITS).map(([k, x]) => [k, x.label]), w.unit, v => { w.unit = v; w.done = 0; w.date = ''; w.total = String(UNITS[v].total); store.set('wird', w); drawInputs(); draw(); }),
    w.unit === 'custom' ? stepper('عدد الوحدات في المصحف', Math.round(num(w.total)), 1, 604, x => { w.total = String(x); store.set('wird', w); draw(); }) : null,
    stepper('ورد اليوم (كام ' + (UNITS[w.unit] || UNITS.page).label + ')', Math.round(num(w.per)), 1, 100, x => { w.per = String(x); store.set('wird', w); draw(); }),
    check('وضع رمضان (جزء كامل كل يوم)', w.unit === 'juz' && num(w.per) === 1, on => { if (on) { w.unit = 'juz'; w.per = '1'; w.total = '30'; } store.set('wird', w); drawInputs(); draw(); }));
  drawInputs(); draw();
  return sec('wird', 'القرآن الكريم، الورد', 'قسّم المصحف زي ما تحب (صفحة أو جزء أو حزب)', inputs, view);
};

// ----- adhkar counters -----
function counts(key) {
  const get = () => { const v = store.get(key, { date: '', c: {} }); return v.date === today() ? v : { date: today(), c: {} }; };
  return { get, set(id, n) { const v = get(); v.c[id] = n; store.set(key, v); return v.c; } };
}
// ----- batch 1// ----- batch 1: daily-life trackers -----
const dsDate = ds => { const p = ds.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const dayName = ds => new Intl.DateTimeFormat('ar-EG', { weekday: 'narrow' }).format(dsDate(ds));
const last7 = () => { const out = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); out.push(d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate()); } return out; };

// quote of the day: ayat taken verbatim from the app's own verified Tanzil data
const QUOTE_REFS = [[2, 152], [2, 286], [3, 139], [13, 28], [20, 46], [39, 53], [40, 60], [65, 3], [94, 5], [94, 6]];
BUILTIN.quote = () => {
  const [s, a] = QUOTE_REFS[dayIndex() % QUOTE_REFS.length];
  const S = Q.surahs[s - 1];
  return sec('quote', 'اقتباس اليوم', 'آية من القرآن الكريم',
    h('p', { class: 'qtxt', lang: 'ar' }, S.ayat[a - 1] + ' ', h('span', { class: 'anum' }, '﴿' + fmt(a) + '﴾')),
    h('p', { class: 'note' }, 'سورة ' + S.name + '، آية ' + fmt(a) + '. النص حرفي من المصحف الموجود في الموقع نفسه (Tanzil، الرسم العثماني).'));
};

// nightly review: 3 questions, saved per day
BUILTIN.night = () => {
  const v = store.get('night', { date: '', a1: '', a2: '', a3: '' });
  if (v.date !== today()) { v.date = today(); v.a1 = v.a2 = v.a3 = ''; }
  const save = () => { store.set('night', v); credit('night', !!(v.a1.trim() && v.a2.trim() && v.a3.trim())); };
  return sec('night', 'مراجعة الليلة', '٣ أسئلة قبل النوم',
    field('إيه أحسن حاجة حصلت النهاردة؟', v.a1, x => { v.a1 = x; save(); }, { area: 1 }),
    field('إيه اللي كان ممكن يكون أحسن؟', v.a2, x => { v.a2 = x; save(); }, { area: 1 }),
    field('إيه أهم حاجة لبكرة؟', v.a3, x => { v.a3 = x; save(); }, { area: 1 }),
    h('p', { class: 'note' }, 'لو جاوبت على الثلاثة بتتحسب مهمة في الإنجاز. الكلام بيتحفظ على جهازك بس.'));
};

// goals with small steps and progress bars
function suggestBlock(kind, lib, onAdd) {
  const key = 'suggest_' + kind;
  const st = store.get(key, { date: '', idx: 0, added: false });
  if (st.date !== today()) { st.date = today(); st.idx = dayIndex() % lib.length; st.added = false; store.set(key, st); }
  const box = h('div', { class: 'suggest' });
  const draw = () => {
    if (st.added) { box.replaceChildren(h('p', { class: 'note' }, 'اتضاف. اقتراح جديد بكرة إن شاء الله.')); return; }
    const item = lib[st.idx % lib.length];
    box.replaceChildren(
      h('p', { class: 'label' }, kind === 'goal' ? 'هدف مقترح النهاردة' : 'عادة مقترحة النهاردة'),
      h('p', { class: 'sg-t' }, item.t),
      kind === 'habit' ? h('p', { class: 'note' }, 'الإشارة: ' + item.cue + ' — أصغر نسخة: ' + item.tiny + ' — ليه: ' + item.why) : null,
      kind === 'goal' && item.steps ? h('p', { class: 'note' }, 'خطوات جاهزة: ' + item.steps.join('، ')) : null,
      h('div', {},
        h('button', { type: 'button', class: 'btn main', onclick: () => { onAdd(item); st.added = true; store.set(key, st); draw(); } }, 'ضيفه'),
        h('button', { type: 'button', class: 'btn', onclick: () => { st.idx = (st.idx + 1) % lib.length; store.set(key, st); draw(); } }, 'اقتراح تاني')));
  };
  draw();
  return box;
}
BUILTIN.goals = () => {
  const v = store.get('goals', { list: [] });
  const box = h('div', {});
  const draw = () => box.replaceChildren(...v.list.map((g, gi) => {
    const dn = g.steps.filter(s => s.d).length, pct = g.steps.length ? Math.round(dn / g.steps.length * 100) : 0;
    const inp = h('input', { type: 'text', placeholder: 'خطوة جديدة...' });
    const addStep = () => { const t = inp.value.trim(); if (!t) return; g.steps.push({ t, d: false }); store.set('goals', v); draw(); };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') addStep(); });
    return h('div', { class: 'goal' },
      h('div', { class: 'goalhead' }, h('b', {}, g.t), h('button', { type: 'button', class: 'x', 'aria-label': 'مسح الهدف', onclick: () => { v.list.splice(gi, 1); store.set('goals', v); draw(); } }, '✕')),
      g.steps.length ? [h('div', { class: 'bar' }, h('span', { style: 'width:' + pct + '%' })), h('p', { class: 'note' }, fmt(dn) + ' من ' + fmt(g.steps.length) + ' خطوة (' + fmt(pct) + '٪)')] : h('p', { class: 'note' }, 'قسّم الهدف لخطوات صغيرة تحت.'),
      ...g.steps.map((s, si) => check(s.t, s.d, on => { s.d = on; store.set('goals', v); credit('goal' + gi + 's' + si, on); draw(); })),
      h('label', { class: 'f' }, 'إضافة خطوة', inp));
  }));
  draw();
  const inp = h('input', { type: 'text', placeholder: 'هدف جديد...' });
  const add = () => { const t = inp.value.trim(); if (!t) return; v.list.push({ t, steps: [] }); store.set('goals', v); inp.value = ''; draw(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  return sec('goals', 'أهدافي', 'كل هدف لخطوات صغيرة',
    suggestBlock('goal', GOALS_LIB, item => { v.list.push({ t: item.t, steps: (item.steps || []).map(s => ({ t: s, d: false })) }); store.set('goals', v); draw(); }),
    box, h('label', { class: 'f' }, 'إضافة هدف', inp), h('button', { type: 'button', class: 'btn main', onclick: add }, 'أضف هدف'),
    h('p', { class: 'note' }, 'كل خطوة تخلصها بتتحسب مهمة في الإنجاز (+١٪). البيانات على جهازك بس.'));
};

// @habits
BUILTIN.habits = () => {
  const v = store.get('habits', { list: [] });
  const box = h('div', {});
  const streak = hb => { let n = 0; const d = new Date(); if (!hb.days[today()]) d.setDate(d.getDate() - 1); for (;;) { const k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); if (!hb.days[k]) break; n++; d.setDate(d.getDate() - 1); } return n; };
  const draw = () => box.replaceChildren(...v.list.map((hb, i) => {
    const st = streak(hb);
    const wk = String(Math.floor(dayIndex() / 7));
    const restUsed = hb.lastRest === wk;
    return h('div', { class: 'habit' },
      check(hb.t, !!hb.days[today()], on => { const days = { ...hb.days }; if (on) days[today()] = 1; else delete days[today()]; hb.days = days; store.set('habits', v); credit('habit' + i, on); draw(); }),
      h('div', { class: 'habitrow' }, h('span', { class: 'streak' }, st > 0 ? fmt(st) + ' يوم ورا بعض' : 'ابدأ النهاردة'),
        h('span', {},
          h('button', { type: 'button', class: 'btn', disabled: (restUsed || hb.days[today()]) ? true : null, onclick: () => { hb.days = { ...hb.days, [today()]: 2 }; hb.lastRest = wk; store.set('habits', v); draw(); } }, 'إجازة أسبوعية'),
          h('button', { type: 'button', class: 'x', 'aria-label': 'مسح العادة', onclick: () => { v.list.splice(i, 1); store.set('habits', v); draw(); } }, '✕'))),
      field('الإشارة (بعد إيه بتحصل؟)', hb.cue || '', x => { hb.cue = x; store.set('habits', v); }),
      field('أصغر نسخة منها', hb.tiny || '', x => { hb.tiny = x; store.set('habits', v); }),
      field('ليه؟', hb.why || '', x => { hb.why = x; store.set('habits', v); }));
  }));
  draw();
  const inp = h('input', { type: 'text', placeholder: 'عادة جديدة...' });
  const add = () => { const t = inp.value.trim(); if (!t) return; v.list.push({ t, days: {} }); store.set('habits', v); inp.value = ''; draw(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  return sec('habits', 'عاداتي', 'علّم عليها كل يوم',
    suggestBlock('habit', HABITS_LIB, item => { v.list.push({ t: item.t, days: {}, cue: item.cue, tiny: item.tiny, why: item.why }); store.set('habits', v); draw(); }),
    box, h('label', { class: 'f' }, 'إضافة عادة', inp), h('button', { type: 'button', class: 'btn main', onclick: add }, 'أضف عادة'),
    h('p', { class: 'note' }, 'عدد الأيام ورا بعض بيظهر جنب كل عادة، و"إجازة أسبوعية" مرة في الأسبوع بتحمي السلسلة من غير ما تكسرها. صمم كل عادة بإشارتها وأصغر نسخة وسببها. كل عادة تعلمها مهمة (+١٪).'));
};

// water / movement / steps (manual), reset every day
BUILTIN.water = () => {
  const get = () => { const w = store.get('water', { date: '', cups: 0, move: '٠', steps: '٠' }); return w.date === today() ? w : { date: today(), cups: 0, move: '٠', steps: '٠' }; };
  const w = get();
  const save = () => { store.set('water', w); const wh = store.get('waterhist', { days: {} }); wh.days[today()] = { cups: w.cups, move: w.move, steps: w.steps }; store.set('waterhist', wh); credit('water', w.cups >= 8); credit('move', num(w.move) >= 20); credit('steps', num(w.steps) >= 5000); };
  return sec('water', 'مية وحركة', 'بتتصفّر كل يوم',
    stepper('أكواب المية (الهدف ٨)', w.cups, 0, 30, x => { w.cups = x; save(); }),
    field('دقايق الحركة (الهدف ٢٠)', w.move, x => { w.move = x; save(); }, { numeric: 1 }),
    field('الخطوات (الهدف ٥٠٠٠)', w.steps, x => { w.steps = x; save(); }, { numeric: 1 }),
    h('p', { class: 'note' }, 'كل هدف توصله بيتحسب مهمة (+١٪): ٨ أكواب مية، ٢٠ دقيقة حركة، ٥٠٠٠ خطوة. سجّل بإيدك من عدّاد موبايلك.'));
};

// @mood
const RATE5 = [[1, '١'], [2, '٢'], [3, '٣'], [4, '٤'], [5, '٥']];
BUILTIN.mood = () => {
  const all = store.get('mood', { days: {} });
  const chart = h('div', {});
  const save = (k, x) => { all.days[today()] = { ...all.days[today()], [k]: x }; store.set('mood', all); const t = all.days[today()]; credit('mood', !!(t.s && t.e && t.m)); drawChart(); };
  const actSummary = () => {
    const by = {};
    for (const t of Object.values(all.days)) if (t.act && t.m) { const a = t.act.trim(); if (a) (by[a] = by[a] || []).push(t.m); }
    const rows = Object.entries(by).map(([a, ms]) => [a, ms.reduce((x, y) => x + y, 0) / ms.length, ms.length]).sort((x, y) => y[2] - x[2]).slice(0, 4);
    return rows.length ? rows.map(([a, m, n]) => a + ': ' + m.toFixed(1) + ' (' + fmt(n) + ' يوم)').join(' · ') : '';
  };
  const drawChart = () => chart.replaceChildren(
    h('div', { class: 'bars7' }, ...last7().map(ds => {
      const t = all.days[ds] || {};
      return h('div', { class: 'day7' },
        h('div', { class: 'cols' }, ...[['s', 'c1'], ['e', 'c2'], ['m', 'c3']].map(([k, c]) => h('i', { class: c, style: 'height:' + Math.max(3, (t[k] || 0) / 5 * 100) + '%' }))),
        h('small', {}, dayName(ds)));
    })),
    h('p', { class: 'note' }, 'آخر ٧ أيام: أول عمود النوم، التاني الطاقة، التالت المزاج (من ٥).'),
    actSummary() ? h('p', { class: 'note' }, 'مزاجك حسب النشاط: ' + actSummary()) : null);
  drawChart();
  const t = () => all.days[today()] || {};
  return sec('mood', 'نومي وطاقتي ومزاجي', 'قيّم يومك من ١ ل٥',
    h('p', { class: 'label' }, 'النوم الليلة اللي فاتت'), seg(RATE5, t().s, x => save('s', x)),
    h('p', { class: 'label' }, 'طاقتك النهاردة'), seg(RATE5, t().e, x => save('e', x)),
    h('p', { class: 'label' }, 'مزاجك النهاردة'), seg(RATE5, t().m, x => save('m', x)),
    field('أكتر نشاط أثر في مزاجك (اختياري)', t().act || '', x => { all.days[today()] = { ...all.days[today()], act: x }; store.set('mood', all); drawChart(); }),
    chart,
    h('p', { class: 'note' }, 'لو قيّمت الثلاثة بتتحسب مهمة (+١٪). القياس على جهازك بس.'));
};

// expense log with a monthly pie
const EXP_CATS = ['أكل', 'مواصلات', 'بيت وفواتير', 'صحة', 'ترفيه', 'عيلة', 'جمعية', 'ادخار', 'دهب', 'تاني'];
const EXP_COLORS = ['#5e8f7e', '#9fb3c8', '#d9c9a3', '#c9a697', '#8db3a2', '#7fa3b8', '#a9c3a9', '#d4a373', '#94a1b2', '#b9c4bd'];
BUILTIN.expenses = () => {
  const v = store.get('expenses', { items: [] });
  const box = h('div', {}), piebox = h('div', {});
  const monthKey = () => today().split('-').slice(0, 2).join('-');
  const draw = () => {
    const tdy = v.items.filter(x => x.d === today());
    const mitems = v.items.filter(x => x.d.split('-').slice(0, 2).join('-') === monthKey());
    const tsum = tdy.reduce((a, x) => a + x.amt, 0), msum = mitems.reduce((a, x) => a + x.amt, 0);
    box.replaceChildren(
      h('div', { class: 'grid' },
        h('div', { class: 'stat' }, h('small', {}, 'مصاريف النهاردة'), h('b', {}, fmt(tsum))),
        h('div', { class: 'stat' }, h('small', {}, 'مصاريف الشهر ده'), h('b', {}, fmt(msum)))),
      ...tdy.map(x => h('div', { class: 'row' }, h('b', {}, fmt(x.amt) + ' جنيه · ' + x.cat), h('span', {}, x.note || ''),
        h('button', { type: 'button', class: 'x', 'aria-label': 'مسح', onclick: () => { v.items.splice(v.items.indexOf(x), 1); store.set('expenses', v); draw(); } }, '✕'))));
    const byCat = {}; for (const x of mitems) byCat[x.cat] = (byCat[x.cat] || 0) + x.amt;
    const parts = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
    if (!parts.length || msum <= 0) { piebox.replaceChildren(h('p', { class: 'note' }, 'سجّل أول مصروف ويظهر التوزيع هنا.')); return; }
    let acc = 0;
    const stops = parts.map(([c, s]) => { const i = Math.max(0, EXP_CATS.indexOf(c)); const from = acc / msum * 100; acc += s; return EXP_COLORS[i] + ' ' + from + '% ' + (acc / msum * 100) + '%'; });
    piebox.replaceChildren(
      h('div', { class: 'pie', style: 'background:conic-gradient(' + stops.join(',') + ')', role: 'img', 'aria-label': 'توزيع مصاريف الشهر' }),
      h('div', { class: 'legend' }, ...parts.map(([c, s]) => h('span', {}, h('i', { style: 'background:' + EXP_COLORS[Math.max(0, EXP_CATS.indexOf(c))] }), c + ' ' + fmt(s)))));
  };
  draw();
  const amt = h('input', { type: 'text', inputmode: 'decimal' });
  const note = h('input', { type: 'text' });
  let cat = EXP_CATS[0];
  const add = () => { const a = num(amt.value); if (a <= 0) return; v.items.push({ d: today(), amt: a, cat, note: note.value.trim() }); store.set('expenses', v); amt.value = ''; note.value = ''; draw(); };
  return sec('expenses', 'مصاريف اليوم', 'سجّل كل مصروف',
    box,
    h('label', { class: 'f' }, 'المبلغ بالجنيه', amt),
    h('p', { class: 'label', style: 'margin:10px 0 0' }, 'النوع'), seg(EXP_CATS.map(c => [c, c]), cat, x => { cat = x; }),
    h('label', { class: 'f' }, 'ملاحظة (اختياري)', note),
    h('button', { type: 'button', class: 'btn main', onclick: add }, 'سجّل'),
    h('div', { class: 'era' }, 'توزيع الشهر'), piebox,
    h('p', { class: 'note' }, 'البيانات على جهازك بس، وتقدر تصدّرها نسخة احتياطية من آخر الصفحة.'));
};

// ----- full mushaf reader: Madina pages (604), framed page, header, bookmark, swipe -----
function mushafPageHTML(p) {
  const { s, e } = pageRange(p), out = [];
  for (let su = s[0]; su <= Math.min(114, e[0]); su++) {
    const S = Q.surahs[su - 1];
    const from = su === s[0] ? s[1] : 1, to = su === e[0] ? e[1] - 1 : S.ayat.length;
    if (to < from) continue;
    if (from === 1) { out.push({ t: 'surah', x: 'سُورَةُ ' + S.name }); if (S.bism) out.push({ t: 'bism', x: Q.bismillah }); }
    let txt = '';
    for (let a = from; a <= to; a++) txt += S.ayat[a - 1] + ' ﴿' + fmt(a) + '﴾ ';
    out.push({ t: 'ayat', x: txt });
  }
  return out;
}
function mushafSurahOf(p) { return Q.surahs[pageRange(p).s[0] - 1].name; }
BUILTIN.quran = () => {
  readerBox = h('div', { class: 'mushaf' });
  const jumpBox = h('div', {}); let mode = null;
  const go = n => { reader.page = Math.max(1, Math.min(604, n)); store.set('read', { page: reader.page }); drawReader(); };
  const showJump = m => {
    mode = mode === m ? null : m;
    if (!mode) { jumpBox.replaceChildren(); return; }
    const pick = p => { reader.end = null; go(p); jumpBox.replaceChildren(); mode = null; };
    const items = mode === 'surah' ? Q.surahs.map(S => [S.name, () => pick(pageOf(S.n, 1))]) : Array.from({ length: 30 }, (_, i) => ['جزء ' + fmt(i + 1), () => pick(pageOf(Q.juz[i][0], Q.juz[i][1]))]);
    jumpBox.replaceChildren(h('div', { class: 'tiles mushafidx' }, ...items.map(([t, f]) => h('button', { type: 'button', class: 'tile', onclick: f }, t))));
  };
  let tx = null;
  readerBox.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  readerBox.addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 60) go(reader.page + (dx > 0 ? 1 : -1)); }, { passive: true });
  drawReader = function () {
    if (!readerBox) return;
    const p = reader.page;
    const inRange = reader.end && p >= reader.start && p <= reader.end;
    const bm = store.get('bookmark', { page: 0 });
    const parts = mushafPageHTML(p);
    const page = h('div', { class: 'mpage' },
      h('div', { class: 'mhead' }, h('span', {}, 'سُورَةُ ' + mushafSurahOf(p)), h('span', {}, 'الجزء ' + fmt(juzOf(p)))),
      h('div', { class: 'mbody' }, ...parts.map(x => x.t === 'surah' ? h('div', { class: 'surah' }, x.x) : x.t === 'bism' ? h('div', { class: 'bism' }, x.x) : h('p', { class: 'ayat', lang: 'ar', style: 'font-size:' + reader.fs + 'px' }, x.x))),
      h('div', { class: 'mfoot' }, fmt(p)));
    readerBox.replaceChildren(
      reader.end ? h('p', { class: 'note', style: 'text-align:center' }, (inRange ? 'ده جزء من ورد النهاردة: صفحات ' : 'ورد النهاردة: صفحات ') + fmt(reader.start) + ' إلى ' + fmt(reader.end)) : null,
      page,
      h('div', { class: 'readnav' },
        h('button', { type: 'button', class: 'btn', onclick: () => go(p + 1) }, 'التالية ›'),
        h('button', { type: 'button', class: 'btn', onclick: () => { store.set('bookmark', { page: p }); msg.textContent = 'اتحفظت العلامة في صفحة ' + fmt(p) + '.'; } }, '☆ علامة'),
        h('button', { type: 'button', class: 'btn', onclick: () => go(p - 1) }, '‹ السابقة')),
      h('div', { class: 'seg', style: 'justify-content:center' },
        h('button', { type: 'button', onclick: () => { reader.fs = Math.min(44, reader.fs + 3); store.set('fs', { v: reader.fs }); drawReader(); } }, 'الخط ＋'),
        h('button', { type: 'button', onclick: () => { reader.fs = Math.max(16, reader.fs - 3); store.set('fs', { v: reader.fs }); drawReader(); } }, 'الخط －'),
        bm.page ? h('button', { type: 'button', onclick: () => go(bm.page) }, 'افتح العلامة (' + fmt(bm.page) + ')') : null));
  };
  const msg = h('p', { class: 'note', style: 'text-align:center' });
  drawReader();
  return sec('quran', 'المصحف', 'مصحف كامل، ٦٠٤ صفحة',
    h('div', { class: 'seg' },
      h('button', { type: 'button', onclick: () => showJump('surah') }, 'فهرس السور'),
      h('button', { type: 'button', onclick: () => showJump('juz') }, 'فهرس الأجزاء')),
    jumpBox, readerBox, msg,
    h('p', { class: 'note' }, 'قلب الصفحة بالأسهم أو بالسحب على الموبايل. بيفتح على آخر صفحة وقفت عندها، وزرار النجمة بيحفظ علامة.'),
    h('p', { class: 'note' }, 'نص القرآن (الرسم العثماني) من ', link('https://tanzil.net', 'Tanzil Project'), '، النسخة ١٫١، ترخيص Creative Commons Attribution 3.0، من غير أي تعديل. حدود الصفحات الـ٦٠٤ مطابقة لمصحف المدينة، لكن تقسيم الأسطر داخل الصفحة مش متوفر في البيانات، فالصفحة بتتعرض كتلة نص واحدة متقاربة مش سطر بسطر زي المطبوع.'));
};

// ----- adhkar: one dhikr per card, next/prev, chapter list -----
function advanceCue(el) { try { if (navigator.vibrate) navigator.vibrate(18); } catch (e) {} if (el) { el.classList.add('pop'); setTimeout(() => el.classList.remove('pop'), 600); } }
function dhikrDeck(id, title, label, storeKey, creditKey, items, srcNote) {
  const st = counts(storeKey);
  let idx = 0;
  const card = h('div', {});
  const doneN = c => items.filter(x => (c[x.id] || 0) >= x.n).length;
  const draw = () => {
    const it = items[Math.min(idx, items.length - 1)];
    const c = st.get().c, cur = c[it.id] || 0, dn = cur >= it.n;
    const tapb = h('button', { type: 'button', class: 'tap wide', 'data-done': String(dn), onclick: () => {
      st.set(it.id, Math.min(it.n, cur + 1));
      const finished = cur + 1 >= it.n;
      credit(creditKey, doneN(st.get().c) === items.length);
      if (finished && idx < items.length - 1) { idx++; draw(); advanceCue(card.querySelector('.tap')); }
      else { draw(); if (finished) advanceCue(card.querySelector('.tap')); }
    } }, (dn ? '✓ ' : '') + fmt(Math.min(cur, it.n)) + ' \u200e/\u200e ' + fmt(it.n));
    card.replaceChildren(
      h('div', { class: 'cnt', style: 'justify-content:space-between' },
        h('span', { class: 'note', style: 'margin:0' }, fmt(idx + 1) + ' من ' + fmt(items.length)),
        h('span', { class: 'note', style: 'margin:0' }, 'خلصوا: ' + fmt(doneN(c)))),
      h('p', { class: 'txt dhikrtxt', lang: 'ar' }, it.t),
      h('p', { class: 'note' }, link('https://sunnah.com/hisn:' + it.id, 'المصدر والتخريج (حصن المسلم)')),
      tapb,
      h('div', { class: 'readnav' },
        h('button', { type: 'button', class: 'btn', onclick: () => { idx = Math.min(items.length - 1, idx + 1); draw(); } }, 'اللي بعده ›'),
        h('button', { type: 'button', class: 'reset', onclick: () => { st.set(it.id, 0); credit(creditKey, false); draw(); } }, 'إعادة'),
        h('button', { type: 'button', class: 'btn', onclick: () => { idx = Math.max(0, idx - 1); draw(); } }, '‹ اللي قبله')));
  };
  draw();
  return sec(id, title, label, card,
    h('p', { class: 'note' }, 'ذكر واحد في كل مرة. العداد بيبدأ من الأول كل يوم. ' + (srcNote || '')));
}
// أذكار الصباح والمساء: باب واحد في حصن المسلم، والنص المسائي مكتوب في المصدر نفسه بين قوسين.
// الفروق اللي بنطبّقها: (١) اللفظ المسائي للبنود اللي المصدر بيقول فيها «وإذا أمسى قال...»
// (٢) بند «اللهم إني أسألك علماً نافعاً» خاص بالصباح («إذا أصبح»)، وبند «أعوذ بكلمات الله التامات» خاص بالمساء («إذا أمسى»).
const DHIKR_EVENING = {
  77: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
  78: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ',
  80: 'اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلاَئِكَتِكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلاَّ أَنْتَ وَحْدَكَ لاَ شَرِيكَ لَكَ، وَأَنَّ مُحَمَّداً عَبْدُكَ وَرَسُولُكَ',
  81: 'اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لاَ شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ',
  89: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ، اللَّهُـمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذِهِ اللَّيْلَةِ: فَتْحَهَا، وَنَصْرَهَا، وَنورَهَا، وَبَرَكَتَهَا، وَهُدَاهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِيهَا وَشَرِّ مَا بَعْدَهَا',
  90: 'أَمْسَيْنَا عَلَى فِطْرَةِ الْإِسْلاَمِ، وَعَلَى كَلِمَةِ الْإِخْلاَصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صلى الله عليه وسلم، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ، حَنِيفاً مُسْلِماً وَمَا كَانَ مِنَ الْمُشْرِكِينَ',
};
const DHIKR_AM_ONLY = [95];   // «إذا أصبح»
const DHIKR_PM_ONLY = [97];   // «إذا أمسى»
const dhikrSet = kind => ITEMS.filter(i => i.c === 26 && (kind === 'pm' ? DHIKR_AM_ONLY : DHIKR_PM_ONLY).indexOf(i.id) < 0)
  .map(i => (kind === 'pm' && DHIKR_EVENING[i.id]) ? { id: i.id, c: i.c, t: DHIKR_EVENING[i.id], r: i.r, n: i.n } : i);

BUILTIN.am = () => dhikrDeck('am', 'أذكار الصباح', 'عداد ذكر بذكر', 'am', 'am', dhikrSet('am'), 'النص من حصن المسلم (sunnah.com/hisn). الصيغة الصباحية: أصبحنا وأصبح الملك لله…');
BUILTIN.pm = () => dhikrDeck('pm', 'أذكار المساء', 'عداد ذكر بذكر', 'pm', 'pm', dhikrSet('pm'), 'النص من حصن المسلم (sunnah.com/hisn). الصيغة المسائية: أمسينا وأمسى الملك لله… والفرق مأخوذ من المصدر نفسه.');
BUILTIN.full = () => {
  let chIdx = null;
  const host = h('div', {});
  const st = counts('full');
  const drawChaps = () => host.replaceChildren(
    h('p', { class: 'note' }, 'اختار الباب، وبعدها ذكر واحد في كل مرة.'),
    h('div', { class: 'tiles' }, ...CHAPTERS.map((ch, ci) => {
      const items = ITEMS.filter(i => i.c === ci); if (!items.length) return null;
      const c = st.get().c, d = items.filter(x => (c[x.id] || 0) >= x.n).length;
      return h('button', { type: 'button', class: 'tile', onclick: () => { chIdx = ci; drawDeck(); } }, ch.ar + ' (' + fmt(d) + '/' + fmt(items.length) + ')');
    })));
  const drawDeck = () => {
    const items = ITEMS.filter(i => i.c === chIdx);
    let idx = 0;
    const card = h('div', {});
    const draw = () => {
      const it = items[Math.min(idx, items.length - 1)];
      const c = st.get().c, cur = c[it.id] || 0, dn = cur >= it.n;
      const tapb = h('button', { type: 'button', class: 'tap wide', 'data-done': String(dn), onclick: () => {
        st.set(it.id, Math.min(it.n, cur + 1));
        const finished = cur + 1 >= it.n;
        if (finished && idx < items.length - 1) { idx++; draw(); advanceCue(card.querySelector('.tap')); }
        else { draw(); if (finished) advanceCue(card.querySelector('.tap')); }
      } }, (dn ? '✓ ' : '') + fmt(Math.min(cur, it.n)) + ' \u200e/\u200e ' + fmt(it.n));
      card.replaceChildren(
        h('div', { class: 'cnt', style: 'justify-content:space-between' },
          h('span', { class: 'note', style: 'margin:0' }, CHAPTERS[chIdx].ar + ' · ' + fmt(idx + 1) + ' من ' + fmt(items.length)),
          h('button', { type: 'button', class: 'reset', onclick: () => { chIdx = null; drawChaps(); } }, 'قايمة الأبواب')),
        h('p', { class: 'txt dhikrtxt', lang: 'ar' }, it.t),
        h('p', { class: 'note' }, link('https://sunnah.com/hisn:' + it.id, 'المصدر والتخريج (حصن المسلم)')),
        tapb,
        h('div', { class: 'readnav' },
          h('button', { type: 'button', class: 'btn', onclick: () => { idx = Math.min(items.length - 1, idx + 1); draw(); } }, 'اللي بعده ›'),
          h('button', { type: 'button', class: 'reset', onclick: () => { st.set(it.id, 0); draw(); } }, 'إعادة'),
          h('button', { type: 'button', class: 'btn', onclick: () => { idx = Math.max(0, idx - 1); draw(); } }, '‹ اللي قبله')));
    };
    draw();
    host.replaceChildren(card);
  };
  drawChaps();
  return sec('full', 'الأذكار كاملة', 'حصن المسلم، باب باب', host,
    h('p', { class: 'note' }, 'كل النصوص من ', link('https://sunnah.com/hisn', 'sunnah.com/hisn'), '. كام باب ناقص لأن صفحاتهم مجتش وقت التجميع: راجع الموقع للكامل.'));
};

// ----- batch 2: faith, family, daily pairs -----
const WEEKDAYS = ['السبت', 'الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة'];

// 1) prayer tracker: 5 prayers, week grid, streak
const SALAH5 = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'];
BUILTIN.salah = () => {
  const all = store.get('salah', { days: {} });
  const box = h('div', {}), grid = h('div', {});
  const streak = () => { let n = 0; const d = new Date(); const full = k => (all.days[k] || []).filter(Boolean).length === 5; if (!full(today())) d.setDate(d.getDate() - 1); for (;;) { const k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); if (!full(k)) break; n++; d.setDate(d.getDate() - 1); } return n; };
  const drawGrid = () => grid.replaceChildren(
    h('div', { class: 'salahgrid' }, ...last7().map(ds => h('div', { class: 'day7' },
      h('div', { class: 'cols salahcols' }, ...SALAH5.map((_, i) => h('i', { class: (all.days[ds] || [])[i] ? 'on' : '' }))),
      h('small', {}, dayName(ds))))),
    h('p', { class: 'note' }, 'آخر ٧ أيام، كل عمود صلاة. الأيام الخمسة كاملة ورا بعض: ' + fmt(streak()) + ' يوم.'));
  const draw = () => {
    const d = all.days[today()] || [0, 0, 0, 0, 0];
    box.replaceChildren(...SALAH5.map((p, i) => check(p, !!d[i], on => { const dd = all.days[today()] || [0, 0, 0, 0, 0]; dd[i] = on ? 1 : 0; all.days[today()] = dd; store.set('salah', all); credit('sl' + i, on); drawGrid(); })));
    drawGrid();
  };
  draw();
  return sec('salah', 'صلواتي', 'الخمسة في يومك', box, grid);
};

// 2) tasbeeh counter with daily target
BUILTIN.tasbeeh = () => {
  const ZIKR = ['سبحان الله', 'الحمد لله', 'لا إله إلا الله', 'الله أكبر', 'سبحان الله وبحمده', 'أستغفر الله', 'لا حول ولا قوة إلا بالله', 'اللهم صلّ وسلم على نبينا محمد'];
  const v = store.get('tasbeeh2', { date: '', cnt: {}, target: 33, i: 0 });
  if (v.date !== today()) { v.date = today(); v.cnt = {}; v.i = 0; }
  let idx = Math.max(0, Math.min(v.i || 0, ZIKR.length - 1));
  const card = h('div', {});
  const doneAll = () => ZIKR.every((_, k) => (v.cnt[k] || 0) >= v.target);
  const draw = () => {
    const cur = v.cnt[idx] || 0, n = v.target, dn = cur >= n;
    const tap = h('button', { type: 'button', class: 'tap wide', 'data-done': String(dn), onclick: () => {
      v.cnt[idx] = Math.min(n, cur + 1); v.i = idx; store.set('tasbeeh2', v);
      const finished = v.cnt[idx] >= n;
      if (finished && idx < ZIKR.length - 1) { idx++; v.i = idx; store.set('tasbeeh2', v); }
      credit('tasb', doneAll());
      draw(); if (finished) advanceCue(card.querySelector('.tap'));
    } }, (dn ? '✓ ' : '') + fmt(Math.min(cur, n)) + ' \u200e/\u200e ' + fmt(n));
    card.replaceChildren(
      h('div', { class: 'cnt', style: 'justify-content:space-between' },
        h('span', { class: 'note', style: 'margin:0' }, fmt(idx + 1) + ' من ' + fmt(ZIKR.length)),
        h('span', { class: 'note', style: 'margin:0' }, 'خلصوا: ' + fmt(ZIKR.filter((_, k) => (v.cnt[k] || 0) >= n).length))),
      h('p', { class: 'qtxt', style: 'font-size:22px', lang: 'ar' }, ZIKR[idx]),
      tap,
      h('div', { class: 'readnav' },
        h('button', { type: 'button', class: 'btn', onclick: () => { idx = Math.min(ZIKR.length - 1, idx + 1); v.i = idx; store.set('tasbeeh2', v); draw(); } }, 'اللي بعده ›'),
        h('button', { type: 'button', class: 'reset', onclick: () => { v.cnt = {}; idx = 0; v.i = 0; store.set('tasbeeh2', v); credit('tasb', false); draw(); } }, 'إعادة'),
        h('button', { type: 'button', class: 'btn', onclick: () => { idx = Math.max(0, idx - 1); v.i = idx; store.set('tasbeeh2', v); draw(); } }, '‹ اللي قبله')),
      seg([[33, '٣٣'], [100, '١٠٠'], [500, '٥٠٠']], v.target, x => { v.target = Number(x); v.cnt = {}; v.i = 0; store.set('tasbeeh2', v); draw(); }),
      h('p', { class: 'note' }, 'لما توصل للعدد المطلوب بينتقل لوحده للذكر اللي بعده، من غير ما تدوس زرار. العداد بيتصفّر كل يوم.'));
  };
  draw();
  return sec('tasbeeh', 'التسبيح', 'ذكر ورا بعضه بعدّاد', card);
};

// 5) morning intention + evening learning
BUILTIN.intention = () => {
  const v = store.get('intent', { date: '', m: '', e: '' });
  if (v.date !== today()) { v.date = today(); v.m = v.e = ''; }
  const save = () => { store.set('intent', v); credit('intm', !!v.m.trim()); credit('inte', !!v.e.trim()); };
  return sec('intention', 'نية الصباح وتعلّم المساء', 'سطر الصبح وسطر بالليل',
    field('الصبح: نيتي النهاردة إيه؟', v.m, x => { v.m = x; save(); }, { area: 1 }),
    field('بالليل: إيه الحاجة الجديدة اللي اتعلمتها النهاردة؟', v.e, x => { v.e = x; save(); }, { area: 1 }),
    h('p', { class: 'note' }, 'كل واحدة منهم مهمة (+١٪). بتتصفّر كل يوم.'));
};

// gratitude journal
BUILTIN.gratitude = () => {
  const v = store.get('grat', { date: '', items: ['', '', ''] });
  if (v.date !== today()) { v.date = today(); v.items = ['', '', '']; }
  const hist = store.get('grath', { list: [] });
  const save = () => {
    store.set('grat', v);
    const filled = v.items.filter(x => x.trim());
    credit('grat', filled.length >= 3);
    const i = hist.list.findIndex(x => x.d === today());
    if (filled.length) { const rec = { d: today(), items: filled }; if (i >= 0) hist.list[i] = rec; else hist.list.unshift(rec); hist.list = hist.list.slice(0, 30); store.set('grath', hist); }
  };
  const past = h('div', {});
  const drawPast = () => past.replaceChildren(hist.list.filter(x => x.d !== today()).slice(0, 5).map(x => h('div', { class: 'row' }, h('b', {}, x.items.join(' · ')), h('span', {}, x.d))));
  drawPast();
  return sec('gratitude', 'الامتنان', '٣ حاجات تشكر عليها كل يوم',
    ...v.items.map((x, i) => field('حاجة ' + fmt(i + 1), x, t => { v.items[i] = t; save(); drawPast(); })),
    h('p', { class: 'note' }, 'لو كتبت الثلاثة بتتحسب مهمة (+١٪).'),
    hist.list.length > 1 ? h('div', {}, h('div', { class: 'era' }, 'الأيام اللي فاتت'), past) : null);
};

// 10) baby log (reference only)
BUILTIN.baby = () => {
  const v = store.get('baby', { date: '', log: [] });
  if (v.date !== today()) { v.date = today(); v.log = []; }
  const box = h('div', {});
  const TYPES = [['رضاعة', '🍼'], ['نوم', '😴'], ['صحيت', '☀️'], ['حفاضة', '🧷'], ['دوا', '💊'], ['حمام', '🛁']];
  const draw = () => box.replaceChildren(...v.log.map((x, i) => h('div', { class: 'row' }, h('b', {}, x.k + ' · ' + x.t), h('button', { type: 'button', class: 'x', 'aria-label': 'مسح', onclick: () => { v.log.splice(i, 1); store.set('baby', v); draw(); } }, '✕'))));
  draw();
  const add = k => { v.log.unshift({ k, t: new Intl.DateTimeFormat('ar-EG', { hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date()) }); store.set('baby', v); draw(); };
  return sec('baby', 'سجل البنت', 'رضاعة ونوم ودوا، بالوقت',
    h('div', { class: 'seg' }, ...TYPES.map(([k, em]) => h('button', { type: 'button', onclick: () => add(k) }, em + ' ' + k))),
    box,
    h('p', { class: 'note' }, 'سجل مرجعي بس للذاكرة. أي قرار في أكلها أو صحتها أو دواها لدكتورها، مش للتطبيق. السجل بيتصفّر كل يوم.'));
};

// family corner
BUILTIN.family = () => {
  const v = store.get('family', { members: [] });
  const box = h('div', {});
  const draw = () => box.replaceChildren(...v.members.map((m, i) => h('div', { class: 'goal' },
    h('div', { class: 'goalhead' }, h('b', {}, m.name), h('button', { type: 'button', class: 'x', 'aria-label': 'مسح', onclick: () => { v.members.splice(i, 1); store.set('family', v); draw(); } }, '✕')),
    field('ملاحظات', m.note, x => { m.note = x; store.set('family', v); }, { area: 1 }))));
  draw();
  const inp = h('input', { type: 'text', placeholder: 'اسم من العيلة...' });
  const add = () => { const t = inp.value.trim(); if (!t) return; v.members.push({ name: t, note: '' }); store.set('family', v); inp.value = ''; draw(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  return sec('family', 'ركن العيلة', 'صفحة لكل حد', box, h('label', { class: 'f' }, 'إضافة', inp), h('button', { type: 'button', class: 'btn main', onclick: add }, 'أضف'),
    h('p', { class: 'note' }, 'اكتب لكل واحد اللي يخصه: مقاسات، مواعيد، حاجات يحبها. على جهازك بس.'));
};

// meal plan for the week + shopping list
BUILTIN.meals = () => {
  const v = store.get('meals', { plan: {}, shop: [] });
  const todayD = new Date().getDay();
  const days = [6, 0, 1, 2, 3, 4, 5]; // week starts Saturday
  const plan = h('div', {});
  const drawPlan = () => plan.replaceChildren(...days.map(di => field(WEEKDAYS[(di + 1) % 7] + (di === todayD ? ' (النهاردة)' : ''), v.plan[di] || '', x => { v.plan[di] = x; store.set('meals', v); })));
  drawPlan();
  const shop = h('div', {});
  const drawShop = () => shop.replaceChildren(...v.shop.map((s, i) => h('div', { style: 'display:flex;align-items:center' }, h('div', { style: 'flex:1' }, check(s.t, s.d, on => { s.d = on; store.set('meals', v); })), h('button', { type: 'button', class: 'x', 'aria-label': 'مسح', onclick: () => { v.shop.splice(i, 1); store.set('meals', v); drawShop(); } }, '✕'))));
  drawShop();
  const gen = () => {
    const wk = Math.floor(dayIndex() / 7);
    const pick = (arr, salt) => arr[(wk * 5 + salt) % arr.length];
    const allIng = new Set();
    days.forEach((di, i) => {
      const b = pick(MEALS_LIB.breakfast, i), l = pick(MEALS_LIB.lunch, i * 2), d = pick(MEALS_LIB.dinner, i * 3);
      v.plan[di] = 'فطار: ' + b.t + ' • غدا: ' + l.t + ' • عشا: ' + d.t;
      [b, l, d].forEach(m => m.ing.forEach(x => allIng.add(x)));
    });
    v.shop = [...allIng].map(t => ({ t, d: false }));
    store.set('meals', v); drawPlan(); drawShop();
  };
  const inp = h('input', { type: 'text', placeholder: 'حاجة تتشتري...' });
  const add = () => { const t = inp.value.trim(); if (!t) return; v.shop.push({ t, d: false }); store.set('meals', v); inp.value = ''; drawShop(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  return sec('meals', 'خطة الأكل وقايمة الشراء', 'الأسبوع من السبت',
    h('button', { type: 'button', class: 'btn main', onclick: gen }, 'اعمل خطة الأسبوع + قايمة الشراء'),
    h('p', { class: 'note' }, 'التطبيق بيقترح أسبوع كامل (فطار وغدا وعشا، شرقي وغربي) ويجمع المقادير في قايمة الشراء. عدّل أي يوم بمزاجك.'),
    plan,
    h('div', { class: 'era' }, 'قايمة الشراء'), shop, h('label', { class: 'f' }, 'إضافة', inp), h('button', { type: 'button', class: 'btn main', onclick: add }, 'أضف'));
};

// ----- batch 3: focus, breath, games, journals, trackers -----
// 12) focus sessions (pomodoro) that plant a forest
BUILTIN.focus = () => {
  const v = store.get('focus', { date: '', done: 0, forest: 0 });
  if (v.date !== today()) { v.date = today(); v.done = 0; }
  const time = h('b', { class: 'big', style: 'font-size:44px' }, '٢٥:٠٠');
  const stat = h('p', { class: 'note' });
  let left = 25 * 60, run = false, iv = null, breakMode = false;
  const fmtT = s => fmt(Math.floor(s / 60)) + ':' + String(Math.floor(s % 60)).padStart(2, '0').replace(/\d/g, d => DIG[+d]);
  const say = t => { stat.textContent = t; };
  const drawForest = () => { forest.textContent = v.forest > 0 ? '🌳'.repeat(Math.min(40, v.forest)) : ''; };
  const forest = h('p', { style: 'font-size:22px;margin:6px 0;line-height:1.6' });
  const tick = () => {
    left--;
    time.textContent = fmtT(left);
    if (left <= 0) {
      clearInterval(iv); run = false;
      if (!breakMode) { v.done++; v.forest++; store.set('focus', v); credit('focus', true); drawForest(); say('خلصت الجلسة. اتزرعت شجرة. خد راحة ٥ دقايق.'); left = 5 * 60; breakMode = true; }
      else { say('الراحة خلصت. جاهز لجلسة جديدة.'); left = 25 * 60; breakMode = false; }
      time.textContent = fmtT(left);
    }
  };
  say('جلسة تركيز ٢٥ دقيقة وراها ٥ راحة. كل جلسة كاملة بتزرع شجرة.');
  drawForest();
  return sec('focus', 'جلسات التركيز', '٢٥ دقيقة هدوء',
    time,
    h('div', { class: 'cnt' },
      h('button', { type: 'button', class: 'btn main', onclick: e => { if (run) { clearInterval(iv); run = false; e.target.textContent = 'كمّل'; } else { iv = setInterval(tick, 1000); run = true; e.target.textContent = 'وقفة'; } } }, 'ابدأ'),
      h('button', { type: 'button', class: 'btn', onclick: () => { clearInterval(iv); run = false; left = 25 * 60; breakMode = false; time.textContent = fmtT(left); } }, 'من الأول')),
    stat,
    h('p', {}, 'جلسات النهاردة: ', h('b', {}, fmt(v.done)), ' · غابتك:'),
    forest,
    h('p', { class: 'note' }, 'كل جلسة كاملة مهمة (+١٪). التايمر بيشتغل والصفحة مفتوحة بس.'));
};

// 13) breathing timer
BUILTIN.breath = () => {
  const PATTERNS = [['box', 'صندوق ٤-٤-٤-٤', [['شهيق', 4], ['احبس', 4], ['زفير', 4], ['احبس', 4]]],
    ['478', '٤-٧-٨ للنوم', [['شهيق', 4], ['احبس', 7], ['زفير', 8]]],
    ['sigh', 'تنهيدة فيسيولوجية', [['شهيق', 2], ['شهيق تاني', 1], ['زفير طويل', 6]]]];
  let pat = PATTERNS[0], iv = null, phase = 0, sec1 = 0, cycles = 0;
  const circle = h('div', { class: 'breathc' });
  const label = h('p', { class: 'big', style: 'font-size:26px;text-align:center' }, 'جاهز؟');
  const setPhase = () => {
    const [name, secs] = pat[2][phase];
    label.textContent = name + ' · ' + fmt(secs - sec1);
    const big = name.includes('شهيق');
    circle.style.transform = big ? 'scale(1.35)' : 'scale(1)';
    circle.style.transitionDuration = (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : secs) + 's';
  };
  const tick = () => {
    sec1++;
    const [, secs] = pat[2][phase];
    if (sec1 >= secs) { sec1 = 0; phase = (phase + 1) % pat[2].length; if (phase === 0) { cycles++; if (cycles >= 4) credit('breath', true); } }
    setPhase();
  };
  return sec('breath', 'تنفس', '٤ دقايق تهدية',
    seg(PATTERNS.map(p => [p[0], p[1]]), pat[0], x => { pat = PATTERNS.find(p => p[0] === x); clearInterval(iv); iv = null; phase = 0; sec1 = 0; label.textContent = 'جاهز؟'; circle.style.transform = 'scale(1)'; }),
    h('div', { style: 'display:flex;justify-content:center;padding:16px' }, circle), label,
    h('div', { class: 'cnt', style: 'justify-content:center' },
      h('button', { type: 'button', class: 'btn main', onclick: e => { if (iv) { clearInterval(iv); iv = null; e.target.textContent = 'ابدأ'; } else { phase = 0; sec1 = 0; setPhase(); iv = setInterval(tick, 1000); e.target.textContent = 'وقف'; } } }, 'ابدأ')),
    h('p', { class: 'note' }, '٤ دورات كاملة بتتحسب مهمة (+١٪).'));
};

// simple notepad
BUILTIN.notes = () => {
  const v = store.get('notes', { list: [] });
  const box = h('div', {});
  const draw = () => box.replaceChildren(...v.list.map((n, i) => h('div', { class: 'goal' },
    h('div', { class: 'goalhead' }, h('b', {}, n.t || 'ملاحظة ' + fmt(i + 1)), h('button', { type: 'button', class: 'x', 'aria-label': 'مسح', onclick: () => { v.list.splice(i, 1); store.set('notes', v); draw(); } }, '✕')),
    field('', n.body, x => { n.body = x; store.set('notes', v); }, { area: 1 }))));
  draw();
  const inp = h('input', { type: 'text', placeholder: 'عنوان الملاحظة...' });
  const add = () => { v.list.unshift({ t: inp.value.trim(), body: '' }); store.set('notes', v); inp.value = ''; draw(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  return sec('notes', 'ملاحظات', 'ورقة سريعة', h('label', { class: 'f' }, 'ملاحظة جديدة', inp), h('button', { type: 'button', class: 'btn main', onclick: add }, 'افتح ملاحظة'), box);
};

// calculator
BUILTIN.calc = () => {
  const out = h('input', { type: 'text', inputmode: 'decimal', style: 'text-align:left;direction:ltr;font-size:24px' });
  const keys = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '-', '0', '.', '=', '+', 'C', '(', ')', '⌫'];
  const press = k => {
    if (k === 'C') { out.value = ''; return; }
    if (k === '⌫') { out.value = out.value.slice(0, -1); return; }
    if (k === '=') {
      const s = out.value.replace(/[٠-٩]/g, d => String(DIG.indexOf(d))).replace(/×/g, '*').replace(/÷/g, '/');
      if (!/^[0-9+\-*/.() ]+$/.test(s)) { out.value = 'خطأ'; return; }
      try { const r = Function('"use strict";return(' + s + ')')(); out.value = Number.isFinite(r) ? String(Math.round(r * 1e8) / 1e8) : 'خطأ'; } catch (e) { out.value = 'خطأ'; }
      return;
    }
    out.value += k;
  };
  return sec('calc', 'الحاسبة', 'سريعة وبسيطة', out, h('div', { class: 'calcgrid' }, ...keys.map(k => h('button', { type: 'button', class: 'tile', onclick: () => press(k) }, k))));
};

// brain game: number memory
BUILTIN.brain = () => {
  const v = store.get('brain', { best: 0 });
  let level = 3, seq = '', state = 'idle';
  const msg = h('p', { class: 'big', style: 'font-size:34px;text-align:center;min-height:48px' });
  const inp = h('input', { type: 'text', inputmode: 'numeric', placeholder: 'اكتب الأرقام' });
  const inpLabel = h('label', { class: 'f', style: 'display:none' }, 'فاكرهم؟', inp);
  const note = h('p', { class: 'note' }, 'أعلى مستوى وصلتله: ' + fmt(v.best));
  const start = () => {
    seq = Array.from({ length: level }, () => Math.floor(Math.random() * 10)).join('');
    msg.textContent = seq.replace(/\d/g, d => DIG[+d]);
    state = 'show'; inp.value = ''; inpLabel.style.display = 'none';
    setTimeout(() => { if (state === 'show') { msg.textContent = '؟'; state = 'ask'; inpLabel.style.display = 'block'; inp.focus(); } }, 1500 + level * 400);
  };
  const answer = () => {
    if (state !== 'ask') return;
    const g = inp.value.replace(/[٠-٩]/g, d => String(DIG.indexOf(d))).trim();
    if (g === seq) { level++; msg.textContent = 'صح! المستوى ' + fmt(level); if (level > v.best) { v.best = level; store.set('brain', v); } credit('brain', true); }
    else { msg.textContent = 'غلط، كانت ' + seq.replace(/\d/g, d => DIG[+d]) + '. رجعنا للمستوى ٣'; level = 3; }
    note.textContent = 'أعلى مستوى وصلتله: ' + fmt(v.best);
    state = 'idle'; inpLabel.style.display = 'none';
  };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') answer(); });
  return sec('brain', 'لعبة الذاكرة', 'افتكر الأرقام',
    h('p', {}, 'هيظهرلك شوية أرقام لثواني، وبعدها تكتبهم زي ما كانوا. كل صح بتزود رقمه.'),
    msg, inpLabel,
    h('div', { class: 'cnt' },
      h('button', { type: 'button', class: 'btn main', onclick: start }, 'ابدأ'),
      h('button', { type: 'button', class: 'btn', onclick: answer }, 'تأكد')),
    note);
};

// 18) Eisenhower matrix + top 3
BUILTIN.matrix = () => {
  const v = store.get('matrix', { date: '', q1: '', q2: '', q3: '', q4: '', top: '' });
  if (v.date !== today()) { v.date = today(); }
  const save = () => { store.set('matrix', v); credit('matrix', !!v.top.trim()); };
  return sec('matrix', 'مصفوفة المهام', 'رتّب يومك',
    field('مهم وعاجل (اعمله دلوقتي)', v.q1, x => { v.q1 = x; save(); }, { area: 1 }),
    field('مهم ومش عاجل (جدوّله)', v.q2, x => { v.q2 = x; save(); }, { area: 1 }),
    field('عاجل ومش مهم (فوّضه أو قلّله)', v.q3, x => { v.q3 = x; save(); }, { area: 1 }),
    field('لا مهم ولا عاجل (اتركه)', v.q4, x => { v.q4 = x; save(); }, { area: 1 }),
    field('أهم ٣ حاجات النهاردة', v.top, x => { v.top = x; save(); }, { area: 1 }),
    h('p', { class: 'note' }, 'لو حددت أهم ٣ بتتحسب مهمة (+١٪).'));
};

// 20) precommit to a time slot
BUILTIN.precommit = () => {
  const v = store.get('precommit', { forDate: '', task: '', slot: '', checkDate: '', done: null, taskDone: '' });
  const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const box = h('div', {});
  const draw = () => {
    const kids = [];
    if (v.checkDate === today() && v.done === null) {
      kids.push(h('div', { class: 'callout' }, 'إمبارح قلت هتعمل: ', h('b', {}, v.taskDone), '. عملته؟'),
        h('div', { class: 'seg' },
          h('button', { type: 'button', onclick: () => { v.done = true; store.set('precommit', v); credit('precommit', true); draw(); } }, 'عملته ✓'),
          h('button', { type: 'button', onclick: () => { v.done = false; store.set('precommit', v); draw(); } }, 'لسه')));
    }
    kids.push(
      field('بكرة هعمل إيه؟', v.forDate === tomorrow() ? v.task : '', x => { v.task = x; v.forDate = tomorrow(); store.set('precommit', v); }),
      field('في معاد قد إيه؟ (مثال: بعد الفجر)', v.forDate === tomorrow() ? v.slot : '', x => { v.slot = x; v.forDate = tomorrow(); v.taskDone = v.task; v.checkDate = tomorrow(); v.done = null; store.set('precommit', v); }));
    box.replaceChildren(...kids);
  };
  draw();
  return sec('precommit', 'التزام بكرة', 'حدد حاجة ومعادها من دلوقتي', box,
    h('p', { class: 'note' }, 'البحوث بتقول تحديد الحاجة ومعادها من قبل بيخليها تحصل أكتر. بكرة هسألك عملتها ولا لأ، ولو عملتها بتتحسب مهمة (+١٪).'));
};

// life wheel
const WHEEL = ['صحة', 'فلوس', 'عيلة', 'دين', 'شغل', 'أصحاب', 'تعلم', 'مرح'];
BUILTIN.wheel = () => {
  const v = store.get('wheel', { vals: {} });
  const svg = h('div', {});
  const drawSvg = () => {
    const vals = WHEEL.map(w => v.vals[w] || 5);
    const cx = 110, cy = 110, R = 90;
    const pt = (i, r) => { const a = (i / WHEEL.length) * 2 * Math.PI - Math.PI / 2; return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1); };
    const rings = [0.33, 0.66, 1].map(f => '<polygon points="' + WHEEL.map((_, i) => pt(i, R * f)).join(' ') + '" fill="none" stroke="rgba(120,140,130,.25)" />').join('');
    const poly = '<polygon points="' + WHEEL.map((_, i) => pt(i, R * vals[i] / 10)).join(' ') + '" fill="rgba(94,143,126,.35)" stroke="#5e8f7e" stroke-width="2" />';
    const labels = WHEEL.map((w, i) => { const a = (i / WHEEL.length) * 2 * Math.PI - Math.PI / 2; return '<text x="' + (cx + (R + 14) * Math.cos(a)).toFixed(1) + '" y="' + (cy + (R + 14) * Math.sin(a)).toFixed(1) + '" font-size="11" fill="#687870" text-anchor="middle" dominant-baseline="middle">' + w + '</text>'; }).join('');
    svg.innerHTML = '<svg viewBox="0 0 220 220" style="width:100%;max-width:340px;display:block;margin:0 auto">' + rings + poly + labels + '</svg>';
  };
  drawSvg();
  return sec('wheel', 'عجلة الحياة', 'قيّم كل جزء من ١٠',
    svg,
    ...WHEEL.map(w => stepper(w, v.vals[w] || 5, 1, 10, x => { v.vals[w] = x; store.set('wheel', v); credit('wheel', true); drawSvg(); })),
    h('p', { class: 'note' }, 'الشكل بيتغير معاك. مش تقييم نهائي، مجرد لمحة تساعدك تشوف إيه اللي محتاج شوية اهتمام.'));
};

// deferred list
BUILTIN.deferred = () => {
  const v = store.get('deferred', { list: [] });
  const box = h('div', {});
  const draw = () => box.replaceChildren(...v.list.map((x, i) => {
    const days = Math.floor((Date.now() - x.since) / 86400000);
    return h('div', { class: 'row' }, h('b', {}, x.t), h('span', {}, 'مؤجل من ' + fmt(days) + ' يوم'),
      h('button', { type: 'button', class: 'x', 'aria-label': 'مسح', onclick: () => { v.list.splice(i, 1); store.set('deferred', v); draw(); } }, '✕'));
  }));
  draw();
  const inp = h('input', { type: 'text', placeholder: 'حاجة مؤجلة...' });
  const add = () => { const t = inp.value.trim(); if (!t) return; v.list.push({ t, since: Date.now() }); store.set('deferred', v); inp.value = ''; draw(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  return sec('deferred', 'قايمة المؤجل', 'مش نسيان، تأجيل بقصد', box, h('label', { class: 'f' }, 'إضافة', inp), h('button', { type: 'button', class: 'btn main', onclick: add }, 'أجّلها'),
    h('p', { class: 'note' }, 'كل بند بيوريك قعد قد إيه. لما يجهز وقته شيله من هنا وحطه في أهدافك.'));
};

// reading log + in-app reader (نصوص من books.js: كليلة ودمنة — ملكية عامة)
const BOOK_STOP = new Set('من في على إلى عن أن إن كان كانت ما لا هو هي هم هذا هذه ذلك التي الذي مع أو ثم قد كل بعض بين بعد قبل غير حيث كما لكن ولا وهو وهي كذلك حين إذ لقد وكان وقال قال'.split(/\s+/));
function bookSentences(text) {
  const out = []; let cur = '';
  for (const ch of text) { cur += ch; if ('.؟!'.indexOf(ch) >= 0 && cur.trim().length > 25) { out.push(cur.trim()); cur = ''; } }
  if (cur.trim().length > 25) out.push(cur.trim());
  return out;
}
function bookSummary(paras, n) {
  const freq = {};
  for (const p of paras) for (const w of p.replace(/[^\u0600-\u06FF\s]/g, ' ').split(/\s+/)) {
    if (w.length < 3 || BOOK_STOP.has(w)) continue; freq[w] = (freq[w] || 0) + 1;
  }
  const all = paras.join(' ');
  const scored = [];
  for (const p of paras) for (const s of bookSentences(p)) {
    let sc = 0, c = 0;
    for (const w of s.replace(/[^\u0600-\u06FF\s]/g, ' ').split(/\s+/)) { if (freq[w]) { sc += freq[w]; c++; } }
    scored.push({ s, sc: c ? sc / Math.sqrt(c) : 0 });
  }
  const seen = new Set(); const uniq = [];
  for (const x of scored.sort((a, b) => b.sc - a.sc)) { if (seen.has(x.s)) continue; seen.add(x.s); uniq.push(x); if (uniq.length >= (n || 3)) break; }
  return uniq.sort((a, b) => all.indexOf(a.s) - all.indexOf(b.s)).map(x => x.s);
}
BUILTIN.reading = () => {
  const log = store.get('reading', { books: [] });
  const pos = store.get('bookPos', { b: 0, c: 0, fs: 20 });
  const blog = store.get('bookLog', { days: {}, done: {} });
  const wrap = h('div', {});
  let open = false, sel = -1, showSum = false, note = '';
  const hasBooks = typeof BOOKS !== 'undefined' && BOOKS.length;

  // ===== مكتبة الكتب الحرة (ويكي مصدر العربية — ملكية عامة) =====
  const LIB = (typeof LIBRARY !== 'undefined') ? LIBRARY : [];
  const WIKI = { bk: null, chs: [], cur: 0, blocks: null, txt: [], loading: false, err: '', q: '', cat: 'كل الكتب' };
  const wikiUrl = page => 'https://ar.wikisource.org/w/api.php?action=parse&format=json&origin=*&prop=text&page=' + encodeURIComponent(page);
  function wikiParse(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('style,script,sup,.mw-editsection,table,.ws-noexport,.noprint,.reflist,.mw-references-wrap,.printfooter,.catlinks,.navbox').forEach(x => x.remove());
    const root = doc.querySelector('.mw-parser-output') || doc.body;
    const out = []; let cur = { t: '', paras: [] };
    const flush = () => { if (cur.paras.length) out.push(cur); };
    root.querySelectorAll('h2,h3,p,li,blockquote').forEach(el => {
      if (el.tagName === 'H2' || el.tagName === 'H3') {
        const t = el.textContent.replace(/\[[^\]]*\]/g, '').trim();
        if (t && t.length < 60) { flush(); cur = { t: t, paras: [] }; }
        return;
      }
      const tx = el.textContent.replace(/\s+/g, ' ').trim();
      if (tx.length > 60) cur.paras.push(tx);
    });
    flush();
    return out;
  }
  async function wikiFetch(page) {
    const ck = 'wik.' + page;
    const c = store.get(ck, null);
    if (c && c.length) return c;
    const r = await fetch(wikiUrl(page), { mode: 'cors' });
    if (!r.ok) throw new Error('الشبكة رفضت (' + r.status + ')');
    const d = await r.json();
    if (!d.parse || !d.parse.text) throw new Error('الصفحة مش موجودة على ويكي مصدر');
    const b = wikiParse(d.parse.text['*']);
    if (!b.length) throw new Error('مفيش نص في الصفحة');
    try { store.set(ck, b); } catch (e) {}
    return b;
  }
  async function wikiLoad(i) {
    if (!WIKI.chs.length) return;
    WIKI.cur = i; WIKI.loading = true; WIKI.err = ''; draw();
    try {
      const c = WIKI.chs[i];
      if (WIKI.blocks) WIKI.txt = WIKI.blocks[i].paras;
      else { const b = await wikiFetch(c.page); WIKI.txt = b.reduce((acc, x) => acc.concat(x.paras), []); }
    } catch (e) { WIKI.err = (e && e.message) || 'مش عارف أحمّل الباب'; WIKI.txt = []; }
    WIKI.loading = false; draw(); window.scrollTo(0, 0);
  }
  async function wikiOpen(bk) {
    WIKI.bk = bk; WIKI.err = ''; WIKI.loading = true; WIKI.cur = 0; WIKI.blocks = null; WIKI.txt = []; WIKI.chs = [];
    draw();
    try {
      if (bk.ch && bk.ch.length) {
        WIKI.chs = bk.ch.map(t => ({ t: t.replace(bk.pg + '/', ''), page: t }));
      } else {
        WIKI.blocks = await wikiFetch(bk.pg);
        WIKI.chs = WIKI.blocks.map((b, i) => ({ t: b.t || ('الجزء ' + (i + 1)), idx: i }));
      }
      WIKI.loading = false;
      await wikiLoad(0);
      return;
    } catch (e) { WIKI.err = (e && e.message) || 'مش عارف أحمّل النص'; }
    WIKI.loading = false; draw(); window.scrollTo(0, 0);
  }

  const addCard = (front, back) => {
    const c = store.get('cards', { list: [] });
    c.list.push({ f: front, b: back, due: 0 });
    store.set('cards', c);
  };
  const dayCount = () => (blog.days[today()] || 0);

  const library = () => {
    const totalDone = Object.keys(blog.done).length;
    const daysRead = Object.keys(blog.days).length;
    const stat = (l, x) => h('div', { class: 'stat' }, h('small', {}, l), h('b', {}, x));
    const kids = [
      h('div', { class: 'grid' }, stat('أبواب خلصتها', fmt(totalDone)), stat('أيام قرأت فيها', fmt(daysRead)), stat('النهاردة', fmt(dayCount()) + ' باب')),
      h('div', { class: 'era' }, 'المكتبة'),
    ];
    if (hasBooks) {
      BOOKS.forEach((bk, bi) => {
        const doneN = bk.chapters.filter((_, ci) => blog.done[bi + '-' + ci]).length;
        const pct = Math.round(doneN / bk.chapters.length * 100);
        kids.push(h('div', { class: 'goal' },
          h('div', { class: 'goalhead' }, h('b', {}, bk.title), h('span', { class: 'note', style: 'margin:0' }, fmt(doneN) + '/' + fmt(bk.chapters.length))),
          h('p', { class: 'note' }, bk.author + ' · ' + bk.source),
          h('div', { class: 'bar' }, h('span', { style: 'width:' + pct + '%' })),
          h('button', { type: 'button', class: 'btn main', onclick: () => { pos.b = bi; open = true; sel = -1; showSum = false; store.set('bookPos', pos); draw(); window.scrollTo(0, 0); } }, doneN ? 'كمّل القراءة' : 'افتح الكتاب')));
      });
      kids.push(h('p', { class: 'note' }, 'النص متحمّل مع التطبيق من ويكي مصدر العربية (ملكية عامة) وبيشتغل أوفلاين. الأبواب ٣: مقدمة الكتاب، الأسد والثور، الحمامة المطوقة.'));
    } else {
      kids.push(h('p', {}, 'المكتبة لسه بتتحمّل. افتح التطبيق تاني بعد شوية.'));
    }
    // ===== مكتبة الكتب الحرة =====
    if (LIB.length) {
      const cats = ['كل الكتب'].concat(Array.from(new Set(LIB.map(b => b.c))));
      const list = h('div', {});
      const drawList = () => {
        const q = WIKI.q.trim();
        const items = LIB.filter(b => (WIKI.cat === 'كل الكتب' || b.c === WIKI.cat) && (!q || (b.t + ' ' + b.a).indexOf(q) >= 0));
        list.replaceChildren(...(items.length ? items.map(b => h('div', { class: 'goal' },
          h('div', { class: 'goalhead' }, h('b', {}, b.t), h('span', { class: 'note', style: 'margin:0' }, b.c)),
          h('p', { class: 'note' }, b.a + ' · ' + b.src + ' · ' + b.lic),
          h('button', { type: 'button', class: 'btn main', onclick: () => wikiOpen(b) }, 'اقرا جوه التطبيق')))
          : [h('p', { class: 'note' }, 'مفيش كتاب بالاسم ده في الفئة دي. جرّب كلمة تانية أو اختار «كل الكتب».')]));
      };
      const sIn = h('input', { type: 'text', placeholder: 'دوّر على كتاب أو مؤلف' });
      sIn.addEventListener('input', () => { WIKI.q = sIn.value; drawList(); });
      drawList();
      kids.push(h('div', { class: 'era' }, 'مكتبة الكتب الحرة (' + fmt(LIB.length) + ' كتاب)'),
        h('label', { class: 'f' }, 'بحث', sIn),
        h('div', { class: 'subtabs' }, ...cats.map(c => h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(WIKI.cat === c), onclick: () => { WIKI.cat = c; draw(); } }, c))),
        list,
        h('p', { class: 'note' }, 'نصوص من ويكي مصدر العربية (ملكية عامة). النص بيتحمّل أول مرة من المصدر ويفضل محفوظ على جهازك بعد كده، فبيشتغل أوفلاين بعد أول فتحة.'));
    }
    // ===== بحث حي في كل ويكي مصدر =====
    const liveBox = h('div', {});
    const liveIn = h('input', { type: 'text', placeholder: 'مثال: الأغاني، ابن خلدون، مقامات' });
    const runSearch = async () => {
      const q = liveIn.value.trim();
      if (q.length < 2) { liveBox.replaceChildren(h('p', { class: 'note' }, 'اكتب حرفين على الأقل.')); return; }
      liveBox.replaceChildren(h('p', { class: 'note' }, 'بيدوّر في ويكي مصدر...'));
      try {
        const u = 'https://ar.wikisource.org/w/api.php?action=query&format=json&origin=*&list=search&srlimit=20&srsearch=' + encodeURIComponent(q);
        const r = await fetch(u, { mode: 'cors' });
        if (!r.ok) throw new Error('الشبكة رفضت (' + r.status + ')');
        const d = await r.json();
        const hits = (d.query && d.query.search) || [];
        liveBox.replaceChildren(...(hits.length ? hits.map(x => h('div', { class: 'goal' },
          h('b', {}, x.title),
          h('p', { class: 'note' }, String(x.snippet || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').slice(0, 110)),
          h('button', { type: 'button', class: 'btn main', onclick: () => wikiOpen({ t: x.title, a: 'ويكي مصدر', c: 'بحث', src: 'ويكي مصدر العربية', lic: 'ملكية عامة', pg: x.title }) }, 'افتح واقرا')))
          : [h('p', { class: 'note' }, 'مفيش نتايج بالاسم ده. جرّب كلمة أقصر.')]));
      } catch (e) { liveBox.replaceChildren(h('p', { class: 'note' }, 'مش عارف أدوّر دلوقتي: ' + ((e && e.message) || ''))); }
    };
    liveIn.addEventListener('keydown', e => { if (e.key === 'Enter') runSearch(); });
    kids.push(h('div', { class: 'era' }, 'دوّر في كل ويكي مصدر'),
      h('label', { class: 'f' }, 'بحث حي', liveIn),
      h('button', { type: 'button', class: 'btn', onclick: runSearch }, 'دوّر'),
      liveBox,
      h('p', { class: 'note' }, 'البحث ده بيسأل ويكي مصدر مباشرة وبيجيب أي كتاب عندهم. لو الصفحة فيها نص كامل هيتفتح للقراءة.'));


    // ===== مصادر برّه: كتب مجانية قانونية على مواقعها (لينك، مش قراءة جوه التطبيق) =====
    const EXT_SOURCES = [
      { t: 'مؤسسة هنداوي / صفحات', d: 'آلاف كتب عربية مجانية بترخيص مفتوح (أدب، فلسفة، تاريخ، علوم، مترجمات).', u: 'https://www.safahat.org/', q: q => 'https://www.safahat.org/search?q=' + encodeURIComponent(q), lic: 'مجانية بترخيص CC — التحميل من موقعهم' },
      { t: 'مشروع جوتنبرج', d: 'أكبر مكتبة كتب في الملكية العامة، أغلبها بالإنجليزية وأصل كثير من المترجمات.', u: 'https://www.gutenberg.org/', q: q => 'https://www.gutenberg.org/ebooks/search/?query=' + encodeURIComponent(q), lic: 'ملكية عامة — تحميل مباشر' },
      { t: 'أوبن لايبراري', d: 'فهرس ضخم لكتب ومكتبات، بيدلك على نسخة قريبة أو استعارة رقمية.', u: 'https://openlibrary.org/', q: q => 'https://openlibrary.org/search?q=' + encodeURIComponent(q), lic: 'فهرس — الاستعارة حسب كل كتاب' },
      { t: 'أرشيف الإنترنت', d: 'ملايين الكتب والوثائق؛ العربية فيها كثير، وأغلبها استعارة رقمية مجانية.', u: 'https://archive.org/details/texts', q: q => 'https://archive.org/search?query=' + encodeURIComponent(q), lic: 'استعارة مجانية أو ملكية عامة' },
    ];
    if (true) {
      const eBox = h('div', {});
      const eIn = h('input', { type: 'text', placeholder: 'اسم الكتاب أو المؤلف' });
      const eDraw = () => {
        const q = eIn.value.trim();
        eBox.replaceChildren(...EXT_SOURCES.map(s0 => h('div', { class: 'goal' },
          h('div', { class: 'goalhead' }, h('b', {}, s0.t)),
          h('p', { class: 'note' }, s0.d),
          h('p', { class: 'note' }, s0.lic),
          h('div', { class: 'cnt', style: 'gap:6px;flex-wrap:wrap' },
            h('a', { class: 'btn', style: 'padding:6px 10px;text-decoration:none', href: q ? s0.q(q) : s0.u, target: '_blank', rel: 'noopener noreferrer' }, q ? 'دوّر على «' + q + '»' : 'افتح الموقع')))));
      };
      eIn.addEventListener('input', eDraw);
      eDraw();
      kids.push(h('div', { class: 'era' }, 'مصادر برّه — كتب مجانية قانونية'),
        h('label', { class: 'f' }, 'اكتب اسم الكتاب مرة واحدة والزرار هيوصلك للمصدر', eIn), eBox,
        h('p', { class: 'note' }, 'دي مواقع بتعرض كتب مجانية قانونياً (ملكية عامة أو ترخيص مفتوح). مش بنحمّل نصوصها جوه التطبيق لأنها PDF على سيرفراتهم — اللينك بيفتح صفحة الكتاب عندهم.'));
    }
    // سجل الكتب اليدوي (كتب ورقية أو من بره)
    const box = h('div', {});
    const drawLog = () => box.replaceChildren(...log.books.map((b, i) => {
      const pct = b.total > 0 ? Math.min(100, Math.round(b.page / b.total * 100)) : 0;
      return h('div', { class: 'goal' },
        h('div', { class: 'goalhead' }, h('b', {}, b.t + (pct >= 100 ? ' ✓' : '')), h('button', { type: 'button', class: 'x', 'aria-label': 'مسح', onclick: () => { log.books.splice(i, 1); store.set('reading', log); drawLog(); } }, '✕')),
        h('div', { class: 'bar' }, h('span', { style: 'width:' + pct + '%' })),
        h('p', { class: 'note' }, 'صفحة ' + fmt(b.page) + ' من ' + fmt(b.total) + ' (' + fmt(pct) + '٪)'),
        stepper('وصلت لصفحة كام؟', b.page, 0, b.total, x => { b.page = x; store.set('reading', log); credit('reading', true); drawLog(); }));
    }));
    drawLog();
    const t = h('input', { type: 'text', placeholder: 'اسم الكتاب' }), tp = h('input', { type: 'text', inputmode: 'numeric', placeholder: 'عدد الصفحات' });
    const add = () => { const n = t.value.trim(), pages = Math.round(num(tp.value)); if (!n || pages < 1) return; log.books.push({ t: n, total: pages, page: 0 }); store.set('reading', log); t.value = ''; tp.value = ''; drawLog(); };
    inpEnter(t, add);
    kids.push(h('div', { class: 'era' }, 'كتب ورقية أو من بره'), box,
      h('label', { class: 'f' }, 'كتاب جديد', t), h('label', { class: 'f' }, 'عدد صفحاته', tp),
      h('button', { type: 'button', class: 'btn', onclick: add }, 'أضف كتاب'));
    return kids;
  };

  const reader = () => {
    const bk = BOOKS[pos.b] || BOOKS[0];
    const ch = bk.chapters[pos.c] || bk.chapters[0];
    const key = pos.b + '-' + pos.c;
    const isDone = !!blog.done[key];
    const msg = h('p', { class: 'note', style: 'text-align:center;min-height:20px' }, note);
    const sumBox = h('div', {});
    const selBox = h('div', {});
    const textBox = h('div', { class: 'booktext' });

    const drawText = () => {
      textBox.replaceChildren(...ch.paras.map((p, i) => h('p', {
        lang: 'ar', class: 'bpara' + (sel === i ? ' sel' : ''), style: 'font-size:' + pos.fs + 'px',
        onclick: () => { sel = sel === i ? -1 : i; drawText(); },
      }, p)));
      selBox.replaceChildren(...(sel >= 0 ? [h('div', { class: 'callout' },
        h('p', { class: 'note', style: 'margin:0 0 6px' }, 'الفقرة المختارة — تقدر تعمل منها كارت مراجعة.'),
        h('div', { class: 'cnt', style: 'gap:8px' },
          h('button', { type: 'button', class: 'btn main', onclick: () => {
            const p = ch.paras[sel]; const first = bookSentences(p)[0] || p.slice(0, 90);
            addCard('من «' + ch.t + '»: ' + first.slice(0, 100) + '…', p.slice(0, 500));
            note = 'اتعمل كارت من الفقرة — تلاقيه في كروت المراجعة.'; sel = -1; draw(); window.scrollTo(0, 0);
          } }, 'اعمل كارت من الفقرة'),
          h('button', { type: 'button', class: 'btn', onclick: () => { sel = -1; drawText(); } }, 'إلغاء')))] : []));
    };
    const drawSum = () => {
      if (!showSum) { sumBox.replaceChildren(); return; }
      const lines = bookSummary(ch.paras, 3);
      sumBox.replaceChildren(
        h('div', { class: 'callout' },
          h('b', {}, 'أهم ٣ جمل في الباب'),
          ...lines.map(s => h('p', { class: 'note', style: 'color:var(--ink)' }, '• ' + s)),
          h('p', { class: 'note' }, 'ده ملخص استخراجي: بيختار أهم الجمل من نص الباب نفسه. مش تلخيص بالذكاء الاصطناعي، لأن التطبيق صفحة ساكنة من غير سيرفر ولا اشتراك مدفوع.')),
        h('button', { type: 'button', class: 'btn', onclick: () => { addCard('ملخص «' + ch.t + '»: إيه أهم أفكاره؟', lines.join(' ')); note = 'اتعمل كارت من الملخص — تلاقيه في كروت المراجعة.'; msg.textContent = note; } }, 'اعمل كارت مراجعة من الملخص'));
    };

    const chips = h('div', { class: 'subtabs', style: 'margin:6px 0' }, ...bk.chapters.map((c, ci) =>
      h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(ci === pos.c), onclick: () => { pos.c = ci; sel = -1; showSum = false; note = ''; store.set('bookPos', pos); draw(); window.scrollTo(0, 0); } },
        h('span', {}, (blog.done[pos.b + '-' + ci] ? '✓ ' : '') + c.t))));

    const goCh = d => { const n = pos.c + d; if (n < 0 || n >= bk.chapters.length) return; pos.c = n; sel = -1; showSum = false; note = ''; store.set('bookPos', pos); draw(); window.scrollTo(0, 0); };
    const finish = () => {
      blog.done[key] = true; blog.days[today()] = (blog.days[today()] || 0) + 1; store.set('bookLog', blog);
      credit('reading-' + key, true);
      note = 'تمام، الباب اتحسب ✓ — ' + fmt(blog.days[today()]) + ' باب النهاردة.';
      draw();
    };

    drawText(); drawSum();
    return [
      h('div', { class: 'cnt', style: 'justify-content:space-between;margin-bottom:4px' },
        h('button', { type: 'button', class: 'btn', style: 'padding:7px 12px', onclick: () => { open = false; note = ''; draw(); window.scrollTo(0, 0); } }, '‹ المكتبة'),
        h('span', { class: 'note', style: 'margin:0' }, fmt(pos.c + 1) + ' من ' + fmt(bk.chapters.length))),
      h('h3', { style: 'margin:4px 0 2px;font-size:19px' }, bk.title),
      h('p', { class: 'note', style: 'margin:0 0 6px' }, ch.t),
      chips,
      h('div', { class: 'cnt', style: 'gap:8px;margin-bottom:6px' },
        h('button', { type: 'button', class: 'btn', style: 'padding:6px 10px', onclick: () => { pos.fs = Math.max(16, pos.fs - 1); store.set('bookPos', pos); drawText(); } }, 'أ−'),
        h('button', { type: 'button', class: 'btn', style: 'padding:6px 10px', onclick: () => { pos.fs = Math.min(30, pos.fs + 1); store.set('bookPos', pos); drawText(); } }, 'أ+'),
        h('button', { type: 'button', class: 'btn', style: 'padding:6px 10px', onclick: () => { showSum = !showSum; drawSum(); } }, 'ملخص الباب')),
      textBox,
      selBox,
      sumBox,
      msg,
      h('div', { class: 'readnav' },
        h('button', { type: 'button', class: 'btn', onclick: () => goCh(-1) }, '‹ اللي فات'),
        h('button', { type: 'button', class: 'btn' + (isDone ? '' : ' main'), onclick: finish }, isDone ? 'الباب متحسب ✓' : 'خلصت الباب ✓'),
        h('button', { type: 'button', class: 'btn', onclick: () => goCh(1) }, 'اللي بعده ›')),
      h('p', { class: 'note' }, 'النص من ويكي مصدر العربية (ملكية عامة). اختيار فقرة ← كارت مراجعة، والملخص استخراجي من نص الباب.'),
    ];
  };

  const readerWiki = () => {
    const bk = WIKI.bk, ch = WIKI.chs[WIKI.cur] || { t: '' };
    const key = 'w:' + bk.pg + ':' + WIKI.cur;
    const isDone = !!blog.done[key];
    const body = h('div', { class: 'booktext' });
    if (WIKI.loading) body.append(h('p', { class: 'note' }, 'بجيب النص من ويكي مصدر...'));
    else if (WIKI.err) body.append(h('div', { class: 'callout' }, h('p', {}, 'مش عارف أفتح الباب ده دلوقتي.'),
      h('p', { class: 'note', dir: 'ltr', style: 'text-align:left' }, WIKI.err),
      h('button', { type: 'button', class: 'btn', onclick: () => wikiLoad(WIKI.cur) }, 'حاول تاني'),
      h('p', { class: 'note' }, link('https://ar.wikisource.org/wiki/' + encodeURIComponent(ch.page || bk.pg), 'افتح الصفحة على ويكي مصدر'))));
    else body.append(...WIKI.txt.map(p => h('p', { lang: 'ar', class: 'bpara', style: 'font-size:' + pos.fs + 'px' }, p)));
    const finish = () => {
      blog.done[key] = true; blog.days[today()] = (blog.days[today()] || 0) + 1; store.set('bookLog', blog);
      credit('reading-' + key, true); draw();
    };
    return [
      h('div', { class: 'cnt', style: 'justify-content:space-between;margin-bottom:4px' },
        h('button', { type: 'button', class: 'btn', style: 'padding:7px 12px', onclick: () => { WIKI.bk = null; WIKI.txt = []; WIKI.blocks = null; draw(); window.scrollTo(0, 0); } }, '‹ المكتبة'),
        h('span', { class: 'note', style: 'margin:0' }, fmt(WIKI.cur + 1) + ' من ' + fmt(WIKI.chs.length))),
      h('h3', { style: 'margin:4px 0 2px;font-size:19px' }, bk.t),
      h('p', { class: 'note', style: 'margin:0 0 6px' }, (ch.t || '') + ' · ' + bk.a),
      h('div', { class: 'subtabs', style: 'margin:6px 0;flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;gap:6px;padding-bottom:4px' }, ...WIKI.chs.map((c, i) => h('button', { type: 'button', class: 'subtab', style: 'flex:0 0 auto', 'aria-pressed': String(i === WIKI.cur), onclick: () => wikiLoad(i) }, h('span', {}, (blog.done['w:' + bk.pg + ':' + i] ? '✓ ' : '') + c.t)))),
      h('div', { class: 'cnt', style: 'gap:8px;margin-bottom:6px' },
        h('button', { type: 'button', class: 'btn', style: 'padding:6px 10px', onclick: () => { pos.fs = Math.max(16, pos.fs - 1); store.set('bookPos', pos); draw(); } }, 'أ−'),
        h('button', { type: 'button', class: 'btn', style: 'padding:6px 10px', onclick: () => { pos.fs = Math.min(30, pos.fs + 1); store.set('bookPos', pos); draw(); } }, 'أ+')),
      body,
      h('div', { class: 'readnav' },
        h('button', { type: 'button', class: 'btn', onclick: () => { if (WIKI.cur > 0) wikiLoad(WIKI.cur - 1); } }, '‹ اللي فات'),
        h('button', { type: 'button', class: 'btn' + (isDone ? '' : ' main'), onclick: finish }, isDone ? 'الباب متحسب ✓' : 'خلصت الباب ✓'),
        h('button', { type: 'button', class: 'btn', onclick: () => { if (WIKI.cur < WIKI.chs.length - 1) wikiLoad(WIKI.cur + 1); } }, 'اللي بعده ›')),
      h('p', { class: 'note' }, bk.src + ' · ' + bk.lic + '. النص بيتحمّل من المصدر وبيتحفظ على جهازك، فبيشتغل أوفلاين بعد أول مرة.'),
    ];
  };

  const draw = () => { wrap.replaceChildren(...(WIKI.bk ? readerWiki() : (open && hasBooks ? reader() : library()))); };
  draw();
  return sec('reading', 'القراءة', (open || WIKI.bk) ? 'قارئ داخل التطبيق' : 'المكتبة وسجل القراءة', wrap,
    h('p', { class: 'note' }, 'كل باب تخلصه بيتحسب مهمة (+١٪) مرة واحدة في اليوم.'));
};

// days without something
BUILTIN.nowithout = () => {
  const v = store.get('nowithout', { list: [] });
  const box = h('div', {});
  const draw = () => box.replaceChildren(...v.list.map((x, i) => {
    const days = Math.floor((Date.now() - x.since) / 86400000);
    return h('div', { class: 'goal' },
      h('div', { class: 'goalhead' }, h('b', {}, 'من غير ' + x.t), h('span', { class: 'streak' }, fmt(days) + ' يوم')),
      h('button', { type: 'button', class: 'btn', onclick: () => { x.since = Date.now(); store.set('nowithout', v); draw(); } }, 'حصلت النهاردة، صفّر'),
      h('button', { type: 'button', class: 'x', 'aria-label': 'مسح', onclick: () => { v.list.splice(i, 1); store.set('nowithout', v); draw(); } }, '✕'));
  }));
  draw();
  const inp = h('input', { type: 'text', placeholder: 'حاجة بتبعد عنها...' });
  const add = () => { const t = inp.value.trim(); if (!t) return; v.list.push({ t, since: Date.now() }); store.set('nowithout', v); inp.value = ''; draw(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  return sec('nowithout', 'أيام من غير', 'عداد الإقلاع', box, h('label', { class: 'f' }, 'إضافة', inp), h('button', { type: 'button', class: 'btn main', onclick: add }, 'ابدأ العد'));
};

// monthly challenge
BUILTIN.challenge = () => {
  const mk = today().split('-').slice(0, 2).join('-');
  const v = store.get('challenge', { month: '', name: '', days: [] });
  if (v.month !== mk) { v.month = mk; v.days = []; }
  const dim = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  const box = h('div', {});
  const draw = () => box.replaceChildren(
    h('p', { class: 'note' }, 'تحدي الشهر: ' + (v.name || 'لسه محددش') + ' — خلصت ' + fmt(v.days.length) + ' من ' + fmt(dim) + ' يوم.'),
    h('div', { class: 'calgrid' }, ...Array.from({ length: dim }, (_, i) => h('button', { type: 'button', class: 'calday' + (v.days.includes(i + 1) ? ' on' : ''), onclick: () => { const d = i + 1; v.days = v.days.includes(d) ? v.days.filter(x => x !== d) : [...v.days, d]; store.set('challenge', v); credit('chal', v.days.includes(new Date().getDate())); draw(); } }, fmt(i + 1)))));
  draw();
  return sec('challenge', 'تحدي الشهر', 'تحدّي واحد كل شهر',
    field('التحدي (مثال: مشي ٢٠ دقيقة يوميًا)', v.name, x => { v.name = x; store.set('challenge', v); draw(); }), box,
    h('p', { class: 'note' }, 'علّم على يومك كل ما تلتزم. علامة النهاردة مهمة (+١٪). التحدي بيتغير أول كل شهر.'));
};

// monthly calendar with activity dots
BUILTIN.calendar = () => {
  const now = new Date(), y = now.getFullYear(), mo = now.getMonth();
  const dim = new Date(y, mo + 1, 0).getDate();
  const first = (new Date(y, mo, 1).getDay() + 1) % 7; // week starts Saturday
  const mood = store.get('mood', { days: {} }).days, score = store.get('score', { days: {} }).days, exp = store.get('expenses', { items: [] }).items;
  const mk = y + '-' + (mo + 1);
  const has = d => { const k = mk + '-' + d; return mood[k] || score[k] || exp.some(x => x.d === k); };
  const cells = [];
  for (let i = 0; i < first; i++) cells.push(h('span', {}));
  for (let d = 1; d <= dim; d++) cells.push(h('span', { class: 'calday plain' + (has(d) ? ' dot' : '') + (d === now.getDate() ? ' today' : '') }, fmt(d)));
  return sec('calendar', 'تقويم الشهر', 'الأيام اللي فيها نشاط',
    h('div', { class: 'calgrid head' }, ...['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'].map(d => h('span', {}, d))),
    h('div', { class: 'calgrid' }, ...cells),
    h('p', { class: 'note' }, 'النقطة معناها إنك سجلت حاجة في اليوم ده (مزاج أو مهمة أو مصروف).'));
};

// monthly stats
BUILTIN.stats = () => {
  const mk = today().split('-').slice(0, 2).join('-');
  const mood = store.get('mood', { days: {} }).days;
  const exp = store.get('expenses', { items: [] }).items.filter(x => x.d.startsWith(mk));
  const habits = store.get('habits', { list: [] }).list;
  const mKeys = Object.keys(mood).filter(k => k.startsWith(mk));
  const avg = k => { const vals = mKeys.map(d => mood[d][k]).filter(Boolean); return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : '—'; };
  const expSum = exp.reduce((a, x) => a + x.amt, 0);
  const habitDays = habits.reduce((a, hb) => a + Object.keys(hb.days).filter(k => k.startsWith(mk) && hb.days[k] === 1).length, 0);
  const st = (l, x) => h('div', { class: 'stat' }, h('small', {}, l), h('b', {}, x));
  return sec('stats', 'إحصائيات الشهر', 'لمحة سريعة',
    h('div', { class: 'grid' },
      st('أيام سجلت فيها مزاجك', fmt(mKeys.length)),
      st('متوسط النوم', String(avg('s'))),
      st('متوسط الطاقة', String(avg('e'))),
      st('متوسط المزاج', String(avg('m'))),
      st('مصاريف الشهر', fmt(expSum) + ' جنيه'),
      st('مرات الالتزام بالعادات', fmt(habitDays))),
    h('p', { class: 'note' }, 'كل الأرقام من اللي سجلته على جهازك الشهر ده.'));
};

// 14) productivity score line
BUILTIN.score = () => {
  const days = store.get('score', { days: {} }).days;
  const keys = []; for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); keys.push(d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate()); }
  const vals = keys.map(k => days[k] || 0);
  const max = Math.max(5, ...vals);
  const W = 350, H = 90;
  const pts = vals.map((v, i) => (i / (keys.length - 1) * (W - 20) + 10).toFixed(1) + ',' + (H - 8 - v / max * (H - 20)).toFixed(1)).join(' ');
  const svg = h('div', {});
  svg.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%"><polyline points="' + pts + '" fill="none" stroke="#5e8f7e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    vals.map((v, i) => { const [x, yv] = pts.split(' ')[i].split(','); return '<circle cx="' + x + '" cy="' + yv + '" r="3" fill="#477262"/>'; }).join('') + '</svg>';
  return sec('score', 'درجة الإنتاجية', 'عدد مهامك كل يوم، آخر أسبوعين', svg,
    h('p', { class: 'note' }, 'كل نقطة = عدد المهام اللي خلصتها اليوم ده. النهاردة: ' + fmt(vals[vals.length - 1]) + ' مهمة.'));
};

// 9) points and rewards he defines
BUILTIN.rewards = () => {
  const v = store.get('rewards', { list: [], spent: 0 });
  const box = h('div', {}), ptsEl = h('p', { class: 'big', style: 'font-size:30px' });
  const points = () => Math.max(0, ach().total - v.spent);
  const draw = () => {
    ptsEl.textContent = fmt(points()) + ' نقطة';
    box.replaceChildren(...v.list.map((r, i) => h('div', { class: 'row' },
      h('b', {}, r.t + ' (' + fmt(r.cost) + ' نقطة)'),
      h('button', { type: 'button', class: 'btn', disabled: points() < r.cost ? true : null, onclick: () => { if (points() < r.cost) return; v.spent += r.cost; store.set('rewards', v); draw(); } }, 'استرد'),
      h('button', { type: 'button', class: 'x', 'aria-label': 'مسح', onclick: () => { v.list.splice(i, 1); store.set('rewards', v); draw(); } }, '✕'))));
  };
  draw();
  const t = h('input', { type: 'text', placeholder: 'المكافأة (مثال: قهوة بره)' }), c = h('input', { type: 'text', inputmode: 'numeric', placeholder: 'تكلفتها بالنقاط' });
  const add = () => { const n = t.value.trim(), cost = Math.round(num(c.value)); if (!n || cost < 1) return; v.list.push({ t: n, cost }); store.set('rewards', v); t.value = ''; c.value = ''; draw(); };
  return sec('rewards', 'نقاطي ومكافآتي', 'كل ١٪ إنجاز = نقطة', ptsEl, box,
    h('label', { class: 'f' }, 'مكافأة جديدة', t), h('label', { class: 'f' }, 'تكلفتها', c), h('button', { type: 'button', class: 'btn main', onclick: add }, 'أضف مكافأة'),
    h('p', { class: 'note' }, 'انت اللي بتحدد المكافآت وأسعارها. النقاط من مجموع إنجازك الكلي.'));
};

// 11) growing tree
BUILTIN.tree = () => {
  const total = ach().total;
  const stage = total < 20 ? ['🌱', 'بذرة'] : total < 60 ? ['🌿', 'شتلة'] : total < 150 ? ['🪴', 'نبتة'] : total < 400 ? ['🌳', 'شجرة'] : ['🌳✨', 'شجرة كبيرة'];
  return sec('tree', 'شجرتك', 'بتكبر مع كل حاجة بتخلصها',
    h('p', { style: 'font-size:64px;text-align:center;margin:8px 0' }, stage[0]),
    h('p', { class: 'big', style: 'text-align:center;font-size:24px' }, stage[1]),
    h('div', { class: 'bar' }, h('span', { style: 'width:' + Math.min(100, total / 4) + '%' })),
    h('p', { class: 'note' }, 'مجموع إنجازك: ' + fmt(total) + ' نقطة. المرحلة الجاية عند ' + fmt(total < 20 ? 20 : total < 60 ? 60 : total < 150 ? 150 : total < 400 ? 400 : total) + '. مفيش عقاب لو يوم عدى، الشجرة بتستنى.'));
};

// 5) اتجاهات أسبوعية وشهرية + لمحة سريعة
BUILTIN.trends = () => {
  const mood = store.get('mood', { days: {} }).days;
  const wh = store.get('waterhist', { days: {} }).days;
  const dstr = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  const days30 = [...Array(30)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (29 - i)); return dstr(d); });
  const vals = (key, src, max) => days30.map(ds => (src[ds] && src[ds][key]) || 0);
  const line = (arr, max, color) => {
    const pts = arr.map((v, i) => (i / (arr.length - 1) * 100).toFixed(1) + ',' + (36 - Math.min(1, v / max) * 32).toFixed(1)).join(' ');
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 100 40'); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('class', 'trendline');
    s.innerHTML = '<polyline points="' + pts + '" fill="none" stroke="' + color + '" stroke-width="1.6" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
    return s;
  };
  const avg = a => { const f = a.filter(x => x > 0); return f.length ? f.reduce((x, y) => x + y, 0) / f.length : 0; };
  const wk = days30.slice(23), pw = days30.slice(16, 23);
  const insights = [];
  const sT = avg(wk.map(d => mood[d]?.s || 0)), sP = avg(pw.map(d => mood[d]?.s || 0));
  const eT = avg(wk.map(d => mood[d]?.e || 0)), mT = avg(wk.map(d => mood[d]?.m || 0));
  if (sT > 0) { const cmp = sP > 0 ? (sT > sP ? ' (أحسن من الأسبوع اللي فات)' : sT < sP ? ' (أقل من الأسبوع اللي فات، جرّب تنام بدري)' : '') : ''; insights.push('متوسط نومك الأسبوع ده ' + sT.toFixed(1) + ' من ٥' + cmp + '.'); }
  if (eT > 0) insights.push('طاقتك ' + eT.toFixed(1) + ' ومزاجك ' + mT.toFixed(1) + ' من ٥ الأسبوع ده.');
  const waterHits = wk.filter(d => (wh[d]?.cups || 0) >= 8).length;
  if (waterHits > 0 || wk.some(d => wh[d])) insights.push('وصلت ٨ أكواب مية في ' + fmt(waterHits) + ' من آخر ٧ أيام.');
  if (!insights.length) insights.push('قيّم نومك وطاقتك ومزاجك وسجّل ميتك كل يوم، وهنا هتلاقي اتجاهاتك وملخصك.');
  return sec('trends', 'الاتجاهات', 'آخر ٣٠ يوم في رسمة',
    h('p', { class: 'label' }, 'النوم (من ٥)'), line(vals('s', mood), 5, 'var(--teal)'),
    h('p', { class: 'label' }, 'الطاقة'), line(vals('e', mood), 5, 'var(--teal-d)'),
    h('p', { class: 'label' }, 'المزاج'), line(vals('m', mood), 5, '#8a6d3b'),
    h('p', { class: 'label' }, 'أكواب المية (الهدف ٨)'), line(vals('cups', wh), 8, '#3b5ba9'),
    h('div', { class: 'insights' }, ...insights.map(t => h('p', { class: 'note' }, '• ' + t))),
    h('p', { class: 'note' }, 'البيانات من تقييمك اليومي على جهازك بس. الرسم بيتحدّث أول بأول.'));
};

// 6) تمرين البيت لكل الجسم — بيتبدل كل يوم
BUILTIN.workout = () => {
  const v = store.get('workout', { date: '', done: {} });
  if (v.date !== today()) { v.date = today(); v.done = {}; }
  const w = WORKOUTS[dayIndex() % WORKOUTS.length];
  const box = h('div', {});
  const draw = () => box.replaceChildren(...w.exs.map(([n, d], i) =>
    check(n + ' — ' + d, !!v.done[i], on => { v.done[i] = on; store.set('workout', v); credit('workout' + i, on); })));
  draw();
  return sec('workout', 'تمرين البيت النهاردة', w.t + ' — من غير معدات',
    h('p', {}, 'تمرين النهاردة: ', h('b', {}, w.t)),
    box,
    h('a', { class: 'btn', href: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(w.yt), target: '_blank', rel: 'noopener' }, 'شرح بالفيديو (يوتيوب)'),
    h('p', { class: 'note' }, 'بيتبدل كل يوم وبيغطّي الجسم كله، وتمارين الضهر اليومية لسه في قسمها. كل تمرين تخلّصه مهمة (+١٪). الشرح من يوتيوب (مجاني) وبيحتاج نت.'));
};

// 16) workout log with PR
BUILTIN.gym = () => {
  const v = store.get('gym', { log: [], prs: {} });
  const box = h('div', {});
  const draw = () => box.replaceChildren(...v.log.slice(0, 10).map((x, i) => h('div', { class: 'row' },
    h('b', {}, x.ex + ': ' + fmt(x.w) + ' كيلو × ' + fmt(x.reps) + (x.pr ? ' 🏆 PR' : '')),
    h('span', {}, x.d))));
  draw();
  const ex = h('input', { type: 'text', placeholder: 'التمرين' }), w = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'الوزن (كيلو)' }), r = h('input', { type: 'text', inputmode: 'numeric', placeholder: 'العدات' });
  const add = () => {
    const e = ex.value.trim(), ww = num(w.value), rr = Math.round(num(r.value));
    if (!e || rr < 1) return;
    const pr = ww > (v.prs[e] || 0);
    if (pr) v.prs[e] = ww;
    v.log.unshift({ ex: e, w: ww, reps: rr, d: today(), pr });
    store.set('gym', v); ex.value = ''; w.value = ''; r.value = ''; draw();
    credit('gym', true);
  };
  return sec('gym', 'سجل التمرين', 'الحديد أو أي رياضة', box,
    h('label', { class: 'f' }, 'التمرين', ex), h('label', { class: 'f' }, 'الوزن', w), h('label', { class: 'f' }, 'العدات', r),
    h('button', { type: 'button', class: 'btn main', onclick: add }, 'سجّل'),
    h('p', { class: 'note' }, 'لو كسرت رقمك الشخصي في التمرين بيظهر جنبه 🏆. كل تسجيل مهمة (+١٪).'));
};

// 17) football self-prediction game
BUILTIN.predict = () => {
  const v = store.get('predict', { list: [] });
  const box = h('div', {});
  const correct = v.list.filter(x => x.result && x.pick === x.result).length;
  const draw = () => box.replaceChildren(...v.list.map((x, i) => h('div', { class: 'row' },
    h('b', {}, x.match + ' — توقعك: ' + ({ H: 'فوز الأول', D: 'تعادل', A: 'فوز التاني' })[x.pick]),
    h('span', {}, x.result ? 'النتيجة: ' + ({ H: 'فوز الأول', D: 'تعادل', A: 'فوز التاني' })[x.result] + (x.pick === x.result ? ' ✓' : ' ✗') : 'لسه متلعبتش'),
    !x.result ? h('span', { class: 'seg' }, [['H', 'فوز الأول'], ['D', 'تعادل'], ['A', 'فوز التاني']].map(([k, l]) => h('button', { type: 'button', onclick: () => { x.result = k; store.set('predict', v); draw(); } }, 'النتيجة: ' + l))) : null,
    h('button', { type: 'button', class: 'x', 'aria-label': 'مسح', onclick: () => { v.list.splice(i, 1); store.set('predict', v); draw(); } }, '✕'))));
  draw();
  const inp = h('input', { type: 'text', placeholder: 'الماتش (مثال: الأهلي × الزمالك)' });
  let pick = 'H';
  const add = () => { const t = inp.value.trim(); if (!t) return; v.list.unshift({ match: t, pick, result: '' }); store.set('predict', v); inp.value = ''; draw(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  return sec('predict', 'توقعاتي للماتشات', 'لعبة مع نفسك',
    h('p', {}, 'صح: ', h('b', {}, fmt(correct)), ' من ', h('b', {}, fmt(v.list.filter(x => x.result).length))),
    box,
    h('label', { class: 'f' }, 'الماتش', inp),
    h('p', { class: 'label' }, 'توقعك'), seg([['H', 'فوز الأول'], ['D', 'تعادل'], ['A', 'فوز التاني']], pick, x => { pick = x; }),
    h('button', { type: 'button', class: 'btn main', onclick: add }, 'سجّل التوقع'),
    h('p', { class: 'note' }, 'بعد الماتش ارجع وعلّم النتيجة الحقيقية وشوف توقعاتك بتصيب قد إيه.'));
};

// 19) flashcards with SM-2 spacing
BUILTIN.cards = () => {
  const v = store.get('cards', { list: [] });
  const box = h('div', {});
  let showBack = false, cur = null;
  const due = () => v.list.filter(c => (c.due || 0) <= Date.now());
  const draw = () => {
    const d = due();
    cur = cur && d.includes(cur) ? cur : d[0] || null;
    if (!cur) { box.replaceChildren(h('p', {}, d.length === 0 && v.list.length ? 'مفيش كروت مستحقة دلوقتي. ارجع بعدين.' : 'ضيف أول كارت تحت.')); return; }
    box.replaceChildren(
      h('p', { class: 'note' }, 'مستحق النهاردة: ' + fmt(d.length)),
      h('div', { class: 'flashcard', onclick: () => { showBack = !showBack; draw(); } },
        h('p', { class: 'qtxt', style: 'font-size:22px' }, cur.f),
        showBack ? h('p', { style: 'text-align:center;color:var(--teal-d);font-size:20px' }, cur.b) : h('p', { class: 'note', style: 'text-align:center' }, 'اضغط عشان تشوف الإجابة')),
      showBack ? h('div', { class: 'seg', style: 'justify-content:center' }, [[1, 'صعب'], [3, 'كويس'], [5, 'سهل']].map(([q, l]) => h('button', { type: 'button', onclick: () => { grade(cur, q); showBack = false; cur = null; credit('cards', true); draw(); } }, l))) : null);
  };
  const grade = (c, q) => {
    c.ef = c.ef || 2.5; c.reps = c.reps || 0; c.iv = c.iv || 0;
    if (q < 3) { c.reps = 0; c.iv = 1; }
    else { c.reps++; c.iv = c.reps === 1 ? 1 : c.reps === 2 ? 6 : Math.round(c.iv * c.ef); c.ef = Math.max(1.3, c.ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))); }
    c.due = Date.now() + c.iv * 86400000;
    store.set('cards', v);
  };
  draw();
  const f = h('input', { type: 'text', placeholder: 'السؤال / الكلمة' }), b = h('input', { type: 'text', placeholder: 'الإجابة' });
  const add = () => { const ff = f.value.trim(), bb = b.value.trim(); if (!ff || !bb) return; v.list.push({ f: ff, b: bb, due: 0 }); store.set('cards', v); f.value = ''; b.value = ''; draw(); };
  return sec('cards', 'كروت المراجعة', 'تكرار متباعد (SM-2)', box,
    h('label', { class: 'f' }, 'وش الكارت', f), h('label', { class: 'f' }, 'ضهر الكارت', b), h('button', { type: 'button', class: 'btn main', onclick: add }, 'أضف كارت'),
    h('p', { class: 'note' }, 'الكارت اللي بتعرفه بيبعد، واللي بتوّل فيه بيرجع تاني بسرعة. كل مراجعة مهمة (+١٪).'));
};

// night mode + settings


// ===== أفلام ومسلسلات =====
// الأفلام والمسلسلات ونوعها وبلد المنشأ من TMDB (مفتاح مجاني في config.js)،
// ومزوّدي المشاهدة القانونيين في مصر من نفس المصدر (منطقة EG).
// حلقات النهاردة من TVmaze (مجاني بدون مفتاح).
// مفيش أي موقع قرصنة: كل عنوان بيفتح صفحة المشاهدة الرسمية على TMDB لمصر أو JustWatch.
const TMDB_OK = (typeof TMDB_KEY !== 'undefined') && !!TMDB_KEY;
const TMDB_IMG = 'https://image.tmdb.org/t/p/w200';
const TMDB_ATTR = 'This product uses the TMDB API but is not endorsed or certified by TMDB';
const TMDB_GIDS = {
  movie: [28, 12, 16, 35, 80, 99, 18, 10751, 14, 36, 27, 10402, 9648, 10749, 878, 53, 10752, 37],
  tv: [10759, 16, 35, 80, 99, 18, 10751, 10762, 9648, 10765, 10768, 37],
};
const CIN_ORIGINS = [['ar', 'عربي'], ['en', 'أجنبي'], ['ko', 'كوري'], ['gb', 'بريطاني']];
const GENRE_AR = {
  Action: 'أكشن', Horror: 'رعب', Comedy: 'كوميدي', Drama: 'دراما', History: 'تاريخي', Fantasy: 'فانتازيا',
  'Science-Fiction': 'خيال علمي', Documentary: 'وثائقي', Family: 'عائلي', Romance: 'رومانسي',
  Crime: 'جريمة', Mystery: 'غموض', Adventure: 'مغامرة', Thriller: 'إثارة', Music: 'موسيقى', War: 'حرب', Western: 'غربي',
};
const ORIGINS = [['us', 'أجنبي', 'US'], ['kr', 'كوري', 'KR'], ['gb', 'بريطاني', 'GB'], ['ar', 'عربي', null]];
function jwLink(t) { return 'https://www.justwatch.com/eg/search?q=' + encodeURIComponent(t); }
async function tmdbGet(path, params) {
  if (!TMDB_OK) throw new Error('مفتاح TMDB مش متسجل في config.js');
  const q = new URLSearchParams(Object.assign({ api_key: TMDB_KEY, language: 'ar-EG' }, params || {}));
  const r = await fetch('https://api.themoviedb.org/3' + path + '?' + q.toString(), { cache: 'no-store' });
  if (!r.ok) throw new Error('TMDB رفض الطلب (' + r.status + ')');
  return r.json();
}
function tmdbGenres(kind) {
  const c = store.get('tm.g.' + kind, null);
  if (c && c.at && Date.now() - c.at < 7 * 864e5 && c.list && c.list.length) return Promise.resolve(c.list);
  return tmdbGet('/genre/' + kind + '/list').then(j => {
    const list = (j.genres || []).filter(g => TMDB_GIDS[kind].indexOf(g.id) >= 0);
    store.set('tm.g.' + kind, { at: Date.now(), list });
    return list;
  });
}
// قايمة المشاهدة: «هشوفه بعدين» و«خلصته» محفوظة على الجهاز
function cineList() { const v = store.get('cine.list', { want: [], done: [] }); if (!Array.isArray(v.want)) v.want = []; if (!Array.isArray(v.done)) v.done = []; return v; }
function cineIn(bucket, kind, id) { return cineList()[bucket].some(x => x.kind === kind && x.id === id); }
function cineToggle(bucket, item) {
  const v = cineList(); const other = bucket === 'want' ? 'done' : 'want';
  v[other] = v[other].filter(x => !(x.kind === item.kind && x.id === item.id));
  const i = v[bucket].findIndex(x => x.kind === item.kind && x.id === item.id);
  if (i >= 0) v[bucket].splice(i, 1); else v[bucket].unshift(item);
  store.set('cine.list', v);
}
const CINE_PROV = { flatrate: 'اشتراك', free: 'مجاني', ads: 'مجاني بإعلانات', rent: 'إيجار', buy: 'شراء' };
BUILTIN.cinema = () => {
  const wrap = h('div', {});
  const pref = store.get('cine.pref', {});
  const st = { kind: pref.kind || 'tv', origin: pref.origin || 'ar', genre: 0, sort: pref.sort || 'pop', eg: !!pref.eg, free: !!pref.free, q: '', list: null, page: 1, loading: false, err: '', genres: [], more: false, detail: null, dLoad: false, dErr: '' };
  const savePref = () => store.set('cine.pref', { kind: st.kind === 'list' ? (pref.kind || 'tv') : st.kind, origin: st.origin, sort: st.sort, eg: st.eg, free: st.free });
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const gName = id => { const g = st.genres.find(x => x.id === id); return g ? g.name : ''; };
  const params = () => {
    const p = { include_adult: false, page: st.page, 'vote_count.gte': 10 };
    if (st.q) return p;
    p.sort_by = 'popularity.desc';
    if (st.origin === 'ar') p.with_original_language = 'ar';
    else if (st.origin === 'en') p.with_original_language = 'en';
    else if (st.origin === 'ko') p.with_original_language = 'ko';
    else if (st.origin === 'gb') p.with_origin_country = 'GB';
    if (st.genre) p.with_genres = st.genre;
    if (st.free) { p.watch_region = 'EG'; p.with_watch_monetization_types = 'free|ads'; }
    else if (st.eg) { p.watch_region = 'EG'; p.with_watch_monetization_types = 'flatrate|free|ads'; }
    if (st.sort === 'new') {
      const a = st.kind === 'movie' ? 'primary_release_date' : 'first_air_date';
      p[a + '.gte'] = iso(new Date(Date.now() - 240 * 864e5));
      p[a + '.lte'] = iso(new Date());
      p.sort_by = a + '.desc';
    }
    return p;
  };
  const load = async (append) => {
    savePref();
    st.loading = true; st.err = '';
    if (!append) { st.list = null; st.page = 1; }
    draw();
    try {
      if (!st.genres.length) st.genres = await tmdbGenres(st.kind);
      const path = st.q ? '/search/' + st.kind : '/discover/' + st.kind;
      const pp = params(); if (st.q) pp.query = st.q;
      const key = 'tm.' + [st.kind, st.origin, st.genre, st.sort, st.free ? 'free' : (st.eg ? 'eg' : 'all'), st.q, st.page].join('.');
      let j = append ? null : store.get(key, null);
      if (j && j.at && Date.now() - j.at < 6 * 36e5 && j.data) j = j.data;
      else { j = await tmdbGet(path, pp); store.set(key, { at: Date.now(), data: j }); }
      const rows = (j.results || []).filter(x => !x.media_type || x.media_type === st.kind).map(x => ({
        id: x.id, t: x.title || x.name || '', y: (x.release_date || x.first_air_date || '').slice(0, 4),
        v: x.vote_average || 0, g: (x.genre_ids || []).map(gName).filter(Boolean).slice(0, 3),
        o: (x.overview || '').slice(0, 130), p: x.poster_path || '',
      })).filter(x => x.t);
      st.list = append ? (st.list || []).concat(rows) : rows;
      st.more = (j.total_pages || 0) > st.page;
    } catch (e) { st.err = (e && e.message) || 'خطأ في الشبكة'; }
    st.loading = false; draw();
  };
  const openDetail = async (kind, id) => {
    st.detail = { kind, id, data: null }; st.dLoad = true; st.dErr = ''; draw(); window.scrollTo(0, 0);
    try { st.detail.data = await tmdbGet('/' + kind + '/' + id, { append_to_response: 'credits,watch/providers' }); }
    catch (e) { st.dErr = (e && e.message) || 'خطأ في الشبكة'; }
    st.dLoad = false; draw();
  };
  const detailView = () => {
    const kids = [];
    const kind = st.detail.kind, id = st.detail.id;
    kids.push(h('div', { class: 'cnt' }, h('button', { type: 'button', class: 'btn', onclick: () => { st.detail = null; draw(); } }, 'رجوع للقايمة')));
    if (st.dLoad) { kids.push(h('p', { class: 'note' }, 'بجيب التفاصيل من TMDB...')); return kids; }
    if (st.dErr) { kids.push(h('div', { class: 'callout' }, h('p', {}, 'مش عارف أجيب التفاصيل دلوقتي.'), h('p', { class: 'note', dir: 'ltr', style: 'text-align:left' }, st.dErr), h('button', { type: 'button', class: 'btn', onclick: () => openDetail(kind, id) }, 'حاول تاني'))); return kids; }
    const j = st.detail.data || {};
    const title = j.title || j.name || '';
    const year = String(j.release_date || j.first_air_date || '').slice(0, 4);
    const genres = (j.genres || []).map(g => g.name).join(' / ');
    const meta = [];
    if (kind === 'movie' && j.runtime) meta.push(fmt(j.runtime) + ' دقيقة');
    if (kind === 'tv') { if (j.number_of_seasons) meta.push(fmt(j.number_of_seasons) + ' موسم'); if (j.number_of_episodes) meta.push(fmt(j.number_of_episodes) + ' حلقة'); }
    if (year) meta.push(year);
    if (genres) meta.push(genres);
    kids.push(h('div', { style: 'display:flex;gap:12px;align-items:flex-start;margin:8px 0' },
      j.poster_path ? h('img', { src: 'https://image.tmdb.org/t/p/w200' + j.poster_path, alt: '', style: 'width:88px;border-radius:10px;flex:0 0 auto' }) : null,
      h('div', { style: 'min-width:0;flex:1' },
        h('div', { class: 'goalhead' }, h('b', {}, title), j.vote_average ? h('span', { class: 'note', style: 'margin:0' }, '★ ' + j.vote_average.toFixed(1)) : ''),
        h('p', { class: 'note' }, meta.join(' · ') || 'من غير تفاصيل'),
        j.tagline ? h('p', { class: 'note', style: 'font-style:italic' }, j.tagline) : null)));
    if (j.overview) kids.push(h('p', { class: 'note', style: 'color:var(--ink)' }, j.overview));
    if (kind === 'tv' && j.next_episode_to_air) {
      const ne = j.next_episode_to_air;
      kids.push(h('div', { class: 'callout' }, h('b', {}, 'الحلقة الجاية'),
        h('p', { class: 'note', style: 'color:var(--ink)' }, (ne.name || 'حلقة') + ' · ' + (ne.air_date || 'من غير تاريخ') + ' · موسم ' + fmt(ne.season_number || 0) + ' حلقة ' + fmt(ne.episode_number || 0))));
    }
    const cast = ((j.credits && j.credits.cast) || []).slice(0, 6).map(c => c.name).filter(Boolean);
    if (cast.length) kids.push(h('p', { class: 'note' }, 'البطولة: ' + cast.join('، ')));
    const pr = ((j['watch/providers'] || {}).results || {}).EG || null;
    const provBox = h('div', { class: 'callout' }, h('b', {}, 'فين يتفرج في مصر'));
    if (pr) {
      let any = false;
      for (const k of ['flatrate', 'free', 'ads', 'rent', 'buy']) {
        const arr = pr[k] || [];
        if (!arr.length) continue;
        any = true;
        provBox.append(h('div', { style: 'display:flex;gap:8px;align-items:center;margin:6px 0;flex-wrap:wrap' },
          h('span', { class: 'note', style: 'margin:0;min-width:70px' }, CINE_PROV[k] + ':'),
          ...arr.map(p => h('span', { style: 'display:inline-flex;align-items:center;gap:4px' },
            p.logo_path ? h('img', { src: 'https://image.tmdb.org/t/p/w45' + p.logo_path, alt: '', style: 'width:22px;border-radius:5px' }) : null,
            h('span', { class: 'note', style: 'margin:0' }, p.provider_name)))));
      }
      if (!any) provBox.append(h('p', { class: 'note' }, 'مفيش منصة مسجلة لمصر دلوقتي.'));
      provBox.append(h('p', { class: 'note' }, link(pr.link || ('https://www.themoviedb.org/' + kind + '/' + id + '/watch?locale=EG'), 'كل المنصات والتحديثات على TMDB')));
    } else {
      provBox.append(h('p', { class: 'note' }, 'TMDB ماسجلش منصات لمصر للعنوان ده.'));
      provBox.append(h('p', { class: 'note' }, link('https://www.themoviedb.org/' + kind + '/' + id + '/watch?locale=EG', 'افتح صفحة المشاهدة على TMDB')));
    }
    kids.push(provBox);
    const item = { kind, id, t: title, y: year, p: j.poster_path || '' };
    kids.push(h('div', { class: 'cnt', style: 'gap:6px;flex-wrap:wrap;margin-top:8px' },
      h('button', { type: 'button', class: 'btn' + (cineIn('want', kind, id) ? ' main' : ''), onclick: () => { cineToggle('want', item); draw(); } }, cineIn('want', kind, id) ? '✓ في قايمة «هشوفه بعدين»' : '＋ هشوفه بعدين'),
      h('button', { type: 'button', class: 'btn' + (cineIn('done', kind, id) ? ' main' : ''), onclick: () => { cineToggle('done', item); draw(); } }, cineIn('done', kind, id) ? '✓ خلصته' : 'خلصته'),
      h('a', { class: 'btn', style: 'text-decoration:none', href: jwLink(title), target: '_blank', rel: 'noopener noreferrer' }, 'بدائل قانونية')));
    if (j.homepage) kids.push(h('p', { class: 'note' }, link(j.homepage, 'الموقع الرسمي')));
    kids.push(h('p', { class: 'note', dir: 'ltr', style: 'text-align:left;opacity:.75;font-size:11px' }, TMDB_ATTR));
    return kids;
  };
  const myList = () => {
    const v = cineList(); const kids = [];
    const grp = (title, arr, bucket) => {
      kids.push(h('div', { class: 'era' }, title + ' · ' + arr.length));
      if (!arr.length) { kids.push(h('p', { class: 'note' }, 'فاضية. اضغط «＋ هشوفه بعدين» على أي عنوان.')); return; }
      for (const e of arr) {
        kids.push(h('div', { class: 'goal', style: 'display:flex;gap:10px;align-items:flex-start' },
          e.p ? h('img', { src: 'https://image.tmdb.org/t/p/w200' + e.p, alt: '', loading: 'lazy', style: 'width:48px;border-radius:8px;flex:0 0 auto' }) : null,
          h('div', { style: 'min-width:0;flex:1' },
            h('b', {}, e.t + (e.y ? ' (' + e.y + ')' : '')),
            h('div', { class: 'cnt', style: 'gap:6px;flex-wrap:wrap;margin-top:6px' },
              h('button', { type: 'button', class: 'btn', style: 'padding:6px 10px', onclick: () => openDetail(e.kind, e.id) }, 'التفاصيل'),
              h('button', { type: 'button', class: 'btn', style: 'padding:6px 10px', onclick: () => { cineToggle(bucket, e); draw(); } }, 'شيل')))));
      }
    };
    grp('هشوفه بعدين', v.want, 'want');
    grp('خلصته', v.done, 'done');
    kids.push(h('p', { class: 'note' }, 'القايمة محفوظة على الجهاز لوحده. استخدم «انسخ البيانات» في الإعدادات لو عايز تنقلها لجهاز تاني.'));
    return kids;
  };
  const tabsRow = () => h('div', { class: 'subtabs' }, ...[['tv', 'مسلسلات'], ['movie', 'أفلام'], ['list', 'قايمتي']].map(([k, l]) => h('button', {
    type: 'button', class: 'subtab', 'aria-pressed': String(st.kind === k),
    onclick: () => {
      if (st.kind === k) return;
      st.kind = k; st.genre = 0; st.list = null; st.err = ''; st.genres = []; st.detail = null;
      savePref();
      if (k === 'list') { draw(); return; }
      load();
    },
  }, l)));
  const draw = () => {
    if (st.detail) { wrap.replaceChildren(tabsRow(), ...detailView()); return; }
    const kids = [];
    kids.push(tabsRow());
    if (st.kind === 'list') {
      kids.push(...myList());
      wrap.replaceChildren(...kids); return;
    }
    if (!TMDB_OK) {
      kids.push(h('div', { class: 'callout' },
        h('b', {}, 'القسم محتاج مفتاح TMDB المجاني'),
        h('p', { class: 'note', style: 'color:var(--ink)' }, 'المفتاح بيتحط في config.js في سطر TMDB_KEY. TMDB مجاني بالكامل وبيغطي الأفلام والمسلسلات العربية ومزوّدي المشاهدة في مصر.'),
        h('p', { class: 'note' }, link('https://www.justwatch.com/eg/movies', 'أماكن مشاهدة الأفلام القانونية في مصر (JustWatch)'))));
      wrap.replaceChildren(...kids); return;
    }
    const sin = h('input', { type: 'text', placeholder: 'اسم فيلم أو مسلسل', value: st.q });
    const go = () => { const v = sin.value.trim(); if (v === st.q) return; st.q = v; st.list = null; load(); };
    inpEnter(sin, go);
    kids.push(h('div', { class: 'cnt', style: 'gap:6px;margin:2px 0 8px' }, sin, h('button', { type: 'button', class: 'btn', onclick: go }, 'دوّر')));
    if (!st.q) {
      kids.push(h('div', { class: 'subtabs', style: 'flex-wrap:wrap' }, ...CIN_ORIGINS.map(([k, l]) => h('button', {
        type: 'button', class: 'subtab', 'aria-pressed': String(st.origin === k),
        onclick: () => { if (st.origin === k) return; st.origin = k; st.list = null; st.err = ''; load(); },
      }, l))));
      kids.push(h('div', { class: 'subtabs' }, ...[['pop', 'الأكثر شعبية'], ['new', 'الأحدث']].map(([k, l]) => h('button', {
        type: 'button', class: 'subtab', 'aria-pressed': String(st.sort === k),
        onclick: () => { if (st.sort === k) return; st.sort = k; st.list = null; st.err = ''; load(); },
      }, l))));
      const chips = [h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(st.genre === 0), onclick: () => { st.genre = 0; st.list = null; load(); } }, 'كل الأنواع')]
        .concat(st.genres.map(g => h('button', {
          type: 'button', class: 'subtab', 'aria-pressed': String(st.genre === g.id),
          onclick: () => { if (st.genre === g.id) return; st.genre = g.id; st.list = null; load(); },
        }, g.name)));
      kids.push(h('div', { class: 'subtabs', style: 'flex-wrap:nowrap;overflow-x:auto;padding:2px 0 6px;scrollbar-width:none;white-space:nowrap' }, ...chips));
      kids.push(h('div', { class: 'subtabs', style: 'flex-wrap:nowrap;overflow-x:auto;padding:2px 0 6px;scrollbar-width:none;white-space:nowrap' },
        h('button', {
          type: 'button', class: 'subtab', 'aria-pressed': String(st.eg),
          onclick: () => { st.eg = !st.eg; if (st.eg) st.free = false; st.list = null; load(); },
        }, 'متاح في مصر بس'),
        h('button', {
          type: 'button', class: 'subtab', 'aria-pressed': String(st.free),
          onclick: () => { st.free = !st.free; if (st.free) st.eg = false; st.list = null; load(); },
        }, 'مجاني/إعلانات بس'),
        h('a', { class: 'subtab', href: 'https://www.justwatch.com/eg/' + (st.kind === 'movie' ? 'movies' : 'tv-shows'), target: '_blank', rel: 'noopener noreferrer', style: 'text-decoration:none' }, 'كل المنصات في مصر')));
    }
    if (st.loading) kids.push(h('p', { class: 'note' }, 'بجيب من TMDB...'));
    if (st.err) kids.push(h('div', { class: 'callout' }, h('p', {}, 'مش عارف أجيب القايمة دلوقتي.'), h('p', { class: 'note', dir: 'ltr', style: 'text-align:left' }, st.err), h('button', { type: 'button', class: 'btn', onclick: () => load() }, 'حاول تاني')));
    if (st.list && !st.loading) {
      if (!st.list.length) kids.push(h('p', { class: 'note' }, st.q ? 'مفيش نتيجة بالاسم ده. جرّب اسم تاني بالإنجليزي أو العربي.' : 'مفيش نتايج بالفلتر ده. جرّب نوع أو بلد تاني.'));
      for (const e of st.list) {
        const item = { kind: st.kind, id: e.id, t: e.t, y: e.y, p: e.p };
        kids.push(h('div', { class: 'goal', style: 'display:flex;gap:10px;align-items:flex-start' },
          e.p ? h('img', { src: TMDB_IMG + e.p, alt: '', loading: 'lazy', style: 'width:56px;height:84px;object-fit:cover;border-radius:8px;flex:0 0 auto' })
            : h('div', { style: 'width:56px;height:84px;border-radius:8px;flex:0 0 auto;background:rgba(44,56,51,.09)' }),
          h('div', { style: 'min-width:0;flex:1' },
            h('div', { class: 'goalhead' }, h('button', { type: 'button', style: 'background:none;border:0;padding:0;font:inherit;color:inherit;text-align:right;cursor:pointer', onclick: () => openDetail(st.kind, e.id) }, e.t), e.v ? h('span', { class: 'note', style: 'margin:0' }, '★ ' + e.v.toFixed(1)) : ''),
            h('p', { class: 'note' }, [e.y, e.g.join(' / ')].filter(Boolean).join(' · ') || 'من غير تاريخ'),
            e.o ? h('p', { class: 'note' }, e.o + (e.o.length >= 130 ? '…' : '')) : '',
            h('div', { class: 'cnt', style: 'gap:6px;flex-wrap:wrap' },
              h('button', { type: 'button', class: 'btn', style: 'padding:6px 10px', onclick: () => openDetail(st.kind, e.id) }, 'التفاصيل والمنصات'),
              h('button', { type: 'button', class: 'btn' + (cineIn('want', st.kind, e.id) ? ' main' : ''), style: 'padding:6px 10px', onclick: () => { cineToggle('want', item); draw(); } }, cineIn('want', st.kind, e.id) ? '✓ بعدين' : '＋ بعدين'),
              h('button', { type: 'button', class: 'btn' + (cineIn('done', st.kind, e.id) ? ' main' : ''), style: 'padding:6px 10px', onclick: () => { cineToggle('done', item); draw(); } }, cineIn('done', st.kind, e.id) ? '✓ خلصته' : 'خلصته')))));
      }
      if (st.more) kids.push(h('div', { class: 'cnt', style: 'margin-top:10px' }, h('button', { type: 'button', class: 'btn', onclick: () => { st.page++; load(true); } }, 'شوف كمان')));
      kids.push(h('p', { class: 'note' }, 'اضغط على اسم العنوان تشوف التفاصيل والممثلين والمنصات في مصر. القسم ده مافيهوش أي لينكات قرصنة.'));
    }
    if (st.kind === 'tv') kids.push(tvToday());
    kids.push(h('p', { class: 'note', dir: 'ltr', style: 'text-align:left;opacity:.75;font-size:11px' }, TMDB_ATTR));
    wrap.replaceChildren(...kids);
  };
  const tvToday = () => {
    const box = h('div', {});
    const btn = h('button', { type: 'button', class: 'btn', onclick: async () => {
      btn.disabled = true; btn.textContent = 'بجيب حلقات النهاردة...';
      try {
        const iso2 = iso(new Date());
        const r = await fetch('https://api.tvmaze.com/schedule/web?date=' + iso2 + '&embed=show');
        if (!r.ok) throw new Error('TVmaze ' + r.status);
        const raw = await r.json();
        const list = (raw || []).map(x => {
          const sh = (x._embedded && x._embedded.show) || x.show;
          if (!sh) return null;
          if (['Scripted', 'Animation', 'Documentary', 'Reality'].indexOf(sh.type) < 0) return null;
          return { show: sh.name, ep: x.name || (x.number ? 'حلقة ' + x.number : ''), lang: sh.language || '', net: (sh.network && sh.network.name) || (sh.webChannel && sh.webChannel.name) || '' };
        }).filter(Boolean).slice(0, 24);
        box.replaceChildren(...(list.length ? list.map(e => h('div', { class: 'goal' },
          h('div', { class: 'goalhead' }, h('b', {}, e.show), h('span', { class: 'note', style: 'margin:0' }, e.lang)),
          h('p', { class: 'note' }, (e.ep ? e.ep + ' · ' : '') + (e.net ? 'على ' + e.net : 'منصة رقمية')),
          h('div', { class: 'cnt' }, h('a', { class: 'btn', style: 'padding:6px 10px;text-decoration:none', href: jwLink(e.show), target: '_blank', rel: 'noopener noreferrer' }, 'أماكن المشاهدة القانونية'))))
          : [h('p', { class: 'note' }, 'TVmaze ماسجلش حلقات النهاردة.')]));
        btn.remove();
      } catch (e) { btn.disabled = false; btn.textContent = 'حاول تاني'; box.replaceChildren(h('p', { class: 'note', dir: 'ltr', style: 'text-align:left' }, String(e.message || e))); }
    } }, 'حلقات النهاردة (TVmaze)');
    return h('div', { class: 'callout', style: 'margin-top:12px' }, h('b', {}, 'مواعيد الحلقات'), h('p', { class: 'note' }, 'TVmaze بيقول الحلقات اللي بتنزل النهاردة على القنوات والمنصات.'), btn, box);
  };
  draw(); load();
  return sec('cinema', 'أفلام ومسلسلات', 'أفلام ومسلسلات · نوع · بلد المنشأ · فين تتفرج قانوني في مصر', wrap);
};

// ===== نشاط الأسبوع للعيلة =====
const FAMILY_FUN = [
  { t: 'حفلة موسيقى في البيت', w: 'البيت', c: 'مجاني', p: ['شغّل أغاني هادية', 'بطانية على الأرض', 'لعبة خشخشة أو طاسة'], d: 'نصف ساعة أغاني وهزّ للبيبي في النور الهادي.' },
  { t: 'مشي في حديقة قريبة', w: 'بره', c: 'مجاني', p: ['عربة البنت', 'مية ولبس خفيف', 'مظلة أو كاب'], d: 'مشي هادي وقت العصر وشوية هواء نضيف.' },
  { t: 'يوم الصور', w: 'البيت', c: 'مجاني', p: ['موبايل بذاكرة فاضية', 'بطانية بلون نضيف', 'لبس نضيف للبنت'], d: '١٠ صور لعيلة صغيرة، وتختاروا أحسن واحدة تتطبع.' },
  { t: 'لعب مية في البانيو', w: 'البيت', c: 'مجاني', p: ['مية دافية', 'كوبيات بلاستيك', 'فوطة كبيرة'], d: '١٥ دقيقة لعب مية بمراقبة كاملة.' },
  { t: 'حكاية قبل النوم بصوت', w: 'البيت', c: 'مجاني', p: ['كتاب قصص قصير', 'نور خافت'], d: 'حكاية ٥ دقايق بصوت هادي كل يوم قبل النوم.' },
  { t: 'خبز أو عجين مع بعض', w: 'البيت', c: 'رخيص', p: ['دقيق ومية وخميرة', 'طبق كبير'], d: 'اعملوا عجينة بسيطة والبنت تلمس وتلعب.' },
  { t: 'زيارة حديقة الحيوان', w: 'بره', c: 'رخيص', p: ['تذاكر', 'مية وسناكس', 'عربة'], d: 'ساعتين بالكتير، صباح بدري قبل الحر.' },
  { t: 'ألبوم صور العيلة', w: 'البيت', c: 'رخيص', p: ['صور مطبوعة', 'ألبوم', 'قلم'], d: 'رتّبوا صور آخر ٣ شهور واكتبوا تحتها تاريخ.' },
  { t: 'عزومة بسيطة للأهل', w: 'البيت', c: 'رخيص', p: ['شاي وحاجة حلوة', 'ترتيب الصالة'], d: 'عزومة خفيفة، الجو الاجتماعي بيفرق.' },
  { t: 'وقت مساج للبيبي', w: 'البيت', c: 'مجاني', p: ['زيت أطفال', 'فوطة', 'أوضة دافية'], d: 'مساج ١٠ دقايق بعد الحمام — بيهدي البنت ويريّحها.' },
  { t: 'رحلة سوق الحي', w: 'بره', c: 'مجاني', p: ['قايمة مشتريات', 'شنطة'], d: 'مشي قصير للسوق، البنت تتفرج على الناس والألوان.' },
  { t: 'يوم من غير شاشات', w: 'البيت', c: 'مجاني', p: ['تحديد اليوم', 'لعبة أو كتاب بديل'], d: 'يوم كامل من غير موبايل في إيد الكبار قدام البنت.' },
  { t: 'زرع حاجة بسيطة', w: 'البيت', c: 'رخيص', p: ['أصيص', 'تراب', 'بذور سريعة (جرجير)'], d: 'ازرعوا جرجير على الشباك وتابعوا النمو كل أسبوع.' },
  { t: 'قهوة على البحر أو النيل', w: 'بره', c: 'رخيص', p: ['مشروب واحد', 'جلسة قريبة'], d: 'جلسة هادية نص ساعة تغيير جو.' },
  { t: 'ليلة أفلام عائلية قصيرة', w: 'البيت', c: 'مجاني', p: ['فيلم كرتون قصير', 'فشار'], d: 'فيلم ٣٠ دقيقة والنور واطي.' },
  { t: 'زيارة الجدود', w: 'بره', c: 'مجاني', p: ['ميعاد مسبق', 'لبس نضيف'], d: 'زيارة قصيرة بتفرح الكل وبتقوّي الصلة.' },
];
BUILTIN.familyfun = () => {
  const done = store.get('familyfun', { weeks: {} });
  const wk = (() => { const d = new Date(); const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return t.getUTCFullYear() + '-W' + String(Math.ceil((((t - y0) / 86400000) + 1) / 7)).padStart(2, '0'); })();
  const idx = n => (Math.abs(Array.from(wk).reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7)) + n) % FAMILY_FUN.length;
  const cur = FAMILY_FUN[idx(0)];
  const isDone = !!done.weeks[wk];
  const card = (a, label, k) => h('div', { class: 'goal' },
    h('div', { class: 'goalhead' }, h('b', {}, a.t), h('span', { class: 'note', style: 'margin:0' }, label)),
    h('p', { class: 'note' }, a.d),
    h('p', { class: 'note' }, 'المكان: ' + a.w + ' · التكلفة: ' + a.c),
    h('div', { class: 'callout' }, h('b', {}, 'تحضير سريع'), ...a.p.map(x => h('p', { class: 'note', style: 'color:var(--ink);margin:2px 0' }, '• ' + x))),
    k === 0 ? h('button', { type: 'button', class: 'btn' + (isDone ? '' : ' main'), onclick: () => { done.weeks[wk] = !isDone; store.set('familyfun', done); credit('familyfun-' + wk, true); draw(); } }, isDone ? 'اتعمل ✓' : 'خلصناها ✓') : null);
  const box = h('div', {});
  const draw = () => {
    const rows = [card(cur, 'نشاط الأسبوع', 0)];
    rows.push(h('div', { class: 'era' }, 'الأسابيع الجاية'));
    for (let i = 1; i <= 3; i++) rows.push(card(FAMILY_FUN[idx(i)], 'بعد ' + i + ' أسبوع', i));
    rows.push(h('p', { class: 'note' }, 'نشاط جديد كل أسبوع، مناسب لبنت ٩ شهور، في مصر، مجاني أو رخيص. اللي بيتعلم ✓ بيتحسب في إنجازك.'));
    box.replaceChildren(...rows);
  };
  draw();
  return sec('familyfun', 'نشاط الأسبوع للعيلة', 'نشاط جديد كل أسبوع — للبيت وبره', box);
};

BUILTIN.settings = () => {
  const apply = on => { if (on) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme; };
  const v = store.get('theme', { dark: false });
  return sec('settings', 'الإعدادات', 'الشكل',
    check('الوضع الليلي', v.dark, on => { v.dark = on; store.set('theme', v); apply(on); }),
    h('p', { class: 'note' }, 'الاختيار بيتحفظ وبيشتغل أول ما تفتح الموقع.'),
    h('p', { class: 'note' }, 'النسخة ' + APP_V + ' · ' + (('serviceWorker' in navigator && navigator.serviceWorker.controller) ? 'محدّث' : 'أول تحميل')),
    h('div', { style: 'margin-top:14px' }, backup()));
};

// ----- custom sections from config.js -----
function customSection(c) {
  const key = 'c.' + c.id;
  if (c.type === 'checklist') return sec(c.id, c.title, c.label || '', ...(c.daily ? dailyChecklist(key, c.items, 'c.' + c.id + '.') : (() => { const v = store.get(key, []); return c.items.map((t, i) => check(t, v.includes(i), on => { const s = store.get(key, []); store.set(key, on ? [...s, i] : s.filter(x => x !== i)); })); })()));
  if (c.type === 'links') return sec(c.id, c.title, c.label || '', ...c.items.map(it => h('div', { class: 'row' }, h('b', {}, link(it.url, it.name)), h('span', {}, it.note || ''))));
  if (c.type === 'text') return sec(c.id, c.title, c.label || '', ...[].concat(c.body || []).map(t => h('p', {}, t)));
  return notesSection(c.id, c.title, c.label || '', key, [['note', c.fieldLabel || 'اكتب هنا']], c.intro);
}

// ----- backup (data lives only in this browser, so offer export / import) -----
function backup() {
  const ta = h('textarea', { 'aria-label': 'كود البيانات', placeholder: 'الكود هيظهر هنا بعد ما تدوس «انسخ البيانات»' });
  const msg = h('p', { class: 'note' });
  const len = h('p', { class: 'note' });
  const fill = () => { const txt = JSON.stringify(store.all()); ta.value = txt; store.set('lastExport', Date.now()); len.textContent = 'حجم الكود: ' + fmt(txt.length) + ' حرف. '; return txt; };
  const copy = async () => {
    const txt = fill();
    let ok = false;
    try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) { ok = false; }
    if (!ok) { try { ta.focus(); ta.select(); ok = document.execCommand('copy'); } catch (e) { ok = false; } }
    msg.textContent = ok
      ? 'اتنسخ ✓ — افتح التطبيق من الشاشة الرئيسية، الإعدادات ← «استرجع من كود»، والصق.'
      : 'مقدرتش أنسخ لوحدي. الكود ظاهر تحت: دوس عليه واختار «تحديد الكل» ← «نسخ».';
    if (!ok) { ta.focus(); ta.select(); }
  };
  const restore = async () => {
    let txt = ta.value.trim();
    if (!txt) { try { txt = (await navigator.clipboard.readText()).trim(); } catch (e) { txt = ''; } }
    if (!txt) { msg.textContent = 'مفيش كود. الصق الكود في الخانة اللي تحت الأول.'; return; }
    try {
      const o = JSON.parse(txt);
      if (!o || typeof o !== 'object') throw new Error('bad');
      let n = 0;
      for (const [k, v] of Object.entries(o)) { store.set(k, v); n++; }
      msg.textContent = 'تم ✓ — رجّعت ' + fmt(n) + ' مجموعة بيانات. بعمل تحديث للصفحة...';
      setTimeout(() => location.reload(), 700);
    } catch (e) { msg.textContent = 'الكود ده مش سليم — اتأكد إنك نسخته كله من الأول للآخر.'; }
  };
  return h('div', {}, h('h2', {}, 'نقل البيانات بين سفاري وأيقونة الشاشة الرئيسية'),
    h('p', { class: 'note' }, 'آيفون بيدي أيقونة الشاشة الرئيسية مخزن بيانات لوحده، منفصل عن سفاري. عشان كده أول ما تفتحها بتلاقيها فاضية. الحل: كود واحد تنقله مرة واحدة.'),
    h('div', { class: 'callout' },
      h('b', {}, 'الخطوات'),
      h('p', { class: 'note', style: 'color:var(--ink)' }, '١) افتح الموقع من سفاري (اللي فيه بياناتك) ← الإعدادات ← «انسخ البيانات».'),
      h('p', { class: 'note', style: 'color:var(--ink)' }, '٢) اقفل سفاري، وافتح التطبيق من الأيقونة على الشاشة الرئيسية.'),
      h('p', { class: 'note', style: 'color:var(--ink)' }, '٣) جوه التطبيق: الإعدادات ← «استرجع من كود» ← الصق الكود في الخانة ← «استورد».'),
      h('p', { class: 'note', style: 'color:var(--ink)' }, 'بعد كده البيانات بتفضل محفوظة جوه الأيقونة لوحدها، وبتفضل موجودة لما تقفل وتفتح.')),
    h('button', { type: 'button', class: 'btn main', onclick: copy }, 'انسخ البيانات'),
    ta,
    h('button', { type: 'button', class: 'btn', onclick: restore }, 'استرجع من كود'),
    h('button', { type: 'button', class: 'btn', onclick: () => { try { const o = JSON.parse(ta.value); for (const [k, v] of Object.entries(o)) store.set(k, v); msg.textContent = 'تم. بعمل تحديث للصفحة...'; setTimeout(() => location.reload(), 600); } catch (e) { msg.textContent = 'الكود مش سليم.'; } } }, 'استورد من الخانة'),
    len, msg,
    h('p', { class: 'note' }, storageOK ? 'التخزين شغال في المتصفح ده.' : 'المتصفح مانع التخزين (يمكن وضع الخصوصية) — البيانات هتضيع لما تقفل الصفحة.'));
}

// ---------- boot ----------
const TITLES = { cinema: 'أفلام ومسلسلات', familyfun: 'نشاط الأسبوع للعيلة', salah: 'صلواتي', tasbeeh: 'التسبيح', intention: 'نية وتعلّم', gratitude: 'الامتنان', baby: 'سجل البنت', family: 'ركن العيلة', meals: 'الأكل والشراء', focus: 'جلسات التركيز', breath: 'تنفس', notes: 'ملاحظات', calc: 'الحاسبة', brain: 'لعبة الذاكرة', matrix: 'مصفوفة المهام', precommit: 'التزام بكرة', wheel: 'عجلة الحياة', deferred: 'قايمة المؤجل', reading: 'القراءة', nowithout: 'أيام من غير', challenge: 'تحدي الشهر', calendar: 'تقويم الشهر', stats: 'إحصائيات الشهر', score: 'درجة الإنتاجية', rewards: 'نقاطي', tree: 'شجرتك', gym: 'سجل التمرين', body: 'الجسم كامل', clinic: 'العيادة', translate: 'ترجمة', food: 'السعرات والمكونات', images: 'صور من وصف', predict: 'توقعاتي', cards: 'كروت المراجعة', settings: 'الإعدادات', quote: 'اقتباس اليوم', trends: 'الاتجاهات', night: 'مراجعة الليلة', goals: 'أهدافي', habits: 'عاداتي', water: 'مية وحركة', mood: 'نومي وطاقتي', expenses: 'مصاريف اليوم', money: 'الفلوس', goal: 'هدف ١٠ سنين', back: 'الضهر', workout: 'تمرين البيت', games: 'الماتشات', lunch: 'الغداء', lesson: 'درس الفلوس', commit: 'الالتزامات', debts: 'الديون', zakat: 'الزكاة', question: 'سؤال اليوم', fb: 'فيسبوك', history: 'التاريخ', kid: 'ركن البنت', week: 'مراجعة الأسبوع', ideas: 'أفكار جديدة', wird: 'القرآن',quran: 'المصحف', am: 'أذكار الصباح', pm: 'أذكار المساء', full: 'الأذكار كاملة' };
// ===== أيقونات SVG =====
function svgIcon(key, cls) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none');
  s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.8');
  s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
  s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', cls || 'svgic');
  s.innerHTML = SVGS[ICON_SVG[key] || key] || SVGS.sparkle;
  return s;
}

// ===== التنقل بالشاشات =====
let tabBar, moreGrid, backRowEl, backTitleEl, menuEl, backGo = null, currentArea = 'home', menuMode = false, treeStrip = null, subStrip = null;
const subState = {};
const SECTION_THEME = { mood: 'night' };
function areaOf(id) {
  for (const [a, def] of Object.entries(AREAS)) if (def.secs.includes(id)) return a;
  return 'tools';
}
if (!TITLES.play) { TITLES.play = 'ألعاب'; ICONS.play = '🎮'; }
if (typeof registerGames === 'function' && !BUILTIN.play) registerGames();
// ===== بنك الكلمات المتغيرة على الرئيسية (مصري، دافي، من غير وعظ) =====
const ROT_LINES = [
  {"t": "إنت أقوى من اليوم اللي فات."},
  {"t": "خطوة صغيرة النهاردة أحسن من خطة كبيرة بكرة."},
  {"t": "مش لازم تكون كامل، لازم تكون ماشي."},
  {"t": "تعبك مش بيروح هدر، حتى لو مش شايف النتيجة دلوقتي."},
  {"t": "إنت دكتور شاطر، والبنت بتكبر وهي فخورة بيك."},
  {"t": "خد نفس عميق، الدنيا مش مستعجلة عليك."},
  {"t": "ابدأ بأسهل حاجة في القايمة، والباقي هيمشي."},
  {"t": "الراحة جزء من الشغل، مش عكسها."},
  {"t": "اتفرح باللي خلصته، مش بس باللي لسه."},
  {"t": "الصبر على الفلوس بيجيب أكتر من العجلة."},
  {"t": "كل مرة تصحى وتكمل، ده إنجاز في حد ذاته."},
  {"t": "إنت بتبني حاجة كبيرة بحاجات صغيرة كل يوم."},
  {"t": "مش كل يوم بيبقى حلو، بس كل يوم بيعدّي بيك لفوق."},
  {"t": "اللي بتعمله مع العيال في العيادة بيفرق أكتر مما تتخيل."},
  {"t": "خلّي هدفك النهاردة: حاجة واحدة تخلصها صح."},
  {"t": "لو تعبت، ده معناه إنك بتعمل حاجة، مش إنك ضعيف."},
  {"t": "إنت مش متأخر، إنت في الطريق بتاعك."},
  {"t": "النهاردة ممكن تبقى أحسن من امبارح بـ ١٪."},
  {"t": "إيدك اللي بتعالج، وقلبك اللي بيطمن، دول سلاحك."},
  {"t": "اللي زرعته الشهر اللي فات بيطلع دلوقتي."},
  {"t": "متقارنش نفسك بحد، قارن نفسك بنفسك من سنة."},
  {"t": "لحظة راحة النهاردة بترجعك أقوى بكرة."},
  {"t": "إنت بتتعلم حتى وإنت بتغلط."},
  {"t": "خلي عندك حاجة صغيرة بتتبسطك كل يوم."},
  {"t": "البيت اللي فيه حنية، إنت بتبنيه كل يوم."},
  {"t": "افصل بين الشغل والراحة، الاتنين محتاجينك."},
  {"t": "لو الشغل كتير، رتّبه بدل ما تخاف منه."},
  {"t": "كل باب صعب بتعديه بيخليك أوسع."},
  {"t": "إنت مش لوحدك في الطريق ده."},
  {"t": "افتكر ليه بدأت، ده بيرجّع الطاقة."},
  {"t": "شكراً لنفسك إنك كملت لحد هنا."},
  {"t": "الليل بيروح، والصبح بيجيب فرصة جديدة."},
  {"t": "إنت بتستاهل تشوف نتيجة تعبك."},
  {"t": "الشغل الهادي المنتظم بيغلب الحماس المؤقت."},
  {"t": "متستصغرش أي حاجة عملتها لنفسك."},
  {"t": "كل مرة تقول هعملها وتعملها، بتكبر شوية."},
  {"t": "الدنيا بتحب اللي بيحاول تاني."},
  {"t": "خلّي هدفك واضح، والباقي هيتظبط."},
  {"t": "اللي فات درس، مش حكم."},
  {"t": "إنت أكتر حد يقدر يفهم اللي جواك، اسمعه."},
  {"t": "يومك مش لازم يبقى مثالي، لازم يبقى ليك."},
  {"t": "قلبك الطيب ده نعمة، حافظ عليه."},
  {"t": "خد الأمور ببساطة، التعقيد مش دايماً ذكاء."},
  {"t": "النجاح مش سريع، بس بيفضل."},
  {"t": "حاول تتبسم النهاردة لنفسك في المراية."},
  {"t": "أي حاجة بتعملها بحب، بتطلع أحسن."},
  {"t": "إنت بتبني مستقبل بنتك بقراراتك الصغيرة."},
  {"t": "الجهد اللي محدش شافه، هو اللي بيفرق."},
  {"t": "الفلوس محتاجة ترتيب، مش قلق."},
  {"t": "لو الدنيا ضغطت عليك، خد خطوة واحدة بس."},
  {"t": "شكر النعمة بيجيب نعمة أكبر."},
  {"t": "إنت مش محتاج توصل بسرعة، محتاج توصل سليم."},
  {"t": "كل يوم بتصحى فيه فرصة تصلّح حاجة."},
  {"t": "خليك لطيف مع نفسك، إنت بتعمل اللي تقدر عليه."},
  {"t": "اللي بتعمله دلوقتي، حد هيفتخر بيه بعدين."},
  {"t": "جسمك بيحبك لما تنام بدري."},
  {"t": "حتى لو الدنيا مش واضحة، إنت ماشي صح."},
  {"t": "الشغل اللي بتحبه مش هيتعبك بنفس الطريقة."},
  {"t": "إنت بتكبر كل يوم، حتى لو مش حاسس."},
  {"t": "مفيش مشكلة تبدأ من أول السطر تاني."},
  {"t": "اللي بيتعب النهاردة بيرتاح بكرة."},
  {"t": "خلي عندك وقت محدش ياخده منك."},
  {"t": "إنت أذكى من القلق اللي في دماغك."},
  {"t": "كل نجاح صغير بيشد اللي بعده."},
  {"t": "حاول تعمل حاجة النهاردة تفتكرها بكرة."},
  {"t": "إنت بتساعد ناس كل يوم، ساعد نفسك شوية."},
  {"t": "الأمل مش سذاجة، ده وقود."},
  {"t": "خليك فخور إنك بتحاول."},
  {"t": "البس اللي بيريحك، واعمل اللي بيريحك."},
  {"t": "الدنيا فيها حاجات حلوة لسه هتشوفها."},
  {"t": "إنت بإيدك وقلبك بتعمل حاجة ناس كتير متقدرهاش."},
  {"t": "الوقت اللي بتديه لنفسك مش مضيعة."},
  {"t": "خلّي خطتك قابلة للتنفيذ، مش للعرض."},
  {"t": "أي حاجة بتعملها كل يوم بتبقى جزء منك."},
  {"t": "إنت تستاهل راحة من غير ذنب."},
  {"t": "اللي بيتعب في الأول بيتبسط في الآخر."},
  {"t": "قول لنفسك كلمة تشجعك، واسمعها بجد."},
  {"t": "الدنيا بتتظبط لما تبدأ تتحرك."},
  {"t": "خلّي النهاردة بسيط، هتحبه أكتر."},
  {"t": "إنت مش رقم في شغل، إنت دكتور بيمسّ حياة ناس."},
  {"t": "كل مرة تخلص حاجة، اكتبها، هتتبسط."},
  {"t": "متخافش تطلب مساعدة، ده ذكاء."},
  {"t": "لو زهقت، غيّر الطريقة مش الهدف."},
  {"t": "إنت بتعمل أحسن من اللي كنت بتعمله من سنة."},
  {"t": "الحياة أهدى لما تحدد أولوياتك."},
  {"t": "كل حاجة بتيجي في وقتها، بس إنت كمّل."},
  {"t": "خلي فيه حاجة صغيرة بتحبها في يومك."},
  {"t": "إنت بدأت، وده أصعب جزء."},
  {"t": "يوم صعب مش معناه سنة صعبة."},
  {"t": "ادعي لنفسك بالخير، إنت تستاهله."},
  {"t": "فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا ۞ إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا", "s": "سورة الشرح ٥–٦"},
  {"t": "وَمَن يَتَوَكَّلْ عَلَى ٱللَّهِ فَهُوَ حَسْبُهُۥٓ", "s": "سورة الطلاق ٣"},
  {"t": "أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ", "s": "سورة الرعد ٢٨"},
  {"t": "وَلَا تَهِنُوا۟ وَلَا تَحْزَنُوا۟ وَأَنتُمُ ٱلْأَعْلَوْنَ إِن كُنتُم مُّؤْمِنِينَ", "s": "سورة آل عمران ١٣٩"},
  {"t": "يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱسْتَعِينُوا۟ بِٱلصَّبْرِ وَٱلصَّلَوٰةِ ۚ إِنَّ ٱللَّهَ مَعَ ٱلصَّـٰبِرِينَ", "s": "سورة البقرة ١٥٣"},
  {"t": "وَقُل رَّبِّ زِدْنِى عِلْمًا", "s": "سورة طه ١١٤"},
  {"t": "هَلْ جَزَآءُ ٱلْإِحْسَـٰنِ إِلَّا ٱلْإِحْسَـٰنُ", "s": "سورة الرحمن ٦٠"},
  {"t": "وَٱلَّذِينَ جَـٰهَدُوا۟ فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا ۚ وَإِنَّ ٱللَّهَ لَمَعَ ٱلْمُحْسِنِينَ", "s": "سورة العنكبوت ٦٩"},
  {"t": "فَٱذْكُرُونِىٓ أَذْكُرْكُمْ وَٱشْكُرُوا۟ لِى وَلَا تَكْفُرُونِ", "s": "سورة البقرة ١٥٢"},
  {"t": "وَأَن لَّيْسَ لِلْإِنسَـٰنِ إِلَّا مَا سَعَىٰ", "s": "سورة النجم ٣٩"},
  {"t": "لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ", "s": "سورة إبراهيم ٧"},
  {"t": "وَمَن يَتَّقِ ٱللَّهَ يَجْعَل لَّهُۥ مَخْرَجًا", "s": "سورة الطلاق ٢"},
  {"t": "«إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى»", "s": "صحيح البخاري"},
  {"t": "«الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ»", "s": "صحيح البخاري"},
  {"t": "«لا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ»", "s": "صحيح البخاري"},
  {"t": "«مَنْ كَانَ فِي حَاجَةِ أَخِيهِ كَانَ اللَّهُ فِي حَاجَتِهِ»", "s": "صحيح البخاري"},
  {"t": "«وَالْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ»", "s": "صحيح البخاري"},
  {"t": "«خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ»", "s": "صحيح البخاري"},
  {"t": "«أَحَبَّ الأَعْمَالِ أَدْوَمُهَا إِلَى اللَّهِ، وَإِنْ قَلَّ»", "s": "صحيح البخاري"},
  {"t": "«مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ»", "s": "صحيح مسلم"},
  {"t": "«وَمَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ»", "s": "صحيح مسلم"},
  {"t": "«إِنَّ اللَّهَ كَتَبَ الإِحْسَانَ عَلَى كُلِّ شَىْءٍ»", "s": "صحيح مسلم"},
  {"t": "«مَنْ دَلَّ عَلَى خَيْرٍ فَلَهُ مِثْلُ أَجْرِ فَاعِلِهِ»", "s": "صحيح مسلم"},
  {"t": "«الطُّهُورُ شَطْرُ الإِيمَانِ»", "s": "صحيح مسلم"},
  {"t": "«تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ»", "s": "سنن الترمذي"},
  {"t": "«اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ وَأَتْبِعِ السَّيِّئَةَ الْحَسَنَةَ تَمْحُهَا وَخَالِقِ النَّاسَ بِخُلُقٍ حَسَنٍ»", "s": "سنن الترمذي"},
  {"t": "«على قدر أهل العزم تأتي العزائم، وتأتي على قدر الكرام المكارم»", "s": "المتنبي"},
  {"t": "«وما نيل المطالب بالتمني، ولكن تؤخذ الدنيا غلابا»", "s": "أحمد شوقي"},
  {"t": "«Remembering that you are going to die is the best way I know to avoid the trap of thinking you have something to lose.»", "s": "ستيف جوبز، خطاب ستانفورد ٢٠٠٥"},
  {"t": "العلم في الصغر كالنقش على الحجر.", "s": "مثل عربي"},
  {"t": "من جدّ وجد، ومن زرع حصد.", "s": "مثل عربي"},
  {"t": "الصبر مفتاح الفرج.", "s": "مثل عربي"},
  {"t": "نفسك إن لم تشغلها بالحق شغلتك بالباطل.", "s": "حكمة"},
  {"t": "اللي بيشتغل على نفسه سنة، أحسن من اللي مستني ظروفه تتغير.", "s": "حكمة"},
  {"t": "الوقت اللي بيعدي مش بيرجع، بس اللي جاي لسه في إيدك.", "s": "حكمة"},
  {"t": "جرّب تمشي ١٠ دقايق بعد الغدا، هترجع أنشط من أي قهوة."},
  {"t": "اقفل الموبايل نص ساعة النهاردة واقعد مع بنتك من غير شاشة."},
  {"t": "اكتب ٣ حاجات شاكرها قبل ما تنام، هتلاقي نومك أهدى."},
  {"t": "سجّل مصاريف النهاردة دلوقتي، مش بكرة. ٣٠ ثانية وتخلص."},
  {"t": "ابدأ يومك بأصعب مهمة، والباقي هيبقى سهل."},
  {"t": "اشرب كوباية مية كل ما تقوم من على المكتب."},
  {"t": "٥ دقايق ضهر قبل النوم أحسن من ساعة وجع بعد سنة."},
  {"t": "قول لأهلك كلمة حلوة النهاردة، من غير مناسبة."},
  {"t": "راجع مصاريف الشهر في ٥ دقايق، وشوف فين الفلوس بتتسرّب."},
  {"t": "اقرا صفحة واحدة بس، بس كل يوم."},
  {"t": "خد ٥ دقايق راحة كل ساعة شغل، تركيزك هيرجع أحسن."},
  {"t": "سجّل حاجة واحدة كويسة عملتها النهاردة، حتى لو صغيرة."},
];
let rotLast = -1;
function rotLine() {
  const el = document.getElementById('rotline');
  if (!el) return;
  if (rotLast < 0) { try { rotLast = Number(localStorage.getItem('mk.rotLast') || -1); } catch (e) { rotLast = -1; } }
  let i = Math.floor(Math.random() * ROT_LINES.length);
  if (ROT_LINES.length > 1 && i === rotLast) i = (i + 1 + Math.floor(Math.random() * (ROT_LINES.length - 1))) % ROT_LINES.length;
  rotLast = i;
  try { localStorage.setItem('mk.rotLast', String(i)); } catch (e) {}
  const item = ROT_LINES[i];
  const lineText = (typeof item === 'string') ? item : item.t;
  const lineSrc = (typeof item === 'string') ? '' : (item.s || '');
  el.textContent = '';
  el.append(document.createTextNode(lineText));
  if (lineSrc) { const sp = document.createElement('span'); sp.className = 'rot-src'; sp.textContent = lineSrc; el.append(sp); }
  el.classList.remove('fadein');
  void el.offsetWidth;
  el.classList.add('fadein');
}

function titleOf(id) { const c = CUSTOM.find(x => x.id === id); return c ? c.title : TITLES[id]; }
function paint() {
  const a = currentArea;
  const themeKey = (menuMode && currentSection) ? (SECTION_THEME[currentSection] || areaOf(currentSection)) : a;
  document.body.dataset.area = themeKey;  if (a === 'home' && !menuMode && typeof rotLine === 'function') rotLine();
  const heroEl = document.getElementById('hero');
  if (heroEl) heroEl.classList.toggle('heroOff', !(a === 'home' && !menuMode));

  const sub = !MAIN_AREAS.includes(a) && a !== 'more' && !menuMode;
  const isArea = !menuMode && a !== 'home' && a !== 'more' && AREAS[a];
  if (isArea && !subState[a]) subState[a] = AREAS[a].secs[0];
  document.getElementById('ach').style.display = (a === 'home' && !menuMode) ? '' : 'none';
  const appsEl = document.getElementById('homeapps');
  if (appsEl) appsEl.style.display = (a === 'home' && !menuMode) ? '' : 'none';
  menuEl.style.display = (a === 'home' && !menuMode) ? '' : 'none';
  if (prayerCard) prayerCard.style.display = (a === 'home' && !menuMode) ? '' : 'none';
  if (backupNudge) backupNudge.style.display = (a === 'home' && !menuMode) ? '' : 'none';
  if (backupNudge && a === 'home' && !menuMode) renderBackupNudge();
  moreGrid.style.display = (a === 'more' && !menuMode) ? '' : 'none';
  backRowEl.style.display = (sub || menuMode) ? '' : 'none';
  if (treeStrip) treeStrip.style.display = (treeStrip.childElementCount === 0 || (a === 'home' && !menuMode)) ? 'none' : '';
  if (subStrip) {
    subStrip.style.display = (isArea && AREAS[a].secs.length > 1) ? '' : 'none';
    if (isArea) subStrip.replaceChildren(...AREAS[a].secs.map(id =>
      h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(subState[a] === id), onclick: () => { subState[a] = id; paint(); window.scrollTo(0, 0); } },
        svgIcon(id, 'svgic'), h('span', {}, titleOf(id)))));
  }
  document.querySelectorAll('#sections > section').forEach(s => {
    s.style.display = menuMode ? (s.id === currentSection ? '' : 'none') : (isArea ? (s.id === subState[a] ? '' : 'none') : 'none');
  });
  const bk = document.getElementById('backup'); bk.style.display = (!menuMode && bk.dataset.area === a) ? '' : 'none';
  tabBar.querySelectorAll('.navtab').forEach(t => t.setAttribute('aria-pressed', String(t.dataset.tab === (sub ? 'more' : a))));
}
let currentSection = null;
function showArea(a, scrollTop) {
  if (scrollTop === undefined) scrollTop = true;
  currentArea = a; menuMode = false; currentSection = null;
  const sub = !MAIN_AREAS.includes(a) && a !== 'more';
  backGo = sub ? () => showArea('more') : null;
  if (sub && AREAS[a]) backTitleEl.textContent = AREAS[a].t;
  paint();
  if (scrollTop) window.scrollTo(0, 0);
  try { history.replaceState(null, '', '#' + a); } catch (e) {}
}
function showSection(id) {
  const from = currentArea;
  menuMode = true; currentArea = 'home'; currentSection = id;
  backGo = () => showArea(from === 'more' ? 'more' : 'home');
  backTitleEl.textContent = titleOf(id);
  paint();
  window.scrollTo(0, 0);
  try { history.replaceState(null, '', '#' + id); } catch (e) {}
}

// ===== مواقيت الصلاة: حساب محلي (من غير إنترنت ولا API) =====
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
function sunPos(jd) {
  const T = (jd - 2451545) / 36525;
  const L0 = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360;
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const C = Math.sin(M * D2R) * (1.914602 - T * (0.004817 + 0.000014 * T)) + Math.sin(2 * M * D2R) * (0.019993 - 0.000101 * T) + Math.sin(3 * M * D2R) * 0.000289;
  const omega = 125.04 - 1934.136 * T;
  const lambda = L0 + C - 0.00569 - 0.00478 * Math.sin(omega * D2R);
  const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const eps = eps0 + 0.00256 * Math.cos(omega * D2R);
  const decl = Math.asin(Math.sin(eps * D2R) * Math.sin(lambda * D2R)) * R2D;
  const y = Math.pow(Math.tan(eps * D2R / 2), 2);
  const eqTime = 4 * R2D * (y * Math.sin(2 * L0 * D2R) - 2 * e * Math.sin(M * D2R) + 4 * e * y * Math.sin(M * D2R) * Math.cos(2 * L0 * D2R) - 0.5 * y * y * Math.sin(4 * L0 * D2R) - 1.25 * e * e * Math.sin(2 * M * D2R));
  return { decl, eqTime };
}
function tzHours(date) {
  try {
    const s = new Intl.DateTimeFormat('en-US', { timeZone: TIMEZONE, timeZoneName: 'longOffset' }).formatToParts(date).find(p => p.type === 'timeZoneName').value;
    const m = s.match(/GMT([+-])(\d{1,2})(?::?(\d{2}))?/);
    if (m) return (m[1] === '-' ? -1 : 1) * (Number(m[2]) + Number(m[3] || 0) / 60);
  } catch (e) {}
  return 2;
}
// بيرجّع دقايق من نص الليل بالتوقيت المحلي
function prayerTimesFor(y, m, d) {
  const jd = (function () { let yy = y, mm = m; if (mm <= 2) { yy -= 1; mm += 12; } const A = Math.floor(yy / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + d + B - 1524.5; })();
  const { decl, eqTime } = sunPos(jd + 0.5 - tzHours(new Date(y, m - 1, d, 12)) / 24);
  const lat = CITY.lat, lon = CITY.lon;
  const noon = 720 - 4 * lon - eqTime + tzHours(new Date(y, m - 1, d, 12)) * 60;
  const hourAngle = alt => {
    const cosH = (Math.sin(alt * D2R) - Math.sin(lat * D2R) * Math.sin(decl * D2R)) / (Math.cos(lat * D2R) * Math.cos(decl * D2R));
    if (cosH > 1 || cosH < -1) return null;
    return Math.acos(cosH) * R2D;
  };
  const fajrHA = hourAngle(-PRAYER_ANGLES.fajr);
  const ishaHA = hourAngle(-PRAYER_ANGLES.isha);
  const riseHA = hourAngle(-0.833);
  const asrAlt = Math.atan(1 / (1 + Math.tan(Math.abs(lat - decl) * D2R))) * R2D;
  const asrHA = hourAngle(asrAlt);
  return {
    fajr: fajrHA == null ? null : noon - 4 * fajrHA,
    sunrise: riseHA == null ? null : noon - 4 * riseHA,
    dhuhr: noon + 1,
    asr: asrHA == null ? null : noon + 4 * asrHA,
    maghrib: riseHA == null ? null : noon + 4 * riseHA,
    isha: ishaHA == null ? null : noon + 4 * ishaHA,
  };
}
const PRAYER_NAMES = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
function fmtClock(mins) {
  if (mins == null) return '—';
  const h24 = Math.floor(mins / 60) % 24, mm = Math.round(mins % 60);
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return h12 + ':' + String(mm).padStart(2, '0') + (h24 < 12 ? ' ص' : ' م');
}
function nextPrayer(now) {
  const t = prayerTimesFor(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const mins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  for (const k of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
    if (t[k] != null && mins < t[k]) return { key: k, at: t[k], left: t[k] - mins, times: t };
  }
  const tm = new Date(now.getTime() + 86400000);
  const t2 = prayerTimesFor(tm.getFullYear(), tm.getMonth() + 1, tm.getDate());
  return { key: 'fajr', at: t2.fajr, left: 1440 - mins + t2.fajr, times: t, tomorrow: true };
}
function fmtLeft(mins) {
  const m = Math.max(0, Math.round(mins));
  const h = Math.floor(m / 60), mm = m % 60;
  if (h <= 0) return 'بعد ' + fmt(mm) + ' دقيقة';
  return 'بعد ' + fmt(h) + ' ساعة' + (mm ? ' و' + fmt(mm) + ' دقيقة' : '');
}
let prayerCard = null, prayerTimer = null;
function renderPrayerCard() {
  if (!prayerCard) return;
  const np = nextPrayer(new Date());
  const t = np.times;
  prayerCard.replaceChildren(
    h('p', { class: 'label' }, np.tomorrow ? 'الصلاة الجاية (بكرة)' : 'الصلاة الجاية'),
    h('p', { class: 'pnext' }, PRAYER_NAMES[np.key] + ' ' + fmtClock(np.at), h('span', { class: 'pleft' }, ' · ' + fmtLeft(np.left))),
    h('div', { class: 'ptimes' }, ...['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].map(k =>
      h('span', { class: 'pt' + (k === np.key ? ' now' : '') }, h('b', {}, PRAYER_NAMES[k]), h('span', {}, fmtClock(t[k]))))),
    h('p', { class: 'note' }, 'محسوبة على ' + CITY.name + ' (تقديري، اتأكد من مسجدك لو الفرق دقايق).')
  );
}
function startPrayerTimer() {
  if (prayerTimer) return;
  prayerTimer = setInterval(() => { if (currentArea === 'home' && !menuMode) renderPrayerCard(); }, 30000);
}



// ===== تنبيه النسخة الاحتياطية =====
let backupNudge = null;
function renderBackupNudge() {
  if (!backupNudge) return;
  const last = store.get('lastExport', 0);
  const days = last ? Math.floor((Date.now() - last) / 86400000) : null;
  const stale = !last || days >= 7;
  backupNudge.style.display = stale ? '' : 'none';
  if (!stale) return;
  backupNudge.replaceChildren(
    h('p', { class: 'label' }, 'نسخة احتياطية'),
    h('p', { class: 'linetxt' }, last ? 'آخر نسخة كانت من ' + fmt(days) + ' يوم. بياناتك على الجهاز ده بس.' : 'بياناتك محفوظة على الجهاز ده بس. لو غيّرت الموبايل هتضيع.'),
    h('button', { type: 'button', class: 'btn', onclick: () => showArea('tools') }, 'اعمل نسخة النهاردة'));
}

// ===== «ابدأ من هنا» في الشاشات الفاضية =====
const START_HINTS = {
  rewards: 'ابدأ من هنا: حدّد مكافأة صغيرة (قهوة بره البيت مثلًا) بـ ٥ نقاط، وأول ما توصلها خدها.',
  gym: 'ابدأ من هنا: سجّل أول تمرين بالوزن والعدات، ورقمك الشخصي هيتسجل لوحده.',
  nowithout: 'ابدأ من هنا: اضغط «ابدأ العد» النهاردة، والعداد هيكمل لوحده.',
  cards: 'ابدأ من هنا: اعمل أول كارت بسؤال وإجابة من حاجة بتنساها.',
  notes: 'ابدأ من هنا: اكتب أول ملاحظة، أي حاجة في دماغك.',
  deferred: 'ابدأ من هنا: حط بند واحد مؤجل، وشوف قعد قد إيه.',
  predict: 'ابدأ من هنا: توقّع نتيجة ماتش واحد، وشوف توقعاتك بتطلع صح قد إيه.',
  history: 'ابدأ من هنا: سجّل أول حدث مهم النهاردة، وهيبقى عندك أرشيف.',
  challenge: 'ابدأ من هنا: حدّد تحدي الشهر في سطر واحد.',
  ideas: 'ابدأ من هنا: زوّد أول فكرة، ولو عجبتك حوّلها لمهمة.',
  fb: 'ابدأ من هنا: اكتب أول فكرة بوست، وجدول النشر هيستناها.',
  wheel: 'ابدأ من هنا: قيّم مجالات حياتك مرة واحدة، وهتشوف شكلها.',
  calendar: 'ابدأ من هنا: علّم يوم النهاردة، والتقويم هيتلوّن لوحده.',
  stats: 'ابدأ من هنا: سجّل مزاجك ونومك كام يوم، والإحصائيات هتظهر لوحدها.',
  salah: 'ابدأ من هنا: علّم صلاة النهاردة، والشريط هيكمل لوحده.',
  tasbeeh: 'ابدأ من هنا: اضغط «سبحان الله» وابدأ العد.',
  water: 'ابدأ من هنا: اضغط ＋ على كوباية مية.',
  quran: 'ابدأ من هنا: حدّد وردك النهاردة (كام صفحة) واضغط حفظ.',
};
function addStartHints() {
  for (const [id, txt] of Object.entries(START_HINTS)) {
    const el = document.getElementById(id);
    if (!el || el.querySelector('.starthint')) continue;
    const filled = [...el.querySelectorAll('input,textarea')].some(i => i.value && i.value.trim() !== '');
    const pressed = [...el.querySelectorAll('[aria-pressed="true"]')].length > 2;
    const empty = !filled && !pressed && el.innerText.replace(/\s+/g, ' ').trim().length < 260;
    if (!empty) continue;
    const p = h('p', { class: 'starthint' }, txt);
    el.insertBefore(p, el.children[1] || null);
  }
}


// ===== الالتزامات الشهرية =====
BUILTIN.commit = () => {
  const v = store.get('commit', { items: [] });
  const db = moneyDB(); const cur = mKey(today());
  const inc = ((db.months[cur] || {}).income || []).reduce((a, x) => a + num(x.a), 0);
  const box = h('div', {});
  const draw = () => {
    const total = v.items.reduce((a, x) => a + num(x.amt), 0);
    const left = inc - total;
    box.replaceChildren(
      h('div', { class: 'grid' },
        h('div', { class: 'stat' }, h('small', {}, 'الدخل الشهري'), h('b', {}, fmt(inc))),
        h('div', { class: 'stat' }, h('small', {}, 'الالتزامات'), h('b', {}, fmt(total))),
        h('div', { class: 'stat' }, h('small', {}, 'الفاضي'), h('b', {}, left < 0 ? 'ناقص ' + fmt(Math.abs(left)) : fmt(left)))),
      ...v.items.map((x, i) => h('div', { class: 'row' }, h('b', {}, x.name), h('span', {}, fmt(num(x.amt)) + ' جنيه'),
        h('button', { type: 'button', class: 'x', 'aria-label': 'مسح', onclick: () => { v.items.splice(i, 1); store.set('commit', v); draw(); } }, '✕'))),
      h('p', { class: 'note' }, inc ? (left < 0 ? 'التزاماتك أكبر من دخلك — دي أهم حاجة تصلحها.' : 'فاضل ' + fmt(left) + ' جنيه بعد الالتزامات.') : 'سجّل مصادر دخلك الأول في قسم «الفلوس» عشان تشوف الفاضي.'));
  };
  draw();
  const nm = h('input', { type: 'text', placeholder: 'إيجار، قسط، نت…' });
  const am = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'المبلغ في الشهر' });
  const add = () => { const n = nm.value.trim(), a = num(am.value); if (!n || a <= 0) return; v.items.push({ name: n, amt: a }); store.set('commit', v); nm.value = ''; am.value = ''; draw(); };
  return sec('commit', 'الالتزامات الشهرية', 'اللي لازم يتدفع كل شهر', box,
    h('label', { class: 'f' }, 'الاسم', nm), h('label', { class: 'f' }, 'المبلغ في الشهر', am),
    h('button', { type: 'button', class: 'btn main', onclick: add }, 'أضف التزام'),
    h('p', { class: 'note' }, 'ده اللي بيوريك أمان الدخل: الدخل الشهري ناقص الالتزامات الثابتة.'));
};

// ===== الديون =====
BUILTIN.debts = () => {
  const v = store.get('debts', { items: [] });
  const box = h('div', {});
  const draw = () => {
    const total = v.items.reduce((a, x) => a + num(x.amt), 0);
    const paid = v.items.filter(x => x.paid).reduce((a, x) => a + num(x.amt), 0);
    box.replaceChildren(
      h('div', { class: 'grid' },
        h('div', { class: 'stat' }, h('small', {}, 'إجمالي الديون'), h('b', {}, fmt(total))),
        h('div', { class: 'stat' }, h('small', {}, 'اللي اتسدد'), h('b', {}, fmt(paid))),
        h('div', { class: 'stat' }, h('small', {}, 'الباقي'), h('b', {}, fmt(total - paid)))),
      ...v.items.map((x, i) => h('div', { class: 'row' },
        h('b', { style: x.paid ? 'text-decoration:line-through;opacity:.6' : '' }, x.name),
        h('span', {}, fmt(num(x.amt)) + ' جنيه'),
        h('button', { type: 'button', class: 'x', 'aria-label': 'تسديد', onclick: () => { x.paid = !x.paid; store.set('debts', v); draw(); } }, x.paid ? '↺' : '✓'),
        h('button', { type: 'button', class: 'x', 'aria-label': 'مسح', onclick: () => { v.items.splice(i, 1); store.set('debts', v); draw(); } }, '✕'))),
      h('p', { class: 'note' }, 'علّم ✓ أول ما تسدد، والباقي بيتحدّث لوحده.'));
  };
  draw();
  const nm = h('input', { type: 'text', placeholder: 'لحد مين أو على إيه' });
  const am = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'المبلغ' });
  const add = () => { const n = nm.value.trim(), a = num(am.value); if (!n || a <= 0) return; v.items.push({ name: n, amt: a, paid: false }); store.set('debts', v); nm.value = ''; am.value = ''; draw(); };
  return sec('debts', 'الديون', 'اللي عليك للناس', box,
    h('label', { class: 'f' }, 'الاسم', nm), h('label', { class: 'f' }, 'المبلغ', am),
    h('button', { type: 'button', class: 'btn main', onclick: add }, 'أضف دين'));
};

// ===== حاسبة الزكاة =====
BUILTIN.zakat = () => {
  const v = store.get('zakat', { cash: '', gold: '', invest: '', gram: '', debts: '' });
  const box = h('div', {});
  const calc = () => {
    const cash = num(v.cash), gold = num(v.gold), inv = num(v.invest), deb = num(v.debts), gram = num(v.gram);
    const net = Math.max(0, cash + gold * gram + inv - deb);
    const nisab = gram > 0 ? 85 * gram : 0;
    const due = nisab > 0 && net >= nisab ? net * 0.025 : 0;
    box.replaceChildren(
      h('div', { class: 'grid' },
        h('div', { class: 'stat' }, h('small', {}, 'صافي المال'), h('b', {}, fmt(Math.round(net)))),
        h('div', { class: 'stat' }, h('small', {}, 'الزكاة (٢.٥٪)'), h('b', {}, fmt(Math.round(due))))),
      h('p', { class: 'note' }, gram <= 0 ? 'اكتب سعر جرام الذهب النهاردة عشان نحسب النصاب (٨٥ جرام).' : net < nisab ? 'المال أقل من النصاب (' + fmt(Math.round(nisab)) + ' جنيه)، مفيش زكاة.' : 'المال وصل النصاب، والزكاة ٢.٥٪ من صافي المال.'));
  };
  calc();
  const f = (label, key, ph) => field(label, v[key], t => { v[key] = t; store.set('zakat', v); calc(); }, { numeric: 1 });
  return sec('zakat', 'حاسبة الزكاة', '٢.٥٪ على المال اللي عدّى النصاب', box,
    f('كاش في البنك أو معاك', 'cash'), f('وزن الدهب بالجرام', 'gold'), f('سعر جرام الذهب النهاردة', 'gram'),
    f('استثمارات أو أسهم', 'invest'), f('ديون عليك', 'debts'),
    h('p', { class: 'note' }, 'حساب تقديري بيساعدك، مش فتوى. الدهب والعقارات والديون ليها تفاصيل، اسأل شيخك.'));
};

// ===== زر الإضافة السريعة (مصروف / مية / مهمة) =====
function toast(msg) {
  let t = document.getElementById('qtoast');
  if (!t) { t = h('div', { id: 'qtoast', class: 'qtoast' }); document.body.append(t); }
  t.textContent = msg; t.classList.add('on');
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 1800);
}
function rebuildSection(id) {
  const old = document.getElementById(id);
  if (!old || !BUILTIN[id]) return;
  try {
    const fresh = BUILTIN[id]();
    fresh.dataset.area = areaOf(id);
    fresh.style.display = old.style.display;
    old.replaceWith(fresh);
  } catch (e) { console.warn('rebuild', id, e); }
}
function buildQuickAdd() {
  const sheet = h('div', { class: 'qsheet', id: 'qsheet', 'aria-hidden': 'true' });
  const amt = h('input', { type: 'text', inputmode: 'decimal', class: 'qamt', placeholder: 'المبلغ', 'aria-label': 'المبلغ بالجنيه' });
  let cat = EXP_CATS[0];
  const catRow = h('div', { class: 'qcats' }, ...EXP_CATS.map(c =>
    h('button', { type: 'button', class: 'qcat', 'aria-pressed': String(c === cat), onclick: e => { cat = c; catRow.querySelectorAll('.qcat').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === c))); } }, c)));
  const addExp = () => {
    const a = num(amt.value);
    if (a <= 0) { toast('اكتب المبلغ الأول'); return; }
    const v = store.get('expenses', { items: [] });
    v.items.push({ d: today(), amt: a, cat, note: '' });
    store.set('expenses', v);
    amt.value = '';
    rebuildSection('expenses');
    toast('تم تسجيل ' + fmt(a) + ' جنيه · ' + cat);
  };
  const addWater = () => {
    const w = store.get('water', { date: '', cups: 0, move: '٠', steps: '٠' });
    const cur = w.date === today() ? w : { date: today(), cups: 0, move: '٠', steps: '٠' };
    cur.cups += 1; store.set('water', cur);
    const wh = store.get('waterhist', { days: {} }); wh.days[today()] = { cups: cur.cups, move: cur.move, steps: cur.steps }; store.set('waterhist', wh);
    credit('water', cur.cups >= 8);
    rebuildSection('water');
    toast('كوباية مية (' + fmt(cur.cups) + ' من ٨)');
  };
  const addTask = () => {
    const a = ach(); const n = (a.date === today() ? a.keys.filter(k => k.startsWith('quick')).length : 0) + 1;
    credit('quick' + n, true);
    toast('مهمة اتحسبت ✓ (+١٪)');
  };
  sheet.append(
    h('div', { class: 'qhead' }, h('b', {}, 'إضافة سريعة'), h('button', { type: 'button', class: 'qclose', 'aria-label': 'قفل', onclick: () => toggleQuick(false) }, '✕')),
    h('p', { class: 'label' }, 'مصروف'),
    h('div', { class: 'qrow' }, amt, h('button', { type: 'button', class: 'btn main', onclick: addExp }, 'سجّل')),
    catRow,
    h('p', { class: 'label', style: 'margin-top:12px' }, 'بسرعة'),
    h('div', { class: 'qquick' },
      h('button', { type: 'button', class: 'btn', onclick: addWater }, '＋ كوباية مية'),
      h('button', { type: 'button', class: 'btn', onclick: addTask }, '✓ مهمة خلصتها'))
  );
  const fab = h('button', { type: 'button', class: 'qfab', id: 'qfab', 'aria-label': 'إضافة سريعة', onclick: () => toggleQuick() }, '＋');
  document.body.append(fab, sheet);
}
function toggleQuick(force) {
  const s = document.getElementById('qsheet');
  if (!s) return;
  const on = force === undefined ? !s.classList.contains('on') : force;
  s.classList.toggle('on', on);
  s.setAttribute('aria-hidden', String(!on));
  const f = document.getElementById('qfab'); if (f) f.classList.toggle('open', on);
}

// ===== المزيد: ٥ مجموعات + بحث =====
const MORE_GROUPS = [
  { t: 'دين', ic: '🕌', secs: ['salah', 'tasbeeh', 'wird', 'quran', 'am', 'pm', 'full'] },
  { t: 'فلوس', ic: '💰', secs: ['money', 'goal', 'expenses', 'commit', 'debts', 'zakat', 'rewards', 'lesson'] },
  { t: 'صحة', ic: '💚', secs: ['mood', 'trends', 'water', 'workout', 'back', 'gym', 'breath', 'focus', 'brain'] },
  { t: 'ترفيه', ic: '🎬', secs: ['cinema'] },
  { t: 'عيلة', ic: '👨‍👩‍👧', secs: ['familyfun', 'baby', 'kid', 'family', 'meals', 'lunch', 'games', 'predict'] },
  { t: 'تطوير', ic: '🎯', secs: ['tree', 'quote', 'intention', 'goals', 'habits', 'matrix', 'precommit', 'question', 'night', 'gratitude', 'score', 'reading', 'cards', 'notes', 'wheel', 'calendar', 'stats', 'challenge', 'nowithout', 'deferred', 'week', 'history', 'ideas', 'fb', 'calc', 'settings'] },
];
function buildMore() {
  moreGrid.replaceChildren();
  const inp = h('input', { type: 'search', class: 'moreinp', placeholder: 'دوّر على قسم… (مثال: ضهر، مصاريف، أذكار)', 'aria-label': 'بحث في الأقسام' });
  moreGrid.append(h('div', { class: 'moresearch' }, inp));
  const groups = [];
  for (const g of MORE_GROUPS) {
    const grid = h('div', { class: 'menugrid' });
    const btns = [];
    for (const id of g.secs) {
      const b = h('button', { type: 'button', class: 'menubtn', onclick: () => showSection(id) },
        svgIcon(id), h('span', { class: 't' }, titleOf(id)));
      b.dataset.k = (titleOf(id) + ' ' + id).toLowerCase();
      btns.push(b); grid.append(b);
    }
    const wrap = h('div', { class: 'moregroup' }, h('h3', { class: 'menuh' }, g.t), grid);
    groups.push({ wrap, btns }); moreGrid.append(wrap);
  }
  inp.addEventListener('input', () => {
    const q = inp.value.trim().toLowerCase();
    for (const g of groups) {
      let any = false;
      for (const b of g.btns) { const m = !q || b.dataset.k.includes(q); b.style.display = m ? '' : 'none'; if (m) any = true; }
      g.wrap.style.display = any ? '' : 'none';
    }
  });
}

function buildTabs() {
  const TABS = [['home', 'الرئيسية'], ['money', 'الفلوس'], ['faith', 'الدين'], ['health', 'الصحة'], ['more', 'المزيد']];
  tabBar = h('nav', { class: 'tabbar', 'aria-label': 'التنقل' });
  for (const [a, t] of TABS) {
    tabBar.append(h('button', { type: 'button', class: 'navtab', 'data-tab': a, 'aria-pressed': 'false', onclick: () => showArea(a) },
      svgIcon(a), h('span', { class: 'lbl' }, t)));
  }
  document.body.append(tabBar);
  moreGrid = h('div', { class: 'moregrid', id: 'moregrid', style: 'display:none' });
  buildMore();
  backTitleEl = h('b', {});
  backRowEl = h('div', { class: 'backrow', id: 'backrow', style: 'display:none' },
    h('button', { type: 'button', class: 'btn', onclick: () => { if (backGo) backGo(); } }, '‹ رجوع'), backTitleEl);
  treeStrip = h('button', { type: 'button', class: 'treestrip', id: 'treestrip', style: 'display:none', onclick: () => showSection('tree') });
  subStrip = h('div', { class: 'subtabs', id: 'subtabs', style: 'display:none' });
  const main = document.querySelector('main'), sections = document.getElementById('sections');
  main.insertBefore(backRowEl, sections);
  main.insertBefore(treeStrip, sections);
  main.insertBefore(subStrip, sections);
  main.insertBefore(moreGrid, sections);
}
function dailyLine() {
  const a = ach(); const todayN = a.date === today() ? a.keys.length : 0;
  if (todayN >= 5) return LINES_PROGRESS[dayIndex() % LINES_PROGRESS.length];
  return LINES[dayIndex() % LINES.length];
}
function buildMenu() {
  menuEl = h('div', { class: 'menu', id: 'menu' });
  prayerCard = h('div', { class: 'card prayercard', id: 'prayercard' });
  document.querySelector('main').insertBefore(prayerCard, document.getElementById('ach'));
  backupNudge = h('div', { class: 'card backupnudge', id: 'backupnudge' });
  document.querySelector('main').insertBefore(backupNudge, document.getElementById('nav'));
  renderPrayerCard(); startPrayerTimer(); renderBackupNudge();
  const appsCard = homeAppsCard();
  document.querySelector('main').insertBefore(appsCard, document.getElementById('ach'));
  for (const [a, def] of Object.entries(AREAS)) {
    menuEl.append(h('h3', { class: 'menuh', style: 'display:flex;align-items:center;gap:6px' }, svgIcon(def.icon || a, 'appic'), def.t));
    const grid = h('div', { class: 'menugrid' });
    for (const id of def.secs) {
      grid.append(h('button', { type: 'button', class: 'menubtn', onclick: () => showSection(id) },
        svgIcon(id), h('span', { class: 't' }, titleOf(id))));
    }
    menuEl.append(grid);
  }
  document.querySelector('main').insertBefore(menuEl, document.getElementById('sections'));
}



// ===== قراءة بالصوت (Web Speech API، مجاني وبدون مفتاح) =====
// ملاحظات آيفون: سفاري بيرجّع أصوات فاضية أول مرة، وبيقطع النص الطويل،
// فلازم نقسّم النص لمقاطع صغيرة، ونتأكد إن فيه صوت عربي متسطب، ونقول للمستخدم
// لو مفيش صوت بدل ما يفضل ساكت.
let SPEAKING = false, SPEAK_QUEUE = [], SPEAK_UNLOCKED = false;
function speakStatus(txt) {
  const el = document.getElementById('speakstat');
  if (el) { el.textContent = txt || ''; el.style.display = txt ? 'block' : 'none'; }
}
function speakSetBtn(label, pressed) {
  const b = document.getElementById('speakbtn');
  if (b) { b.textContent = label; b.setAttribute('aria-pressed', pressed ? 'true' : 'false'); }
}
function speakStop() {
  SPEAKING = false; SPEAK_QUEUE = [];
  try { window.speechSynthesis.cancel(); } catch (e) {}
  speakSetBtn('اسمع', false);
  speakStatus('');
}
function speakChunks(text) {
  const clean = String(text || '').replace(/[\u200c\u200d\u200e\u200f]/g, '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const parts = clean.split(/(?<=[.؟!:،؛])\s+/);
  const out = []; let cur = '';
  for (const p of parts) {
    if (cur && (cur + ' ' + p).length > 160) { out.push(cur); cur = p; }
    else cur = cur ? cur + ' ' + p : p;
  }
  if (cur) out.push(cur);
  const fin = [];
  for (const c of out) {
    if (c.length <= 200) { fin.push(c); continue; }
    let w = '';
    for (const word of c.split(' ')) {
      if (w && (w + ' ' + word).length > 160) { fin.push(w); w = word; } else w = w ? w + ' ' + word : word;
    }
    if (w) fin.push(w);
  }
  return fin.slice(0, 40);
}
function speakVoice() {
  const vs = window.speechSynthesis.getVoices() || [];
  const ar = vs.filter(v => /^ar/i.test(v.lang || ''));
  if (!ar.length) return null;
  return ar.find(v => /[-_]eg/i.test(v.lang)) || ar.find(v => /[-_]sa/i.test(v.lang)) || ar[0];
}
function speakText(text, btn) {
  if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) {
    speakStatus('المتصفح ده مش بيدعم القراءة بالصوت. جرّب من سفاري أو كروم.');
    return;
  }
  if (SPEAKING) { speakStop(); return; }
  const chunks = speakChunks(text);
  if (!chunks.length) { speakStatus('مفيش كلام أقراه في الصفحة دي.'); return; }
  try { window.speechSynthesis.cancel(); } catch (e) {}
  if (window.speechSynthesis.paused) { try { window.speechSynthesis.resume(); } catch (e) {} }
  SPEAKING = true; SPEAK_QUEUE = chunks.slice();
  speakSetBtn('وقّف', true);
  speakStatus('بجهّز الصوت...');
  let started = false;
  const watchdog = setTimeout(() => {
    if (!started && SPEAKING) {
      const v = speakVoice();
      speakStatus(v ? 'الصوت مش راضي يبدأ. اتأكد إن مفتاح الصامت (Silent) مقفول في الآيفون، وجرّب تاني.'
                   : 'مفيش صوت عربي متسطب على الجهاز. من إعدادات الآيفون: Accessibility › Spoken Content › Voices › Arabic، وجرّب تاني.');
      speakStop();
    }
  }, 2200);
  const next = () => {
    if (!SPEAKING) { clearTimeout(watchdog); return; }
    const t = SPEAK_QUEUE.shift();
    if (!t) { clearTimeout(watchdog); speakStop(); return; }
    let u;
    try { u = new SpeechSynthesisUtterance(t); } catch (e) { clearTimeout(watchdog); speakStop(); speakStatus('الصوت مش راضي يشتغل على الجهاز ده.'); return; }
    u.lang = 'ar-EG';
    const v = speakVoice();
    if (v) { u.voice = v; u.lang = v.lang || 'ar-EG'; }
    u.rate = 0.95; u.pitch = 1; u.volume = 1;
    u.onstart = () => { started = true; speakStatus('بيقرا...'); };
    u.onend = () => { if (SPEAKING) next(); };
    u.onerror = (ev) => {
      const err = (ev && ev.error) || '';
      clearTimeout(watchdog);
      if (err === 'interrupted' || err === 'canceled') { speakStop(); return; }
      speakStop();
      speakStatus(err === 'not-allowed'
        ? 'المتصفح منع الصوت لأن اللمسة مش مباشرة. دوس على «اسمع» بنفسك بالإصبع وجرّب.'
        : err === 'synthesis-failed' || err === 'synthesis-unavailable'
          ? 'الجهاز مفيهوش صوت عربي متسطب. من إعدادات الآيفون: Accessibility › Spoken Content › Voices › Arabic.'
          : 'الصوت وقف (' + (err || 'خطأ') + '). اتأكد إن مفتاح الصامت (Silent) مقفول وجرّب تاني.');
    };
    try { window.speechSynthesis.speak(u); }
    catch (e) { clearTimeout(watchdog); speakStop(); speakStatus('الصوت مش راضي يشتغل على الجهاز ده.'); }
  };
  next();
}
// فكّ حظر الصوت في سفاري من أول لمسة على الشاشة
document.addEventListener('pointerdown', function unlockSpeak() {
  if (SPEAK_UNLOCKED || !('speechSynthesis' in window)) return;
  SPEAK_UNLOCKED = true;
  try {
    // صوت صامت قصير بس، من غير cancel — الـcancel الفوري بيسيب السفاري في حالة مقفولة
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0; u.lang = 'ar-EG'; u.rate = 2;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}, { passive: true });

// ===== ترجمة قصيرة (MyMemory، مجاني وبدون مفتاح) =====
BUILTIN.translate = () => {
  const wrap = h('div', {});
  const ta = h('textarea', { rows: 4, placeholder: 'اكتب الكلام هنا (عربي أو إنجليزي)' });
  const sel = h('select', {},
    h('option', { value: 'en' }, 'إنجليزي'),
    h('option', { value: 'ar' }, 'عربي'),
    h('option', { value: 'fr' }, 'فرنسي'),
    h('option', { value: 'de' }, 'ألماني'));
  const out = h('div', {});
  const go = async () => {
    const q = ta.value.trim();
    if (!q) return;
    const src = /[\u0600-\u06FF]/.test(q) ? 'ar' : 'en';
    const tgt = sel.value === src ? (src === 'ar' ? 'en' : 'ar') : sel.value;
    out.replaceChildren(h('p', { class: 'note' }, 'بترجم...'));
    try {
      const r = await fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(q.slice(0, 480)) + '&langpair=' + src + '|' + tgt);
      const j = await r.json();
      const t = (j && j.responseData && j.responseData.translatedText) || '';
      if (!t) throw new Error('empty');
      out.replaceChildren(
        h('div', { class: 'card', dir: tgt === 'ar' ? 'rtl' : 'ltr', style: 'text-align:' + (tgt === 'ar' ? 'right' : 'left') }, h('p', { style: 'font-size:16px;line-height:1.9;margin:0' }, t)),
        h('p', { class: 'note' }, 'ترجمة آلية مجانية (MyMemory) — راجعها قبل أي استخدام رسمي.'));
    } catch (e) {
      out.replaceChildren(h('p', { class: 'note' }, 'الترجمة مش راضية تشتغل دلوقتي. اتأكد من النت وجرّب تاني.'));
    }
  };
  inpEnter(ta, go);
  wrap.append(
    h('p', { class: 'note' }, 'ترجمة قصيرة جوه التطبيق، من غير حساب. أقصى طول ٤٨٠ حرف للمرة.'),
    h('label', { class: 'f' }, 'الكلام', ta),
    h('label', { class: 'f' }, 'تترجم لإيه', sel),
    h('button', { type: 'button', class: 'btn main', onclick: go }, 'ترجم'),
    out);
  return wrap;
};

// ===== صور من وصف نصي (Pollinations، مجاني وبدون حساب) =====
BUILTIN.images = () => {
  const wrap = h('div', {});
  const ta = h('textarea', { rows: 3, placeholder: 'اوصف الصورة اللي عايزها — عربي أو إنجليزي' });
  const sel = h('select', {},
    h('option', { value: '1024x1024' }, 'مربع'),
    h('option', { value: '768x1024' }, 'طولي (ستوري)'),
    h('option', { value: '1024x768' }, 'عرضي'));
  const out = h('div', {});
  let seed = Math.floor(Math.random() * 900000) + 1000;
  const go = (newSeed) => {
    const p = ta.value.trim();
    if (!p) return;
    if (newSeed) seed = Math.floor(Math.random() * 900000) + 1000;
    const wh = sel.value.split('x');
    const url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(p.slice(0, 400))
      + '?width=' + wh[0] + '&height=' + wh[1] + '&nologo=true&seed=' + seed;
    out.replaceChildren(h('p', { class: 'note' }, 'بترسم... ممكن تاخد من ١٠ لـ٣٠ ثانية.'));
    const img = h('img', { alt: 'صورة مولّدة', style: 'width:100%;border-radius:16px;display:block;background:#eee' });
    img.onload = () => out.replaceChildren(
      img,
      h('p', { class: 'note' }, 'لو مش عاجبة، دوس «صورة تانية» وهيعمل واحدة جديدة.'),
      h('a', { href: url, target: '_blank', rel: 'noopener', class: 'btn', style: 'display:inline-block;margin-top:8px' }, 'افتح الصورة لوحدها'));
    img.onerror = () => out.replaceChildren(h('p', { class: 'note' }, 'الصور مش راضية تشتغل دلوقتي. جرّب تاني بعد شوية.'));
    img.src = url;
  };
  wrap.append(
    h('p', { class: 'note' }, 'اكتب وصف وتطلعلك صورة — مجاني ومن غير حساب. الخدمة دي مجتمعية وممكن تبطأ أو توقف ساعات.'),
    h('label', { class: 'f' }, 'الوصف', ta),
    h('label', { class: 'f' }, 'المقاس', sel),
    h('div', { class: 'cnt', style: 'gap:8px' },
      h('button', { type: 'button', class: 'btn main', onclick: () => go(false) }, 'اعمل صورة'),
      h('button', { type: 'button', class: 'btn', onclick: () => go(true) }, 'صورة تانية')),
    out);
  return wrap;
};

// ===== السعرات والمكونات (Open Food Facts، مجاني وبدون مفتاح) =====
BUILTIN.food = () => {
  const wrap = h('div', {});
  const inp = h('input', { type: 'text', placeholder: 'اسم المنتج — إنجليزي بيجيب نتيجة أحسن' });
  const out = h('div', {});
  const num = (v, u) => (v === undefined || v === null || v === '' ? '—' : (Math.round(Number(v) * 10) / 10) + (u || ''));
  const go = async () => {
    const q = inp.value.trim();
    if (!q) return;
    out.replaceChildren(h('p', { class: 'note' }, 'بدور...'));
    try {
      const url = 'https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&page_size=8'
        + '&fields=product_name,brands,quantity,nutriments,image_small_url&search_terms=' + encodeURIComponent(q);
      const r = await fetch(url);
      const j = await r.json();
      const list = (j && j.products) || [];
      const ok = list.filter(p => p.product_name);
      if (!ok.length) { out.replaceChildren(h('p', { class: 'note' }, 'مفيش نتيجة. جرّب اسم تاني أو الاسم بالإنجليزي.')); return; }
      out.replaceChildren(...ok.slice(0, 6).map(p => {
        const n = p.nutriments || {};
        return h('div', { class: 'card' },
          h('b', {}, p.product_name + (p.quantity ? ' · ' + p.quantity : '')),
          h('p', { class: 'note' }, p.brands || ''),
          h('div', { class: 'row' }, h('span', {}, 'سعرات'), h('b', {}, num(n['energy-kcal_100g'], ' كالوري'))),
          h('div', { class: 'row' }, h('span', {}, 'سكر'), h('b', {}, num(n.sugars_100g, ' جم'))),
          h('div', { class: 'row' }, h('span', {}, 'دهون'), h('b', {}, num(n.fat_100g, ' جم'))),
          h('div', { class: 'row' }, h('span', {}, 'بروتين'), h('b', {}, num(n.proteins_100g, ' جم'))),
          h('div', { class: 'row' }, h('span', {}, 'ملح'), h('b', {}, num(n.salt_100g, ' جم'))),
          h('p', { class: 'note' }, 'كل الأرقام لكل ١٠٠ جرام.'));
      }),
        h('p', { class: 'note' }, 'البيانات دي من مستخدمين على Open Food Facts — ممكن تكون ناقصة أو قديمة.'));
    } catch (e) {
      out.replaceChildren(h('p', { class: 'note' }, 'البحث مش راضي يشتغل دلوقتي. اتأكد من النت وجرّب تاني.'));
    }
  };
  inpEnter(inp, go);
  wrap.append(
    h('p', { class: 'note' }, 'اكتب اسم منتج وتشوف السعرات والسكر والدهون لكل ١٠٠ جرام، من غير حساب.'),
    h('label', { class: 'f' }, 'المنتج', inp),
    h('button', { type: 'button', class: 'btn main', onclick: go }, 'دوّر'),
    out);
  return wrap;
};

// ===== الشاشة الرئيسية على شكل تطبيقات: كل أيقونة تفتح وحدة كاملة =====
// كل وحدة بتفتح على شاشة كاملة (زي تطبيق جوه التطبيق) فيها تابات لأقسامها.
const MODULES = {
  money: { t: 'الفلوس', icon: 'money', secs: ['money', 'expenses', 'commit', 'debts', 'zakat', 'goal'] },
  reading: { t: 'المكتبة والقراءة', icon: 'openbook', secs: ['reading', 'cards'] },
  faith: { t: 'الأذكار والصلاة', icon: 'mosque', secs: ['salah', 'am', 'pm', 'full', 'tasbeeh', 'wird'] },
  quran: { t: 'القرآن', icon: 'quran', secs: ['quran', 'wird'] },
  games: { t: 'الكورة', icon: 'ball', secs: ['games', 'predict'] },
  media: { t: 'أفلام ومسلسلات', icon: 'film', secs: ['cinema', 'familyfun'] },
  health: { t: 'الصحة والرياضة', icon: 'dumbbell', secs: ['body', 'workout', 'food', 'back', 'water', 'mood', 'gym'] },
  family: { t: 'العيلة والبنت', icon: 'family', secs: ['baby', 'kid', 'family', 'familyfun', 'meals', 'lunch'] },
  goals: { t: 'الأهداف والعادات', icon: 'target', secs: ['goals', 'habits', 'challenge', 'nowithout', 'deferred'] },
  tasks: { t: 'المهام', icon: 'grid', secs: ['matrix', 'precommit', 'week', 'night'] },
  calendar: { t: 'التقويم', icon: 'calendar', secs: ['calendar', 'stats', 'score', 'trends'] },
  notes: { t: 'ملاحظات وتذكير', icon: 'pen', secs: ['notes', 'ideas'] },
  planner: { t: 'مخطط المحتوى', icon: 'chat', secs: ['fb', 'images', 'history', 'ideas'] },
  tools: { t: 'أدوات', icon: 'calc', secs: ['calc', 'translate', 'brain', 'wheel', 'breath', 'focus', 'rewards', 'tree'] },
  clinic: { t: 'العيادة', icon: 'person', secs: ['clinic'] },
  settings: { t: 'الإعدادات', icon: 'gear', secs: ['settings'] },
};
const HOME_APPS = [
  { t: 'الفلوس', icon: 'money', app: 'money' },
  { t: 'المكتبة والقراءة', icon: 'openbook', app: 'reading' },
  { t: 'الأذكار والصلاة', icon: 'mosque', app: 'faith' },
  { t: 'القرآن', icon: 'quran', app: 'quran' },
  { t: 'الكورة', icon: 'ball', app: 'games' },
  { t: 'أفلام ومسلسلات', icon: 'film', app: 'media' },
  { t: 'الصحة والرياضة', icon: 'dumbbell', app: 'health' },
  { t: 'العيادة', icon: 'person', app: 'clinic' },
  { t: 'العيلة والبنت', icon: 'family', app: 'family' },
  { t: 'الأهداف والعادات', icon: 'target', app: 'goals' },
  { t: 'المهام', icon: 'grid', app: 'tasks' },
  { t: 'التقويم', icon: 'calendar', app: 'calendar' },
  { t: 'ملاحظات وتذكير', icon: 'pen', app: 'notes' },
  { t: 'مخطط المحتوى', icon: 'chat', app: 'planner' },
  { t: 'أدوات', icon: 'calc', app: 'tools' },
  { t: 'الإعدادات', icon: 'gear', app: 'settings' },
];
let appScroll = 0;
function closeApp() {
  if (typeof speakStop === 'function') speakStop();
  const v = document.getElementById('appview');
  if (v) v.remove();
  document.documentElement.style.overflow = '';
  window.scrollTo(0, appScroll || 0);
}
function openApp(key) {
  const M = MODULES[key];
  if (!M) return;
  closeApp();
  appScroll = window.scrollY || 0;
  let cur = 0;
  const tabs = h('div', { class: 'subtabs', style: 'flex-wrap:nowrap;overflow-x:auto;padding:2px 0 6px;scrollbar-width:none;white-space:nowrap' });
  const body = h('div', { class: 'appbody' });
  const draw = () => {
    speakStop();
    tabs.replaceChildren(...M.secs.map((id, i) => h('button', {
      type: 'button', class: 'subtab', 'aria-pressed': String(i === cur),
      onclick: () => { if (i === cur) return; cur = i; draw(); const vv = document.getElementById('appview'); if (vv) vv.scrollTop = 0; },
    }, titleOf(id))));
    let el = null;
    try { el = BUILTIN[M.secs[cur]] ? BUILTIN[M.secs[cur]]() : null; } catch (e) { el = h('div', { class: 'callout' }, 'القسم ده فيه مشكلة: ' + ((e && e.message) || e)); }
    body.replaceChildren(...(el ? [el] : [h('p', { class: 'note' }, 'القسم ده لسه مش موجود.')]));
  };
  const view = h('div', { id: 'appview' },
    h('div', { class: 'appbar' },
      h('button', { type: 'button', class: 'btn', onclick: closeApp }, '‹ الرئيسية'),
      h('div', { class: 'apptitle' }, svgIcon(M.icon, 'appic'), h('b', {}, M.t)),
      h('button', { type: 'button', class: 'btn', id: 'speakbtn', 'aria-pressed': 'false', onclick: (ev) => speakText(body.innerText, ev.currentTarget) }, 'اسمع')),
    h('div', { id: 'speakstat', class: 'note', style: 'display:none;padding:6px 12px;text-align:center' }),
    h('div', { class: 'appinner' }, M.secs.length > 1 ? tabs : h('div', {}), body));
  draw();
  document.body.appendChild(view);
  document.documentElement.style.overflow = 'hidden';
  view.scrollTop = 0;
}
function homeAppsCard() {
  const el = h('section', { class: 'card', id: 'homeapps' },
    h('h2', {}, 'التطبيقات'),
    h('div', { class: 'menugrid appgrid' }, ...HOME_APPS.map(a => h('button', { type: 'button', class: 'menubtn appbtn', onclick: () => openApp(a.app) },
      svgIcon(a.icon, 'appic'), h('span', { class: 't' }, a.t)))),
    h('p', { class: 'note' }, 'كل أيقونة بتفتح وحدة كاملة جوه التطبيق — من غير ما تخرج منه.'));
  el.dataset.area = 'home';
  return el;
}

function boot() {
  const hi = document.getElementById('heroimg');
  if (hi && typeof HERO_PHOTO !== 'undefined') hi.src = HERO_PHOTO;
  const tEl = document.getElementById('title');
  if (tEl && APP_TITLE) tEl.textContent = APP_TITLE;
  document.title = APP_TITLE || 'الرئيسية';
  const hr = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: TIMEZONE }).format(new Date()));
  document.getElementById('greet').textContent = hr < 12 ? 'صباح الخير يا دكتور' : hr < 18 ? 'مساء الخير يا دكتور' : 'مساء النور يا دكتور';
  const now = new Date();
  const greg = new Intl.DateTimeFormat('ar-EG', { dateStyle: 'full', timeZone: TIMEZONE }).format(now);
  let hij = '';
  try { hij = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TIMEZONE }).format(now); } catch (e) {}
  document.getElementById('today').textContent = greg + (hij ? ' · ' + hij + ' (تقريبي)' : '');
  if (store.get('theme', {}).dark) document.documentElement.dataset.theme = 'dark';
  achEl = document.getElementById('ach'); achEl.dataset.area = 'home'; renderAch();
  const root = document.getElementById('sections'); root.textContent = '';

  for (const id of SECTIONS) {
    const c = CUSTOM.find(x => x.id === id);
    let el;
    try { el = c ? customSection(c) : (BUILTIN[id] ? BUILTIN[id]() : null); } catch (e) { console.error(id, e); el = h('section', { class: 'card', id }, h('p', {}, 'القسم ' + id + ' فيه مشكلة.'), h('p', { class: 'note', dir: 'ltr', style: 'text-align:left;word-break:break-word' }, (e && (e.name || 'Error') ) + ': ' + String((e && e.message) || e).slice(0, 140)), h('p', { class: 'note' }, 'النسخة ' + APP_V)); }
    if (!el) continue; el.dataset.area = areaOf(id); root.append(el);
  }
  const bk = document.getElementById('backup'); bk.append(backup()); bk.dataset.area = 'tools';
  buildTabs();
  buildMenu();
  buildQuickAdd();
  addStartHints();
  renderAch();
  const hs = location.hash.slice(1);
  if (AREAS[hs] || hs === 'more') showArea(hs, false);
  else if (hs && document.getElementById(hs)) {
    showSection(hs);
    setTimeout(() => window.scrollTo(0, 0), 100);
  } else showArea('home', false);
}
boot();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const hadCtrl = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!hadCtrl || reloaded) return; reloaded = true; location.reload(); });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    reg.update().catch(() => {});
    setInterval(() => reg.update().catch(() => {}), 1800000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
          }
