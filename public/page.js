const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ORDER = { full: 0, light: 1, fail: 2, off: 3 };
const byResult = (a, b) => ORDER[a.k] - ORDER[b.k] || b.s - a.s;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/** Draws lanes of project squares. Returns the squares, each with its project as `.p`. */
function drawLanes(root, lanes, onPick) {
  const squares = [];
  lanes.forEach(({ label, items }) => {
    const lane = document.createElement('div');
    lane.className = 'lane';
    lane.innerHTML = `<span>${label}</span><div class="cells"></div>`;
    for (const p of items) {
      const b = document.createElement('button');
      b.className = p.k; b.p = p; b.tabIndex = squares.length ? -1 : 0;
      b.setAttribute('aria-label', p.n); b.title = p.n;
      b.onclick = () => {
        for (const s of squares) { s.classList.toggle('on', s === b); s.tabIndex = s === b ? 0 : -1; }
        onPick(b);
      };
      lane.lastChild.append(b); squares.push(b);
    }
    root.append(lane);
  });
  // Arrow keys or hjkl move between squares
  root.onkeydown = e => {
    const at = document.activeElement, move = { h: 'x-', ArrowLeft: 'x-', l: 'x+', ArrowRight: 'x+', k: 'y-', ArrowUp: 'y-', j: 'y+', ArrowDown: 'y+' }[e.key];
    if (!move || !at.p || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault(); e.stopPropagation();
    const step = move[1] === '+' ? 1 : -1;
    if (move[0] === 'x') return squares[squares.indexOf(at) + step]?.focus();
    const row = at.closest('.lane'), next = step > 0 ? row.nextElementSibling : row.previousElementSibling;
    const cells = next ? $$('button', next) : [];
    cells[Math.min([...at.parentNode.children].indexOf(at), cells.length - 1)]?.focus();
  };
  return squares;
}

const RESULT = {
  full: () => '<span class="green">It runs.</span> The test used its main function.',
  light: () => '<span class="yellow">It starts.</span> That is all the test checked.',
  fail: p => `<span class="red">It fails.</span> ${esc(p.cd[0].toUpperCase() + p.cd.slice(1))}.`,
  off: p => `Not really tested. ${esc(p.cd ? p.cd[0].toUpperCase() + p.cd.slice(1) + '.' : '')}`,
};
let logs;
const loadLogs = () => logs ??= new Promise((ok, no) => {
  const s = document.createElement('script');
  s.src = 'notes/data/logs.js'; s.onload = () => ok(L); s.onerror = () => { logs = null; no(); }; // logs.js defines L
  document.head.append(s);
});
function showProject(card, p) {
  const when = new Date(p.rd).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  card.innerHTML = `<div><a class="w" href="${esc(p.u)}">${esc(p.n)}</a> ${esc(p.d)}</div>`
    + `<div>Released ${when}${p.w ? `. Its world: ${esc(p.w)}` : ''}</div><div>${RESULT[p.k](p)}${p.old ? ' It needed a slightly older language version than its date suggested.' : ''}</div>`
    + `<button type="button">show the log</button>`;
  const more = card.querySelector('button');
  more.onclick = async () => {
    more.disabled = true;
    const pre = document.createElement('pre');
    pre.tabIndex = 0;
    try {
      const [install, installLog, test, testLog] = (await loadLogs())[p.id];
      pre.textContent = [['# install', install], ['# what it said', installLog], ['# test', test], ['# what it said', testLog]].filter(x => x[1]).map(x => x.join('\n')).join('\n\n');
    } catch { pre.textContent = 'The log did not load.'; }
    if (more.isConnected) more.replaceWith(pre);
  };
}

// The hammer
const lanesEl = $('#lanes'), say = $('#say'), swing = $('#swing');
const laneOf = p => { const y = +p.rd.slice(0, 4); return y < 2010 ? '–2009' : y > 2022 ? '2023–' : String(y); };
const years = ['–2009', ...Array.from({ length: 13 }, (_, i) => String(2010 + i)), '2023–'];
const nails = drawLanes(lanesEl, years.map(y => ({ label: y, items: PROJECTS.filter(p => laneOf(p) === y).sort(byResult) })), b => {
  b.classList.add('hit');
  showProject($('#card'), b.p);
});
const tally = n => `<span class="green">${n.full} run</span>, <span class="yellow">${n.light} at least start</span>, <span class="red">${n.fail} fail</span>${n.off ? `, ${n.off} not really tested` : ''}`;
const count = list => list.reduce((n, b) => (n[b.p.k]++, n), { full: 0, light: 0, fail: 0, off: 0 });

swing.onclick = () => {
  swing.disabled = true;
  for (const b of nails) b.classList.remove('hit', 'on');
  lanesEl.classList.remove('thud');
  void lanesEl.offsetWidth; // restarts the animations
  lanesEl.classList.add('thud');
  const box = lanesEl.getBoundingClientRect();
  const waits = nails.map(b => {
    const r = b.getBoundingClientRect();
    const wait = calm ? 0 : 120 + 1500 * (r.top - box.top) / box.height + 700 * (r.left - box.left) / box.width;
    b.style.setProperty('--wait', `${wait}ms`);
    b.classList.add('hit');
    return wait;
  });
  const end = Math.max(...waits) + 420, t0 = performance.now();
  say.removeAttribute('role'); // the running count would be read out many times a second
  (function tick() {
    const t = performance.now() - t0;
    if (!calm && t < end) {
      say.innerHTML = tally(count(nails.filter((_, i) => waits[i] + 150 < t)));
      return requestAnimationFrame(tick);
    }
    nails.forEach(b => b.style.removeProperty('--wait'));
    say.setAttribute('role', 'status');
    say.innerHTML = tally(count(nails));
    swing.disabled = false; swing.textContent = 'swing again';
  })();
};
$('#card').textContent = 'Each square is one real project.';

// Why they fail
const CAUSES = [
  ['dependency gone', 'a download is gone'],
  ['undocumented dependency', 'needs something unmentioned'],
  ['period runtime unavailable', 'no old runtime that works'],
  ['dependency drift', 'a dependency changed'],
  ['broken build file', 'its build file is broken'],
  ['old code, old compiler', 'compiler rejects the code'],
];
const failed = PROJECTS.filter(p => p.k === 'fail').sort(byResult), known = CAUSES.map(c => c[0]);
const dead = drawLanes($('#causes'), [
  ...CAUSES.map(([ca, label]) => ({ ca, label })),
  { label: 'something else' },
].map(({ ca, label }) => {
  const items = failed.filter(p => ca ? p.ca === ca : !known.includes(p.ca));
  return { label: `<span class="w">${items.length}</span> ${label}`, items };
}), b => showProject($('#cause-card'), b.p));
dead.forEach(b => b.classList.add('hit'));
(dead.find(b => b.p.n.endsWith('/ngrok')) ?? dead[0]).click();

// Forward, year by year
const first = Math.min(...CLIMBS.map(c => c.from_)), span = Array.from({ length: 2026 - first + 1 }, (_, i) => first + i);
const climbsEl = $('#climbs'), climbCard = $('#climb-card');
climbsEl.style.setProperty('--n', span.length);
climbsEl.innerHTML = `<div class="lane axis" aria-hidden="true"><span></span><div class="cells axis">${span.map(y => `<span>${String(y).slice(2)}</span>`).join('')}</div></div>`
  + CLIMBS.map((c, i) => `<div class="lane"><span>${esc(c.n)}</span><div class="cells">${span.map(y => {
    if (y < c.from_) return '<span class="before"></span>';
    const r = c.years[y];
    return `<button data-c="${i}" data-y="${y}" class="${r ? `hit ${r.ok ? 'full' : 'fail'}` : 'skipped'}" aria-label="${esc(c.n)} in ${y}: ${r ? r.ok ? 'works' : 'fails' : 'not tested'}"></button>`;
  }).join('')}</div></div>`).join('');
const BROKE = { packages: 'Newer packages broke it. The newer language alone did not.', runtime: 'The newer language broke it. Newer packages alone did not.', 'either one': 'The newer language and the newer packages each break it on their own.' };
function showYear(b) {
  const c = CLIMBS[b.dataset.c], y = +b.dataset.y, r = c.years[y];
  for (const o of $$('.on', climbsEl)) o.classList.remove('on');
  b.classList.add('on');
  const fails = Object.keys(c.years).filter(k => !c.years[k].ok);
  climbCard.innerHTML = `<div><span class="w">${esc(c.n)}</span> in ${y}${r ? `, on ${esc(r.rt)}` : ''}</div>` + (
    !r ? '<div>Not tested. The search halves the gap each time, so it skips most years.</div>'
    : r.ok ? `<div><span class="green">It runs.</span>${fails.length ? '' : ' It never broke in the years I tried.'}</div>`
    : `<div><span class="red">It fails.</span> ${y === Math.min(...fails) ? BROKE[c.by] ?? '' : ''}</div>${r.e ? `<div>${esc(r.e)}</div>` : ''}`);
}
climbsEl.onclick = e => { if (e.target.dataset.y) showYear(e.target); };
const flask = CLIMBS.findIndex(c => c.n.endsWith('/flask-oauth'));
showYear($(`[data-c="${flask}"][data-y="2020"]`));

// Two-key shortcuts, like Vim
let typed = '';
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.key.length > 1) return;
  typed = (typed + e.key).slice(-2);
  const link = $$('a[data-k]').find(a => a.dataset.k === typed);
  if (link) { typed = ''; link.click(); }
});
