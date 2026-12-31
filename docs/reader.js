// PaddleOCR DB heatmap + oriented line recognition. All image data stays in memory.
const browser = typeof importScripts === 'function';
if (browser) importScripts('ort.wasm.min.js', 'deck.js');
else global.ort = require('onnxruntime-web');
ort.env.wasm.numThreads = 1;
ort.env.logLevel = 'error';
if (browser) ort.env.wasm.wasmPaths = new URL('.', self.location.href).href;
let ready, detector, recognizer, alphabet;
async function init() {
  const get = async (url) => {
    if (!browser) return require('fs').readFileSync(__dirname + '/' + url);
    const r = await fetch(url);
    if (!r.ok) throw Error('Download failed for ' + url);
    return new Uint8Array(await r.arrayBuffer());
  };
  const [d, r, abc] = await Promise.all(['det.onnx', 'rec.onnx', 'dict.txt'].map(get));
  alphabet = ['', ...new TextDecoder().decode(abc).trimEnd().split(/\r?\n/), ' '];
  detector = await ort.InferenceSession.create(d, { executionProviders: ['wasm'] });
  recognizer = await ort.InferenceSession.create(r, { executionProviders: ['wasm'] });
}
async function run(model, a, w, h) {
  return (await model.run({ x: new ort.Tensor('float32', a, [1, 3, h, w]) })).fetch_name_0.data;
}
function regions(hm, w, h, thresh, digits = false) {
  const Q = new Uint32Array(w * h),
    found = [];
  for (let i = 0; i < hm.length; i++) {
    if (hm[i] < thresh) continue;
    let n = 1,
      sx = 0,
      sy = 0,
      xx = 0,
      yy = 0,
      xy = 0,
      peak = 0;
    Q[0] = i;
    hm[i] = 0;
    for (let j = 0; j < n; j++) {
      const k = Q[j],
        x = k % w,
        y = (k / w) | 0;
      sx += x;
      sy += y;
      xx += x * x;
      yy += y * y;
      xy += x * y;
      for (let l of [k - 1, k + 1, k - w, k + w]) {
        if (hm[l] >= thresh) {
          peak = Math.max(peak, hm[l]);
          hm[l] = 0;
          Q[n++] = l;
        }
      }
    }
    if (digits ? n < 5 || peak < 0.2 : n < 24 || peak < 0.44) continue;
    const a = digits ? 0 : Math.atan2(2 * (xy - (sx * sy) / n), xx - yy + (sy * sy - sx * sx) / n) / 2;
    if (Math.abs(a) > 1.05) continue;
    const c = Math.cos(a),
      s = Math.sin(a);
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    for (let j = 0; j < n; j++) {
      const x = Q[j] % w,
        y = (Q[j] / w) | 0,
        u = c * x + s * y,
        v = c * y - s * x;
      x0 = Math.min(x0, u);
      x1 = Math.max(x1, u);
      y0 = Math.min(y0, v);
      y1 = Math.max(y1, v);
    }
    const H = y1 - y0 + 1,
      W = x1 - x0 + 1;
    if (
      digits
        ? H < 2 || W < 2 || W / H < 0.18 || W / H > 2.55
        : H < 3 || W / H < 1.6 || W < 12 || W / H > 29
    )
      continue;
    found.push({
      x: ((x1 + x0) * c - (y1 + y0) * s) / 2 + 0.5,
      y: ((x1 + x0) * s + (y1 + y0) * c) / 2 + 0.5,
      c,
      s,
      W,
      H,
    });
  }
  return found;
}
function line(img, b, scale, extra = 0.78) {
  const { width: w, height: h, data: p } = img,
    { c, s, x, y, W, H } = b;
  const bh = H * (1 + extra * 2),
    bw = W + H * extra * 2;
  const rw = Math.min(600, Math.round((48 * bw) / bh)),
    sz = rw * 48;
  const rgb = new Uint8Array(sz * 3);
  let inside = 0,
    outside = 0,
    red = 0,
    bright = 0,
    light = 0;
  for (let j = 0; j < 48; j++)
    for (let i = 0; i < rw; i++) {
      const u = ((i + 0.5) / rw - 0.5) * bw,
        v = ((j + 0.5) / 48 - 0.5) * bh;
      const X = Math.max(0, Math.min(w - 1.01, (x + c * u - s * v) / scale - 0.5)),
        Y = Math.max(0, Math.min(h - 1.01, (y + s * u + c * v) / scale - 0.5));
      const a = X % 1,
        d = Y % 1,
        k = 4 * ((Y | 0) * w + (X | 0)),
        q = j * rw + i;
      for (let z = 0; z < 3; z++) {
        const m = k + z;
        rgb[z * sz + q] =
          (1 - d) * ((1 - a) * p[m] + a * p[m + 4]) +
          d * ((1 - a) * p[m + w * 4] + a * p[m + w * 4 + 4]);
      }
      const r = rgb[q],
        g = rgb[sz + q],
        bl = rgb[sz * 2 + q],
        val = (r + 2 * g + bl) / 4;
      if (r > g * 1.55 && r > bl * 1.4 && r > 62) red++;
      if (val > 165) light++;
      if (j < 9 || j >= 39) outside += val;
      if (j >= 15 && j < 33) {
        inside += val;
        if (val > 138) bright++;
      }
    }
  return {
    rgb,
    rw,
    red: red / sz,
    contrast: (inside - outside) / (rw * 18),
    bright: bright / (rw * 18),
    light: light / sz,
  };
}
async function read({ rgb, rw }, invert) {
  const pw = Math.max(128, Math.ceil(rw / 16) * 16),
    sz = pw * 48,
    buf = new Float32Array(sz * 3);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 48; j++)
      for (let k = 0; k < rw; k++) {
        const v = rgb[((2 - i) * 48 + j) * rw + k] / 127.5 - 1;
        buf[i * sz + j * pw + k] = invert ? -v : v;
      }
  const scores = await run(recognizer, buf, pw, 48);
  let last = -1,
    word = '',
    confidence = 0,
    count = 0;
  for (let i = 0; i < scores.length; i += 438) {
    let best = 0;
    for (let k = 1; k < 438; k++) if (scores[i + k] > scores[i + best]) best = k;
    if (best && best !== last) {
      word += alphabet[best];
      confidence += scores[i + best];
      count++;
    }
    last = best;
  }
  return { word, confidence: confidence / (count || 1) };
}
const norm = (s) =>
  s
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
function similarity(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 0; i < a.length; i++) {
    const row = [i + 1];
    for (let j = 0; j < b.length; j++)
      row.push(Math.min(row[j] + 1, prev[j + 1] + 1, prev[j] + (a[i] !== b[j] ? 1 : 0)));
    prev = row;
  }
  return 1 - prev[b.length] / Math.max(a.length, b.length);
}
const suitWords = new Set(Object.values(base).map((c) => c.suit));
function closest(word, number = null) {
  const val = norm(word);
  let id = null,
    sim = 0;
  if (val.length >= 3 && !suitWords.has(val))
    for (const item of Object.values(base)) {
      if (item.id === 'FR55P' || (number != null && item.strength !== number)) continue;
      const name = norm(item.name);
      let score = similarity(val, name);
      if (
        val.length > name.length &&
        val.length <= name.length + 2 &&
        name.length >= 5 &&
        val.endsWith(name)
      )
        score = Math.max(score, 0.87);
      if (score > sim) {
        sim = score;
        id = item.id;
      }
    }
  return { id, sim };
}
// Locate compact text relative to the title's baseline. Use the original
// image for recognition, even when the detector used a smaller image.
const strengths = new Set(Object.values(base).map((c) => c.strength));
function numberPosition(b, box) {
  const x = b.x - box.x,
    y = b.y - box.y;
  const u = x * b.c + y * b.s,
    v = y * b.c - x * b.s;
  const size = box.H / b.H;
  if (size < 0.32 || size > 5) return null;
  if (u > b.W / 2 + box.W * 0.35 && u > 5 * b.H && u < 16 * b.H && Math.abs(v) < 0.17 * u && size < 2.4)
    return { layout: 'classic', u, v, rank: Math.abs(v / u) * 4 + Math.abs(u / b.H - 9.5) * 0.07 };
  if (
    u > 5 * b.H &&
    u < 17 * b.H &&
    v > 12 * b.H &&
    v < 32 * b.H &&
    Math.abs(v / u - 1.9) < 0.48 &&
    size < 2.6
  )
    return { layout: 'deluxe', u, v, rank: Math.abs(v / u - 1.9) + Math.abs(u / b.H - 10) * 0.07 };
  // In the app's illustrated sample the strength is centered below the title.
  if (size > 1.65 && Math.abs(u) < b.H && -v > 8 * b.H && -v < 22 * b.H)
    return { layout: 'sample', u, v, rank: 0.3 + Math.abs(u) / b.H };
  return null;
}
async function readNumber(img, box, b, scale) {
  const crop = line(img, { ...box, c: b.c, s: b.s }, scale, 0.84);
  const { word, confidence } = await read(crop, false);
  const token = word.trim();
  if (!/^(0|[1-9][0-9]?)$/.test(token) || confidence < 0.9 || !strengths.has(+token)) return null;
  return +token;
}
// A digit is supporting evidence only. Never identify a card by its value
// alone, or override a clear title. Keep similarity separate for review.
function identify(best, number, red) {
  let { id, sim, confidence } = best;
  const floor = red ? 0.61 : 0.7;
  if (!id || confidence <= 0.35) return null;
  if (number != null && sim < 0.86) {
    const alternative = closest(best.word, number);
    if (
      alternative.id &&
      alternative.sim >= Math.max(0.52, floor - 0.13) &&
      alternative.sim + 0.12 > sim
    ) {
      id = alternative.id;
      sim = alternative.sim;
    }
  }
  const confirmed = number != null && base[id].strength === number;
  const conflict = number != null && !confirmed;
  if (sim < floor && !(confirmed && sim >= Math.max(0.52, floor - 0.13) && confidence >= 0.65))
    return null;
  return {
    ...best,
    id,
    sim,
    number,
    conflict,
    score: sim * 0.8 + confidence * 0.2 + (confirmed ? 0.09 : conflict ? -0.06 : 0),
  };
}
async function pairNumbers(img, scale, titles, boxes) {
  const pairs = [];
  for (const t of titles) {
    // The detector can merge adjacent digits and letters into one text box.
    const prefix = t.best.word.trim().match(/^(0|[1-9][0-9]?)\s*[A-Za-z]/);
    if (prefix && t.best.confidence >= 0.91 && strengths.has(+prefix[1])) t.number = +prefix[1];
  }
  for (const t of titles)
    for (const box of boxes) {
      const pos = numberPosition(t.b, box);
      if (pos) pairs.push({ ...pos, t, box });
    }
  const used = new Set(),
    anchors = [];
  for (const pair of pairs.sort((a, b) => a.rank - b.rank)) {
    const { t, box } = pair;
    if (t.number != null || used.has(box)) continue;
    const number = await readNumber(img, box, t.b, scale);
    if (number == null) continue;
    used.add(box);
    t.number = number;
    if (pair.layout !== 'sample' && t.best.sim >= 0.86 && base[t.best.id].strength === number)
      anchors.push(pair);
  }
  // Single digits can be too narrow for the detector. When several cards
  // agree on the layout, try that offset on their neighbors as well.
  const median = (xs) => xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)];
  for (const t of titles) {
    if (t.number != null) continue;
    const b = t.b;
    const near = anchors
      .filter((a) => Math.abs(a.t.b.s - b.s) < 0.18)
      .sort(
        (a, c) => Math.hypot(a.t.b.x - b.x, a.t.b.y - b.y) - Math.hypot(c.t.b.x - b.x, c.t.b.y - b.y),
      );
    const same = near.filter((a) => a.layout === near[0].layout).slice(0, 5);
    if (same.length < 2) continue;
    const u = median(same.map((a) => a.u)),
      v = median(same.map((a) => a.v));
    if (u / b.H < 5 || u / b.H > 16 || same.filter((a) => Math.abs(a.u - u) < 0.12 * u).length < 2)
      continue;
    const x = b.x - b.c * u + b.s * v,
      y = b.y - b.s * u - b.c * v;
    if (x < 0 || y < 0 || x > img.width * scale || y > img.height * scale) continue;
    const H = u * (same[0].layout === 'deluxe' ? 0.13 : 0.1);
    t.number = await readNumber(img, { x, y, H, W: H * 1.45 }, b, scale);
  }
}

