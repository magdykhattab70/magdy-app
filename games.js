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


// ===== ٥) الثعبان =====
function gameSnake() {
  const wrap = h('div', {});
  const N = 13;
  let snake = [{ x: 6, y: 6 }], dir = { x: 0, y: 0 }, food = { x: 3, y: 3 }, timer = null, score = 0, alive = true;
  const board = h('div', { class: 'snakegrid', style: 'grid-template-columns:repeat(' + N + ',minmax(0,1fr))' });
  const head = h('p', { class: 'note' }, 'النقاط: ٠');
  const place = () => { let guard = 0; do { food = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }; guard++; } while (guard < 200 && snake.some(s => s.x === food.x && s.y === food.y)); };
  const draw = () => {
    const cells = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const isHead = snake[0].x === x && snake[0].y === y;
      const isBody = snake.some((s, i) => i > 0 && s.x === x && s.y === y);
      cells.push(h('div', { class: 'scell' + (isHead ? ' h' : isBody ? ' b' : '') + (food.x === x && food.y === y ? ' f' : '') }));
    }
    board.replaceChildren(...cells);
    head.textContent = 'النقاط: ' + fmt(score);
  };
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  const step = () => {
    if (!alive) { stop(); return; }
    if (!dir.x && !dir.y) { draw(); return; }
    const nx = snake[0].x + dir.x, ny = snake[0].y + dir.y;
    if (nx < 0 || ny < 0 || nx >= N || ny >= N || snake.some(s => s.x === nx && s.y === ny)) {
      alive = false; stop(); setBest('snake', 'snake', score);
      head.textContent = 'خلصت — نقاطك ' + fmt(score) + '. دوس "من الأول".';
      return;
    }
    snake.unshift({ x: nx, y: ny });
    if (nx === food.x && ny === food.y) { score += 10; place(); try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} }
    else snake.pop();
    draw();
  };
  const turn = d => {
    const m = { u: { x: 0, y: -1 }, d: { x: 0, y: 1 }, l: { x: -1, y: 0 }, r: { x: 1, y: 0 } }[d];
    if (!m) return;
    if ((dir.x || dir.y) && m.x === -dir.x && m.y === -dir.y) return;
    dir = m;
    if (!timer && alive) timer = setInterval(step, 165);
  };
  let sx = 0, sy = 0;
  board.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  board.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u'));
  }, { passive: true });
  const dpad = h('div', { class: 'dpad' },
    h('button', { type: 'button', class: 'btn', onclick: () => turn('u') }, '▲'),
    h('div', { class: 'cnt' },
      h('button', { type: 'button', class: 'btn', onclick: () => turn('l') }, '◀'),
      h('button', { type: 'button', class: 'btn', onclick: () => turn('d') }, '▼'),
      h('button', { type: 'button', class: 'btn', onclick: () => turn('r') }, '▶')));
  const reset = h('button', { type: 'button', class: 'btn', onclick: () => { stop(); snake = [{ x: 6, y: 6 }]; dir = { x: 0, y: 0 }; score = 0; alive = true; place(); draw(); } }, 'من الأول');
  place(); draw();
  wrap.append(head, board, dpad, reset);
  return wrap;
}

