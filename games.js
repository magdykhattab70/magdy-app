// ألعاب خفيفة أوفلاين — جافاسكريبت عادي، من غير أي مكتبات أو إنترنت
// بتتحمّل مع التطبيق، وأحسن نتيجة بتتحفظ على الجهاز نفسه.
if (typeof AREAS !== 'undefined' && !AREAS.play) AREAS.play = { t: 'ألعاب', ic: '🎮', secs: ['play'] };
if (typeof SECTIONS !== 'undefined' && SECTIONS.indexOf('play') < 0) SECTIONS.push('play');

const GBEST = {
  get(k) { try { const v = JSON.parse(localStorage.getItem('mk.gbest') || '{}'); return v[k] || 0; } catch (e) { return 0; } },
  set(k, v) { try { const o = JSON.parse(localStorage.getItem('mk.gbest') || '{}'); if (!o[k] || v > o[k]) { o[k] = v; localStorage.setItem('mk.gbest', JSON.stringify(o)); return true; } } catch (e) {} return false; },
};

function gameShell(id, hint, body, bestKey) {
  const best = h('p', { class: 'note', id: 'gbest-' + id }, 'أحسن نتيجة: ' + fmt(GBEST.get(bestKey)));
  return h('div', { class: 'gamebox' }, h('p', { class: 'note', style: 'margin:0 0 6px' }, hint), body, best);
}
function setBest(id, key, val) {
  const isNew = GBEST.set(key, val);
  const el = document.getElementById('gbest-' + id);
  if (el) el.textContent = 'أحسن نتيجة: ' + fmt(GBEST.get(key)) + (isNew ? ' — رقم جديد!' : '');
  return isNew;
}

// ===== ١) لعبة الذاكرة =====
function gameMemory() {
  const EMO = ['🌙', '⭐', '🌿', '🕊️', '🐟', '🌻', '🍇', '🫒'];
  const wrap = h('div', {});
  let moves = 0, open = [], lock = false, done = 0;
  const deck = () => {
    const cards = [...EMO, ...EMO].sort(() => Math.random() - .5);
    return cards.map((e, i) => ({ e, i, up: false, ok: false }));
  };
  let cards = deck();
  const grid = h('div', { class: 'memgrid' });
  const status = h('p', { class: 'note' }, 'الحركات: ٠');
  const draw = () => {
    grid.replaceChildren(...cards.map(c => h('button', { type: 'button', class: 'memcard' + (c.up || c.ok ? ' up' : '') + (c.ok ? ' ok' : ''), 'aria-label': c.up || c.ok ? c.e : 'كارت مقفول', onclick: () => flip(c) }, c.up || c.ok ? c.e : '')));
    status.textContent = 'الحركات: ' + fmt(moves) + ' — خلصت ' + fmt(done) + ' من ' + fmt(EMO.length);
  };
  const flip = c => {
    if (lock || c.up || c.ok) return;
    c.up = true; open.push(c); draw();
    if (open.length === 2) {
      moves++; lock = true;
      const [a, b] = open;
      if (a.e === b.e) { a.ok = b.ok = true; open = []; done++; lock = false; draw(); if (done === EMO.length) setBest('mem', 'mem', Math.max(1, 200 - moves * 2)); }
      else setTimeout(() => { a.up = b.up = false; open = []; lock = false; draw(); }, 650);
    }
  };
  const reset = h('button', { type: 'button', class: 'btn', onclick: () => { cards = deck(); moves = 0; open = []; done = 0; lock = false; draw(); } }, 'من الأول');
  draw();
  wrap.append(grid, status, reset);
  return wrap;
}