// Work from the original pixels for each orientation. Reuse one spare raster
// so a full camera frame never needs four simultaneous copies.
function rotated(img, turns, buffer) {
  if (!turns) return img;
  const { width: w, height: h, data } = img;
  const src = new Uint32Array(data.buffer, data.byteOffset, w * h);
  const dst = new Uint32Array(buffer);
  const start = turns === 1 ? h - 1 : turns === 2 ? w * h - 1 : (w - 1) * h;
  const col = turns === 1 ? h : turns === 2 ? -1 : -h;
  const row = turns === 1 ? -1 : turns === 2 ? -w : 1;
  for (let y = 0, k = 0; y < h; y++) {
    for (let x = 0, j = start + y * row; x < w; x++, j += col) dst[j] = src[k++];
  }
  return { width: turns % 2 ? h : w, height: turns % 2 ? w : h, data: new Uint8ClampedArray(buffer) };
}
// Each read is in a rotated frame. Project title centers back into one
// coordinate system so players seated on different sides can be separated.
function project(hit, from, to, w, h) {
  let { x, y } = hit;
  const facing = (to - from + 4) % 4;
  for (let i = 0; i < facing; i++) [x, y] = [1 - y, x];
  return { ...hit, x, y, facing, height: (hit.height * (from % 2 ? w : h)) / (to % 2 ? w : h) };
}
const reliable = (b) => b.sim >= 0.86 && b.confidence >= 0.78;
const detectorLimit = 1240;