// ===== ٦) فكك الكلمة =====
function gameWord() {
  const WORDS = [
    ['كتاب', 'بتقرا فيه'], ['شمس', 'بتطلع النهار'], ['قمر', 'بيبان بالليل'], ['بحر', 'مية مالحة واسعة'],
    ['جبل', 'أعلى من الأرض'], ['مدرسة', 'بتتعلم فيها'], ['طبيب', 'بيعالج المرضى'], ['قلم', 'بتكتب بيه'],
    ['باب', 'بتدخل منه'], ['نور', 'بيشيل الضلمة'], ['سماء', 'فوقنا'], ['نهر', 'مية عذبة بتمشي'],
    ['عصفور', 'طير صغير بيطير'], ['وردة', 'نبتة بزهرة'], ['مدينة', 'مكان كبير فيه ناس كتير'],
    ['ساعة', 'بتقيس الوقت'], ['ملعقة', 'بتاكل بيها'], ['نافذة', 'بتشوف منها بره'], ['سيارة', 'بتنقلك'],
    ['تفاحة', 'فاكهة حمرا'], ['مفتاح', 'بتفتح بيه'], ['شجرة', 'نبتة كبيرة'],
  ];
  const wrap = h('div', {});
  let idx = 0, ans = [], letters = [], score = 0, done = false;
  const prompt = h('p', { class: 'note' }, '');
  const slot = h('div', { class: 'wordslot' });
  const bank = h('div', { class: 'wordtiles' });
  const st = h('p', { class: 'note' }, '');
  const load = () => {
    const [w, clue] = WORDS[idx % WORDS.length];
    ans = []; done = false;
    letters = w.split('').map((ch, i) => ({ ch, i, used: false })).sort(() => Math.random() - .5);
    prompt.textContent = 'الكلمة: ' + clue + ' (' + fmt(w.length) + ' حروف)';
    draw();
  };
  const draw = () => {
    slot.replaceChildren(...Array.from({ length: WORDS[idx % WORDS.length][0].length }, (_, i) => h('button', {
      type: 'button', class: 'letter slotl' + (ans[i] ? ' filled' : ''),
      onclick: () => { if (ans[i]) { const l = ans[i]; l.used = false; ans.splice(i, 1); draw(); } },
    }, ans[i] ? ans[i].ch : '')));
    bank.replaceChildren(...letters.map(l => h('button', {
      type: 'button', class: 'letter' + (l.used ? ' used' : ''), disabled: l.used || done,
      onclick: () => { if (l.used || done) return; l.used = true; ans.push(l); draw(); check(); },
    }, l.ch)));
    st.textContent = 'نقطتك: ' + fmt(score) + (done ? ' — صح! دوس "كلمة جديدة".' : '');
  };
  const check = () => {
    const w = WORDS[idx % WORDS.length][0];
    if (ans.length !== w.length) return;
    const guess = ans.map(a => a.ch).join('');
    if (guess === w) { done = true; score += 10; setBest('word', 'word', score); try { navigator.vibrate && navigator.vibrate(14); } catch (e) {} draw(); }
    else { st.textContent = 'مش صح — جرّب ترتيب تاني.'; ans.forEach(a => a.used = false); ans = []; setTimeout(draw, 450); }
  };
  load();
  wrap.append(prompt, slot, bank, st,
    h('div', { class: 'readnav' },
      h('button', { type: 'button', class: 'btn', onclick: () => { ans.forEach(a => a.used = false); ans = []; draw(); } }, 'مسح'),
      h('button', { type: 'button', class: 'btn main', onclick: () => { idx++; load(); } }, 'كلمة جديدة')));
  return wrap;
}

// ===== ٧) كانسة الألغام المبسطة =====
function gameMines() {
  const wrap = h('div', {});
  const N = 8, MINES = 8;
  let cells = [], over = false, flagMode = false, opened = 0;
  const board = h('div', { class: 'msgrid', style: 'grid-template-columns:repeat(' + N + ',minmax(0,1fr))' });
  const st = h('p', { class: 'note' }, '');
  const neighbours = i => {
    const r = Math.floor(i / N), c = i % N, out = [];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < N && nc >= 0 && nc < N) out.push(nr * N + nc);
    }
    return out;
  };
  const init = () => {
    cells = Array.from({ length: N * N }, () => ({ mine: false, open: false, flag: false, n: 0 }));
    let placed = 0;
    while (placed < MINES) { const i = Math.floor(Math.random() * N * N); if (!cells[i].mine) { cells[i].mine = true; placed++; } }
    cells.forEach((c, i) => { c.n = neighbours(i).filter(j => cells[j].mine).length; });
    over = false; opened = 0; flagMode = false;
    draw();
  };
  const open = i => {
    const c = cells[i];
    if (over || c.open || c.flag) return;
    c.open = true;
    if (c.mine) { over = true; cells.forEach(x => { if (x.mine) x.open = true; }); st.textContent = 'كان فيه لغز! دوس "من الأول".'; draw(); return; }
    opened++;
    if (c.n === 0) neighbours(i).forEach(j => { if (!cells[j].open && !cells[j].flag) open(j); });
    if (opened === N * N - MINES) { over = true; setBest('mines', 'mines', Math.max(1, 120 - 0)); st.textContent = 'خلصت اللوحة كلها! 🎉'; }
    draw();
  };
  const draw = () => {
    board.replaceChildren(...cells.map((c, i) => h('button', {
      type: 'button', class: 'mscell' + (c.open ? ' open' : '') + (c.open && c.mine ? ' boom' : '') + (c.flag ? ' flag' : ''),
      onclick: () => { if (flagMode) { if (!c.open) { c.flag = !c.flag; draw(); } } else open(i); },
    }, c.flag ? '🚩' : c.open ? (c.mine ? '💥' : (c.n ? fmt(c.n) : '')) : '')));
    st.textContent = over ? st.textContent : 'اقلب الخانات، وعلّم على الألغام. فاضي = صفر ألغام حواليه.';
  };
  init();
  wrap.append(h('p', { class: 'note' }, 'دوس "علّم" وبعدها دوس على الخانة عشان تحط علم 🚩.'),
    board,
    h('div', { class: 'readnav' },
      h('button', { type: 'button', class: 'btn', onclick: () => { flagMode = !flagMode; st.textContent = flagMode ? 'وضع العلم شغال — دوس على الخانة.' : 'وضع القلب شغال.'; } }, 'علّم 🚩'),
      h('button', { type: 'button', class: 'btn', onclick: init }, 'من الأول')),
    st);
  return wrap;
}

