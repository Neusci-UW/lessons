/* A lesson's guided quest: a card at the bottom left that takes a student through the page one step at a time,
ringing the control the step is about. Next stays grey until the step is done.

A page loads its quest, then this file, after flashcards.js and lessonquiz.js (whose buttons a step may ring):
  <script src="quests/membrane_potential.js"></script>
  <script src="lessonquest.js"></script>
The quest file sets window.LESSON_QUEST = { quest, title, steps }. A step has a title and say (HTML), and
  ring:   a selector for the control to ring (the first one shown is used),
and one way to pass:
  click:  a selector; any click on (or inside) a match passes,
  input:  a selector; a typed or slid value on (or inside) a match passes,
  see:    a selector; passes once the match has been on screen for ms (default 3000),
  answer: true; a box for a short written answer, which passes at five words.
The step reached and the answers are kept in the browser (localStorage, by quest). The card can be hidden;
a small Quest button at the bottom left brings it back. A step about a part of the page the instructor has hidden
(Newt marks it data-newt-off) is left out, along with the written steps that follow it.

The instructor changes the quest's name and each step's title and words with Newt's Edit text (textedit.js):
the card marks them with the quest's file and their place in it (data-nte-file, data-nte-key), and Save writes
that one quoted string of the file. So a title or say is one string in quotes, and the quest file is named
after its page (Newt looks for quests/<page>.js). While Edit text is on, Next is never grey and the card
shows the quest's name, so every step can be reached. A step's selectors and how it passes are changed here,
in the file. */
(() => {
  const Q = window.LESSON_QUEST;
  if (!Q || !Q.steps || !Q.steps.length) return;
  const KEY = 'lessonquest:' + Q.quest;
  const steps = Q.steps, MIN_WORDS = 5;
  // For Edit text: the quest's file as the page loads it, and the mark a piece of its text carries
  const FILE = [...document.scripts].map(s => (s.getAttribute('src') || '').split('?')[0])
    .find(s => /^quests\/[\w-]+\.js$/.test(s)) || '';
  const nte = key => FILE ? ` data-nte data-nte-file="${FILE}" data-nte-key="${key}"` : '';
  const editing = () => document.documentElement.classList.contains('nte-on');
  let st = { step: 0, answers: {}, hidden: false };
  try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* private window */ } };

  const css = document.createElement('style');
  css.textContent = `
    [data-lqst-ring]{outline:3px solid var(--accent)!important;outline-offset:3px;border-radius:6px;animation:lqstP 1.4s ease-in-out infinite}
    @keyframes lqstP{50%{outline-color:transparent}}
    .lqst-card{position:fixed;left:18px;bottom:18px;width:300px;z-index:44;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:10px;font:14px/1.45 var(--font-body);box-shadow:0 8px 24px rgba(0,0,0,.15);padding:12px 14px}
    .lqst-n{display:flex;align-items:center;font-size:12px;color:var(--muted)}
    .lqst-x{margin-left:auto;border:0;background:none;color:var(--muted);cursor:pointer;font-size:13px;padding:0 2px}
    .lqst-t{font:600 15px var(--font-display);margin:2px 0 4px}
    .lqst-card textarea{width:100%;box-sizing:border-box;min-height:64px;margin-top:8px;font:14px var(--font-body);border:1px solid var(--line);border-radius:6px;padding:6px;background:var(--bg);color:var(--ink);resize:vertical}
    .lqst-row{display:flex;align-items:center;gap:8px;margin-top:10px}
    .lqst-dots{display:flex;gap:4px}
    .lqst-dots i{width:7px;height:7px;border-radius:50%;background:var(--line)}
    .lqst-dots i.on{background:var(--accent)}
    .lqst-btn{font:600 13px var(--font-body);padding:4px 12px;border-radius:6px;border:0;background:var(--accent);color:var(--surface);cursor:pointer}
    .lqst-btn.back{background:none;color:var(--muted);padding:4px 6px;font-weight:500}
    .lqst-row .lqst-btn:last-child{margin-left:auto}
    .lqst-btn:disabled{background:var(--line);color:var(--muted);cursor:default}
    .lqst-open{position:fixed;left:18px;bottom:18px;z-index:44;padding:7px 12px;font:500 13px var(--font-body);color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:10px;box-shadow:0 4px 14px rgba(0,0,0,.18);cursor:pointer}
    .lqst-open:hover{border-color:var(--accent)}
    html.nte-on .lqst-card,html.nte-on .lqst-open{bottom:64px}
    .lqst-card:has(.nte-box){width:min(460px,calc(100vw - 36px))}`;
  document.head.appendChild(css);

  const card = document.createElement('section');
  card.className = 'lqst-card'; card.setAttribute('aria-label', Q.title || 'Quest');
  const open = document.createElement('button');
  open.type = 'button'; open.className = 'lqst-open';
  document.body.append(card, open);

  const shown = el => el && el.getClientRects().length > 0;
  const first = sel => [...document.querySelectorAll(sel)].find(shown) || document.querySelector(sel);
  let ok = false, ringed = null, seeStop = null;
  // steps left out: everything they point at is hidden by the instructor
  const gone = i => {
    const s = steps[i], sel = s && (s.click || s.input || s.see || s.ring);
    if (!s) return false;
    if (!sel) return i > 0 && gone(i - 1);
    const at = [...document.querySelectorAll(sel)];
    return at.length > 0 && at.every(e => e.closest('[data-newt-off]'));
  };
  const near = (i, d) => { while (i >= 0 && i < steps.length && gone(i)) i += d; return i; };   // the next step left in, going d

  function ring() {
    if (ringed) ringed.removeAttribute('data-lqst-ring');
    ringed = null;
    const s = steps[st.step];
    if (!s || !s.ring || ok || st.hidden) return;
    ringed = first(s.ring);
    if (ringed) ringed.setAttribute('data-lqst-ring', '');   // an attribute: the float bar rewrites its buttons' classes
  }
  function watchSee(s) {          // a "see" step: passes once its target has been on screen long enough
    if (seeStop) seeStop();
    seeStop = null;
    if (!s || !s.see || ok) return;
    const el = first(s.see);
    if (!el) return;
    let t = null;
    const io = new IntersectionObserver(([en]) => {
      clearTimeout(t);
      if (en.isIntersecting) t = setTimeout(pass, s.ms || 3000);
    }, { threshold: 0.6 });
    io.observe(el);
    seeStop = () => { clearTimeout(t); io.disconnect(); };
  }
  const boxOpen = () => card.querySelector('.nte-box');   // a piece of the card is open in Edit text: it isn't drawn over
  function pass() { if (!ok) { ok = true; if (!boxOpen()) render(); } }
  const words = t => (t || '').trim().split(/\s+/).filter(Boolean).length;

  function render() {
    st.step = near(st.step, 1);
    const left = steps.map((_, k) => k).filter(k => !gone(k)), n = left.indexOf(st.step);
    const done = st.step >= steps.length, edit = editing();
    const name = `<span${typeof Q.title === 'string' ? nte('title') : ''}>${Q.title || 'Quest'}</span>`;
    card.hidden = st.hidden; open.hidden = !st.hidden;
    open.textContent = done ? 'Quest ✓' : `Quest ${n + 1}/${left.length}`;
    if (done) {
      card.innerHTML = `<div class="lqst-n">${name}<button class="lqst-x" title="Hide">✕</button></div>
        <div class="lqst-t">Done</div><div>You've finished the quest.</div>
        <div class="lqst-row">${edit ? '<button class="lqst-btn back" data-a="back">Back</button>' : ''}
        <button class="lqst-btn back" data-a="again">Start over</button></div>`;
    } else {
      const s = steps[st.step];
      if (s.answer) ok = words(st.answers[st.step]) >= MIN_WORDS;
      card.innerHTML = `<div class="lqst-n">${edit ? name : 'Quest'}&nbsp;· ${n + 1} of ${left.length}<button class="lqst-x" title="Hide">✕</button></div>
        <div class="lqst-t"${nte(`steps.${st.step}.title`)}>${s.title}</div><div${nte(`steps.${st.step}.say`)}>${s.say}</div>
        ${s.answer ? '<textarea placeholder="Write what you see"></textarea>' : ''}
        <div class="lqst-row"><span class="lqst-dots">${left.map(k => `<i class="${k <= st.step ? 'on' : ''}"></i>`).join('')}</span>
        ${n > 0 ? '<button class="lqst-btn back" data-a="back">Back</button>' : ''}
        <button class="lqst-btn" data-a="next" ${ok || edit ? '' : 'disabled'}>Next</button></div>`;
      const ta = card.querySelector('textarea');
      if (ta) {
        ta.value = st.answers[st.step] || '';
        ta.addEventListener('input', () => {
          st.answers[st.step] = ta.value; save();
          ok = words(ta.value) >= MIN_WORDS;
          card.querySelector('[data-a=next]').disabled = !(ok || editing());
        });
      }
    }
    ring();
    watchSee(done ? null : steps[st.step]);
    if (/\\[([]|\$\$/.test(card.textContent) && window.MathJax && MathJax.typesetPromise)
      MathJax.typesetPromise([card]).catch(() => {});      // a step written with TeX
  }
  function go(i) { st.step = i; ok = false; save(); render(); }

  card.addEventListener('click', e => {
    const a = e.target.closest('[data-a], .lqst-x');
    if (!a) return;
    if (a.classList.contains('lqst-x')) { st.hidden = true; save(); render(); }
    else if (a.dataset.a === 'next') go(st.step + 1);
    else if (a.dataset.a === 'back') go(near(st.step - 1, -1));
    else if (a.dataset.a === 'again') { st.answers = {}; go(0); }
  });
  open.addEventListener('click', () => { st.hidden = false; save(); render(); });

  // A step passes on a click, or a typed or slid value, on (or inside) its target.
  const hit = (e, sel) => sel && e.target instanceof Element && !card.contains(e.target) && e.target.closest(sel);
  document.addEventListener('click', e => { const s = steps[st.step]; if (s && !ok && hit(e, s.click)) setTimeout(pass, 0); }, true);
  for (const type of ['input', 'change'])
    document.addEventListener(type, e => { const s = steps[st.step]; if (s && !ok && hit(e, s.input)) pass(); }, true);

  // Flashcards and Quiz add their buttons as the page loads; ring once everything is in place.
  render();
  window.addEventListener('load', ring);
  document.addEventListener('newt-parts', () => { if (!boxOpen()) render(); });   // the instructor showed or hid parts of the page

  // Edit text went on or off: the card is drawn again. It saved one of the quest's strings: the quest here
  // takes it, so the step shows its new words when it comes round again.
  let was = editing();
  new MutationObserver(() => { if (editing() !== was) { was = !was; render(); } })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('newt:text', e => {
    const d = e.detail || {};
    if (!FILE || d.file !== FILE || typeof d.key !== 'string') return;
    const path = d.key.split('.'), leaf = path.pop(), o = path.reduce((at, k) => at && at[k], Q);
    if (o && typeof o[leaf] === 'string') o[leaf] = d.text;
    if (d.key === 'title') card.setAttribute('aria-label', Q.title || 'Quest');
  });
})();