// On a wide table, downsampling can shrink a title to just a few pixels.
// Retry one neighborhood per incomplete direction, keeping the same detector
// memory limit. Only the first pass decides which directions are present.
async function readSmallTitles(frame, strong) {
  const { width, height, data } = frame;
  const longest = Math.max(width, height);
  if (strong.length < 2 || strong.length >= 7 || longest <= detectorLimit) return [];
  const sizes = strong.map((b) => b.height * height).sort((a, b) => a - b);
  const size = sizes[Math.floor(sizes.length / 2)];
  if ((size * detectorLimit) / longest > 8) return [];

  // Leave room for a neighboring card beyond the outermost recognized titles.
  const pad = 26 * size;
  const xs = strong.map((b) => b.x * width);
  const ys = strong.map((b) => b.y * height);
  const x = Math.max(0, Math.floor(Math.min(...xs) - pad));
  const y = Math.max(0, Math.floor(Math.min(...ys) - pad));
  const w = Math.min(width, Math.ceil(Math.max(...xs) + pad)) - x;
  const h = Math.min(height, Math.ceil(Math.max(...ys) + pad)) - y;
  if (Math.max(w, h) > Math.min(1440, longest * 0.75)) return [];

  const pixels = new Uint8ClampedArray(4 * w * h);
  for (let j = 0; j < h; j++) {
    const start = 4 * ((y + j) * width + x);
    pixels.set(data.subarray(start, start + 4 * w), 4 * j * w);
  }
  const hits = await scanFrame({ data: pixels, width: w, height: h }, () => {});
  return hits
    .filter((b) => b.red && reliable(b))
    .map((b) => ({
      ...b,
      x: (x + b.x * w) / width,
      y: (y + b.y * h) / height,
      height: (b.height * h) / height,
    }));
}

