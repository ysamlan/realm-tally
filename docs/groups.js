// Spatial grouping uses title coordinates, never the points a hand would earn.
// All distances are in units of the median distance to a neighboring card.
function groupCards(hits, w, h, requested = 0) {
  if (!hits.length) return [];
  const median = (a) => a.sort((a, b) => a - b)[Math.floor(a.length / 2)];
  const pts = hits.map(({ x, y, id, facing = 0, angle = 0 }, i) => ({
    x: x * w,
    y: y * h,
    id,
    facing,
    angle,
    i,
  }));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const scale =
    pts.length < 2
      ? 1
      : Math.max(
          1,
          median(pts.map((p) => Math.min(...pts.filter((q) => q !== p).map((q) => dist(p, q))))),
        );
  for (const p of pts) {
    p.x /= scale;
    p.y /= scale;
  }
  const key = (ps) =>
    ps
      .map((p) => p.i)
      .sort((a, b) => a - b)
      .join(',');
  const costCache = new Map(),
    splitCache = new Map();
  function cost(ps) {
    const k = key(ps);
    if (costCache.has(k)) return costCache.get(k);
    const n = ps.length,
      dirs = [0, 0, 0, 0];
    for (const p of ps) dirs[p.facing]++;
    const maxSize = ps.some((p) => p.id === 'FR28') ? 8 : 7;
    // Long links in a minimum spanning tree suggest gaps between players.
    const edges = ps.map(() => Infinity);
    edges[0] = 0;
    let links = 0,
      longest = 0;
    for (let i = 0; i < n; i++) {
      let next = -1;
      for (let j = 0; j < n; j++) if (edges[j] >= 0 && (next < 0 || edges[j] < edges[next])) next = j;
      longest = Math.max(longest, edges[next]);
      links += Math.min(20, edges[next] ** 2);
      edges[next] = -1;
      for (let j = 0; j < n; j++)
        if (edges[j] >= 0) edges[j] = Math.min(edges[j], dist(ps[next], ps[j]));
    }
    // A long straight row often belongs to one player even when the next row
    // is almost touching it. Perpendicular residual tolerates a tilted phone.
    const mean = (axis) => ps.reduce((s, p) => s + p[axis], 0) / n;
    const x = mean('x'),
      y = mean('y');
    let xx = 0,
      yy = 0,
      xy = 0;
    for (const p of ps) {
      xx += (p.x - x) ** 2;
      yy += (p.y - y) ** 2;
      xy += (p.x - x) * (p.y - y);
    }
    const rms = Math.sqrt(Math.max(0, (xx + yy - Math.hypot(xx - yy, 2 * xy)) / (2 * n)));
    const line = n >= 4 ? Math.max(0, 1 - rms / 0.38) * Math.min(n, 7) * 0.68 : 0;
    const score =
      links +
      Math.min(18, 8 * Math.max(0, longest - 1.36) ** 2) -
      line * Math.max(0, 1 - 1.7 * Math.max(0, longest - 1.38)) +
      6 * (n - Math.max(...dirs)) +
      2.1 * Math.max(0, 7 - n) ** 1.45 +
      7 * Math.max(0, n - maxSize) ** 2 +
      4;
    costCache.set(k, score);
    return score;
  }
  // Try separations along the table axes, text direction and diagonals.
  // Beam search keeps competing partitions for later splits.
  // Large groups will split again. During search, favor groups that can
  // split into whole hands. The final comparison uses unadjusted costs.
  function adjustment(g) {
    if (g.length <= 8) return 0;
    const maxSize = g.some((p) => p.id === 'FR28') ? 8 : 7;
    return 3 * (g.length - 7 * Math.round(g.length / 7)) ** 2 - 7 * (g.length - maxSize) ** 2;
  }
  function splits(ps) {
    const k = key(ps);
    if (splitCache.has(k)) return splitCache.get(k);
    const seen = new Set(),
      cuts = [];
    function cut(a, b) {
      const id = key(a.some((p) => p === ps[0]) ? a : b);
      if (seen.has(id)) return;
      seen.add(id);
      cuts.push({ pair: [a, b], delta: cost(a) + cost(b) - cost(ps) });
    }
    const skew = median(ps.map((p) => p.angle));
    for (const angle of [
      0,
      Math.PI / 2,
      skew,
      skew + Math.PI / 2,
      Math.PI / 4,
      -Math.PI / 4,
      Math.PI / 8,
      -Math.PI / 8,
      (3 * Math.PI) / 8,
      (-3 * Math.PI) / 8,
    ]) {
      const u = (p) => p.x * Math.cos(angle) + p.y * Math.sin(angle);
      const sorted = ps.slice().sort((a, b) => u(a) - u(b));
      for (let i = 1; i < ps.length; i++) {
        if (u(sorted[i]) - u(sorted[i - 1]) < 0.025) continue;
        cut(sorted.slice(0, i), sorted.slice(i));
      }
    }
    for (const d of new Set(ps.map((p) => p.facing))) {
      const part = ps.filter((p) => p.facing === d);
      if (part.length < ps.length)
        cut(
          part,
          ps.filter((p) => p.facing !== d),
        );
    }
    if (!cuts.length && ps.length > 1) cut(ps.slice(0, 1), ps.slice(1));
    const potential = (g) => cost(g) + adjustment(g);
    for (const c of cuts) c.rank = potential(c.pair[0]) + potential(c.pair[1]);
    const best = cuts.sort((a, b) => a.rank - b.rank).slice(0, 16);
    splitCache.set(k, best);
    return best;
  }
  const n = pts.length;
  const max = requested ? Math.min(n, requested) : Math.min(7, Math.max(2, Math.ceil(n / 5)));
  let beam = [{ groups: [pts], value: cost(pts) }],
    answer = beam[0];
  const multiFacing = new Set(pts.map((p) => p.facing)).size > 1;
  if (!requested && n <= 8 && !multiFacing) return [hits.map((b) => b.id)];
  for (let count = 2; count <= max; count++) {
    const next = [],
      seen = new Set();
    for (const state of beam)
      for (const g of state.groups) {
        if (g.length < 2) continue;
        for (const { pair, delta } of splits(g)) {
          const groups = state.groups.filter((a) => a !== g).concat(pair);
          const id = groups.map(key).sort().join(';');
          if (seen.has(id)) continue;
          seen.add(id);
          const value = state.value + delta;
          const rank = value + groups.reduce((s, g) => s + adjustment(g), 0);
          next.push({ groups, value, rank });
        }
      }
    beam = next.sort((a, b) => a.rank - b.rank).slice(0, 14);
    beam.sort((a, b) => a.value - b.value);
    if (!beam.length) break;
    if (requested || beam[0].value < answer.value || answer.groups.some((g) => g.length > 8))
      answer = beam[0];
  }
  const center = (g, k) => g.reduce((sum, p) => sum + p[k], 0) / g.length;
  return answer.groups
    .sort((a, b) =>
      Math.abs(center(a, 'y') - center(b, 'y')) < 0.65
        ? center(a, 'x') - center(b, 'x')
        : center(a, 'y') - center(b, 'y'),
    )
    .map((g) =>
      g
        .slice()
        .sort((a, b) => (Math.abs(a.y - b.y) < 0.48 ? a.x - b.x : a.y - b.y))
        .map((p) => p.id),
    );
}
if (typeof module !== 'undefined') module.exports = { groupCards };
