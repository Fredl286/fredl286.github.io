'use strict';

const MAX_GUESSES = 6;
const FIRST_DAY = Date.UTC(2026, 11, 23); // daily puzzle #1
const CLUBS = window.CLUBS;
const byId = new Map(CLUBS.map(c => [c.id, c]));
const $ = id => document.getElementById(id);

/* ---------- small helpers ---------- */

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function store(key, value) {
  try {
    if (value === undefined) return JSON.parse(localStorage.getItem('pies.' + key));
    localStorage.setItem('pies.' + key, JSON.stringify(value));
  } catch { /* storage blocked: the game still works, it just won't be remembered */ }
  return null;
}

const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/ı/g, 'i').replace(/ß/g, 'ss').replace(/æ/g, 'ae')
  .replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const flagSrc = club => `flags/${club.flag}.svg`;

/* ---------- geography ---------- */

const rad = d => d * Math.PI / 180;

function distanceKm(a, b) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)));
}

// Compass bearing as it looks on a flat map, rounded to 8 directions.
function direction(a, b) {
  const mercator = lat => Math.log(Math.tan(Math.PI / 4 + rad(lat) / 2));
  let dLng = b.lng - a.lng;
  if (dLng > 180) dLng -= 360;
  if (dLng < -180) dLng += 360;
  const deg = Math.atan2(rad(dLng), mercator(b.lat) - mercator(a.lat)) * 180 / Math.PI;
  return (Math.round(deg / 45) * 45 + 360) % 360;
}

const thousands = n => Math.max(1, Math.round(n / 1000));

function compare(guess, answer) {
  const step = (g, a) => (a > g ? 1 : a < g ? -1 : 0);
  const km = distanceKm(guess, answer);
  return {
    nation: guess.nation === answer.nation,
    est: step(guess.est, answer.est),
    cap: step(thousands(guess.cap), thousands(answer.cap)),
    dir: km === 0 ? null : direction(guess, answer),
    km,
  };
}

/* ---------- choosing the mystery club ---------- */

function dayNumber() {
  const now = new Date();
  return Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - FIRST_DAY) / 864e5) + 1;
}

// The same fixed shuffle for everyone, so each club comes up once before any repeats.
function dailyClub(day) {
  let seed = 20261223;
  const random = () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const ids = CLUBS.map(c => c.id).sort();
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids[((day - 1) % ids.length + ids.length) % ids.length];
}

function randomClub(avoid) {
  const pool = CLUBS.filter(c => c.id !== avoid && ($('pool').value === 'all' || c.top));
  return pool[Math.floor(Math.random() * pool.length)].id;
}

/* ---------- state ---------- */

let mode = 'daily';
let game; // { day?, answer, guesses: [id], done: 'won' | 'lost' | null }

const valid = g => g && byId.has(g.answer) && g.guesses.every(id => byId.has(id));

function load(nextMode) {
  mode = nextMode;
  const saved = store(mode);
  if (mode === 'daily') {
    const day = dayNumber();
    game = valid(saved) && saved.day === day ? saved : { day, answer: dailyClub(day), guesses: [], done: null };
  } else {
    game = valid(saved) ? saved : { answer: randomClub(), guesses: [], done: null };
  }
  store(mode, game);
  render();
}

function newFreeGame() {
  game = { answer: randomClub(game.answer), guesses: [], done: null };
  store(mode, game);
  render();
  $('guess').focus();
}

function finish(outcome) {
  game.done = outcome;
  if (mode !== 'daily') return;
  const s = store('stats') || { played: 0, won: 0, streak: 0, best: 0, last: 0, dist: Array(MAX_GUESSES).fill(0) };
  s.played++;
  if (outcome === 'won') {
    s.won++;
    s.dist[game.guesses.length - 1]++;
    s.streak = s.last === game.day - 1 ? s.streak + 1 : 1;
    s.best = Math.max(s.best, s.streak);
    s.last = game.day;
  } else {
    s.streak = 0;
  }
  store('stats', s);
}

function submit(club) {
  if (game.done || game.guesses.includes(club.id)) return;
  // The page may have been left open past midnight.
  if (mode === 'daily' && game.day !== dayNumber()) return load('daily');
  game.guesses.push(club.id);
  if (club.id === game.answer) finish('won');
  else if (game.guesses.length === MAX_GUESSES) finish('lost');
  store(mode, game);
  render(true);
}

