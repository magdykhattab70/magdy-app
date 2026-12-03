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
  const refresh = () => { state.textContent = localStorage.getItem(KEY) ? 'المفتاح محفوظ على الجهاز ده.' : 'لسه مفيش مفتاح. من aistudio.google.com بيتعمل مفتاح مجاني.'; };
  refresh();
  const save = () => {
    const v = keyInp.value.trim();
    if (!v) return;
    localStorage.setItem(KEY, v);
    keyInp.value = '';
    refresh();
  };
  const clear = () => { localStorage.removeItem(KEY); refresh(); };
  const go = async () => {
    const q = ta.value.trim();
    const k = localStorage.getItem(KEY);
    if (!q) return;
    if (!k) { out.replaceChildren(h('p', { class: 'note' }, 'ضيف المفتاح الأول.')); return; }
    out.replaceChildren(h('p', { class: 'note' }, 'بفكر...'));
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k },
        body: JSON.stringify({ contents: [{ parts: [{ text: 'جاوب بالعربي المصري باختصار وبشكل عملي.\n' + q.slice(0, 4000) }] }] })
      });
      const j = await r.json();
      const t = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts[0].text;
      if (!t) throw new Error('empty');
      out.replaceChildren(h('div', { class: 'card' }, h('p', { style: 'font-size:15px;line-height:1.9;margin:0;white-space:pre-wrap' }, t)),
        h('p', { class: 'note' }, 'رد آلي، راجعه قبل ما تعتمد عليه، خصوصًا في الصحة والفلوس.'));
    } catch (e) {
      out.replaceChildren(h('p', { class: 'note' }, 'الرد مش راضي يجي. اتأكد من المفتاح والنت وجرّب تاني.'));
    }
  };
  wrap.append(
    h('p', { class: 'note' }, 'مساعد بيرد ويلخص ويشرح. بيشتغل بمفتاح مجاني من Google بتحطه بنفسك، والمفتاح بيفضل على جهازك ومش بيتبعت لأي حد غير Google.'),
    h('label', { class: 'f' }, 'المفتاح', keyInp),
    h('div', { class: 'cnt', style: 'gap:8px' },
      h('button', { type: 'button', class: 'btn', onclick: save }, 'احفظ المفتاح'),
      h('button', { type: 'button', class: 'btn', onclick: clear }, 'امسح المفتاح')),
    state,
    h('label', { class: 'f' }, 'السؤال', ta),
    h('button', { type: 'button', class: 'btn main', onclick: go }, 'اسأل'),
    out);
  return wrap;
};
