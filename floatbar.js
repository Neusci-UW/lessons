/* A floating bar of a lesson's main controls, which stays in the corner while the page scrolls.

The bar holds copies of controls that are already on the page, each naming its original with data-copy:
  <div class="floatbar" role="group" aria-label="Simulation">
    <button type="button" data-copy="reset" class="primary"></button>
    <label for="speedFloat" class="runlab">Speed</label>
    <input type="range" id="speedFloat" data-copy="speed"><output for="speedFloat"></output>
  </div>
A copied button clicks its original and shows the same label and on/off state (aria-pressed or aria-checked,
and the colour in its --on property). A copied slider moves its original and follows it back, readout and all.
data-copy can name several originals, separated by spaces, to work two simulations at once: the bar shows the
first, and the others are brought into the same state (on or off, playing or paused) or the same slider position.
A page can point a button at different originals later by changing its data-copy (list every original it may
stand for in data-copy-also, so they are watched and hidden from the start).
The originals are hidden (with their labels and readouts), so each control appears once, in the bar; they stay
in the page, so the page's own code needs nothing new. A page loads it with <script src="floatbar.js"></script>
after its own scripts. */
(() => {
  const css = document.createElement('style');
  css.textContent = `
    .floatbar{position:fixed;right:20px;bottom:20px;z-index:50;display:flex;align-items:center;gap:8px 10px;padding:8px 12px;background:var(--surface);border:1px solid var(--line);border-radius:10px;box-shadow:0 4px 14px rgba(0,0,0,.22);font-size:13px}
    .floatbar input[type=range]{width:130px}
    .floatbar output{font-family:var(--font-mono);font-size:12.5px;min-width:86px;font-variant-numeric:tabular-nums}
    .floatbar button[aria-pressed=true]{background:var(--on,var(--accent));border-color:var(--on,var(--accent));color:var(--surface)}
    @media print{.floatbar{display:none}}
    [hidden]{display:none !important}   /* the hidden originals, even where a page's own CSS sets display */
    .floattray{position:absolute;right:0;bottom:calc(100% + 8px);width:min(660px,calc(100vw - 40px));max-height:calc(100vh - 110px);overflow:auto;box-sizing:border-box;padding:12px 14px;background:var(--surface);border:1px solid var(--line);border-radius:10px;box-shadow:0 4px 14px rgba(0,0,0,.22);display:flex;flex-direction:column;gap:12px}
    .floattray input[type=range]{width:auto}
    .floattray output{min-width:0}
    .floattray fieldset{margin:0;padding:0;border:0;min-width:0}
    .floattray details.advanced{border-top:1px solid var(--line);padding-top:10px}
    .floattray details.advanced > summary{cursor:pointer;font-weight:600;color:var(--muted)}
    .floattray details.advanced[open] > summary{margin-bottom:10px}
    .floatbar .gear{display:inline-flex;align-items:center;justify-content:center;padding:6px 8px}
    .floatbar .gear svg{width:18px;height:18px}`;
  document.head.appendChild(css);

  /* A settings tray: a bar may hold <div class="floattray" id="…" aria-label="…" hidden> with the page's own
  settings moved into it (not copied). A gear button is added to the end of the bar to open and close it; it
  opens above the bar and stays open while the page scrolls, so the simulation stays in view. A
  <details class="advanced"> inside it holds the settings few students need, closed to begin with. */
  document.querySelectorAll('.floatbar .floattray').forEach(tray => {
    const bar = tray.closest('.floatbar');
    const gear = document.createElement('button');
    gear.type = 'button'; gear.className = 'gear';
    gear.title = gear.ariaLabel = tray.getAttribute('aria-label') || 'Settings';
    gear.setAttribute('aria-controls', tray.id);
    gear.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
    const show = open => { tray.hidden = !open; gear.setAttribute('aria-pressed', String(open)); };
    gear.addEventListener('click', () => show(tray.hidden));
    tray.addEventListener('keydown', e => { if (e.key === 'Escape') { show(false); gear.focus(); } });
    bar.appendChild(gear);
    show(!tray.hidden);
  });

  // hide an original, its label and readout, and a control row left with nothing else in it
  function hideOriginal(src) {
    const parts = [src, document.querySelector(`label[for="${src.id}"]`), document.querySelector(`output[for="${src.id}"]`) || document.getElementById(src.id + 'o')];
    parts.forEach(p => { if (p && !p.closest('.floatbar')) p.hidden = true; });
    for (let wrap = src.parentElement; wrap && (wrap.classList.contains('ctl') || wrap.classList.contains('runbar')); wrap = wrap.parentElement)
      if ([...wrap.children].every(c => c.hidden)) wrap.hidden = true;
  }
  const watch = (node, f) => new MutationObserver(f).observe(node, { attributes: true, childList: true, characterData: true, subtree: true });
  // on or off, playing or paused: what a button shows
  const stateOf = b => b.getAttribute('aria-pressed') ?? b.getAttribute('aria-checked') ?? b.textContent.trim();
  document.querySelectorAll('.floatbar [data-copy]').forEach(el => {
    const all = el.dataset.copy.split(/\s+/).map(id => document.getElementById(id)).filter(Boolean);
    const src = all[0];
    if (!src) return;
    if (el.matches('input[type=range]')) {
      const out = document.querySelector(`output[for="${el.id}"]`);
      const srcOut = document.querySelector(`output[for="${src.id}"]`) || document.getElementById(src.id + 'o');
      const pull = () => {
        el.min = src.min; el.max = src.max; el.step = src.step; el.value = src.value;
        if (out && srcOut) out.textContent = srcOut.textContent;
      };
      el.addEventListener('input', () => {
        all.forEach(s => { s.value = el.value; s.dispatchEvent(new Event('input', { bubbles: true })); });
        pull();
      });
      src.addEventListener('input', pull);
      if (srcOut) watch(srcOut, pull);
      pull();
    } else {
      const sources = () => el.dataset.copy.split(/\s+/).map(id => document.getElementById(id)).filter(Boolean);
      const pull = () => {
        const src = sources()[0]; if (!src) return;
        const lab = src.querySelector('[id$="Lab"]');   // a button with a separate label span shows just that
        el.textContent = (lab ? lab.textContent : src.getAttribute('aria-label') || src.textContent).trim();
        const state = src.getAttribute('aria-pressed') ?? src.getAttribute('aria-checked');
        if (state !== null) el.setAttribute('aria-pressed', state); else el.removeAttribute('aria-pressed');
        el.style.setProperty('--on', src.style.getPropertyValue('--on'));
        el.disabled = src.disabled;
      };
      el.addEventListener('click', () => {
        const [first, ...rest] = sources(); if (!first) return;
        first.click();
        rest.forEach(o => { if (stateOf(o) !== stateOf(first)) o.click(); });
      });
      const ids = new Set(`${el.dataset.copy} ${el.dataset.copyAlso || ''}`.split(/\s+/).filter(Boolean));
      ids.forEach(id => { const n = document.getElementById(id); if (n) { watch(n, pull); all.includes(n) || all.push(n); } });
      new MutationObserver(pull).observe(el, { attributes: true, attributeFilter: ['data-copy'] });
      pull();
    }
    all.forEach(hideOriginal);
  });

  /* Class defaults: the instructor's starting settings for a page, which every copy opens with.
  The settings are the page's own controls in the bar and its tray: each <input> and <select> with an id
  (a copied slider stands for its original). They are kept on the lessons site as defaults/<page>.json,
  {"newt": "defaults", "values": {"<id>": "<value>" | true | false}}, published from Newt by an instructor
  (the tray's Save as class defaults button, shown only to an instructor, puts them in Newt's publish queue;
  Publish all sends them, and until then the instructor's own pages open with the queued ones). A page opening reads the live
  site's file first (so a copy with lessons of its own still follows it), then its own folder's, then the
  last one this browser read, and sets each control as a student would (input and change events). A tray
  may name a button to click after that with data-defaults-then, e.g. a Reset that starts the simulation
  again from the new settings. */
  const LIVE = 'https://neusci-uw.github.io/lessons/';
  const page = (location.pathname.split('/').pop() || '').replace(/\.html?$/i, '');
  const bars = [...document.querySelectorAll('.floatbar')];
  const settings = () => {
    const out = [];
    bars.forEach(bar => bar.querySelectorAll('input[id], select[id]').forEach(el => {
      const src = el.dataset.copy ? document.getElementById(el.dataset.copy.split(/\s+/)[0]) : el;
      if (src && src.id && !out.includes(src) && !/^(button|submit|reset|file|hidden)$/i.test(src.type)) out.push(src);
    }));
    return out;
  };
  const valueOf = el => (el.type === 'checkbox' || el.type === 'radio') ? el.checked : el.value;
  function apply(values) {
    if (!values || typeof values !== 'object') return;
    settings().forEach(el => {
      if (!(el.id in values)) return;
      const v = values[el.id];
      if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked === !!v) return; el.checked = !!v; }
      else { if (el.value === String(v)) return; el.value = String(v); }
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    bars.forEach(bar => bar.querySelectorAll('[data-defaults-then]').forEach(t => {
      const b = document.getElementById(t.dataset.defaultsThen); if (b) b.click();
    }));
  }
  const KEY = 'newt.defaults.' + page;
  const parse = j => (j && j.newt === 'defaults' && j.values && typeof j.values === 'object') ? j.values : null;
  const get = url => fetch(url, { cache: 'no-store' }).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(parse);
  async function load() {
    for (const url of [LIVE + 'defaults/' + page + '.json', 'defaults/' + page + '.json']) {
      try {
        const v = await get(url);
        if (v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* no storage */ } return v; }
      } catch (e) { /* offline, or none there */ }
    }
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }
  // (in Newt, through its web channel: the instructor's Save as class defaults, and their queued ones)
  const bridge = window.__newtBridge || (window.qt && window.qt.webChannelTransport && window.QWebChannel
    ? (window.__newtBridge = new Promise(res => {
      try { new window.QWebChannel(window.qt.webChannelTransport, ch => res(ch.objects.argusLessons || null)); } catch (e) { res(null); }
    })) : null);
  // the instructor's defaults waiting in Newt's publish queue come first: they see what they saved
  const queued = () => bridge ? bridge.then(b => new Promise(res => {
    if (!b || !b.queuedDefaults) return res(null);
    b.queuedDefaults(page, text => { try { res(text ? parse(JSON.parse(text)) : null); } catch (e) { res(null); } });
  })) : Promise.resolve(null);
  if (page && bars.length && settings().length) queued().then(q => q || load()).then(apply);

  // the instructor's Save as class defaults, at the foot of the tray
  const nameOf = el => {
    const lab = document.querySelector(`label[for="${el.id}"]`);
    return ((lab && lab.textContent) || el.getAttribute('aria-label') || el.id).replace(/\s+/g, ' ').trim();
  };
  const shown = el => (el.type === 'checkbox' || el.type === 'radio') ? (el.checked ? 'on' : 'off')
    : ((document.querySelector(`output[for="${el.id}"]`) || document.getElementById(el.id + 'o') || {}).textContent || el.value).trim();
  const tray = document.querySelector('.floatbar .floattray');
  if (page && tray && bridge) bridge.then(b => {
    if (!b || !b.isInstructor || !b.saveDefaults) return;
    b.isInstructor(yes => {
      if (!yes) return;
      const css2 = document.createElement('style');
      css2.textContent = `.floattray .defaultsrow{display:flex;align-items:center;gap:10px;border-top:1px solid var(--line);padding-top:10px}
        .floattray .defaultsrow span{color:var(--muted);font-size:12.5px}`;
      document.head.appendChild(css2);
      const row = document.createElement('div'); row.className = 'defaultsrow';
      const btn = document.createElement('button'); btn.type = 'button'; btn.textContent = 'Save as class defaults';
      btn.title = 'Queue these settings: once published, every copy of Newt opens this page with them';
      const say = document.createElement('span'); say.setAttribute('role', 'status');
      row.append(btn, say); tray.appendChild(row);
      const tags = new Map();
      if (b.defaultsReply) b.defaultsReply.connect((tag, text) => {
        const done = tags.get(tag); if (!done) return; tags.delete(tag);
        let r = {}; try { r = JSON.parse(text); } catch (e) { r = { error: String(e) }; }
        done(r);
      });
      btn.addEventListener('click', () => {
        const values = {}; settings().forEach(el => { values[el.id] = valueOf(el); });
        const summary = settings().map(el => nameOf(el) + ' ' + shown(el)).join(', ');
        const title = (document.querySelector('h1') || {}).textContent || document.title || page;
        const text = JSON.stringify({ newt: 'defaults', values, summary, title }) + '\n';
        const tag = String(Date.now());
        btn.disabled = true;
        tags.set(tag, r => {
          btn.disabled = false;
          say.textContent = r.ok ? 'Queued. Publish it from Instructor › To publish.' : 'Not queued: ' + (r.error || 'no answer');
        });
        b.saveDefaults(page, text, tag);
      });
    });
  });
})();