/* ---------- the pie ---------- */

const NAMED = [['white', 255, 255, 255], ['black', 15, 15, 15], ['grey', 140, 140, 140], ['red', 215, 25, 32],
  ['dark red', 125, 20, 40], ['pink', 240, 140, 170], ['orange', 243, 120, 30], ['yellow', 253, 215, 20],
  ['gold', 190, 150, 70], ['green', 0, 135, 65], ['dark green', 10, 70, 45], ['light blue', 120, 185, 230],
  ['blue', 15, 85, 175], ['navy', 20, 30, 80], ['purple', 90, 45, 130], ['brown', 110, 65, 35]];

function colourName(hex) {
  const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const gap = n => rgb.reduce((sum, v, i) => sum + (v - n[i + 1]) ** 2, 0);
  return NAMED.reduce((best, n) => (gap(n) < gap(best) ? n : best))[0];
}

function pieSvg(club, revealed) {
  const C = 143, R = 135;
  const at = turn => [C + R * Math.sin(turn * 2 * Math.PI), C - R * Math.cos(turn * 2 * Math.PI)].map(n => n.toFixed(2)).join(' ');
  let turn = 0;
  const slices = club.pie.map(([colour, pct]) => {
    const share = pct / 100;
    const title = `<title>${colourName(colour)} ${Math.round(pct)}%</title>`;
    if (share > 0.999) return `<circle cx="${C}" cy="${C}" r="${R}" fill="${colour}">${title}</circle>`;
    const d = `M${C} ${C}L${at(turn)}A${R} ${R} 0 ${share > 0.5 ? 1 : 0} 1 ${at(turn += share)}Z`;
    // A hairline stroke in the same colour hides the seam between slices.
    return `<path d="${d}" fill="${colour}" stroke="${colour}" stroke-width=".6">${title}</path>`;
  }).join('');
  const label = 'Badge colours: ' + club.pie.map(([c, p]) => `${colourName(c)} ${Math.round(p)}%`).join(', ');
  const rim = `<circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="#fff" stroke-width="3.5"/>`;

  if (revealed) {
    return `<svg viewBox="0 0 286 286" role="img" aria-label="${label}">${slices}${rim}
      <circle cx="${C}" cy="${C}" r="104" fill="#fff" stroke="#1e0d30" stroke-width="5"/>
      <image class="badge" href="badges/${club.id}.webp" x="73" y="73" width="140" height="140"/></svg>`;
  }
  const bites = '<circle cx="82" cy="25" r="29"/><circle cx="68" cy="62" r="31"/><circle cx="26" cy="80" r="25"/>';
  const corner = '<path d="M109 12L82 25L68 62L26 80L14 103L-12 103V-12H109Z"/>';
  return `<svg viewBox="0 0 286 286" role="img" aria-label="${label}">
    <defs>
      <mask id="bite" maskUnits="userSpaceOnUse" x="-12" y="-12" width="310" height="310">
        <rect x="-12" y="-12" width="310" height="310" fill="#fff"/>${bites}${corner}</mask>
      <clipPath id="disc"><circle cx="${C}" cy="${C}" r="${R + 1.75}"/></clipPath>
    </defs>
    <g mask="url(#bite)">${slices}${rim}</g>
    <g clip-path="url(#disc)" fill="none" stroke="#fff" stroke-width="9">${bites}</g><g fill="#1e0d30">${bites}${corner}</g>
    <text x="53" y="22">Who ate</text><text x="53" y="46">all the</text><text x="53" y="70">pies?</text></svg>`;
}

/* ---------- rendering ---------- */

const UPDOWN = up => `<svg class="updown" viewBox="0 0 10 20" aria-hidden="true"><path d="${up ? 'M5 19V2M1.500 6 5 2l3.500 4' : 'M5 1v17M1.500 14 5 18l3.500-4'}"/></svg>`;
const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];

function cell(hit, label, html, extra = '') {
  const node = el('div', { className: `cell ${hit ? 'hit' : ''} ${extra}`, innerHTML: html });
  node.setAttribute('role', 'img');
  node.setAttribute('aria-label', label);
  return node;
}