// ===== ٢) ٢٠٤٨ =====
function game2048() {
  const wrap = h('div', {});
  let grid = new Array(16).fill(0), score = 0, over = false;
  const board = h('div', { class: 'g2048' });
  const head = h('p', { class: 'note' }, 'النتيجة: ٠');
  const put = () => {
    const empty = grid.map((v, i) => v ? -1 : i).filter(i => i >= 0);
    if (!empty.length) return;
    grid[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < .9 ? 2 : 4;
  };
  const draw = () => {
    board.replaceChildren(...grid.map(v => h('div', { class: 'cell c' + (v > 2048 ? 2048 : v) }, v ? fmt(v) : '')));
    head.textContent = 'النتيجة: ' + fmt(score);
  };
  const slide = row => {
    const a = row.filter(v => v);
    for (let i = 0; i < a.length - 1; i++) if (a[i] === a[i + 1]) { a[i] *= 2; score += a[i]; a.splice(i + 1, 1); }
    while (a.length < 4) a.push(0);
    return a;
  };
  const move = dir => {
    if (over) return;
    const before = grid.join(',');
    for (let i = 0; i < 4; i++) {
      let line;
      if (dir === 'l' || dir === 'r') line = [0, 1, 2, 3].map(j => grid[i * 4 + j]);
      else line = [0, 1, 2, 3].map(j => grid[j * 4 + i]);
      if (dir === 'r' || dir === 'd') line.reverse();
      line = slide(line);
      if (dir === 'r' || dir === 'd') line.reverse();
      for (let j = 0; j < 4; j++) { if (dir === 'l' || dir === 'r') grid[i * 4 + j] = line[j]; else grid[j * 4 + i] = line[j]; }
    }
    if (grid.join(',') !== before) put();
    draw();
    if (grid.every(v => v) && !canMove()) { over = true; setBest('g2048', 'g2048', score); }
  };
  const canMove = () => {
    for (let i = 0; i < 16; i++) {
      if (!grid[i]) return true;
      const r = i % 4, c = Math.floor(i / 4);
      if (r < 3 && grid[i] === grid[i + 1]) return true;
      if (c < 3 && grid[i] === grid[i + 4]) return true;
    }
    return false;
  };
  let sx = 0, sy = 0;
  board.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  board.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u'));
  }, { passive: true });
  const arrows = h('div', { class: 'dpad' },
    h('button', { type: 'button', class: 'btn', onclick: () => move('u') }, '▲'),
    h('div', { class: 'cnt' },
      h('button', { type: 'button', class: 'btn', onclick: () => move('l') }, '◀'),
      h('button', { type: 'button', class: 'btn', onclick: () => move('d') }, '▼'),
      h('button', { type: 'button', class: 'btn', onclick: () => move('r') }, '▶')));
  const reset = h('button', { type: 'button', class: 'btn', onclick: () => { grid = new Array(16).fill(0); score = 0; over = false; put(); put(); draw(); } }, 'من الأول');
  put(); put(); draw();
  wrap.append(head, board, arrows, reset);
  return wrap;
}

// ===== ٣) إكس أو ضد الكمبيوتر =====
function gameXO() {
  const wrap = h('div', {});
  let b = new Array(9).fill(''), over = false;
  const grid = h('div', { class: 'xogrid' });
  const status = h('p', { class: 'note' }, 'دورك: إنت ✕');
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const winner = () => { for (const w of wins) if (b[w[0]] && b[w[0]] === b[w[1]] && b[w[1]] === b[w[2]]) return b[w[0]]; return b.every(v => v) ? 'draw' : ''; };
  const draw = () => {
    grid.replaceChildren(...b.map((v, i) => h('button', { type: 'button', class: 'xocell' + (v ? ' ' + (v === 'X' ? 'x' : 'o') : ''), onclick: () => play(i) }, v === 'X' ? '✕' : v === 'O' ? '◯' : '')));
  };
  const finish = r => { over = true; if (r === 'X') setBest('xo', 'xo', GBEST.get('xo') + 1); status.textContent = r === 'X' ? 'كسبت! 🎉' : r === 'O' ? 'الكمبيوتر كسب — جرّب تاني' : 'تعادل'; };
  const ai = () => {
    const empty = b.map((v, i) => v ? -1 : i).filter(i => i >= 0);
    for (const i of empty) { b[i] = 'O'; if (winner() === 'O') return i; b[i] = ''; }
    for (const i of empty) { b[i] = 'X'; if (winner() === 'X') { b[i] = ''; return i; } b[i] = ''; }
    if (!b[4]) return 4;
    const corners = [0, 2, 6, 8].filter(i => !b[i]);
    if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
    return empty[Math.floor(Math.random() * empty.length)];
  };
  const play = i => {
    if (over || b[i]) return;
    b[i] = 'X'; draw();
    let r = winner(); if (r) return finish(r);
    b[ai()] = 'O'; draw();
    r = winner(); if (r) finish(r);
  };
  draw();
  wrap.append(grid, status, h('button', { type: 'button', class: 'btn', onclick: () => { b = new Array(9).fill(''); over = false; status.textContent = 'دورك: إنت ✕'; draw(); } }, 'من الأول'));
  return wrap;
}

