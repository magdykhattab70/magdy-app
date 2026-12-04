// مساعد ذكي: مفتاح Gemini بتاع صاحب التطبيق، محفوظ على الجهاز بس
TITLES.ai = 'مساعد ذكي';
if (MODULES.tools && MODULES.tools.secs.indexOf('ai') < 0) MODULES.tools.secs.splice(2, 0, 'ai');
BUILTIN.ai = () => {
  const wrap = h('div', {});
  const KEY = 'mk_ai_key';
  const keyInp = h('input', { type: 'text', style: '-webkit-text-security:disc', placeholder: 'مفتاح Gemini (بيتحفظ على الجهاز ده بس)', autocomplete: 'off' });
  const ta = h('textarea', { rows: 4, placeholder: 'اكتب سؤالك أو الكلام اللي عايز تلخصه' });
  const out = h('div', {});
  const state = h('p', { class: 'note' }, '');
  const refresh = () => { state.textContent = localStorage.getItem(KEY) ? 'المفتاح محفوظ على الجهاز ده.' : 'مفيش مفتاح بديل محفوظ. مش لازم.'; };
  refresh();
  const save = () => {
    const v = keyInp.value.trim();
    if (!v) return;
    localStorage.setItem(KEY, v);
    keyInp.value = '';
    refresh();
  };
  const clear = () => { localStorage.removeItem(KEY); refresh(); };
  const WORKER = 'https://magdy-ai.magdykhattab70.workers.dev';
  const clean = (t) => String(t || '')
    .replace(/\r/g, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/`{1,3}([^`]*)`{1,3}/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^\s*[-*•]\s+/gm, '• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  const show = (t) => out.replaceChildren(h('div', { class: 'card' }, h('p', { style: 'font-size:15px;line-height:1.9;margin:0;white-space:pre-wrap' }, clean(t))),
    h('p', { class: 'note' }, 'رد آلي، راجعه قبل ما تعتمد عليه، خصوصًا في الصحة والفلوس.'));
  const viaWorker = async (q) => {
    const r = await fetch(WORKER, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: q }) });
    let j = null;
    try { j = await r.json(); } catch (e) { j = null; }
    if (j && j.text) return j.text;
    const err = new Error('worker');
    err.msg = (j && (j.message || '')) || '';
    err.code = (j && j.error) || '';
    throw err;
  };
  const viaGemini = async (q, k) => {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k },
      body: JSON.stringify({ contents: [{ parts: [{ text: 'جاوب بالعربي المصري باختصار وبشكل عملي.\n' + q }] }] })
    });
    const j = await r.json();
    const t = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts[0].text;
    if (!t) throw new Error('empty');
    return t;
  };
  const go = async () => {
    const q = ta.value.trim().slice(0, 2000);
    if (!q) return;
    out.replaceChildren(h('p', { class: 'note' }, 'بفكر...'));
    let why = '';
    try { show(await viaWorker(q)); return; } catch (e) { why = (e && e.msg) || ''; }
    const k = localStorage.getItem(KEY);
    if (k) {
      try { show(await viaGemini(q, k)); return; } catch (e) { /* تحت */ }
    }
    out.replaceChildren(h('p', { class: 'note' }, why || 'المساعد مش راضي يرد دلوقتي. الخدمة المجانية ليها حد يومي، جرّب تاني بعد شوية.'));
  };
  wrap.append(
    h('p', { class: 'note' }, 'مساعد بيرد ويلخص ويشرح بالعربي، مجاني وبيشتغل من غير أي إعداد. السؤال بيتبعت لخدمة Cloudflare AI. لو الحد اليومي خلص، تقدر تحط مفتاح Gemini مجاني بتاعك كبديل اختياري، وبيفضل على جهازك.'),
    h('label', { class: 'f' }, 'مفتاح Gemini (اختياري)', keyInp),
    h('div', { class: 'cnt', style: 'gap:8px' },
      h('button', { type: 'button', class: 'btn', onclick: save }, 'احفظ المفتاح'),
      h('button', { type: 'button', class: 'btn', onclick: clear }, 'امسح المفتاح')),
    state,
    h('label', { class: 'f' }, 'السؤال', ta),
    h('button', { type: 'button', class: 'btn main', onclick: go }, 'اسأل'),
    out);
  return wrap;
};
