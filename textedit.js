/* Edit text: change a lesson page's words in place and save them straight into its .html file.

Argus runs this file into the page when the instructor presses Edit text (membranepage.py);
pages never load it themselves. While it is on, clicking a paragraph, list item, heading,
caption or table cell opens that block's HTML source, exactly as it is in the file
(subscripts, \( TeX \), links and all). Save writes only that block back: the page asks
Argus for the file's source, finds the block there, and Argus checks the old text is still
at that place before it changes the file. Text the page's scripts write in (numbers, lesson
cards) isn't in the file and can't be edited here.
*/
(() => {
  if (window.NewtTextEdit) return;

  const BLOCKS = 'p,li,h1,h2,h3,h4,h5,h6,figcaption,summary,dt,dd,td,th';
  const SKIP = '[data-lesson],.ls-panel,.ls-bar,.ls-menu,button,label,select,svg,canvas,.nte-box,.nte-bar';
  const file = decodeURIComponent(location.pathname.split('/').pop() || '');
  let on = false, bridge = null, src = null, hover = null, open = null;

  const css = document.createElement('style');
  css.textContent = `
html.nte-on .nte-hover{outline:2px dashed var(--accent,#1a5fd0);outline-offset:2px;cursor:text}
.nte-box{display:block;margin:4px 0;font:13px/1.45 'IBM Plex Mono',ui-monospace,monospace}
.nte-box textarea{display:block;box-sizing:border-box;width:100%;min-height:4em;padding:6px 8px;border:1.5px solid var(--accent,#1a5fd0);border-radius:6px;background:var(--surface,#fff);color:inherit;font:inherit;resize:vertical}
.nte-box .row{display:flex;gap:8px;align-items:center;margin-top:4px;font-family:'IBM Plex Sans',system-ui,sans-serif}
.nte-box button{font:inherit;font-size:12px;padding:2px 10px;border-radius:5px;border:1px solid var(--accent,#1a5fd0);background:var(--surface,#fff);color:inherit;cursor:pointer}
.nte-box button.go{background:var(--accent,#1a5fd0);color:var(--surface,#fff)}
.nte-box .msg{font-size:12px;opacity:.8}
.nte-bar{position:fixed;left:12px;bottom:12px;z-index:9999;padding:6px 12px;border-radius:8px;background:var(--accent,#1a5fd0);color:var(--surface,#fff);font:13px 'IBM Plex Sans',system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.2)}`;
  document.head.appendChild(css);
  const bar = document.createElement('div');
  bar.className = 'nte-bar';

  const say = t => { bar.textContent = t; };
  const call = (name, ...args) => new Promise(res => bridge[name](...args, res));

  // ---------- finding a block in the file ----------
  // Text with no math and no spaces: the live block (MathJax drawn) and the file's (TeX) compare equal.
  const liveKey = el => {
    const c = el.cloneNode(true);
    c.querySelectorAll('mjx-container,script,[data-lesson],.nte-box').forEach(e => e.remove());
    return c.textContent.replace(/\s+/g, '');
  };
  const srcKey = el => el.textContent
    .replace(/\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$/g, '').replace(/\s+/g, '');

  // Parts of the file where a tag isn't a tag: comments, and the insides of script/style/template/textarea
  function skips(text) {
    const out = [], re = /<!--[\s\S]*?-->|<(script|style|template|textarea)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
    for (let m; (m = re.exec(text));) out.push([m.index, m.index + m[0].length]);
    return out;
  }
  const skipped = (ranges, i) => ranges.some(([a, b]) => i >= a && i < b);
  const tagEnd = (text, i) => {          // the > that ends the tag starting at i, past quoted attributes
    for (let q = null; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === q) q = null; } else if (c === '"' || c === "'") q = c; else if (c === '>') return i;
    }
    return -1;
  };
  // The n-th <tag> of the file (in document order): where its inside starts and ends
  function range(tag, n) {
    const text = src.text, ranges = skips(text);
    const open = new RegExp(`<${tag}(?=[\\s>/])`, 'gi'), any = new RegExp(`<(/?)${tag}(?=[\\s>/])`, 'gi');
    let m, k = -1;
    while ((m = open.exec(text)) && (skipped(ranges, m.index) || ++k < n));
    if (!m) return null;
    const start = tagEnd(text, m.index) + 1;
    if (!start) return null;
    any.lastIndex = start;
    for (let depth = 1; (m = any.exec(text));) {
      if (skipped(ranges, m.index)) continue;
      if (m[1]) { if (--depth === 0) return { start, end: m.index }; }
      else depth++;
    }
    return null;
  }

  // The live block's place in the file: same tag, same words (the k-th such block if the words repeat)
  function locate(el) {
    const tag = el.tagName.toLowerCase(), key = liveKey(el);
    const live = [...document.querySelectorAll(tag)].filter(e => !e.closest(SKIP) && liveKey(e) === key);
    const k = live.indexOf(el);
    const all = [...src.doc.querySelectorAll(tag)];
    const hits = all.map((e, i) => [e, i]).filter(([e]) => srcKey(e) === key);
    const hit = hits[k] || (hits.length === 1 ? hits[0] : null);
    if (!hit || !key) return null;
    const r = range(tag, hit[1]);
    if (!r) return null;
    const probe = document.createElement('div');   // check the scan found the same block the parser did
    probe.innerHTML = src.text.slice(r.start, r.end);
    return srcKey(probe) === key ? r : null;
  }

  async function load() {
    const got = JSON.parse(await call('pageSource', file));
    if (got.error) throw new Error(got.error);
    src = { text: got.text, doc: new DOMParser().parseFromString(got.text, 'text/html') };
  }

  // ---------- the editor ----------
  function close(keep) {
    if (!open) return;
    const { el, box, kids } = open;
    box.remove();
    if (!keep) el.append(...kids);
    open = null;
  }

  async function edit(el) {
    close();
    try { await load(); } catch (e) { return say('Couldn’t read ' + file + ': ' + e.message); }
    const r = locate(el);
    if (!r) return say('That text isn’t written in the file as it is shown (a script fills it in), so it can’t be edited here.');
    const old = src.text.slice(r.start, r.end);
    const box = document.createElement('div');
    box.className = 'nte-box';
    box.innerHTML = '<textarea spellcheck="true"></textarea><div class="row"><button class="go">Save</button><button class="no">Cancel</button><span class="msg">⌘↵ saves · Esc cancels</span></div>';
    const ta = box.querySelector('textarea'), msg = box.querySelector('.msg');
    ta.value = old;
    const kids = [...el.childNodes];
    el.replaceChildren(box);
    open = { el, box, kids };
    const fit = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 4 + 'px'; };
    ta.addEventListener('input', fit);
    requestAnimationFrame(() => { fit(); ta.focus(); });

    const save = async () => {
      const text = ta.value;
      if (text === old) return close();
      const at = [...src.text.slice(0, r.start)].length;   // Python counts code points, not UTF-16 units
      const err = await call('savePageText', file, at, old, text);
      if (err) { msg.textContent = 'Couldn’t save: ' + err; return; }
      close(true);
      el.innerHTML = text;
      if (window.MathJax?.typesetPromise) MathJax.typesetPromise([el]).catch(() => {});
      say('Saved into ' + file + '. Numbers a script fills in come back when the page is refreshed.');
    };
    box.querySelector('.go').onclick = save;
    box.querySelector('.no').onclick = () => close();
    ta.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); save(); }
      e.stopPropagation();                // the page's own shortcuts stay quiet while typing
    });
  }

  // ---------- on / off ----------
  const block = t => {
    const el = t instanceof Element ? t.closest(BLOCKS) : null;
    return el && !el.closest(SKIP) ? el : null;
  };
  const onOver = e => {
    const el = block(e.target);
    if (el === hover) return;
    hover?.classList.remove('nte-hover');
    hover = el;
    hover?.classList.add('nte-hover');
  };
  const onClick = e => {
    if (e.target.closest?.('.nte-box,.nte-bar')) return;
    const el = block(e.target);
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    if (!open || open.el !== el) edit(el);
  };

  async function set(want) {
    if (want === on) return;
    on = want;
    document.documentElement.classList.toggle('nte-on', on);
    if (!on) {
      close();
      hover?.classList.remove('nte-hover');
      hover = null;
      document.removeEventListener('mouseover', onOver, true);
      document.removeEventListener('click', onClick, true);
      bar.remove();
      return;
    }
    // the page's one web channel (lesson.js, breadboard.js and floatbar.js make it the same way)
    window.__newtBridge = window.__newtBridge || new Promise(res => {
      if (!(window.qt?.webChannelTransport && window.QWebChannel)) return res(null);
      try { new window.QWebChannel(window.qt.webChannelTransport, ch => res(ch.objects.argusLessons || null)); } catch (e) { res(null); }
    });
    bridge = bridge || await window.__newtBridge;
    if (!bridge?.pageSource) { on = false; return alert('Edit text needs Argus: it saves into the lesson files.'); }
    document.addEventListener('mouseover', onOver, true);
    document.addEventListener('click', onClick, true);
    document.body.appendChild(bar);
    say(`Editing text: click a paragraph to change its HTML. Save writes it into ${file}.`);
  }

  window.NewtTextEdit = { set };
})();