// ===== ٤) حساب سريع =====
function gameMath() {
  const wrap = h('div', {});
  let score = 0, lives = 3, q = null, t0 = 0;
  const qEl = h('p', { class: 'qtxt', style: 'font-size:30px;text-align:center' }, '');
  const st = h('p', { class: 'note', style: 'text-align:center' }, '');
  const opts = h('div', { class: 'tiles' });
  const newQ = () => {
    const a = 2 + Math.floor(Math.random() * 12), b = 2 + Math.floor(Math.random() * 12);
    const plus = Math.random() < .6;
    q = { text: a + (plus ? ' + ' : ' − ') + b, ans: plus ? a + b : a - b };
    const wrong = new Set();
    while (wrong.size < 3) { const d = q.ans + (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * 6)); if (d !== q.ans && d >= 0) wrong.add(d); }
    const all = [q.ans, ...wrong].sort(() => Math.random() - .5);
    qEl.textContent = q.text + ' = ؟';
    st.textContent = 'نقطتك: ' + fmt(score) + ' — قلوب: ' + '❤️'.repeat(Math.max(0, lives));
    opts.replaceChildren(...all.map(v => h('button', { type: 'button', class: 'tile', onclick: () => pick(v) }, fmt(v))));
    t0 = Date.now();
  };
  const pick = v => {
    if (v === q.ans) { score += Math.max(1, Math.round(6 - (Date.now() - t0) / 1200)); newQ(); }
    else { lives--; if (lives <= 0) { st.textContent = 'خلصت القلوب — نتيجتك ' + fmt(score); setBest('math', 'math', score); opts.replaceChildren(h('button', { type: 'button', class: 'btn main', onclick: () => { score = 0; lives = 3; newQ(); } }, 'من الأول')); } else { st.textContent = 'غلط — قلوب: ' + '❤️'.repeat(lives); } }
  };
  newQ();
  wrap.append(qEl, st, opts);
  return wrap;
}

function registerGames() {
BUILTIN.play = () => {
  const GAMES = [
    ['mem', 'لعبة الذاكرة', 'اقلع الكروت ولاقي كل شكل مرتين. أقل حركات = أحسن.', gameMemory],
    ['g2048', '٢٠٤٨', 'اسحب بإصبعك على الشبكة، واجمع الأرقام المتشابهة.', game2048],
    ['xo', 'إكس أو', 'إنت ✕ والكمبيوتر ◯. ثلاث في صف واحد.', gameXO],
    ['math', 'حساب سريع', 'جاوب صح بسرعة قبل ما القلوب تخلص.', gameMath],
  ];
  let cur = 'mem';
  const host = h('div', {});
  const chips = h('div', { class: 'subtabs', style: 'margin:2px 0 8px' });
  const drawChips = () => chips.replaceChildren(...GAMES.map(([k, t]) => h('button', { type: 'button', class: 'subtab', 'aria-pressed': String(cur === k), onclick: () => { cur = k; drawChips(); draw(); } }, h('span', {}, t))));
  const draw = () => {
    const g = GAMES.find(x => x[0] === cur);
    host.replaceChildren(gameShell(g[0], g[2], g[3](), g[0]));
  };
  drawChips(); draw();
  return sec('play', 'ألعاب', 'ألعاب خفيفة تشتغل أوفلاين', chips, host,
    h('p', { class: 'note' }, 'كل الألعاب دي شغالة من غير إنترنت ومن غير أي اشتراك، وأحسن نتيجة محفوظة على جهازك.'));
};

}
if (typeof BUILTIN !== 'undefined') registerGames();
