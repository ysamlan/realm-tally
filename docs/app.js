let table = null,
  scanSize = [1, 1];
const $ = (s) => document.querySelector(s),
  main = $('#main'),
  modal = $('#modal');
const paths = {
  camera:
    'M4 6.5h3l1.7-3h6.6l1.7 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2ZM16 13a4 4 0 1 0-8 0 4 4 0 0 0 8 0Z',
  upload: 'M12 16V3m-5 5 5-5 5 5M3 14v5q0 2 2 2h14q2 0 2-2v-5',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 4.5 2.6Q12 12.4 12 14m0 3v.1',
  clock: 'M3 10a9 9 0 1 1 1.5 7M3 4v6h5m4-3v5l3 2',
  cards:
    'M9 4h10a1.5 1.5 0 0 1 1.5 1.5v14A1.5 1.5 0 0 1 19 21H9a1.5 1.5 0 0 1-1.5-1.5v-14A1.5 1.5 0 0 1 9 4ZM5 6l-2 .5q-1 .2-.8 1.5L5 20m6-8 3-4 3 4-3 4z',
  dice: 'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2Zm2 4h.5m9 0h.5m-5 5h.4M7 17h.5m9 0h.5',
  x: 'M6 6l12 12M6 18 18 6',
  plus: 'M5 12h14M12 5v14',
  check: 'm4 12 5 5 11-11',
  save: 'M6 3h12v18l-6-4-6 4z',
  edit: 'm4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1ZM14 6l4 4',
  trash: 'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',
};
const icon = (key, n = 21) =>
  `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
document.querySelectorAll('i[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
const btn = (key, title, symbol, style = 'btn') =>
  `<button data-go="${key}" class="${style}">${symbol ? icon(symbol) : ''}${title}</button>`;
const ib = (key, name, sym) =>
  `<button data-go="${key}" class="icon" aria-label="${name}" title="${name}">${icon(sym, 19)}</button>`;

const badge = (c) => `<span class="badge" style="--c:${colors[c.suit]}">${c.strength}</span>`;

const names = (ids) => ids.map((k) => base[k].name).join(', ');
const clean = (s) =>
  s
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
const uid = () => Date.now().toString(36);
let ids = [],
  locked = {},
  result,
  photo = '',
  matches = [],
  sample = false,
  recordId,
  reader,
  solver,
  turn = 0,
  timer,
  replacing = null,
  autosave = false,
  saveFailed = false,
  newAutoId = null;
const records = () => {
  try {
    return JSON.parse(localStorage.getItem('realmtally-v1')) || [];
  } catch {
    return [];
  }
};
function notice(msg) {
  clearTimeout(timer);
  $('#notification').textContent = msg;
  timer = setTimeout(() => ($('#notification').textContent = ''), 3500);
}
function popup(title, inner, cls = '') {
  modal.className = cls;
  modal.innerHTML =
    `<div class="between"><h2 id="dialogTitle">${title}</h2>${ib('close', 'Close', 'x')}</div>` + inner;
  if (!modal.open) modal.showModal();
}
function fan() {
  const seq = (n, f) => Array.from({ length: n }, (_, j) => f(j)).join('');
  const star = (x, y, r) =>
    `<path transform="translate(${x} ${y}) scale(${r})" d="M0-1Q.05-.06 .68 0Q.05.06 0 1Q-.05.06-.68 0Q-.05-.06 0-1" fill="#ffe2a0" stroke="none"/>`;
  const rays = (n, r, d) =>
    seq(n, (j) => `<path transform="rotate(${(360 * j) / n})" d="M0 -${r}v-${d + (j % 2 ? 0 : 3)}"/>`);
  const card = (x, y, a, id) => `<g transform="translate(${x} ${y}) rotate(${a})" filter="url(#shade)">
 <rect x="-42" y="-60" width="84" height="120" rx="7" stroke-width="1.7" fill="url(#${id})"/>
 <rect x="-38" y="-56" width="76" height="112" rx="4" fill="none"/>
 <path d="M-34-42Q-24-44-23-52H23Q24-44 34-42V42Q24 44 23 52H-23Q-24 44-34 42Z" fill="none"/>
 ${[-1, 1].map((k) => star(0, 43 * k, 5) + star(-30, 47 * k, 4) + star(30, 47 * k, 4)).join('')}
 ${seq(20, (j) => star(((j * 23) % 58) - 28, ((j * 31) % 77) - 38, 1.1 + (j % 3) * 0.35))}
 <g stroke-width=".85" fill="none"><circle r="22"/><circle r="24" stroke-width=".4"/>${rays(40, 25, 3)}</g>
 ${
   id === 'indigo'
     ? `<g stroke-width="1" fill="#efc37a"><path d="M-8-16A18 18 0 1 0 9 16A20 20 0 0 1-8-16"/>${star(6, -4, 7)}</g>`
     : id === 'wine'
       ? `<circle r="12" fill="#ffe3a4"/>${rays(16, 14, 3)}`
       : `
 <g transform="scale(1 1.14)">${seq(8, (j) => `<g transform="rotate(${45 * j}) scale(${j % 2 ? 0.62 : 1})"><path fill="#ffe8ad" d="M-6-6 0-31V0Z"/><path fill="#ac7838" d="M6-6 0-31V0Z"/></g>`)}<path fill="#122d48" stroke-width="1.4" d="M0-9 6 0 0 9-6 0Z"/>${star(0, 0, 5)}</g>`
 }
 </g>`;
  return `<svg class="fan" viewBox="0 0 270 162" aria-hidden="true" fill="none" stroke="#f4ca81" stroke-width=".7"><defs>
 <filter id="shade" x="-50%" y="-40%" width="200%" height="200%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#030918" flood-opacity=".7"/></filter>
 ${[
   ['blue', '#2c5974', '#10273f'],
   ['indigo', '#5764a0', '#2d315f'],
   ['wine', '#994655', '#58263c'],
 ]
   .map(
     ([n, c, d]) =>
       `<linearGradient id="${n}" x2=".6" y2="1"><stop stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>`,
   )
   .join('')}</defs>
 ${card(86, 91, -20, 'indigo')}${card(184, 91, 20, 'wine')}${card(135, 67, 0, 'blue')}
 ${[
   [19, 50, 7],
   [41, 18, 3],
   [21, 117, 4],
   [246, 36, 9],
   [226, 13, 3],
   [255, 104, 5],
   [5, 87, 2],
   [264, 73, 2],
   [65, 13, 2],
   [237, 134, 2],
 ]
   .map((a) => star(...a))
   .join('')}</svg>`;
}
function reset() {
  table = null;
  autosave = false;
  saveFailed = false;
  newAutoId = null;
  ids = [];
  locked = {};
  result = null;
  photo = '';
  matches = [];
  sample = false;
  recordId = null;
}
function stop() {
  turn++;
  reader?.terminate();
  reader = null;
  solver?.terminate();
  solver = null;
}
function home() {
  stop();
  reset();
  modal.close();
  main.className = '';
  const corners = ['tl', 'tr', 'bl', 'br']
    .map(
      (x) =>
        `<svg class="corner ${x}" viewBox="0 0 32 32"><path d="M1.5 28V13Q1.5 1.5 13 1.5H28M2 17Q13 13 17 2" fill="none" stroke="#d8ac68"/><path d="M7 4 10 7 7 10 4 7Z" fill="#ffda8e"/></svg>`,
    )
    .join('');
  main.innerHTML = `<h1>Fantasy Realms</h1><div class="ornament"><i></i>Hand Scorer<i></i></div>
 <section class="panel intro">${corners}${fan()}<h2>Scan your hand</h2>
 <p>Scan one hand or the whole table. Give each player a row or a separate group, with every title visible.</p>
 <div class="pair">${btn('take', 'Take photo', 'camera', 'btn primary')}${btn('upload', 'Upload photo', 'upload')}</div>
 <div class="divider">or</div>${btn('manual', 'Enter cards manually', 'cards', 'manual')}</section>
 ${btn('sample', 'Sample hand', 'dice', 'sample')} ${btn('demoTable', 'Sample table', 'cards', 'sample')}`;
  if (!modal.open) window.scrollTo(0, 0);
}
function help() {
  popup(
    'How to use',
    `<h3>Photograph your cards</h3><p>For one player, use one or two rows. For a table, give each player one row or a separate cluster with a clear gap. Face all cards in each hand in the same direction. Leave titles and strength numbers visible. The scanner uses nearby numbers to check unclear names. Keep the discard pile out of the photo. The scanner automatically turns sideways and upside-down photos upright. Fill the frame, keep the phone parallel to the table and avoid glare. With Necromancer, include the extra card you took from the discard area.</p>
 <h3>Check the players</h3><p>Numbers on the photo show the suggested hands. Tap a number or card name to move it, or leave it out of scoring. Tap a player’s name to change it. Use Edit cards to fill in any missing titles, and Score breakdown to check special abilities. If only one hand is found, use Split hands to separate it. Tables save together in History.</p>
 <h3>Check the titles</h3><p>Use Take photo on a phone, or upload, paste or drop an image. A desktop browser may open a file picker for either button. Tap a name to correct it. Use Edit cards to add or remove cards. Each edit updates the score and saves the hand in History on this device. Done and the X both keep your edits.</p>
 <h3>Review your score</h3><p>Automatic choices maximize the total for the cards you entered. Tap a special ability to set it yourself. A blanked card contributes zero. You can save several hands and compare them in History.</p>
 <h3>Supported cards</h3><p>English base game, original and Deluxe layouts, plus Jester and the Deluxe Phoenix. The Cursed Hoard, older promo Phoenix and other languages are outside this deck.</p>
 <h3>Privacy</h3><p>Your photo is processed in this browser and never uploaded. The first scan downloads about 21 MB of recognition files. History keeps only cards, scoring choices, scores and player names in this browser. Editing a saved hand updates its entry.</p>
 <details><summary>Credits &amp; licenses</summary><p>Unofficial companion for <a href="https://wizkids.com/fantasy-realms/" target="_blank" rel="noopener">Fantasy Realms</a> by Bruce Glassco, published by WizKids. Scoring adapted from <a href="https://github.com/fantasy-realms/fantasy-realms.github.io" target="_blank" rel="noopener">fantasy-realms</a> (<a href="scoring-license.txt" target="_blank">MIT</a>).</p>
 <p><a href="https://huggingface.co/monkt/paddleocr-onnx" target="_blank" rel="noopener">PaddleOCR models</a> (<a href="ocr-license.txt" target="_blank">Apache 2.0</a>) and <a href="runtime-license.txt" target="_blank">ONNX Runtime</a> (<a href="runtime-notices.txt" target="_blank">notices</a>). Fonts under the OFL · <a href="cinzel-license.txt" target="_blank">Cinzel</a>, <a href="crimson-pro-license.txt" target="_blank">Crimson Pro</a>, <a href="dm-sans-license.txt" target="_blank">DM Sans</a>.</p><p>Realm Tally · <a href="ocr-license.txt" target="_blank">Apache 2.0</a> · <a href="NOTICE.txt" target="_blank">Attribution</a></p></details>`,
  );
}
// Keep the action row inside the visible area when the software keyboard opens.
function fitEditor() {
  if (!modal.open || !modal.matches('.picker,.naming')) return;
  const view = window.visualViewport;
  const h = view?.height || innerHeight;
  modal.style.setProperty('--available', Math.max(0, h - 16) + 'px');
  modal.style.setProperty('--center', (view?.offsetTop || 0) + h / 2 + 'px');
  modal.classList.toggle('compact', h < 530);
}
window.visualViewport?.addEventListener('resize', fitEditor);
window.visualViewport?.addEventListener('scroll', fitEditor);
window.addEventListener('resize', fitEditor);
function picker(replace) {
  replacing = replace;
  popup(
    replace ? 'Replace ' + base[replace].name : 'Choose cards',
    `<div id="picked"></div><input type="search" id="search" autocomplete="off" placeholder="Name, suit or strength" aria-label="Find cards"><div class="pickarea"></div><div class="end between"><div aria-live="polite"><b id="liveScore"></b><span class="note" id="count"></span></div>${btn('close', replace ? 'Cancel' : 'Done', replace ? '' : 'check', 'btn primary')}</div>`,
    'picker',
  );
  fitEditor();
  drawList();
  $('#search').oninput = () => {
    drawList();
    $('.pickarea').scrollTop = 0;
  };
  $('#search').onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      $('.pickitem')?.click();
    }
  };
  if (matchMedia('(pointer:fine)').matches) $('#search').focus();
}
function legal(list) {
  return (
    list.length === 7 ||
    (list.length === 8 &&
      list.includes(NECROMANCER) &&
      list.some((i) => i !== NECROMANCER && base[NECROMANCER].relatedSuits.includes(base[i].suit)))
  );
}
function liveScore() {
  if (!modal.open || !modal.classList.contains('picker')) return;
  const n = ids.length;
  $('#liveScore').textContent = replacing
    ? ''
    : n > 8
      ? 'Select up to 8 cards'
      : (result ? result.total + ' pts' : n ? 'Scoring…' : '0 pts') +
        ' · ' +
        n +
        '/' +
        (ids.includes(NECROMANCER) ? 8 : 7) +
        ' cards';
  $('#count').textContent = table
    ? table.failed
      ? 'Kept in this tab only'
      : table.key
        ? 'Saved to history'
        : 'Sample hand'
    : replacing
      ? 'Select a new card'
      : n > 8
        ? 'Remove extra cards'
        : !n
          ? 'Edits save automatically'
          : saveFailed
            ? 'Kept in this tab only'
            : recordId
              ? 'Saved to history'
              : sample
                ? 'Sample hand'
                : 'Edits save automatically';
}
function drawList() {
  const q = clean($('#search').value);
  $('#picked').innerHTML = replacing
    ? ''
    : ids
        .map(
          (i) =>
            `<button data-go="pick/${i}" aria-label="Remove ${base[i].name}">${base[i].name}${icon('x', 14)}</button>`,
        )
        .join('');
  const visible = pack
    .filter(
      (c) =>
        (!table || owner(c.id) < 0 || owner(c.id) === table.edit) &&
        (!replacing || !ids.includes(c.id)) &&
        (!q ||
          clean(c.name).includes(q) ||
          c.suit.includes(q) ||
          String(c.strength) === q ||
          c.id.toLowerCase() === q),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  $('.pickarea').innerHTML =
    visible
      .map(
        (c) =>
          `<button data-go="pick/${c.id}" class="pickitem ${ids.includes(c.id) ? 'picked' : ''}" aria-pressed="${ids.includes(c.id)}">${badge(c)}${c.name}<small>${c.suit}</small>${icon(ids.includes(c.id) ? 'check' : 'plus', 17)}</button>`,
      )
      .join('') || '<p class="empty">No matching cards</p>';
  liveScore();
}
function choose(id) {
  if (replacing) {
    modal.close();
    changeCards(ids.map((k) => (k === replacing ? id : k)));
    return;
  }
  const added = !ids.includes(id);
  if (added && ids.length >= 8) {
    $('#count').textContent = 'Remove a card first';
    return;
  }
  if ($('#search').value) {
    $('#search').value = '';
    $('.pickarea').scrollTop = 0;
  }
  changeCards(added ? [...ids, id] : ids.filter((k) => k !== id));
  drawList();
  if (added) {
    const box = $('#picked');
    box.scrollTop = box.scrollHeight;
    box.scrollLeft = box.scrollWidth;
  }
}
function changeCards(next) {
  if (table) {
    editPlayer(next);
    return;
  }
  ids = next;
  // Keep explicit choices if their targets are still available.
  for (const [id, v] of Object.entries(locked)) {
    if (
      !ids.includes(id) ||
      (v && [ISLAND, DOPPELGANGER, BOOK_OF_CHANGES].includes(id) && !ids.includes(v[0]))
    )
      delete locked[id];
  }
  if (!ids.length) {
    stop();
    if (newAutoId && recordId === newAutoId) {
      try {
        localStorage.setItem(
          'realmtally-v1',
          JSON.stringify(records().filter((t) => t.id !== recordId)),
        );
      } catch {}
      recordId = null;
      newAutoId = null;
    }
    result = null;
    if (!modal.open) home();
    else main.innerHTML = '';
    return;
  }
  autosave = true;
  recalc();
}
modal.addEventListener('close', () => {
  if (!modal.open && modal.classList.contains('picker') && !ids.length && !main.innerHTML) home();
});

function uprightPreview(canvas, turns) {
  const out = document.createElement('canvas');
  out.width = turns % 2 ? canvas.height : canvas.width;
  out.height = turns % 2 ? canvas.width : canvas.height;
  const ctx = out.getContext('2d');
  ctx.translate(out.width / 2, out.height / 2);
  ctx.rotate((turns * Math.PI) / 2);
  ctx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
  return out.toDataURL('image/jpeg', 0.84);
}
async function scan(file, demo = false) {
  stop();
  reset();
  modal.close();
  const token = turn;
  sample = demo;
  main.className = 'work';
  window.scrollTo(0, 0);
  main.innerHTML = `<section class="panel"><h2>${demo ? 'Scanning sample' : 'Scanning your hand'}</h2><p id="message" role="status">Preparing image</p><progress max="100" value="2"></progress><div id="canvas"></div>${btn('home', 'Cancel', '', 'manual')}</section>`;
  try {
    let canvas;
    if (demo) canvas = example(demo === 'table');
    else {
      const im = new Image(),
        url = URL.createObjectURL(file);
      try {
        im.src = url;
        await im.decode();
      } finally {
        URL.revokeObjectURL(url);
      }
      if (turn !== token) return;
      const scale = Math.min(1, 2600 / Math.max(im.naturalWidth, im.naturalHeight));
      canvas = document.createElement('canvas');
      canvas.width = Math.round(im.naturalWidth * scale);
      canvas.height = Math.round(im.naturalHeight * scale);
      canvas.getContext('2d').drawImage(im, 0, 0, canvas.width, canvas.height);
    }
    photo = canvas.toDataURL('image/jpeg', 0.84);
    $('#canvas').innerHTML = `<img class="photo" src="${photo}" alt="Hand being scanned">`;
    const im = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    reader = new Worker('reader.js?v=5');
    reader.onerror = (e) => {
      if (token === turn)
        failed('The reader couldn’t start. Reload the app or enter the cards manually.');
    };
    reader.onmessage = ({ data }) => {
      if (token !== turn) return;
      if (data.error) {
        console.error(data.error);
        failed('Couldn’t load the reader. Check your connection and try again.');
        return;
      }
      if (data.result) {
        reader.terminate();
        reader = null;
        matches = data.result;
        if (!matches.length) {
          failed(
            'No titles recognized. Try a closer photo with all titles facing the same way and less glare.',
          );
          return;
        }
        if (data.turns) photo = uprightPreview(canvas, data.turns);
        scanSize = [data.w, data.h];
        const groups = groupCards(matches, ...scanSize);
        if (groups.length > 1) startTable(groups);
        else {
          ids = matches.map((m) => m.id);
          recalc();
        }
        return;
      }
      $('progress').value = data.pct;
      $('#message').textContent = data.msg + '…';
    };
    reader.postMessage(im, [im.data.buffer]);
  } catch (e) {
    console.error(e);
    if (token === turn)
      failed('This image couldn’t be read. Try a JPEG or PNG, or enter the cards manually.');
  }
}
function failed(text) {
  stop();
  // Starting manual entry after a failed demo should create a real hand.
  if (sample) {
    sample = false;
    photo = '';
  }
  main.innerHTML = `<section class="panel"><h2>Try another scan</h2><p>${text}</p>${photo ? `<img class="photo" style="margin:20px auto" src="${photo}" alt="Unrecognized hand">` : ''}<div class="pair" style="margin-top:20px">${btn('take', 'Take photo', 'camera', 'btn primary')}${btn('upload', 'Upload photo', 'upload')}</div>${btn('manual', 'Enter cards manually', 'cards', 'manual')}</section>`;
}
function recalc() {
  stop();
  if (!ids.length) {
    home();
    return;
  }
  result = null;
  main.className = 'work';
  if (ids.length > 8) {
    main.innerHTML = `<section class="panel"><h2>Found ${ids.length} cards</h2><p>Choose the cards in just one hand.</p>${btn('manual', 'Edit cards', 'cards', 'manual')}</section>`;
    if (!modal.open) picker();
    return;
  }
  if (!ids.some((id) => abilities.includes(id))) {
    finishScore(bestHand(ids));
    return;
  }
  main.innerHTML =
    '<section class="panel"><h2>Scoring your hand</h2><p role="status">Checking card combinations…</p></section>';
  if (autosave) storeHand();
  const token = turn;
  solver = new Worker('solver.js');
  solver.onerror = () => {
    if (turn !== token) return;
    solver?.terminate();
    solver = null;
    finishScore(bestHand(ids, locked));
  };
  solver.onmessage = ({ data }) => {
    if (turn !== token) return;
    solver.terminate();
    solver = null;
    finishScore(data);
  };
  solver.postMessage({ ids, locked });
}
function finishScore(data) {
  if (!data) {
    delete locked[ISLAND];
    notice('Island needs a Flame or Flood. Its choice was reset.');
    recalc();
    return;
  }
  result = data;
  if (autosave) storeHand();
  liveScore();
  showScore();
}
const describe = (id, v) =>
  !v ? 'Unused' : (id === ISLAND ? 'Clear ' : '') + base[v[0]].name + (v[1] ? ' as ' + cap(v[1]) : '');
const needsReview = (m) => m.conflict || m.sim < 1 || m.confidence < 0.78;
function numberNote(m) {
  if (m?.number == null) return '';
  return m.conflict
    ? 'Read ' + m.number + ' · expected ' + base[m.id].strength
    : 'Strength ' + m.number + ' matches';
}
function showScore() {
  const { rows, total, actions } = result;
  const sum = (k) => rows.reduce((n, c) => n + (c.blank ? 0 : c[k]), 0);
  const weak = matches.filter((m) => ids.includes(m.id) && needsReview(m));
  const special = Object.keys(actions);
  const label = sample ? 'Sample hand' : photo ? 'Scanned hand' : 'Your hand';
  const invalid = !legal(ids);
  main.innerHTML = `<section class="panel result">
 <div class="between">${btn('new', 'New hand', 'plus', 'chip')}${btn('manual', 'Edit cards', 'edit', 'chip')}</div>
 ${photo ? `<button class="thumb" data-go="zoom" aria-label="Enlarge photo"><img class="photo" alt="Your cards" src="${photo}"></button>` : ''}
 ${photo && matches.filter((m) => ids.includes(m.id)).length > 1 ? '<div class="mid">' + btn('split', 'Split hands', 'cards', 'chip') + '</div>' : ''}
 <div class="summary"><div><h2>${label}</h2><small>${ids.length} ${ids.length === 1 ? 'card' : 'cards'}${invalid ? ' · Partial score' : photo ? ' · Check the names below' : ''}</small></div><div class="total" aria-live="polite">${total} <span>pts</span></div></div>
 ${invalid ? `<div class="warn">${ids.length < 7 ? 'A full hand has seven cards.' : 'An eighth card requires Necromancer and an eligible Army, Leader, Wizard or Beast.'} <button data-go="manual">Edit cards</button></div>` : ''}
 ${weak.length ? `<div class="warn">Check the reading of ${weak.map((m) => `<button data-go="replace/${m.id}">${base[m.id].name}</button>${m.conflict ? ' (' + numberNote(m) + ')' : ''}`).join(', ')}.</div>` : ''}
 ${saveFailed ? '<div class="warn">Couldn’t save to history. Your edits are still in this tab.</div>' : ''}
 <div class="totals"><div><small>Active base</small><b>${sum('base')}</b></div><div><small>Bonuses</small><b class="plus">+${sum('bonus')}</b></div><div><small>Penalties</small><b class="minus">${sum('penalty')}</b></div><div><small>Blanked</small><b>${rows.filter((c) => c.blank).length}</b></div></div>
 ${special.length ? `<div class="magic"><small>${special.some((id) => id in locked) ? 'Custom choices' : 'Best scoring choices'} · Tap to change</small>${special.map((id) => `<button data-go="ability/${id}">${base[id].name}<span>${describe(id, actions[id])} ${icon('edit', 14)}</span></button>`).join('')}</div>` : ''}
 ${rows.map((c) => `<div class="scoreline"><button data-go="replace/${c.id}" aria-label="Replace ${base[c.id].name}">${badge(base[c.id])}<span class="card-info ${c.blank ? 'muted' : ''}">${base[c.id].name}<small>${cap(c.suit)} · ${c.blank ? 'Blanked' : c.base + ' base' + (c.bonus ? ' <span class="plus"> +' + c.bonus + '</span>' : '') + (c.penalty ? ' <span class="minus"> ' + c.penalty + '</span>' : '')}</small>${c.reason ? `<small>${c.reason}</small>` : ''}</span></button><span class="points ${c.blank ? 'muted' : c.score < 0 ? 'minus' : ''}">${c.score}</span>${ib('remove/' + c.id, 'Remove ' + base[c.id].name, 'x')}</div>`).join('')}
 <div class="pair">${btn('manual', 'Edit cards', 'cards')}${btn('save', recordId ? 'Name hand' : 'Save hand', recordId ? 'edit' : 'save', 'btn primary')}</div></section>`;
  if (!modal.open) window.scrollTo(0, 0);
}
function ability(id) {
  const isBook = id === BOOK_OF_CHANGES;
  const eligible =
    id === ISLAND
      ? result.rows
          .filter((c) => c.id !== ISLAND && (['flood', 'flame'].includes(c.suit) || c.id === PHOENIX))
          .map((c) => c.id)
      : [...new Set(choices(id, ids).map((a) => a[0]))];
  const value = locked[id] === null ? 'off' : locked[id]?.[0] || 'auto';
  popup(
    base[id].name,
    `<p>Automatic choice tries every relevant combination for the highest total.</p><label>${isBook ? 'Card to change' : id === ISLAND ? 'Card to clear' : 'Card to copy'}<select id="target"><option value="auto">Automatic</option><option value="off">Leave unused</option>${eligible.map((k) => `<option value="${k}">${base[k].name} · ${cap(base[k].suit)}</option>`).join('')}</select></label>${isBook ? `<label id="suitLabel">New suit<select id="suit">${suits.map((s) => `<option value="${s}">${cap(s)}</option>`).join('')}</select></label>` : ''}<div class="end">${btn('lock/' + id, 'Apply choice', 'check', 'btn primary full')}</div>`,
  );
  $('#target').value = value;
  if (isBook) {
    $('#suit').value = locked[id]?.[1] || result.actions[id]?.[1] || 'wizard';
    $('#target').onchange = () =>
      ($('#suitLabel').style.display = base[$('#target').value] ? 'block' : 'none');
    $('#target').onchange();
  }
}
function lock(id) {
  const target = $('#target').value;
  if (target === 'auto') delete locked[id];
  else
    locked[id] =
      target === 'off' ? null : id === BOOK_OF_CHANGES ? [target, $('#suit').value] : [target];
  if (table) {
    table.players[table.edit].score = null;
    modal.close();
    scoreTable();
    return;
  }
  modal.close();
  if (recordId) autosave = true;
  recalc();
}
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
// A hand gets one history entry. Persist IDs immediately, even when a
// special ability still needs to finish scoring in a worker.
function storeHand(name) {
  const list = records(),
    old = list.find((r) => r.id === recordId);
  const r = {
    ids,
    locked,
    total: result?.total ?? null,
    name: name ?? old?.name ?? '',
    date: Date.now(),
    id: recordId || uid(),
  };
  try {
    localStorage.setItem('realmtally-v1', JSON.stringify([r, ...list.filter((t) => t.id !== r.id)]));
    if (!recordId && name === undefined) newAutoId = r.id;
    if (name !== undefined) newAutoId = null;
    recordId = r.id;
    saveFailed = false;
    return true;
  } catch {
    saveFailed = true;
    return false;
  }
}
function save() {
  const val = records().find((r) => r.id === recordId)?.name || '';
  popup(
    recordId ? 'Name hand' : 'Save hand',
    `<form id="saveForm"><label>Player name (optional)<input id="player" maxlength="48" value="${esc(val)}" placeholder="Player name"></label><p>${result.total} points · ${ids.length} ${ids.length === 1 ? 'card' : 'cards'} · ${legal(ids) ? 'Full hand' : 'Partial hand'}</p><button class="btn primary full">${recordId ? 'Save name' : 'Save to history'}</button></form>`,
    'naming',
  );
  fitEditor();
  $('#saveForm').onsubmit = (e) => {
    e.preventDefault();
    if (storeHand($('#player').value.trim())) {
      autosave = true;
      modal.close();
      showScore();
      notice('Saved to history');
    } else $('#saveForm p').textContent = 'This browser does not allow local saving.';
  };
}
function historyView() {
  const list = records();
  popup(
    'History',
    list.length
      ? `<p style="margin-bottom:15px">Hands saved on this device</p>` +
          list
            .map((r) =>
              r.players
                ? tableLog(r)
                : `<div class="log"><button data-go="open/${r.id}"><b>${r.total ?? '…'}</b><span>${esc(r.name || 'Unnamed hand')}<small>${new Date(r.date).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}${legal(r.ids) ? '' : ' · Partial'}</small><small>${names(r.ids)}</small></span></button>${ib('delete/' + r.id, 'Delete hand', 'trash')}</div>`,
            )
            .join('')
      : '<p class="empty">No saved hands yet. Manual edits save automatically. For an unedited scan, choose Save hand.</p>',
  );
}
function newHand(next) {
  if (result && !recordId && !sample) {
    popup(
      'Start a new hand?',
      `<p>Starting over will clear the current unsaved score.</p><div class="pair" style="margin-top:22px">${btn('close', 'Keep hand')}${btn('discard/' + next, 'Start over', '', 'btn primary')}</div>`,
    );
    return;
  }
  go(next);
}
function go(action) {
  const [key, id, extra] = action.split('/');
  switch (key) {
    case 'home':
    case 'new':
      newHand('start');
      break;
    case 'start':
      home();
      break;
    case 'discard':
      go(id === 'start' ? id : 'openSaved/' + id);
      break;
    case 'help':
      help();
      break;
    case 'history':
      historyView();
      break;
    case 'close':
      modal.close();
      break;
    case 'take':
      $('#camera').click();
      break;
    case 'upload':
      $('#library').click();
      break;
    case 'demoTable':
      scan(null, 'table');
      break;
    case 'sample':
      scan(null, true);
      break;
    case 'manual':
      picker();
      break;
    case 'pick':
      choose(id);
      break;
    case 'replace':
      picker(id);
      break;
    case 'remove':
      changeCards(ids.filter((k) => k !== id));
      break;
    case 'zoom':
      popup('Hand photo', `<img src="${photo}" style="width:100%" alt="Enlarged image">`);
      break;
    case 'ability':
      ability(id);
      break;
    case 'lock':
      lock(id);
      break;
    case 'save':
      save();
      break;
    case 'open':
      if (result && !recordId && !sample) {
        newHand(id);
        break;
      }
    case 'openSaved': {
      const r = records().find((t) => t.id === id);
      if (!r) break;
      modal.close();
      stop();
      reset();
      if (r.players) {
        loadTable(r);
        break;
      }
      ids = r.ids;
      locked = r.locked;
      recordId = id;
      autosave = r.total == null;
      recalc();
      break;
    }
    case 'delete':
      popup(
        'Delete saved hand?',
        `<p>This removes it from this device.</p><div class="pair" style="margin-top:22px">${btn('history', 'Cancel')}${btn('confirmDelete/' + id, 'Delete', 'trash', 'btn primary')}</div>`,
      );
      break;
    case 'confirmDelete':
      localStorage.setItem('realmtally-v1', JSON.stringify(records().filter((t) => t.id !== id)));
      if (table?.key === id) {
        table.key = null;
        drawTable();
      }
      if (recordId === id) {
        recordId = null;
        autosave = false;
        if (result) showScore();
      }
      historyView();
      break;
    default:
      tableAction(key, id, extra);
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-go]');
  if (b) go(b.dataset.go);
});
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    const b = modal.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      modal.close();
  }
});
for (const input of [$('#library'), $('#camera')])
  input.onchange = () => {
    const f = input.files[0];
    input.value = '';
    if (f) scan(f);
  };
document.ondragover = (e) => {
  e.preventDefault();
  document.body.classList.add('drag');
};
document.ondragleave = () => document.body.classList.remove('drag');
document.ondrop = (e) => {
  e.preventDefault();
  document.body.classList.remove('drag');
  if (!modal.open && !result && !table && e.dataTransfer.files.length) scan(e.dataTransfer.files[0]);
};
document.onpaste = (e) => {
  if (!modal.open && !result && !table && e.clipboardData.files.length) scan(e.clipboardData.files[0]);
};
home();
