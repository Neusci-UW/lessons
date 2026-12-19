/* Colour-coded math for the lesson pages: each quantity keeps one colour on every line.

In TeX, \q{g}{g_\mathrm{K}} gives that piece of math the classes "q qg". lesson.css and the page give
each class its colour, so the colours follow the light and dark themes without typesetting again.
In HTML the same class goes on a span: <span class="qg">g<sub>K</sub></span>.
A key above the math names the colours: <div class="qkey mj" aria-label="Colour key">, one span per
quantity (lesson.css). Leave "mj" off when the math under the key is HTML, as in a calculator's working.

A page loads this file after its window.MathJax settings and before the MathJax script. \q is defined
here, not loaded as an extension, so the one local MathJax file (vendor/mathjax/tex-svg.js) is enough. */
(function () {
  const cfg = window.MathJax = window.MathJax || {};
  cfg.tex = cfg.tex || {};
  cfg.tex.packages = { '[+]': ['q'] };
  cfg.startup = cfg.startup || {};
  const pageReady = cfg.startup.ready;
  cfg.startup.ready = function () {
    const T = MathJax._.input.tex, N = T.NodeUtil.default;
    new T.SymbolMap.CommandMap('q', { q: 'Q' }, {
      Q(parser, name) {
        const cls = 'q q' + parser.GetArgument(name);
        let arg = parser.ParseArg(name);
        if (N.isInferred(arg)) {   // several pieces: wrap them in one row to carry the class
          const kids = N.getChildren(arg);
          if (kids.length === 1) arg = kids[0];
          else { const row = parser.create('node', 'mrow'); N.copyChildren(arg, row); N.copyAttributes(arg, row); arg = row; }
        }
        N.setAttribute(arg, 'class', cls);
        parser.Push(arg);
      }
    });
    T.Configuration.Configuration.create('q', { handler: { macro: ['q'] } });
    if (pageReady) pageReady(); else MathJax.startup.defaultReady();
  };

  // If MathJax cannot load, the page shows the TeX source (class "no-mathjax" on the root).
  // Take the \q{…}{…} wrappers back out, so the source reads as it would without colours.
  function unwrap(s) {
    for (let m; (m = /\\q\{\w+\}\{/.exec(s));) {
      const a = m.index + m[0].length;
      let k = a, depth = 1;
      while (k < s.length && depth) { const ch = s[k++]; if (ch === '{') depth++; else if (ch === '}') depth--; }
      if (depth) break;
      s = s.slice(0, m.index) + s.slice(a, k - 1) + s.slice(k);
    }
    return s;
  }
  function plainTeX() {
    if (!document.body) { document.addEventListener('DOMContentLoaded', plainTeX, { once: true }); return; }
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());)
      if (n.nodeValue.includes('\\q{') && n.parentNode.nodeName !== 'SCRIPT') n.nodeValue = unwrap(n.nodeValue);
  }
  const root = document.documentElement;
  const failed = () => root.classList.contains('no-mathjax');
  if (failed()) plainTeX();
  else {
    const mo = new MutationObserver(() => { if (failed()) { mo.disconnect(); plainTeX(); } });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
  }
})();