// ===== ٨) ترتيب الأرقام (sliding) =====
function gameSlide() {
  const wrap = h('div', {});
  let tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0], moves = 0;
  const board = h('div', { class: 'slidegrid' });
  const st = h('p', { class: 'note' }, '');
  const draw = () => {
    board.replaceChildren(...tiles.map((v, i) => h('button', {
      type: 'button', class: 'slidetile' + (v ? '' : ' empty'), disabled: !v,
      onclick: () => move(i),
    }, v ? fmt(v) : '')));
    st.textContent = 'حركاتك: ' + fmt(moves) + (won() ? ' — خلصتها! 🎉' : '');
  };
  const won = () => tiles.every((v, i) => v === (i === 8 ? 0 : i + 1));
  const move = i => {
    const b = tiles.indexOf(0);
    const r1 = Math.floor(i / 3), c1 = i % 3, r2 = Math.floor(b / 3), c2 = b % 3;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;
    [tiles[i], tiles[b]] = [tiles[b], tiles[i]];
    moves++; draw();
    if (won()) { setBest('slide', 'slide', Math.max(1, 300 - moves * 5)); try { navigator.vibrate && navigator.vibrate(20); } catch (e) {} }
  };
  const shuffle = () => {
    tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0]; moves = 0;
    for (let k = 0; k < 200; k++) { const b = tiles.indexOf(0); const opts = []; if (b % 3 > 0) opts.push(b - 1); if (b % 3 < 2) opts.push(b + 1); if (b >= 3) opts.push(b - 3); if (b < 6) opts.push(b + 3); const p = opts[Math.floor(Math.random() * opts.length)]; [tiles[p], tiles[b]] = [tiles[b], tiles[p]]; }
    if (won()) shuffle();
    draw();
  };
  shuffle();
  wrap.append(h('p', { class: 'note' }, 'رتّب الأرقام من ١ لـ ٨، والخانة الفاضية في الآخر. دوس على أي رقم جنب الفاضي.'),
    board, st, h('button', { type: 'button', class: 'btn', onclick: shuffle }, 'من الأول'));
  return wrap;
}