function fillsFrame(items) {
  // The first and last title must bracket the middle of the image on
  // both axes. Narrow strips or clusters confined to one edge need more views.
  const xs = items.map((p) => p.x),
    ys = items.map((p) => p.y);
  return (
    Math.min(...xs) < 0.32 && Math.max(...xs) > 0.68 && Math.min(...ys) < 0.36 && Math.max(...ys) > 0.52
  );
}
async function scan(img, report) {
  report(8, 'Loading the card reader');
  await (ready ??= init());
  let scratch,
    top = null;
  const views = [],
    order = [0, 3, 1, 2];
  for (const [i, turns] of order.entries()) {
    const start = 18 + i * 19;
    report(start, i ? 'Checking other sides of the table' : 'Finding card titles');
    if (turns && !scratch) scratch = new ArrayBuffer(img.data.byteLength);
    const frame = rotated(img, turns, scratch);
    const hits = await scanFrame(frame, (f) =>
      report(
        start + 9 + Math.round(f * 9),
        f === 1 ? 'Checking printed strengths' : i ? 'Reading rotated titles' : 'Reading the names',
      ),
    );
    const strong = hits.filter(reliable);
    const quality = hits.reduce((sum, b) => sum + b.score * b.score, 0) + strong.length;
    // Merge in the original coordinate system before the usual deduplication.
    hits.push(...(await readSmallTitles(frame, strong)));
    const view = { hits, turns, quality, strong: strong.length };
    views.push(view);
    if (!top || quality > top.quality) top = view;
    if (strong.length >= 7 && fillsFrame(strong) && views.every((v) => v === view || v.strong < 2))
      break;
  }
  report(96, 'Grouping nearby cards');
  // A single spurious word in another direction is usually a suit or rule.
  const others = views.filter((v) => v !== top && v.strong >= 2);
  const turns = others.length ? 0 : top.turns;
  const w = turns % 2 ? img.height : img.width,
    h = turns % 2 ? img.width : img.height;
  const candidates = [top, ...others].flatMap((v) =>
    v.hits.map((b) => project(b, v.turns, turns, img.width, img.height)),
  );
  const result = [];
  for (const b of candidates.sort((a, b) => b.score - a.score)) {
    if (
      result.some(
        (c) =>
          b.id === c.id ||
          Math.hypot((c.x - b.x) * w, (c.y - b.y) * h) < Math.min(b.height, c.height) * h * 2.3,
      )
    )
      continue;
    result.push(b);
  }
  result.sort((a, b) => (Math.abs(a.y - b.y) < 0.06 ? a.x - b.x : a.y - b.y));
  return { result, turns, w, h };
}
async function scanFrame(img, progress) {
  const { width: w, height: h, data: p } = img,
    scale = Math.min(1.6, detectorLimit / Math.max(w, h));
  const W = Math.ceil((w * scale) / 32) * 32,
    H = Math.ceil((h * scale) / 32) * 32,
    N = W * H;
  const buf = new Float32Array(3 * N);
  for (let j = 0; j < h * scale; j++)
    for (let i = 0; i < w * scale; i++) {
      const idx = (((j / scale) | 0) * w + ((i / scale) | 0)) * 4,
        q = j * W + i;
      buf[q] = (p[idx + 2] / 255 - 0.485) / 0.229;
      buf[q + N] = (p[idx + 1] / 255 - 0.456) / 0.224;
      buf[q + N * 2] = (p[idx] / 255 - 0.406) / 0.225;
    }
  const hm = await run(detector, buf, W, H);
  const numbers = regions(hm.slice(), W, H, 0.12, true);
  const items = regions(hm, W, H, 0.23)
    .map((b) => ({ ...b, ...line(img, b, scale) }))
    .filter((b) => b.contrast > 1 || (b.red > 0.36 && b.contrast > -8))
    .sort((a, b) => (b.red > 0.18) - (a.red > 0.18) || b.H - a.H)
    .slice(0, 66);
  const titles = [];
  for (const [i, b] of items.entries()) {
    progress(i / items.length);
    let best = { score: 0 };
    for (let j = 0; j < 3; j++) {
      const sample = j === 2 ? line(img, b, scale, 0.48) : b;
      const { word, confidence } = await read(sample, j === 1);
      const { id, sim } = closest(word);
      const score = sim * 0.8 + confidence * 0.2;

      if (score > best.score) best = { word, id, score, sim, confidence };
      if (
        suitWords.has(norm(word)) ||
        (confidence > 0.96 && sim < 0.52) ||
        sim === 1 ||
        (sim >= 0.86 && confidence > 0.88)
      )
        break;
    }
    if (best.sim >= 0.52 && best.confidence > 0.35) titles.push({ best, b });
  }
  progress(1);
  await pairNumbers(img, scale, titles, numbers);
  const hits = [];
  for (const { b, best, number } of titles) {
    const identified = identify(best, number, b.red > 0.25);
    if (identified)
      hits.push({
        ...identified,
        x: b.x / scale / w,
        y: b.y / scale / h,
        angle: Math.atan2(b.s, b.c),
        height: b.H / scale / h,
        red: b.red > 0.25,
      });
  }
  const unique = [];
  for (const b of hits.sort((a, b) => b.score - a.score))
    if (!unique.some((c) => b.id === c.id)) unique.push(b);
  return unique.sort((a, b) => (Math.abs(a.y - b.y) < 0.06 ? a.x - b.x : a.y - b.y));
}
if (browser)
  onmessage = async (e) => {
    try {
      postMessage(await scan(e.data, (pct, msg) => postMessage({ pct, msg })));
    } catch (err) {
      postMessage({ error: err.message });
    }
  };
else module.exports = { scan, rotated, identify, closest, numberPosition };