function guessRow(club, answer, isNew) {
  const r = compare(club, answer);
  const right = club.id === answer.id;
  const hint = (v, up, down) => (v ? `, mystery club is ${v > 0 ? up : down}` : ', match');
  const arrow = r.dir === null
    ? '<path d="M5 12l5 5 9-10"/>'
    : `<g transform="rotate(${r.dir} 12 12)"><path d="M12 20V4M5.500 10.500 12 4l6.500 6.500"/></g>`;
  return el('div', { className: 'guess' + (isNew ? ' new' : '') },
    el('h2', { textContent: club.name }),
    el('div', { className: 'cells' },
      cell(r.nation, `${club.nation}${r.nation ? ', match' : ', wrong country'}`, `<img class="flag" src="${flagSrc(club)}" alt="">`),
      cell(!r.est, `Founded ${club.est}${hint(r.est, 'newer', 'older')}`, `<span>${club.est}${r.est ? UPDOWN(r.est > 0) : ''}</span>`),
      cell(!r.cap, `Capacity ${club.cap}${hint(r.cap, 'bigger', 'smaller')}`, `<span>${thousands(club.cap)}<span class="k">K</span>${r.cap ? UPDOWN(r.cap > 0) : ''}</span>`),
      cell(right || r.dir === null, r.dir === null ? 'Same place' : `Mystery club is to the ${COMPASS[r.dir / 45]}`,
        `<span class="compass"><svg viewBox="0 0 24 24">${arrow}</svg></span>`),
      cell(r.km === 0, `${r.km} kilometres away`, String(r.km), r.km > 9999 ? 'long' : '')));
}

function render(justGuessed = false) {
  const answer = byId.get(game.answer);
  const guesses = game.guesses.map(id => byId.get(id));

  document.querySelectorAll('.modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
  $('pie').innerHTML = pieSvg(answer, !!game.done);

  const nationKnown = !game.done && guesses.some(c => c.nation === answer.nation);
  $('hint').hidden = !nationKnown;
  if (nationKnown) {
    $('hint-flag').src = flagSrc(answer);
    $('hint-name').textContent = answer.nation;
  }

  $('guess-form').hidden = !!game.done;
  $('guess').value = '';
  $('guess').placeholder = `Guess ${guesses.length + 1} of ${MAX_GUESSES}`;
  closeOptions();

  $('guesses').replaceChildren(...guesses.map((c, i) => guessRow(c, answer, justGuessed && i === guesses.length - 1)));
  if (guesses.length) {
    $('guesses').append(el('div', { className: 'cells labels', innerHTML:
      '<span>Nation</span><span>Est</span><span>Capacity</span><span>Dir</span><span>Dist <small>(KM)</small></span>' }));
  }

  $('free-tools').hidden = mode !== 'free';
  $('give-up').hidden = !!game.done;
  renderResult(answer, justGuessed);
}

function renderResult(answer, focus) {
  $('result').hidden = !game.done;
  if (!game.done) return $('result').replaceChildren();
  const n = game.guesses.length;
  const verdict = game.done === 'lost' ? 'The mystery club was' : n === 1 ? 'Got it first time!' : `Got it in ${n} guesses`;
  const actions = el('div', { className: 'actions' });
  const main = mode === 'free'
    ? el('button', { className: 'btn', textContent: 'Next badge', onclick: newFreeGame })
    : el('button', { className: 'btn', textContent: 'Share result', onclick: share });
  actions.append(main);
  $('result').replaceChildren(
    el('p', { className: 'verdict', textContent: verdict }),
    el('h2', { textContent: answer.name }),
    el('p', { className: 'facts', textContent: `${answer.league}, ${answer.nation}. Founded ${answer.est}. ${answer.stadium}, ${answer.cap.toLocaleString('en-GB')} seats` }),
    actions);
  if (mode === 'daily') { $('result').append(el('p', { className: 'next', id: 'countdown' })); tick(); }
  if (focus) main.focus({ preventScroll: true });
}

function tick() {
  const node = $('countdown');
  if (!node) return;
  if (game.day !== dayNumber()) return load('daily');
  const now = new Date();
  const s = Math.max(0, Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now) / 1000));
  node.textContent = 'Next badge in ' + [s / 3600, s / 60 % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':');
}
setInterval(tick, 1000);

function shareText() {
  const answer = byId.get(game.answer);
  const ARROWS = ['⬆️', '↗️', '➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️'];
  const rows = game.guesses.map(id => {
    const r = compare(byId.get(id), answer);
    const step = v => (v ? (v > 0 ? '🔼' : '🔽') : '🟩');
    return (r.nation ? '🟩' : '⬜') + step(r.est) + step(r.cap) + (r.dir === null ? '🟩' : ARROWS[r.dir / 45]) + (r.km ? '⬜' : '🟩');
  });
  return [`Who Ate All The Pies? #${game.day} ${game.done === 'won' ? game.guesses.length : 'X'}/${MAX_GUESSES}`, ...rows].join('\n');
}