// ===== ٩) أسئلة ثقافية =====
function gameQuiz() {
  const QS = [
    ['إيه عاصمة مصر؟', ['القاهرة', 'الإسكندرية', 'أسوان'], 0],
    ['إيه أطول نهر في العالم؟', ['النيل', 'الأمازون', 'دجلة'], 0],
    ['كام عدد أيام السنة الميلادية العادية؟', ['٣٦٥', '٣٦٦', '٣٦٠'], 0],
    ['إيه أكبر كوكب في المجموعة الشمسية؟', ['المشتري', 'زحل', 'المريخ'], 0],
    ['إيه الغاز اللي بنتنفسه وبيحتاجه الجسم؟', ['الأكسجين', 'النيتروجين', 'ثاني أكسيد الكربون'], 0],
    ['مين اللي بنى السد العالي في مصر؟', ['المصريين', 'الرومان', 'الفراعنة'], 0],
    ['إيه أسرع حيوان بري؟', ['الفهد', 'الحصان', 'الأسد'], 0],
    ['إيه أكبر محيط في العالم؟', ['الهادي', 'الأطلسي', 'الهندي'], 0],
    ['كام عدد حروف اللغة العربية؟', ['٢٨', '٢٦', '٣٠'], 0],
    ['إيه الجهاز اللي بيضخ الدم في الجسم؟', ['القلب', 'الكبد', 'الرئة'], 0],
    ['إيه أطول جبل في العالم فوق سطح البحر؟', ['إيفرست', 'كليمنجارو', 'مونت بلان'], 0],
    ['إيه عاصمة اليابان؟', ['طوكيو', 'أوساكا', 'بكين'], 0],
    ['إيه الفيتامين اللي بنجيبه من الشمس؟', ['د', 'ج', 'أ'], 0],
    ['إيه عدد قارات العالم؟', ['٧', '٥', '٦'], 0],
    ['مين مكتشف قانون الجذب العام؟', ['نيوتن', 'أينشتاين', 'غاليليو'], 0],
    ['إيه البحر اللي بيفصل مصر والسعودية؟', ['البحر الأحمر', 'البحر المتوسط', 'بحر العرب'], 0],
    ['إيه أصلب مادة طبيعية معروفة؟', ['الألماس', 'الحديد', 'الرخام'], 0],
    ['كام دقيقة في الساعة؟', ['٦٠', '١٠٠', '٣٠'], 0],
    ['إيه أكبر دولة عربية من حيث المساحة؟', ['الجزائر', 'مصر', 'السعودية'], 0],
    ['إيه العضو اللي بينقي الدم في الجسم؟', ['الكلى', 'الطحال', 'المعدة'], 0],
  ];
  const wrap = h('div', {});
  let round = [], qi = 0, score = 0;
  const qEl = h('p', { class: 'qtxt', style: 'font-size:20px;text-align:center' }, '');
  const opts = h('div', { class: 'tiles' });
  const st = h('p', { class: 'note' }, '');
  const start = () => {
    round = QS.slice().sort(() => Math.random() - .5).slice(0, 5);
    qi = 0; score = 0; ask();
  };
  const ask = () => {
    if (qi >= round.length) {
      qEl.textContent = 'خلصت الأسئلة!';
      opts.replaceChildren(h('button', { type: 'button', class: 'btn main', onclick: start }, 'جولة جديدة'));
      st.textContent = 'نتيجتك: ' + fmt(score) + ' من ' + fmt(round.length * 10);
      setBest('quiz', 'quiz', score);
      return;
    }
    const [q, choices, right] = round[qi];
    const order = choices.map((c, i) => ({ c, i })).sort(() => Math.random() - .5);
    qEl.textContent = q;
    st.textContent = 'سؤال ' + fmt(qi + 1) + ' من ' + fmt(round.length) + ' — نقطتك: ' + fmt(score);
    opts.replaceChildren(...order.map(o => h('button', {
      type: 'button', class: 'tile', onclick: () => {
        if (o.i === right) { score += 10; qi++; ask(); }
        else { st.textContent = 'مش صح — الإجابة: ' + choices[right]; qi++; setTimeout(ask, 900); }
      },
    }, o.c)));
  };
  start();
  wrap.append(qEl, opts, st);
  return wrap;
}

function registerGames() {
BUILTIN.play = () => {
  const GAMES = [
    ['mem', 'لعبة الذاكرة', 'اقلع الكروت ولاقي كل شكل مرتين. أقل حركات = أحسن.', gameMemory],
    ['g2048', '٢٠٤٨', 'اسحب بإصبعك على الشبكة، واجمع الأرقام المتشابهة.', game2048],
    ['xo', 'إكس أو', 'إنت ✕ والكمبيوتر ◯. ثلاث في صف واحد.', gameXO],
    ['math', 'حساب سريع', 'جاوب صح بسرعة قبل ما القلوب تخلص.', gameMath],
    ['snake', 'الثعبان', 'اسحب بإصبعك أو استخدم الأسهم، وكل التفاحة واكبر.', gameSnake],
    ['word', 'فكك الكلمة', 'رتّب الحروف واعمل الكلمة من الوصف.', gameWord],
    ['mines', 'كانسة الألغام', 'اقلب الخانات وعلّم على الألغام من غير ما تفجّر.', gameMines],
    ['slide', 'ترتيب الأرقام', 'رتّب الأرقام من ١ لـ ٨.', gameSlide],
    ['quiz', 'أسئلة ثقافية', '٥ أسئلة في كل جولة، كل إجابة صح ١٠ نقط.', gameQuiz],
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
