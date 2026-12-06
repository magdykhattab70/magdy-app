// إصلاح ترتيب علامة النسبة (v203): الرقم الأول وبعده العلامة — ٠٪ مش ٪٠
(function () {
  var L = '\u2066', P = '\u2069';
  var RE = /(?<![\u2066])([\u0660-\u06690-9]+(?:[.٫][\u0660-\u06690-9]+)?)٪(?![\u2069])/g;
  function fix(t) {
    if (!t || t.indexOf('٪') < 0) return null;
    var out = t.replace(RE, function (m, d) { return L + d + '٪' + P; });
    return out === t ? null : out;
  }
  function walk(node) {
    if (node.nodeType === 3) { var v = fix(node.nodeValue); if (v !== null) node.nodeValue = v; return; }
    if (node.nodeType !== 1) return;
    if (/^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION)$/.test(node.tagName)) return;
    for (var n = node.firstChild; n; n = n.nextSibling) walk(n);
  }
  var mo = new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var m = muts[i];
      if (m.type === 'characterData') { var v = fix(m.target.nodeValue); if (v !== null) m.target.nodeValue = v; }
      else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
    }
  });
  function start() {
    walk(document.body);
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