async function share(event) {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText(shareText());
    button.textContent = 'Copied to clipboard';
  } catch {
    prompt('Copy your result:', shareText());
  }
}

function showStats() {
  const s = store('stats') || { played: 0, won: 0, streak: 0, best: 0, last: 0, dist: Array(MAX_GUESSES).fill(0) };
  const streak = s.last >= dayNumber() - 1 ? s.streak : 0;
  const total = (n, label) => `<div><b>${n}</b>${label}</div>`;
  const most = Math.max(1, ...s.dist);
  $('stats-body').innerHTML = `<div class="totals">${total(s.played, 'Played')}${total((s.played ? Math.round(s.won / s.played * 100) : 0) + '%', 'Won')}${total(streak, 'Streak')}${total(s.best, 'Best streak')}</div>
    <div class="dist">${s.dist.map((n, i) => `<span>${i + 1}</span><div style="width:${n / most * 100}%">${n}</div>`).join('')}</div>`;
  $('stats').showModal();
}

/* ---------- search box ---------- */

const SEARCH = CLUBS.map(club => ({ club, name: plain(club.name), words: plain(club.name + ' ' + club.alias).split(' ') }));
let matches = [];
let active = 0;

function closeOptions() {
  matches = [];
  $('options').hidden = true;
  $('guess').setAttribute('aria-expanded', 'false');
  $('guess').removeAttribute('aria-activedescendant');
}

function search() {
  const query = plain($('guess').value);
  if (!query) return closeOptions();
  const terms = query.split(' ');
  matches = SEARCH
    .filter(s => !game.guesses.includes(s.club.id) &&
      (s.name.startsWith(query) || terms.every(t => s.words.some(w => w.startsWith(t)))))
    .sort((a, b) => b.name.startsWith(query) - a.name.startsWith(query) || a.name.localeCompare(b.name))
    .map(s => s.club);
  active = 0;
  $('options').replaceChildren(...(matches.length
    ? matches.map((club, i) => {
      const li = el('li', { id: 'opt-' + i, onclick: () => submit(club), onmousemove: () => { if (active !== i) setActive(i); } },
        el('img', { className: 'flag', src: flagSrc(club), alt: '' }), club.name);
      li.setAttribute('role', 'option');
      return li;
    })
    : [el('li', { className: 'none', textContent: 'No clubs match that name' })]));
  $('options').hidden = false;
  $('options').scrollTop = 0;
  $('guess').setAttribute('aria-expanded', 'true');
  if (matches.length) setActive(0);
}

function setActive(i, scroll) {
  active = i;
  [...$('options').children].forEach((li, n) => li.setAttribute('aria-selected', n === i));
  $('guess').setAttribute('aria-activedescendant', 'opt-' + i);
  if (scroll) $('options').children[i].scrollIntoView({ block: 'nearest' });
}

$('guess').addEventListener('input', search);
$('guess').addEventListener('focus', search);
$('guess').addEventListener('blur', () => { $('options').hidden = true; $('guess').setAttribute('aria-expanded', 'false'); });
$('options').addEventListener('mousedown', e => e.preventDefault()); // keep focus in the box while clicking
$('guess').addEventListener('keydown', e => {
  if (e.key === 'Escape') return closeOptions();
  if (!matches.length || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
  e.preventDefault();
  setActive((active + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length, true);
});
$('guess-form').addEventListener('submit', e => {
  e.preventDefault();
  if (matches.length) submit(matches[active]);
});

/* ---------- start ---------- */

document.querySelectorAll('.modes button').forEach(b => b.addEventListener('click', () => load(b.dataset.mode)));
$('help-btn').addEventListener('click', () => $('help').showModal());
$('stats-btn').addEventListener('click', showStats);
$('give-up').addEventListener('click', () => { finish('lost'); store(mode, game); render(true); });
$('pool').value = store('pool') === 'top' ? 'top' : 'all';
$('pool').addEventListener('change', () => { store('pool', $('pool').value); newFreeGame(); });

load('daily');
if (!store('seen')) { store('seen', true); $('help').showModal(); }
