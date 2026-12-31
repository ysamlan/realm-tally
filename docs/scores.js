const cursedHoardSuits = false;
const pack = Object.values(base).filter((c) => c.id !== PHOENIX_PROMO),
  suits = deck.suits();
const abilities = ACTION_ORDER.filter((i) => base[i]);
function choices(id, ids) {
  const other = ids.filter((k) => k !== id);
  if (id === BOOK_OF_CHANGES) return other.flatMap((k) => suits.map((s) => [k, s]));
  if (id === MIRAGE || id === SHAPESHIFTER)
    return pack.filter((c) => base[id].relatedSuits.includes(c.suit)).map((c) => [c.id]);
  return other.map((k) => [k]);
}
function bestHand(ids, locked = {}) {
  const h = new Hand();
  for (const id of ids) h.cardsInHand[id] = new CardInHand(base[id]);
  let top = -Infinity,
    actions = {},
    win = {},
    fewest = Infinity;
  const specials = abilities.filter((id) => ids.includes(id));
  const relevant = new Set([
    'Rainstorm',
    ...ids.flatMap((i) => [base[i].name, ...base[i].relatedCards]),
  ]);
  const variants = specials.map((id) => {
    if (id in locked) return [locked[id]];
    let options = choices(id, ids);
    // Unreferenced, absent names of a given suit have the same effect.
    if (id === MIRAGE || id === SHAPESHIFTER) {
      const seen = new Set();
      options = options.filter(([k]) => {
        const c = base[k];
        if (relevant.has(c.name)) return true;
        if (seen.has(c.suit)) return false;
        seen.add(c.suit);
        return true;
      });
    }
    return [null, ...options];
  });
  function check(n, count) {
    if (n === specials.length) {
      for (const id of specials) h.cardsInHand[id].actionData = actions[id] || undefined;
      const score = h.score();
      if (score > top || (score === top && count < fewest)) {
        top = score;
        win = { ...actions };
        fewest = count;
      }
      return;
    }
    const id = specials[n];
    for (const value of variants[n]) {
      if (id === ISLAND && value) {
        const k = value[0],
          book = actions[BOOK_OF_CHANGES];
        const suit =
          book?.[0] === k
            ? book[1]
            : base[actions[k]?.[0] && base[k].suit === 'wild' ? actions[k][0] : k].suit;
        if (k !== PHOENIX && suit !== 'flood' && suit !== 'flame') continue;
      }
      actions[id] = value;
      check(n + 1, count + Number(!!value));
    }
  }
  check(0, 0);
  if (top === -Infinity) return null;
  for (const id of specials) h.cardsInHand[id].actionData = win[id] || undefined;
  h.score();
  const rows = h.cards().map((c) => {
    const by = h
      .cards()
      .filter((t) => t !== c && !t.penaltyCleared && t.blanks?.(c, h))
      .sort((a, b) => a.blanked - b.blanked)[0];
    const cleared = h
      .cards()
      .filter((t) => t.clearsPenalty?.(c))
      .map((t) => t.card.name)
      .join(', ');
    const missing =
      c.name === 'Smoke'
        ? 'Needs a Flame'
        : c.name === 'Warship'
          ? 'Needs a Flood'
          : c.name === 'War Dirigible'
            ? 'Needs an Army and no Weather'
            : c.id === PHOENIX
              ? 'Flood present'
              : 'Blanking chain';
    const reason = c.blanked
      ? by
        ? 'Blanked by ' + by.card.name
        : missing
      : c.penalty && cleared
        ? 'Penalty cleared by ' + cleared
        : '';
    return {
      id: c.id,
      suit: c.suit,
      name: c.name,
      base: c.strength,
      bonus: c.bonusPoints,
      penalty: c.penaltyPoints,
      blank: c.blanked,
      score: c.points(),
      reason,
    };
  });
  return { rows, total: top, actions: win };
}
