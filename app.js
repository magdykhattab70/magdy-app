'use strict';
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
}
function renderAch() {
  const a = ach(); const p = Math.min(100, a.total); const todayN = a.date === today() ? a.keys.length : 0;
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

BUILTIN.money = () => {
  const v = store.get('money', { income: '٢٥٠٠٠', expenses: '١٠٠٠٠', last: '١٢٠٠٠', gamea: '٢٠٠٠', reserve: '٣٠٠٠٠' });
  const stats = h('div', {}); const facts = h('div', {});
  const draw = () => {
    const net = num(v.income) - num(v.expenses), gam = num(v.gamea), free = net - gam, diff = net - num(v.last);
    const st = (l, x, ltr) => h('div', { class: 'stat' }, h('small', {}, l), h('b', ltr ? { class: 'ltr' } : {}, x));
    stats.replaceChildren(h('div', { class: 'grid' }, st('الدخل', fmt(num(v.income))), st('المصروفات', fmt(num(v.expenses))), st('الصافي', fmt(net)), st('عن الشهر اللي فات', (diff >= 0 ? '+' : '-') + fmt(Math.abs(diff)), true)));
    facts.replaceChildren(
      h('div', { class: 'row' }, h('b', {}, 'الجمعية (شهريًا): ' + fmt(gam))),
      h('div', { class: 'row' }, h('b', {}, 'الاحتياطي (كاش): ' + fmt(num(v.reserve)))),
      h('div', { class: 'row' }, h('b', {}, 'فلوس حرة بعد الجمعية: ' + fmt(free))),
      h('p', { class: 'note' }, 'الجمعية والاحتياطي بره الفلوس الحرة.'));
  };
  const set = k => x => { v[k] = x; store.set('money', v); draw(); };
  draw();
  return sec('money', 'الفلوس', 'الشهر ده', h('div', { class: 'callout' }, 'الأرقام دي أمثلة. غيّرها بأرقامك وهتتحفظ على جهازك بس.'), stats, facts,
    field('الدخل', v.income, set('income'), { numeric: 1 }), field('المصروفات', v.expenses, set('expenses'), { numeric: 1 }), field('صافي الشهر اللي فات', v.last, set('last'), { numeric: 1 }),
    field('قسط الجمعية الشهري', v.gamea, set('gamea'), { numeric: 1 }), field('الاحتياطي الكاش', v.reserve, set('reserve'), { numeric: 1 }));
};

BUILTIN.goal = () => {
  const v = store.get('goal', { now: '٣٥٠٠٠٠', target: '١٠٠٠٠٠٠٠' });
  const big = h('p', { class: 'big' }), bar = h('span'), note = h('p', { class: 'note' });
  const draw = () => { const t = num(v.target), p = t > 0 ? Math.min(100, num(v.now) / t * 100) : 0; big.textContent = fmt(p) + '٪'; bar.style.width = p + '%'; note.textContent = fmt(num(v.now)) + ' من ' + fmt(t); };
  const set = k => x => { v[k] = x; store.set('goal', v); draw(); }; draw();
  return sec('goal', 'هدف العشر سنين', '٢٠٣٦', h('div', { class: 'callout' }, 'الهدف: دخل يمشي لوحده ويبقى العلاج الطبيعي اختياري. الرقمين مثال، حط رقمك الحقيقي.'), big, h('div', { class: 'bar' }, bar), note,
    field('رأس المال دلوقتي', v.now, set('now'), { numeric: 1 }), field('الهدف', v.target, set('target'), { numeric: 1 }));
};

function dailyChecklist(storeKey, items, creditPrefix) {
  const get = () => { const v = store.get(storeKey, { date: '', done: [] }); return v.date === today() ? v : { date: today(), done: [] }; };
  const cnt = h('p', {});
  const draw = () => { cnt.textContent = fmt(get().done.length) + ' من ' + fmt(items.length) + '. بتبدأ من الأول كل يوم.'; };
  draw();
  const list = items.map((t, i) => check(t, get().done.includes(i), on => { const v = get(); v.done = on ? [...v.done, i] : v.done.filter(x => x !== i); store.set(storeKey, v); credit(creditPrefix + i, on); draw(); }));
  return [cnt, ...list];
}
BUILTIN.back = () => sec('back', 'تمارين الضهر النهاردة', '٥ دقايق قبل النوم', ...dailyChecklist('back', STRETCHES, 'back'));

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
BUILTIN.games = () => {
  const out = h('div', {}); const cache = {}; let off = 0, onlyTop = false;
  const row = f => h('div', { class: 'row' + (f.rank >= 0 ? ' star' : '') }, h('b', {}, (f.rank >= 0 ? '★ ' : '') + teamLabel(f.home) + ' × ' + teamLabel(f.away)),
    h('span', {}, hhmm(new Date(f.t)) + ' · ' + f.league + (f.score ? ' · ' + f.score + (f.state === 'in' ? ' (لسه شغال)' : '') : '')));
  const show = async () => {
    const key = dayKey(new Date(Date.now() + off * 86400000));
    out.replaceChildren(h('p', {}, 'بجيب الماتشات...'));
    if (!cache[key]) cache[key] = loadDay(key);
    const r = await cache[key];
    if (dayKey(new Date(Date.now() + off * 86400000)) !== key) return;
    let l = r.list.slice().sort((a, b) => (a.rank < 0 ? 999 : a.rank) - (b.rank < 0 ? 999 : b.rank) || a.t - b.t);
    const top = l.filter(f => f.rank >= 0), rest = l.filter(f => f.rank < 0).sort((a, b) => a.t - b.t);
    out.replaceChildren(
      top.length ? h('div', {}, h('div', { class: 'era' }, 'الماتشات المهمة'), ...top.map(row)) : null,
      !onlyTop && rest.length ? h('div', {}, h('div', { class: 'era' }, top.length ? 'باقي الماتشات' : 'الماتشات'), ...rest.map(row)) : null,
      !top.length && (onlyTop || !rest.length) ? h('p', {}, onlyTop ? 'مفيش ماتشات مهمة في اليوم ده.' : 'مفيش ماتشات من البطولات دي في اليوم ده.') : null,
      r.failed.length ? h('div', { class: 'callout' }, 'مقدرتش أجيب: ' + r.failed.join('، ') + '. جرب تاني بعد شوية، أو افتح الروابط تحت.') : null);
  };
  show();
  return sec('games', 'ماتشات الأيام الجاية', 'بتوقيت القاهرة، الأهلي والفرق الكبيرة فوق',
    seg([[0, 'النهاردة'], [1, 'بكرة'], [2, 'بعد بكرة']], 0, v => { off = Number(v); show(); }),
    seg([['all', 'كل الماتشات'], ['top', 'المهمة بس']], 'all', v => { onlyTop = v === 'top'; show(); }), out,
    h('p', { class: 'note' }, 'المصدر: ESPN (غير رسمي) و TheSportsDB المجاني. الدوري المصري بيظهر بحد أقصى ٣ ماتشات في اليوم. لو المصدر وقف الموقع بيقولك وتفتح الروابط. الفرق المهمة بتتعدل من config.js.'),
    h('p', { class: 'note' }, link('https://www.espn.com/soccer/schedule', 'ESPN'), ' · ', link('https://www.filgoal.com/matches', 'FilGoal'), ' · ', link('https://www.yallakora.com/match-center', 'يلا كورة'), ' · ', link('https://www.youtube.com/results?search_query=ملخص+ماتشات+اليوم', 'ملخصات على يوتيوب')));
};

BUILTIN.lunch = () => {
  const v = store.get('lunch', { shift: 0 }); const box = h('div', { class: 'row' });
  const draw = () => { const i = (dayIndex() + v.shift) % LUNCH.length; box.replaceChildren(h('b', {}, LUNCH[i][0]), h('span', {}, LUNCH[i][1])); }; draw();
  return sec('lunch', 'غداء النهاردة', 'شرقي وغربي، من غير شوربة العدس ومكرونة البشاميل', box, h('button', { type: 'button', class: 'btn', onclick: () => { v.shift++; store.set('lunch', v); draw(); } }, 'فكرة تانية'), h('p', { class: 'note' }, 'القايمة بتتعدل من ملف config.js.'));
};

BUILTIN.lesson = () => {
  let yrs = 8; const out = h('p', { class: 'big', style: 'font-size:22px' });
  const draw = () => { out.textContent = fmt(yrs) + '٪ يضاعف الفلوس في حوالي ' + fmt(72 / yrs) + ' سنة'; }; draw();
  const sl = stepper('العائد السنوي بالمية (مثال)', yrs, 2, 30, x => { yrs = x; draw(); });
  const get = () => store.get('lesson', { date: '' });
  return sec('lesson', 'درس الفلوس', 'الدرس ١',
    h('p', {}, 'أي مكان تحط فيه فلوسك ليه تلات حاجات: الأمان، والعائد، وسهولة السحب. غالبًا مش هتلاقي الثلاثة كاملين مع بعض.'),
    h('p', {}, 'قاعدة ال٧٢: اقسم ٧٢ على العائد السنوي بالمية، والناتج هو عدد السنين اللي فلوسك بتتضاعف فيها تقريبًا.'),
    sl, out, h('p', { class: 'note' }, 'تقدير تعليمي مش وعد بعائد.'),
    check('خلصت الدرس', get().date === today(), on => { store.set('lesson', { date: on ? today() : '' }); credit('lesson', on); }));
};

BUILTIN.question = () => {
  const v = store.get('q', { date: '', a: '' });
  return sec('question', 'سؤال اليوم', 'سؤال بسيط كل يوم', h('p', {}, QUESTIONS[dayIndex() % QUESTIONS.length]),
    field('إجابتك', v.date === today() ? v.a : '', x => { store.set('q', { date: today(), a: x }); credit('question', x.trim().length > 0); }, { area: 1 }),
    h('p', { class: 'note' }, 'الإجابة بتتحفظ على جهازك بس.'));
};

function notesSection(id, title, label, store_key, fields, intro) {
  const v = store.get(store_key, {});
  return sec(id, title, label, intro ? h('p', {}, intro) : null, ...fields.map(([k, l]) => field(l, v[k] || '', x => { v[k] = x; store.set(store_key, v); }, { area: 1 })));
}
BUILTIN.fb = () => notesSection('fb', 'فيسبوك', 'جدول النشر والأفكار', 'fb', [['ideas', 'أفكار بوستات'], ['sched', 'جدول النشر']]);
BUILTIN.kid = () => notesSection('kid', 'ركن البنت', 'ملاحظات وذكريات', 'kid', [['note', 'ملاحظة']], 'اكتب هنا اللي تحب تفتكره: حاجة جديدة عملتها، أكلة جربتها، سؤال لدكتورها. أي قرار في أكلها أو صحتها لدكتورها.');
BUILTIN.week = () => notesSection('week', 'مراجعة الأسبوع', 'كل جمعة أو سبت', 'week', [['win', 'إيه اللي مشي كويس؟'], ['hard', 'إيه اللي وقف؟'], ['next', 'هعمل إيه الأسبوع الجاي؟']]);

// ----- history: links, and a button that embeds a YouTube playlist (works over http/https only) -----
function ytId(url) { const m = /[?&]list=([\w-]+)/.exec(url); return m ? m[1] : null; }
BUILTIN.history = () => {
  const kids = [h('p', { class: 'note' }, 'قوايم يوتيوب بتتشغل جوه الموقع بزرار "شغّل هنا" (لما الموقع يتفتح من إنترنت). لو الزرار ماشتغلش افتح اللينك.')];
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
function drawReader() {
  if (!readerBox) return;
  const p = reader.page, { s, e } = pageRange(p), out = [];
  for (let su = s[0]; su <= Math.min(114, e[0]); su++) {
    const S = Q.surahs[su - 1];
    const from = su === s[0] ? s[1] : 1, to = su === e[0] ? e[1] - 1 : S.ayat.length;
    if (to < from) continue;
    if (from === 1) { out.push(h('div', { class: 'surah' }, 'سورة ' + S.name)); if (S.bism) out.push(h('div', { class: 'bism' }, Q.bismillah)); }
    const para = h('p', { class: 'ayat', lang: 'ar', style: 'font-size:' + reader.fs + 'px' });
    for (let a = from; a <= to; a++) para.append(S.ayat[a - 1] + ' ', h('span', { class: 'anum' }, '﴿' + fmt(a) + '﴾'), ' ');
    out.push(para);
  }
  const inRange = reader.end && p >= reader.start && p <= reader.end;
  const go = n => { reader.page = Math.max(1, Math.min(604, n)); store.set('read', { page: reader.page }); drawReader(); readerBox.scrollIntoView({ block: 'start' }); };
  const nav = h('div', { class: 'readnav' }, h('button', { type: 'button', class: 'btn', onclick: () => go(p + 1) }, 'الصفحة اللي بعدها ›'), h('button', { type: 'button', class: 'btn', onclick: () => go(p - 1) }, '‹ الصفحة اللي قبلها'));
  readerBox.replaceChildren(
    h('div', { class: 'cnt' }, h('b', {}, 'صفحة ' + fmt(p) + ' من ٦٠٤'), h('span', { class: 'note', style: 'margin:0 auto 0 0' }, 'جزء ' + fmt(juzOf(p)))),
    reader.end ? h('p', { class: 'note' }, (inRange ? 'ده جزء من ورد النهاردة: صفحات ' : 'ورد النهاردة: صفحات ') + fmt(reader.start) + ' إلى ' + fmt(reader.end)) : null,
    ...out, nav,
    h('div', { class: 'seg' }, h('button', { type: 'button', onclick: () => { reader.fs = Math.min(44, reader.fs + 3); store.set('fs', { v: reader.fs }); drawReader(); } }, 'حجم الخط ＋'), h('button', { type: 'button', onclick: () => { reader.fs = Math.max(16, reader.fs - 3); store.set('fs', { v: reader.fs }); drawReader(); } }, 'حجم الخط －')));
}
function juzOf(p) { let j = 1; for (let i = 0; i < 30; i++) if (pageOf(Q.juz[i][0], Q.juz[i][1]) <= p) j = i + 1; return j; }
function openReader(start, end) { reader.page = start; reader.start = start; reader.end = end; store.set('read', { page: start }); drawReader(); const el = document.getElementById('quran'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }
BUILTIN.quran = () => {
  readerBox = h('div', { class: 'reader' });
  const jumpBox = h('div', {}); let mode = null;
  const showJump = m => {
    mode = mode === m ? null : m;
    if (!mode) { jumpBox.replaceChildren(); return; }
    const pick = p => { reader.end = null; reader.page = p; store.set('read', { page: p }); jumpBox.replaceChildren(); mode = null; drawReader(); readerBox.scrollIntoView({ behavior: 'smooth' }); };
    const items = mode === 'surah' ? Q.surahs.map(S => [S.name, () => pick(pageOf(S.n, 1))]) : Array.from({ length: 30 }, (_, i) => ['جزء ' + fmt(i + 1), () => pick(pageOf(Q.juz[i][0], Q.juz[i][1]))]);
    jumpBox.replaceChildren(h('div', { class: 'tiles' }, ...items.map(([t, f]) => h('button', { type: 'button', class: 'tile', onclick: f }, t))));
  };
  drawReader();
  return sec('quran', 'المصحف', 'اقرأ هنا، الصفحة بصفحة',
    h('div', { class: 'seg' }, h('button', { type: 'button', onclick: () => showJump('surah') }, 'اختار سورة'), h('button', { type: 'button', onclick: () => showJump('juz') }, 'اختار جزء')),
    jumpBox, readerBox,
    h('p', { class: 'note' }, 'نص القرآن (الرسم العثماني) من ', link('https://tanzil.net', 'Tanzil Project'), '، النسخة ١٫١، ترخيص Creative Commons Attribution 3.0. النص كما هو من غير أي تعديل. ٦٢٣٦ آية في ١١٤ سورة. تقسيم الصفحات حسب مصحف المدينة.'));
};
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
    stepper('ورد اليوم (كام ' + (UNITS[w.unit] || UNITS.page).label + ')', Math.round(num(w.per)), 1, 100, x => { w.per = String(x); store.set('wird', w); draw(); }));
  drawInputs(); draw();
  return sec('wird', 'القرآن الكريم، الورد', 'قسّم المصحف زي ما تحب (صفحة أو جزء أو حزب)', inputs, view);
};

// ----- adhkar counters -----
function counts(key) {
  const get = () => { const v = store.get(key, { date: '', c: {} }); return v.date === today() ? v : { date: today(), c: {} }; };
  return { get, set(id, n) { const v = get(); v.c[id] = n; store.set(key, v); return v.c; } };
}
function dhikrItem(it, st, onChange) {
  const tap = h('button', { type: 'button', class: 'tap', dir: 'ltr' }), draw = () => { const c = st.get().c[it.id] || 0; const d = c >= it.n; tap.dataset.done = String(d); tap.textContent = (d ? '✓ ' : '') + fmt(Math.min(c, it.n)) + ' \u200e/\u200e ' + fmt(it.n); };
  const bump = n => { const c = st.set(it.id, n); draw(); onChange(c); };
  tap.addEventListener('click', () => bump(Math.min(it.n, (st.get().c[it.id] || 0) + 1))); draw();
  return h('div', { class: 'dhikr' }, h('p', { class: 'txt', lang: 'ar' }, it.t), h('p', { class: 'note' }, link('https://sunnah.com/hisn:' + it.id, 'المصدر والتخريج (حصن المسلم)')),
    h('div', { class: 'cnt' }, tap, h('button', { type: 'button', class: 'reset', onclick: () => bump(0) }, 'إعادة')));
}
function adhkarSet(id, title, label, storeKey, creditKey, chapter) {
  const items = ITEMS.filter(i => i.c === chapter), st = counts(storeKey), p = h('p', {});
  const upd = c => { const dn = items.filter(x => (c[x.id] || 0) >= x.n).length; p.textContent = fmt(dn) + ' من ' + fmt(items.length) + ' ذكر خلصوا. العداد بيبدأ من الأول كل يوم.'; credit(creditKey, dn === items.length); };
  p.textContent = fmt(items.filter(x => (st.get().c[x.id] || 0) >= x.n).length) + ' من ' + fmt(items.length) + ' ذكر خلصوا. العداد بيبدأ من الأول كل يوم.';
  return sec(id, title, label, p, ...items.map(it => dhikrItem(it, st, upd)), h('p', { class: 'note' }, 'النص من حصن المسلم على ', link('https://sunnah.com/hisn', 'sunnah.com'), '. العدد مأخوذ من نص الذكر نفسه، فراجع النص لو فيه اختلاف.'));
}
BUILTIN.am = () => adhkarSet('am', 'أذكار الصباح', 'عداد', 'am', 'am', 26);
BUILTIN.pm = () => adhkarSet('pm', 'أذكار المساء', 'عداد', 'pm', 'pm', 26);
BUILTIN.full = () => {
  const st = counts('full'), box = h('div', {}); let open = null;
  const draw = () => box.replaceChildren(...CHAPTERS.map((ch, ci) => {
    const items = ITEMS.filter(i => i.c === ci); if (!items.length) return null;
    const c = st.get().c, d = items.filter(x => (c[x.id] || 0) >= x.n).length;
    return h('div', {}, h('button', { type: 'button', class: 'chap', 'aria-expanded': String(open === ci), onclick: () => { open = open === ci ? null : ci; draw(); } }, h('span', {}, ch.ar), h('span', { class: 'note', style: 'margin:0' }, fmt(d) + ' / ' + fmt(items.length))),
      open === ci ? items.map(it => dhikrItem(it, st, () => {})) : null);
  })); draw();
  return sec('full', 'الأذكار كاملة', 'حصن المسلم', h('p', { class: 'note' }, 'افتح الباب واعدّ. التقدم بيبدأ من الأول كل يوم.'), box, h('p', { class: 'note' }, 'كل النصوص من ', link('https://sunnah.com/hisn', 'sunnah.com/hisn'), '. كام باب ناقص لأن صفحاتهم مجتش وقت التجميع: راجع الموقع للكامل.'));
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
  const ta = h('textarea', { 'aria-label': 'نسخة احتياطية' }); const msg = h('p', { class: 'note' });
  return h('div', {}, h('h2', {}, 'نسخة احتياطية'),
    h('p', { class: 'note' }, storageOK ? 'بياناتك محفوظة في المتصفح ده بس. لو عاوز تنقلها لجهاز تاني: اضغط "صدّر"، انسخ الكلام، وافتح الموقع على الجهاز التاني وألصقه واضغط "استورد".' : 'المتصفح مانع التخزين (يمكن وضع الخصوصية). البيانات هتضيع لما تقفل الصفحة.'),
    ta, h('button', { type: 'button', class: 'btn', onclick: () => { ta.value = JSON.stringify(store.all()); msg.textContent = 'انسخ الكلام اللي فوق واحتفظ بيه.'; } }, 'صدّر'),
    h('button', { type: 'button', class: 'btn', onclick: () => { try { const o = JSON.parse(ta.value); for (const [k, v] of Object.entries(o)) store.set(k, v); msg.textContent = 'تم. بعمل تحديث للصفحة...'; setTimeout(() => location.reload(), 600); } catch (e) { msg.textContent = 'الكلام ده مش نسخة صحيحة.'; } } }, 'استورد'), msg);
}

// ---------- boot ----------
const TITLES = { money: 'الفلوس', goal: 'هدف ١٠ سنين', back: 'الضهر', games: 'الماتشات', lunch: 'الغداء', lesson: 'درس الفلوس', question: 'سؤال اليوم', fb: 'فيسبوك', history: 'التاريخ', kid: 'ركن البنت', week: 'مراجعة الأسبوع', ideas: 'أفكار جديدة', wird: 'القرآن',quran: 'المصحف', am: 'أذكار الصباح', pm: 'أذكار المساء', full: 'الأذكار كاملة' };
function boot() {
  document.getElementById('title').textContent = APP_TITLE; document.title = APP_TITLE;
  document.getElementById('today').textContent = new Intl.DateTimeFormat('ar-EG', { dateStyle: 'full', timeZone: TIMEZONE }).format(new Date());
  achEl = document.getElementById('ach'); renderAch();
  const nav = document.getElementById('nav'), root = document.getElementById('sections'); root.textContent = '';
  for (const id of SECTIONS) {
    const c = CUSTOM.find(x => x.id === id);
    let el;
    try { el = c ? customSection(c) : (BUILTIN[id] ? BUILTIN[id]() : null); } catch (e) { console.error(id, e); el = h('section', { class: 'card', id }, h('p', {}, 'القسم ' + id + ' فيه مشكلة.')); }
    if (!el) continue; root.append(el);
    nav.append(h('a', { href: '#' + id }, c ? c.title : TITLES[id]));
  }
  document.getElementById('backup').append(backup());
}
boot();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
