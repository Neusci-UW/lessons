/* Edit text: change a lesson page's words in place and save them straight into its .html file.

Argus runs this file into the page when the instructor presses Edit text (membranepage.py);
pages never load it themselves. While it is on, clicking a paragraph, list item, heading,
caption or table cell opens that block's HTML source, exactly as it is in the file
(subscripts, \( TeX \), links and all). Save writes only that block back: the page asks
Argus for the file's source, finds the block there, and Argus checks the old text is still
at that place before it changes the file. Text a script fills in can be edited when it is
written out as one quoted string in a script on the page (the neuron map's cards in
index.html): Save changes that string. Anything else a script makes (numbers, text put
together from pieces) can't be edited here. A page marks a piece that isn't a paragraph
or other block below with data-nte, and hears of a changed string as a newt:text event.

Delete (or saving an empty box) takes the whole block out of the file. A block with an id, or
with one in it, stays in the file but hidden, since a script may look for it. A script's string
goes with its place in its list, or its row; one that stands alone is left blank.

A lesson's quest (lessonquest.js) keeps its words in its own file, quests/<page>.js. Its card marks the
quest's name and each step's title and words with that file and their place in the quest (data-nte-file,
data-nte-key: title, steps.3.say). A click on one reads the quest file and finds the one quoted string that
is that piece; Save writes it there, after checking the quest still runs and nothing else in it changed.
These can be changed but not deleted or left empty: a step needs its title and its words, and a student's
place in the quest is kept by step number. Selectors and how a step passes can't be edited here.
*/
(() => {
  if (window.NewtTextEdit) return;

  const BLOCKS = 'p,li,h1,h2,h3,h4,h5,h6,figcaption,summary,dt,dd,td,th,[data-nte]';
  const SKIP = '[data-lesson],.ls-panel,.ls-bar,.ls-menu,button,label,select,svg,canvas,.nte-box,.nte-bar';
  const file = decodeURIComponent(location.pathname.split('/').pop() || '');
  let on = false, bridge = null, src = null, hover = null, open = null;

  const css = document.createElement('style');
  css.textContent = `
html.nte-on .nte-hover{outline:2px dashed var(--accent,#1a5fd0);outline-offset:2px;cursor:text}
[data-nte]:has(>.nte-box){flex:1 1 100%;white-space:normal}
div.nte-box{display:block;border:0;padding:0;margin:4px 0;font:13px/1.45 'IBM Plex Mono',ui-monospace,monospace}
.nte-box textarea{display:block;box-sizing:border-box;width:100%;min-height:4em;padding:6px 8px;border:1.5px solid var(--accent,#1a5fd0);border-radius:6px;background:var(--surface,#fff);color:inherit;font:inherit;resize:vertical}
.nte-box div.row{display:flex;justify-content:flex-start;border:0;padding:0;gap:8px;align-items:center;margin-top:4px;font-family:'IBM Plex Sans',system-ui,sans-serif}
.nte-box button{font:inherit;font-size:12px;padding:2px 10px;border-radius:5px;border:1px solid var(--accent,#1a5fd0);background:var(--surface,#fff);color:inherit;cursor:pointer}
.nte-box button.go{background:var(--accent,#1a5fd0);color:var(--surface,#fff)}
.nte-box button.del{margin-left:auto;border-color:#c92a2a;color:#c92a2a}
.nte-box button.del.sure{background:#c92a2a;color:#fff}
html.nte-on :is(p,li,h1,h2,h3,h4,h5,h6):empty{min-height:1.2em;outline:1px dotted var(--accent,#1a5fd0)}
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
    const from = m.index, start = tagEnd(text, from) + 1;
    if (!start) return null;
    any.lastIndex = start;
    for (let depth = 1; (m = any.exec(text));) {
      if (skipped(ranges, m.index)) continue;
      if (m[1]) { if (--depth === 0) return { from, start, end: m.index, to: tagEnd(text, m.index) + 1 }; }
      else depth++;
    }
    return null;
  }

  // The live block's place in the file: same tag, same words (the k-th such block if the words repeat)
  const bare = el => {                   // the block's own tag, without this editor's mark
    const c = el.cloneNode(false);
    c.classList.remove('nte-hover');
    if (!c.classList.length) c.removeAttribute('class');
    return c.outerHTML;
  };
  const empty = el => !el.children.length && !el.textContent.trim();
  function locate(el) {
    const tag = el.tagName.toLowerCase(), key = liveKey(el);
    if (empty(el)) {                     // no words to go by: the same tag, as many times in the file as here
      const same = e => empty(e) && bare(e) === bare(el);
      const here = [...document.querySelectorAll(tag)].filter(same);
      const there = [...src.doc.querySelectorAll(tag)].map((e, i) => [e, i]).filter(([e]) => same(e));
      return here.length === there.length ? range(tag, there[here.indexOf(el)][1]) : null;
    }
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

  // ---------- text a script fills in: a quoted string in one of the page's own scripts ----------
  const ESC = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', 0: '\0' };
  const unquote = s => s.replace(/\\(?:u\{([0-9a-f]+)\}|u([0-9a-f]{4})|x([0-9a-f]{2})|([\s\S]))/gi,
    (_, a, b, c, d) => d !== undefined ? ESC[d] ?? d : String.fromCodePoint(parseInt(a || b || c, 16)));
  // </ and <!-- are broken up so the text can't end the script it sits in
  const quote = (s, q) => s.replace(/\\/g, '\\\\').replaceAll(q, '\\' + q).replace(/\s*[\r\n]+\s*/g, ' ')
    .replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');

  // Every string with the block's words: [{ start, end, quote }], the places between its quotes
  function strings(el) {
    const key = liveKey(el), out = [], probe = document.createElement('template');
    if (!key) return out;
    const scripts = /<!--[\s\S]*?-->|(<script\b(?![^>]*\ssrc\s*=)[^>]*>)([\s\S]*?)<\/script\s*>/gi;
    for (let m; (m = scripts.exec(src.text));) {
      if (!m[1]) continue;
      const base = m.index + m[1].length;
      const lit = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|(["'])((?:\\.|(?!\1)[^\\\n])*)\1/g;
      for (let s; (s = lit.exec(m[2]));) {
        if (!s[1] || s[2].length < key.length) continue;
        probe.innerHTML = unquote(s[2]);
        if (srcKey(probe.content) === key) out.push({ start: base + s.index + 1, end: base + s.index + 1 + s[2].length, quote: s[1] });
      }
    }
    return out;
  }

  // What to take out to delete the string at r: { start, end, text, gone }. gone: 'item' of a list,
  // 'row' (a list inside a list), or '' when the string is only blanked. null if the script would break.
  function cutString(r) {
    const text = src.text, base = tagEnd(text, text.lastIndexOf('<script', r.start)) + 1;
    const stop = text.indexOf('</script', r.end), code = text.slice(base, stop);
    const tok = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|(["'])(?:\\.|(?!\1)[^\\\n])*\1|[[\](){}]/g;
    const stack = [], at = r.start - 1 - base;
    let row = null, cut = null, gone = '';
    for (let m; (m = tok.exec(code));) {
      const c = m[0];
      if (m.index === at) {
        const top = stack.at(-1), over = stack.at(-2);
        if (top?.c !== '[') break;
        if (over?.c === '[') { row = top; gone = 'row'; } else { cut = [at, at + c.length]; gone = 'item'; break; }
      } else if ('[({'.includes(c)) stack.push({ c, i: m.index });
      else if ('])}'.includes(c) && stack.pop() === row && row) { cut = [row.i, m.index + 1]; break; }
    }
    if (!cut) return { start: r.start, end: r.end, text: '', gone: '' };
    let [a, b] = cut;
    const after = /^\s*,\s*/.exec(code.slice(b)), before = /,\s*$/.exec(code.slice(0, a));
    if (after) b += after[0].length; else if (before) a -= before[0].length;
    const runs = s => { try { new Function(s); return true; } catch (e) { return false; } };
    if (runs(code) && !runs(code.slice(0, a) + code.slice(b))) return null;
    return { start: base + a, end: base + b, text: '', gone };
  }
  // The same for a block in the HTML: the whole block, and its line if nothing else is on it
  function cutBlock(el, r) {
    const text = src.text, tag = text.slice(r.from, r.start);
    if (el.id || el.querySelector('[id]')) {
      const off = /\sstyle\s*=\s*"/i.test(tag) ? tag.replace(/(\sstyle\s*=\s*")/i, '$1display:none;')
        : tag.replace(/^<[\w-]+/, '$& style="display:none"');
      return { start: r.from, end: r.start, text: off, hide: true };
    }
    let a = r.from, b = r.to;
    const lead = /(?:^|\n)([ \t]*)$/.exec(text.slice(0, a)), tail = /^[ \t]*\r?\n/.exec(text.slice(b));
    if (lead && tail) { a -= lead[1].length; b += tail[0].length; }
    return { start: a, end: b, text: '' };
  }

  // ---------- a quest's words: one quoted string in the quest's own file ----------
  const QUEST = /^quests\/[A-Za-z0-9_-]{1,64}\.js$/, QUEST_KEY = /^(?:title|steps\.\d+\.(?:title|say))$/;
  // The quest a file's text makes, with one piece taken out: { value, rest } (rest: all the others, as JSON)
  function questPart(code, key) {
    const w = {}, path = key.split('.'), leaf = path.pop();
    new Function('window', code)(w);
    const o = path.reduce((at, k) => at?.[k], w.LESSON_QUEST), value = o?.[leaf];
    if (o) delete o[leaf];
    return { value, rest: JSON.stringify(w.LESSON_QUEST) };
  }
  // The string that is the quest's `key`: the one that, changed, changes that piece and nothing else
  function questString(key) {
    const code = src.text, mark = 'nte\u0001', lit = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|(["'])((?:\\.|(?!\1)[^\\\n])*)\1/g;
    let was;
    try { was = questPart(code, key); } catch (e) { return null; }
    if (typeof was.value !== 'string') return null;
    for (let s; (s = lit.exec(code));) {
      if (!s[1]) continue;
      const a = s.index + 1, b = a + s[2].length;
      try {
        const now = questPart(code.slice(0, a) + mark + code.slice(b), key);
        if (now.value === mark && now.rest === was.rest) return { start: a, end: b, quote: s[1], rest: was.rest };
      } catch (e) { /* not a string the quest is made of */ }
    }
    return null;
  }
  const questRuns = (r, fresh, key) => {   // with `fresh` between the quotes at r
    try {
      const now = questPart(src.text.slice(0, r.start) + fresh + src.text.slice(r.end), key);
      return typeof now.value === 'string' && now.rest === r.rest;
    } catch (e) { return false; }
  };

  async function load(name = file) {
    const got = JSON.parse(await call('pageSource', name));
    if (got.error) throw new Error(got.error);
    src = { text: got.text, doc: name === file ? new DOMParser().parseFromString(got.text, 'text/html') : null };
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
    const quest = el.dataset.nteFile, key = el.dataset.nteKey || '', name = quest || file;   // quest: its words are in that file
    if (quest && !(QUEST.test(quest) && QUEST_KEY.test(key))) return say('That text can’t be edited here.');
    try { await load(name); } catch (e) { return say('Couldn’t read ' + name + ': ' + e.message); }
    let r = quest ? questString(key) : locate(el);
    if (quest && !r) return say(`That text isn’t written as one quoted string in ${name}, so it can’t be edited here.`);
    if (!r) {
      const hits = strings(el);
      if (hits.length > 1) return say(`Those words are in the page’s script ${hits.length} times, so it isn’t clear which to change. They can’t be edited here.`);
      r = hits[0];
    }
    if (!r) return say('That text isn’t written in the file as it is shown (a script puts it together), so it can’t be edited here.');
    const raw = src.text.slice(r.start, r.end), old = r.quote ? unquote(raw) : raw;
    const box = document.createElement('div');
    box.className = 'nte-box';
    box.innerHTML = '<textarea spellcheck="true"></textarea><div class="row"><button class="go">Save</button><button class="no">Cancel</button><span class="msg">⌘↵ saves · Esc cancels</span><button class="del">Delete</button></div>';
    const ta = box.querySelector('textarea'), msg = box.querySelector('.msg');
    ta.value = old;
    const kids = [...el.childNodes];
    el.replaceChildren(box);
    open = { el, box, kids };
    const fit = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 4 + 'px'; };
    ta.addEventListener('input', fit);
    requestAnimationFrame(() => { fit(); ta.focus(); });

    // Delete: a second press does it. Not a table's cell (the row would shift), a toggle's title or a quest's words.
    const del = box.querySelector('.del'), canDelete = !quest && !/^(TD|TH|SUMMARY)$/.test(el.tagName);
    if (!canDelete) del.remove();
    const ask = () => { del.classList.add('sure'); del.textContent = 'Delete it?'; msg.textContent = 'Press again to delete'; };
    const remove = async () => {
      const cut = r.quote ? cutString(r) : cutBlock(el, r);
      if (!cut) { msg.textContent = 'Couldn’t delete: the page’s script wouldn’t run without it.'; return; }
      const at = [...src.text.slice(0, cut.start)].length;
      const err = await call('savePageText', name, at, src.text.slice(cut.start, cut.end), cut.text);
      if (err) { msg.textContent = 'Couldn’t delete: ' + err; return; }
      close();
      if (cut.hide) el.style.display = 'none'; else el.remove();
      if (r.quote) document.dispatchEvent(new CustomEvent('newt:text', { detail: { old, text: '', gone: cut.gone } }));
      say('Deleted from ' + file + '. History has the page as it was.');
    };
    del.onclick = () => del.classList.contains('sure') ? remove() : ask();

    const save = async () => {
      const text = ta.value;
      if (!text.trim() && quest) { msg.textContent = 'The quest needs these words, so they can’t be left empty.'; return; }
      if (!text.trim() && canDelete) return del.classList.contains('sure') ? remove() : ask();
      if (text === old) return close();
      const fresh = r.quote ? quote(text, r.quote) : text;
      if (quest && !questRuns(r, fresh, key)) { msg.textContent = 'Couldn’t save: the quest wouldn’t run with that text.'; return; }
      const at = [...src.text.slice(0, r.start)].length;   // Python counts code points, not UTF-16 units
      const err = await call('savePageText', name, at, raw, fresh);
      if (err) { msg.textContent = 'Couldn’t save: ' + err; return; }
      close(true);
      el.innerHTML = text;
      if (r.quote) document.dispatchEvent(new CustomEvent('newt:text', { detail: quest ? { old, text, file: name, key } : { old, text } }));
      if (window.MathJax?.typesetPromise) MathJax.typesetPromise([el]).catch(() => {});
      say(quest ? `Saved into ${name}.` : 'Saved into ' + file + '. Numbers a script fills in come back when the page is refreshed.');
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
    const el = t instanceof Element ? t.closest('[data-nte-file]') || t.closest(BLOCKS) : null;   // a quest's piece, whole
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
    const quest = document.querySelector('[data-nte-file]')?.dataset.nteFile;
    say(`Editing text: click a paragraph to change its HTML. Save writes it into ${file}`
      + (quest ? `, and the quest card’s words into ${quest}.` : '.'));
  }

  window.NewtTextEdit = { set };
})();
