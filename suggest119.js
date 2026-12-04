// v119: زرار «اقترح لي» في تبويبات المطبخ وقسم المدام.
// كارت واحد بيظهر فوق تبويب المطبخ/الزوجة النشط، والضغط على «اقترح تاني» بيبدّل الاقتراح.
// البيانات من suggest119-data.js (SUG_K / SUG_W). مفيش أي نداء شبكة.
(function () {
  'use strict';
  var K_MAP = {
    'جدول الأسبوع': 'kplan',
    'وصفاتي': 'krecipes',
    'قايمة مشتريات': 'kshop',
    'المخزن والتلاجة': 'kpantry',
    'أطبخ إيه النهارده': 'kcook',
    'مشروبات': 'kdrinks',
    'حلويات': 'ksweets',
    'ذوق العيلة': 'ktaste'
  };
  var W_MAP = {
    'حاجات بتحبها': 'حاجات بتحبها',
    'لمسة اليوم': 'لمسة اليوم',
    'خروجة الأسبوع': 'خروجة الأسبوع',
    'هدايا': 'هدايا',
    'رسايل ليها': 'رسايل ليها',
    'مفاجآت': 'مفاجآت'
  };
  var KITCHEN_FIRST = 'جدول الأسبوع';
  var WIFE_FIRST = 'حاجات بتحبها';
  var TYPES = ['فطار', 'غدا', 'عشا', 'خفيف'];

  function mem() {
    var s = null;
    try { s = store.get('sug', null); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') s = {};
    s.last = s.last || {};
    s.type = s.type || 'غدا';
    return s;
  }
  function saveMem(s) { try { store.set('sug', s); } catch (e) {} }

  function groups(key) {
    var K = window.SUG_K || {}, W = window.SUG_W || {};
    if (key === 'krecipes') return K.kcook || null;
    if (K[key]) return K[key];
    if (W[key]) return { all: W[key] };
    return null;
  }

  function pick(key, subKey) {
    var g = groups(key);
    if (!g) return null;
    var sub = subKey && g[subKey] ? subKey : (g.all ? 'all' : Object.keys(g)[0]);
    var list = g[sub] || [];
    if (!list.length) return null;
    var m = mem();
    var id = key + '|' + sub;
    var lastT = m.last[id];
    var pool = list.length > 1 ? list.filter(function (x) { return x.t !== lastT; }) : list;
    var pickd = pool[Math.floor(Math.random() * pool.length)];
    m.last[id] = pickd.t;
    saveMem(m);
    return { item: pickd, sub: sub, hasTypes: !!g['فطار'] };
  }

  function activeTab(subtabs) {
    var b = subtabs.querySelector('button[aria-pressed="true"]');
    return b ? b.textContent.trim() : null;
  }

  function findTabRow(firstLabel) {
    var rows = document.querySelectorAll('.subtabs');
    for (var i = 0; i < rows.length; i++) {
      var btns = rows[i].querySelectorAll('button');
      for (var j = 0; j < btns.length; j++) {
        if (btns[j].textContent.trim() === firstLabel) return rows[i];
      }
    }
    return null;
  }

  function buildCard(kind) {
    var card = document.createElement('div');
    card.className = 'sugcard';
    card.setAttribute('data-sug', kind);
    card.style.cssText = 'background:rgba(47,125,138,.10);border:1px solid rgba(47,125,138,.35);border-radius:16px;padding:12px 14px;margin:8px 0 12px';
    return card;
  }

  function render(card, kind, tabLabel) {
    var key = kind === 'k' ? K_MAP[tabLabel] : W_MAP[tabLabel];
    if (!key) { card.style.display = 'none'; return; }
    card.style.display = '';
    var m = mem();
    var sub = (key === 'kcook' || key === 'krecipes') ? m.type : null;
    var res = pick(key, sub);
    if (!res) { card.style.display = 'none'; return; }
    card.setAttribute('data-key', key + '|' + res.sub);
    card.replaceChildren();

    var head = document.createElement('div');
    head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px';
    var lab = document.createElement('small');
    lab.style.cssText = 'opacity:.7;font-size:11px';
    lab.textContent = 'اقتراح جاهز · ' + tabLabel;
    head.appendChild(lab);
    card.appendChild(head);

    var name = document.createElement('b');
    name.style.cssText = 'display:block;font-size:17px;margin:6px 0 4px';
    name.textContent = res.item.t;
    card.appendChild(name);

    if (res.item.m && res.item.m.length) {
      var items = document.createElement('div');
      items.style.cssText = 'font-size:12.5px;opacity:.85;line-height:1.9';
      items.textContent = res.item.m.join(' · ');
      card.appendChild(items);
    }
    if (res.item.h) {
      var how = document.createElement('p');
      how.className = 'note';
      how.style.margin = '6px 0 0';
      how.textContent = res.item.h;
      card.appendChild(how);
    }

    var row = document.createElement('div');
    row.className = 'lc-row';
    row.style.marginTop = '10px';

    if (res.hasTypes) {
      TYPES.forEach(function (tp) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip' + (res.sub === tp ? ' on' : '');
        b.textContent = tp;
        b.onclick = function () {
          var mm = mem(); mm.type = tp; saveMem(mm);
          card.setAttribute('data-key', '');
          render(card, kind, tabLabel);
        };
        row.appendChild(b);
      });
    }

    var again = document.createElement('button');
    again.type = 'button';
    again.className = 'btn main';
    again.textContent = 'اقترح تاني';
    again.onclick = function () {
      card.setAttribute('data-key', '');
      render(card, kind, tabLabel);
    };
    row.appendChild(again);
    card.appendChild(row);
  }

  function visible(el) {
    if (!el) return false;
    if (el.offsetParent === null) return false;
    var cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  }

  function syncKitchen() {
    Object.keys(K_MAP).forEach(function (label) {
      var key = K_MAP[label];
      var section = document.getElementById(key);
      if (!section || !visible(section)) return;
      var host = section.lastElementChild && section.lastElementChild.tagName === 'DIV' ? section.lastElementChild : section;
      var card = host.querySelector(':scope > .sugcard[data-sug="k"]');
      if (!card) {
        card = buildCard('k');
        host.insertBefore(card, host.firstChild);
      }
      var want = 'k|' + key;
      if (card.getAttribute('data-active') !== want) {
        card.setAttribute('data-active', want);
        render(card, 'k', label);
      }
    });
  }

  function syncWife() {
    var row = findTabRow(WIFE_FIRST);
    if (!row || !visible(row)) return;
    var tab = activeTab(row);
    if (!tab) return;
    var host = row.parentElement;
    if (!host) return;
    var card = host.querySelector(':scope > .sugcard[data-sug="w"]');
    if (!card) {
      card = buildCard('w');
      host.insertBefore(card, row.nextSibling);
    }
    var want = 'w|' + tab;
    if (card.getAttribute('data-active') !== want) {
      card.setAttribute('data-active', want);
      render(card, 'w', tab);
    }
  }

  function tick() {
    try {
      syncKitchen();
      syncWife();
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setInterval(tick, 500); });
  else setInterval(tick, 500);
  window.addEventListener('load', tick);
})();
