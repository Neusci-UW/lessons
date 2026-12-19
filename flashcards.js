/* Flashcards for a lesson: a "Flashcards" button that floats at the top right while the page scrolls, and
opens a small panel with one card at a time.

A page loads its cards, then this file:
  <script src="cards/membrane_potential.js"></script>
  <script src="flashcards.js"></script>
The cards file sets window.FLASHCARDS = { deck, title, cards: [{ id, q, a }] }; q and a are HTML.

Click the card (or press Space) to turn it over, then mark it "Got it" or "Again" (1 / 2); ← and → move
through the pile without marking. The keys work whenever the panel is open, unless another control has the
focus. The enlarge button in the panel's corner shows the card large in the middle of the screen (Esc or the
button puts it back). "Again" sends the card to
the back of the pile, so it comes round once more; "Got it" takes it out. The cards a student has got are
kept in the browser (localStorage, by deck and card id), so the pile is the same after a reload.

A cards file may add a second deck, FLASHCARDS.advanced = { deck, title, cards }: the same ideas with the equations.
The panel then shows a Basics / In depth switch; each deck keeps its own pile, and the last one chosen is remembered.
Cards may hold TeX (\( \), \[ \]); each card is typeset with MathJax when the page has it. */
(() => {
  const base = window.FLASHCARDS;
  if (!base || !base.cards || !base.cards.length) return;
  const decks = [{ label: 'Basics', deck: base.deck, title: base.title, cards: base.cards }];
  if (base.advanced && base.advanced.cards && base.advanced.cards.length) decks.push({ label: 'In depth', ...base.advanced });
  const PICK = 'flashcards-pick:' + base.deck;
  let which = 0;
  try { which = Math.min(decks.length - 1, Math.max(0, +localStorage.getItem(PICK) || 0)); } catch (e) { /* no storage */ }
  let data, KEY;

  const css = document.createElement('style');
  css.textContent = `
    .fc-open{position:fixed;top:14px;right:20px;z-index:45;display:flex;align-items:center;gap:7px;padding:7px 12px;font:500 13px var(--font-body);color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:10px;box-shadow:0 4px 14px rgba(0,0,0,.18);cursor:pointer}
    .fc-open:hover{border-color:var(--accent)}
    .fc-open[aria-expanded=true]{background:var(--accent);border-color:var(--accent);color:var(--surface)}
    .fc-open .fc-n{font:12px var(--font-mono);opacity:.8}
    .fc-panel{position:fixed;top:56px;right:20px;z-index:45;width:min(360px,calc(100vw - 32px));display:flex;flex-direction:column;gap:10px;padding:12px;font:14px var(--font-body);color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.25)}
    .fc-head{display:flex;align-items:baseline;gap:8px}
    .fc-head b{font-weight:600;flex:1}
    .fc-head span{font:12px var(--font-mono);color:var(--muted)}
    .fc-bar{height:4px;border-radius:2px;background:var(--line);overflow:hidden}
    .fc-bar i{display:block;height:100%;background:var(--accent);transition:width .2s}
    .fc-card{display:flex;flex-direction:column;gap:8px;min-height:190px;max-height:min(46vh,340px);overflow:auto;padding:14px;text-align:left;font:inherit;color:inherit;line-height:1.45;background:var(--bg);border:1px solid var(--line);border-radius:9px;cursor:pointer}
    .fc-card:hover{border-color:var(--accent)}
    .fc-card.back{background:var(--surface);border-color:var(--accent)}
    .fc-side{font:500 11px var(--font-mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
    .fc-text{margin:auto 0;font-size:15px}
    .fc-card.back .fc-text{font-size:14px}
    .fc-row{display:flex;gap:8px}
    .fc-row button{flex:1;padding:7px 10px;font:500 13px var(--font-body);color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:8px;cursor:pointer}
    .fc-row button:hover{border-color:var(--accent)}
    .fc-row .fc-got{background:var(--accent);border-color:var(--accent);color:var(--surface)}
    .fc-foot{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--muted)}
    .fc-foot button{padding:0;font:inherit;color:var(--accent);background:none;border:0;cursor:pointer;text-decoration:underline}
    .fc-done{margin:auto;text-align:center}
    .fc-panel.fc-wide{width:min(520px,calc(100vw - 32px))}
    .fc-decks{display:flex;gap:0;border:1px solid var(--line);border-radius:8px;overflow:hidden}
    .fc-decks button{flex:1;padding:5px 8px;font:500 12px var(--font-body);color:var(--ink);background:var(--surface);border:0;cursor:pointer}
    .fc-decks button+button{border-left:1px solid var(--line)}
    .fc-decks button[aria-pressed=true]{background:var(--accent);color:var(--surface)}
    .fc-card mjx-container[display=true]{margin:.4em 0 !important;overflow-x:auto;overflow-y:hidden}
    .fc-big-btn{display:grid;place-items:center;width:26px;height:26px;padding:0;margin:-4px -2px -4px 0;color:var(--muted);background:none;border:1px solid transparent;border-radius:6px;cursor:pointer;align-self:center}
    .fc-big-btn:hover{color:var(--ink);border-color:var(--line)}
    .fc-scrim{position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,.45)}
    .fc-panel.fc-big{top:50%;left:50%;right:auto;transform:translate(-50%,-50%);z-index:2001;width:min(760px,calc(100vw - 48px));padding:20px;gap:14px}
    .fc-panel.fc-big .fc-card{min-height:min(46vh,380px);max-height:70vh;padding:28px 32px}
    .fc-panel.fc-big .fc-text{font-size:22px}
    .fc-panel.fc-big .fc-card.back .fc-text{font-size:19px}
    .fc-panel[hidden],.fc-row[hidden],.fc-scrim[hidden]{display:none}
    @media print{.fc-open,.fc-panel{display:none}}`;
  document.head.appendChild(css);

  // the cards already got, by id (per deck)
  let got = new Set(), total = 0;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...got])); } catch (e) { /* ignore */ } };
  function load(i) {
    which = i; data = decks[i]; KEY = 'flashcards:' + data.deck; total = data.cards.length;
    got = new Set();
    try { got = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { /* no storage: start fresh */ }
    try { localStorage.setItem(PICK, String(i)); } catch (e) { /* ignore */ }
  }
  load(which);

  let pile = [], flipped = false;
  const deal = () => { pile = data.cards.filter(c => !got.has(c.id)); flipped = false; };
  const shuffle = () => {
    for (let i = pile.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pile[i], pile[j]] = [pile[j], pile[i]]; }
    flipped = false;
  };

  const open = document.createElement('button');
  open.type = 'button'; open.className = 'fc-open'; open.setAttribute('aria-expanded', 'false'); open.setAttribute('aria-controls', 'fcPanel');
  open.innerHTML = 'Flashcards <span class="fc-n"></span>';
  const panel = document.createElement('section');
  panel.className = 'fc-panel'; panel.id = 'fcPanel'; panel.hidden = true; panel.setAttribute('aria-label', 'Flashcards: ' + base.title);
  panel.innerHTML = `
    <div class="fc-head"><b></b><span class="fc-count"></span><button type="button" class="fc-big-btn" aria-pressed="false"></button></div>
    ${decks.length > 1 ? '<div class="fc-decks" role="group" aria-label="Deck">' + decks.map((d, i) => '<button type="button" data-i="' + i + '">' + d.label + '</button>').join('') + '</div>' : ''}
    <div class="fc-bar"><i></i></div>
    <button type="button" class="fc-card" aria-live="polite"></button>
    <div class="fc-row">
      <button type="button" class="fc-again">Again</button>
      <button type="button" class="fc-got">Got it</button>
    </div>
    <div class="fc-foot"><span class="fc-hint"></span><span><button type="button" class="fc-shuffle">Shuffle</button> · <button type="button" class="fc-restart">Start over</button></span></div>`;
  const scrim = document.createElement('div');
  scrim.className = 'fc-scrim'; scrim.hidden = true;
  document.body.append(open, scrim, panel);
  const $ = s => panel.querySelector(s);
  // MathJax: forget the old card's equations before replacing it, then typeset the new one
  const untypeset = el => { const M = window.MathJax; if (M && M.typesetClear) M.typesetClear([el]); };
  const typeset = el => { const M = window.MathJax; if (M && M.typesetPromise) M.typesetPromise([el]).catch(() => {}); };

  function show() {
    const done = total - pile.length, card = pile[0], el = $('.fc-card');
    untypeset(el);
    $('.fc-head b').textContent = data.title;
    panel.classList.toggle('fc-wide', which > 0);  // the in-depth deck's display equations need the room
    panel.querySelectorAll('.fc-decks button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === which)));
    open.querySelector('.fc-n').textContent = done + '/' + total;
    $('.fc-count').textContent = done + ' of ' + total + ' got';
    $('.fc-bar i').style.width = (100 * done / total) + '%';
    $('.fc-row').hidden = !card || !flipped;
    $('.fc-shuffle').disabled = pile.length < 2;
    el.classList.toggle('back', !!card && flipped);
    el.disabled = !card;
    if (!card) {
      el.innerHTML = '<div class="fc-done"><b>All ' + total + ' cards got.</b><br>Start over to go through them again.</div>';
      $('.fc-hint').textContent = '';
      return;
    }
    el.innerHTML = '<span class="fc-side">' + (flipped ? 'Answer' : 'Question') + '</span><div class="fc-text">' + (flipped ? card.a : card.q) + '</div>';
    el.scrollTop = 0;
    typeset(el);
    $('.fc-hint').textContent = flipped ? 'Did you know it?' : 'Click or press Space to turn it over · ← → move';
  }
  function mark(known) {
    const card = pile.shift();
    if (!card) return;
    if (known) { got.add(card.id); save(); } else pile.push(card);
    flipped = false; show();
  }
  $('.fc-card').addEventListener('click', () => { flipped = !flipped; show(); });
  $('.fc-again').addEventListener('click', () => { mark(false); $('.fc-card').focus(); });
  $('.fc-got').addEventListener('click', () => { mark(true); $('.fc-card').focus(); });
  panel.querySelectorAll('.fc-decks button').forEach(b => b.addEventListener('click', () => {
    if (+b.dataset.i !== which) { load(+b.dataset.i); deal(); show(); }
  }));
  $('.fc-shuffle').addEventListener('click', () => { shuffle(); show(); });
  $('.fc-restart').addEventListener('click', () => { got.clear(); save(); deal(); show(); });
  // large, in the middle of the screen, over a dimmed page; the corner button and Esc put it back
  const ICON_BIG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
  const ICON_SMALL = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>';
  let big = false;
  function enlarge(on) {
    big = on;
    panel.classList.toggle('fc-big', on);
    scrim.hidden = !on || panel.hidden;
    const b = $('.fc-big-btn');
    b.innerHTML = on ? ICON_SMALL : ICON_BIG;
    b.setAttribute('aria-pressed', String(on));
    b.title = on ? 'Back to the corner (Esc)' : 'Show the card large, in the middle of the screen';
    b.setAttribute('aria-label', b.title);
  }
  $('.fc-big-btn').addEventListener('click', () => { enlarge(!big); $('.fc-card').focus(); });
  scrim.addEventListener('click', () => enlarge(false));
  enlarge(false);
  function toggle(on) {
    panel.hidden = !on;
    scrim.hidden = !on || !big;
    open.setAttribute('aria-expanded', String(on));
    if (on) $('.fc-card').focus(); else open.focus();
  }
  open.addEventListener('click', () => toggle(panel.hidden));
  // ← / → move through the pile without marking it: the next card, or back to the one before
  function move(step) {
    if (pile.length < 2) return;
    if (step > 0) pile.push(pile.shift()); else pile.unshift(pile.pop());
    flipped = false; show();
  }
  // keys while the panel is open: Space turns the card, ← → move, 1 = Again and 2 = Got it (once turned over),
  // Esc shrinks the large card, then closes. Skipped while another control on the page has the focus (a slider's
  // arrows, a button's Space), and the card's own Space is the button's click.
  const CONTROL = 'input,select,textarea,button,a[href],[contenteditable=""],[contenteditable=true],[role=slider],[tabindex]';
  document.addEventListener('keydown', e => {
    if (panel.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, inPanel = panel.contains(t), card = $('.fc-card');
    if (!inPanel && t !== document.body && t.closest && t.closest(CONTROL)) return;
    if (e.key === 'Escape') { if (big) enlarge(false); else toggle(false); }
    else if (e.key === ' ' && t !== card && !(inPanel && t.closest('button'))) { flipped = !flipped; show(); }
    else if (e.key === 'ArrowRight') move(1);
    else if (e.key === 'ArrowLeft') move(-1);
    else if (flipped && e.key === '1') mark(false);
    else if (flipped && e.key === '2') mark(true);
    else return;
    e.preventDefault();
  });

  deal(); show();
})();
