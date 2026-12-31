// A table shares one photo and one history entry. Scoring is strictly
// per player, and the grouping step never looks at a hand's point value.
const seats = ['#f9cd80', '#80dfd6', '#c3afff', '#ff9c99', '#a9e087', '#89c9ff', '#ffa9d5'];
const player = (cards = []) => ({ cards, name: '', locks: {}, score: null });
const playerName = (i) => table.players[i].name || 'Player ' + (i + 1);
const owner = (id) => table.players.findIndex((p) => p.cards.includes(id));
const mark = (i) =>
  `<span class="seat" style="--seat:${seats[i] || '#ccd1db'}">${i < 0 ? '–' : i + 1}</span>`;
function startTable(groups) {
  const players = groups.map((g) => player(g.slice(0, 8)));
  table = { players, aside: groups.flatMap((g) => g.slice(8)), edit: -1, key: null, failed: false };
  ids = [];
  locked = {};
  recordId = null;
  result = null;
  window.scrollTo(0, 0);
  scoreTable();
}
function saveTable() {
  if (sample && !table.key) return;
  const key = table.key || uid();
  const entry = {
    id: key,
    date: Date.now(),
    players: table.players.map((p) => ({
      name: p.name,
      cards: p.cards,
      locks: p.locks,
      total: p.score?.total ?? null,
    })),
    aside: table.aside,
  };
  try {
    localStorage.setItem(
      'realmtally-v1',
      JSON.stringify([entry, ...records().filter((r) => r.id !== key)]),
    );
    table.key = key;
    table.failed = false;
  } catch {
    table.failed = true;
  }
}
function loadTable(entry) {
  table = {
    players: entry.players.map((p) => ({ ...player(p.cards), name: p.name, locks: p.locks })),
    aside: entry.aside || [],
    edit: -1,
    key: entry.id,
  };
  window.scrollTo(0, 0);
  scoreTable(false);
}
function tableLog(r) {
  return `<div class="log"><button data-go="open/${r.id}">${icon('cards', 26)}<span>${r.players.length} players · ${new Date(r.date).toLocaleDateString()}<small>${r.players.map((p, i) => esc(p.name || 'Player ' + (i + 1)) + ' ' + (p.total ?? '…')).join(' · ')}</small></span></button>${ib('delete/' + r.id, 'Delete table', 'trash')}</div>`;
}
function scoreTable(write = true) {
  stop();
  const token = turn;
  const jobs = [];
  table.players.forEach((p, i) => {
    if (p.score || !p.cards.length) return;
    if (p.cards.some((id) => abilities.includes(id))) jobs.push({ i, ids: p.cards, locked: p.locks });
    else p.score = bestHand(p.cards);
  });
  if (write) saveTable();
  drawTable();
  if (!jobs.length) return;
  solver = new Worker('table-worker.js');
  function complete(results) {
    if (turn !== token || !table) return;
    solver.terminate();
    solver = null;
    for (const { i, score, reset } of results) {
      const p = table.players[i];
      p.score = score;
      if (reset) delete p.locks[ISLAND];
    }
    if (write) saveTable();
    drawTable();
  }
  solver.onmessage = (e) => complete(e.data);
  solver.onerror = () =>
    complete(
      jobs.map(({ i, ids, locked }) => {
        let score = bestHand(ids, locked);
        return { i, score: score || bestHand(ids, { ...locked, [ISLAND]: null }), reset: !score };
      }),
    );
  solver.postMessage(jobs);
}
function tableImage() {
  return `<div class="map" style="--photo-aspect:${scanSize[0] / scanSize[1]}"><img src="${photo}" alt="Hands with player numbers beside detected card titles">${matches
    .map((m) => {
      const i = owner(m.id);
      // Put the number just inside the card, leaving the title legible.
      const dx = [0, -1, 0, 1][m.facing],
        dy = [1, 0, -1, 0][m.facing];
      return `<button class="pin" style="left:clamp(14px,calc(${100 * m.x}% + ${dx * 23}px),100% - 14px);top:clamp(14px,calc(${100 * m.y}% + ${dy * 23}px),100% - 14px)" data-go="move/${m.id}" aria-label="${base[m.id].name}, ${i < 0 ? 'unassigned' : esc(playerName(i))}" title="${base[m.id].name}">${mark(i)}</button>`;
    })
    .join('')}</div>`;
}
function cardChip(id) {
  const m = matches.find((b) => b.id === id);
  return `<button class="member" data-go="move/${id}">${base[id].name}${m && needsReview(m) ? ' <b>?</b>' : ''}</button>`;
}
function breakdown(p, i) {
  const r = p.score;
  if (!r) return '';
  const magic = Object.entries(r.actions)
    .map(
      ([id, value]) =>
        `<button class="tableChoice" data-go="choice/${i}/${id}">${base[id].name} · ${describe(id, value)} ${icon('edit', 15)}</button>`,
    )
    .join('');
  return `<details data-seat="${i}"><summary>Score breakdown</summary>${magic}${r.rows.map((c) => `<div class="component"><span>${base[c.id].name}<small>${cap(c.suit)} · ${c.blank ? 'Blanked' : c.base + ' base' + (c.bonus ? ' +' + c.bonus : '') + (c.penalty ? ' ' + c.penalty : '')}${c.reason ? ' · ' + c.reason : ''}</small></span><b>${c.score}</b></div>`).join('')}</details>`;
}
function playerPanel(p, i) {
  const count = p.cards.length;
  return `<section class="player" style="--seat:${seats[i]}">
 <div class="between"><button class="rename" data-go="rename/${i}" aria-label="Rename ${esc(playerName(i))}">${mark(i)}<span>${esc(playerName(i))}</span>${icon('edit', 15)}</button>
 <strong>${p.score?.total ?? (count ? '…' : 0)} <small>pts</small></strong></div>
 <div class="between"><small class="${legal(p.cards) ? '' : 'partial'}">${count} card${count === 1 ? '' : 's'}${legal(p.cards) ? '' : count === 8 ? ' · Check extra card' : ' · Partial score'}</small>
 <div class="row">${!count && table.players.length > 1 ? btn('drop/' + i, 'Remove', '', 'chip') : ''}${btn('editSeat/' + i, 'Edit cards', '', 'chip')}</div></div>
 <div class="members">${p.cards.map(cardChip).join('')}</div>${breakdown(p, i)}</section>`;
}
function drawTable() {
  const open = [...main.querySelectorAll('details[open]')].map((d) => d.dataset.seat);
  const n = table.players.length,
    count = table.players.reduce((a, p) => a + p.cards.length, 0);
  const weak = matches.some((m) => owner(m.id) >= 0 && needsReview(m));
  main.className = 'work tablework';
  main.innerHTML = `<section class="panel board">
 <div class="between"><h2>${sample ? 'Sample table' : 'Table scores'}</h2>${btn('home', 'New scan', 'plus', 'chip')}</div>
 <div class="between tableMeta"><span>${n} player${n === 1 ? '' : 's'} · ${count} cards</span><small>${table.failed ? 'Saving unavailable' : table.key ? 'Saved to history' : 'Practice'}</small></div>
 ${photo ? tableImage() : ''}
 <div class="between instructions"><p>Tap a card${photo ? ' or number' : ''} to move it.${weak ? ' Tap a ? card to check its reading.' : ''}</p>${photo ? btn('bigMap', 'Enlarge', '', 'chip') : ''}</div>
 ${table.aside.length ? `<section class="unused"><b>Unassigned · excluded from scores</b><div class="members">${table.aside.map(cardChip).join('')}</div></section>` : ''}
 <div class="people">${table.players.map(playerPanel).join('')}</div>
 <div class="between tableEnd">${n < 7 ? btn('addSeat', 'Add player', 'plus', 'chip') : ''}${sample && !table.key ? btn('keepTable', 'Save table', 'save', 'chip') : ''}${btn('home', 'New scan', '', 'chip')}</div>
 </section>`;
  for (const d of main.querySelectorAll('details')) d.open = open.includes(d.dataset.seat);
  if (table.edit >= 0) {
    const p = table.players[table.edit];
    result = p.score;
    liveScore();
    if (modal.open && modal.classList.contains('picker'))
      $('#count').textContent = table.failed
        ? 'Kept in this tab only'
        : table.key
          ? 'Saved to history'
          : 'Sample hand';
  }
}
function tidyLocks(p) {
  for (const [k, v] of Object.entries(p.locks)) {
    if (
      !p.cards.includes(k) ||
      (v && [DOPPELGANGER, BOOK_OF_CHANGES, ISLAND].includes(k) && !p.cards.includes(v[0]))
    )
      delete p.locks[k];
  }
}
function editPlayer(next) {
  const p = table.players[table.edit];
  for (const k of p.cards)
    if (!next.includes(k) && matches.some((m) => m.id === k) && !table.aside.includes(k))
      table.aside.push(k);
  table.aside = table.aside.filter((k) => !next.includes(k));
  ids = p.cards = next;
  tidyLocks(p);
  p.score = null;
  scoreTable();
}
function moveDialog(id) {
  const i = owner(id);
  const match = matches.find((m) => m.id === id);
  const note = numberNote(match);
  popup(
    base[id].name,
    `${note ? '<p class="' + (match.conflict ? 'warn' : '') + '">' + note + (match.conflict ? '. Check the title with Edit cards.' : '') + '</p>' : ''}<p>${i === -1 ? 'Unassigned' : esc(playerName(i))} · Move to</p>${table.players.map((p, j) => (i === j ? '' : `<button class="destination" data-go="assign/${id}/${j}" ${p.cards.length >= 8 ? 'disabled' : ''}>${mark(j)}${esc(playerName(j))}<small>${p.cards.length} cards</small></button>`)).join('')}
 ${table.players.length < 7 ? btn('assign/' + id + '/new', 'New player', 'plus', 'destination') : ''}
 ${i >= 0 ? btn('assign/' + id + '/-1', 'Leave unassigned', 'x', 'destination') : ''}
 ${btn('close', 'Cancel', '', 'manual full')}`,
  );
}
function assign(id, dest) {
  const from = owner(id);
  if (dest === 'new') {
    table.players.push(player());
    dest = table.players.length - 1;
  }
  const j = Number(dest);
  if (j === from || (j >= 0 && table.players[j].cards.length >= 8)) return;
  if (from < 0) table.aside = table.aside.filter((k) => k !== id);
  else {
    const p = table.players[from];
    p.cards = p.cards.filter((k) => k !== id);
    tidyLocks(p);
    p.score = null;
  }
  if (j < 0) table.aside.push(id);
  else {
    table.players[j].cards.push(id);
    table.players[j].score = null;
  }
  modal.close();
  scoreTable();
}
function tableAction(key, a, b) {
  const i = Number(a),
    p = table?.players[i];
  switch (key) {
    case 'split':
      startTable(
        groupCards(
          matches.filter((m) => ids.includes(m.id)),
          ...scanSize,
          2,
        ).map((g, j) => (j ? g : [...g, ...ids.filter((k) => !matches.some((m) => m.id === k))])),
      );
      break;
    case 'keepTable':
      table.key = uid();
      saveTable();
      drawTable();
      break;
    case 'bigMap':
      popup('Tap a number to move a card', tableImage(), 'bigMap');
      break;
    case 'move':
      moveDialog(a);
      break;
    case 'assign':
      assign(a, b);
      break;
    case 'addSeat':
      table.players.push(player());
      saveTable();
      drawTable();
      tableAction('editSeat', table.players.length - 1);
      break;
    case 'drop':
      if (!p.cards.length && table.players.length > 1) {
        table.players.splice(i, 1);
        scoreTable();
      }
      break;
    case 'editSeat':
    case 'choice':
      table.edit = i;
      ids = p.cards;
      result = p.score;
      locked = p.locks;
      if (key === 'editSeat') {
        picker();
        $('#dialogTitle').textContent = playerName(i);
        drawTable();
      } else ability(b);
      break;
    case 'rename':
      popup(
        'Player name',
        `<form id="seatForm"><label>Name<input id="seatName" maxlength="32" value="${esc(p.name)}" placeholder="Player ${i + 1}"></label><button class="btn primary full">Save name</button></form>`,
        'naming',
      );
      fitEditor();
      $('#seatForm').onsubmit = (e) => {
        e.preventDefault();
        p.name = $('#seatName').value.trim();
        modal.close();
        saveTable();
        drawTable();
      };
      break;
  }
}
modal.addEventListener('close', () => {
  if (!modal.open && table && table.edit >= 0) {
    table.edit = -1;
    ids = [];
    result = null;
    locked = {};
  }
});
