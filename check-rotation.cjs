// Integration test. Supply a known upright hand as an image argument.
// Uses @napi-rs/canvas and onnxruntime-web 1.20.1 only when run in Node.
const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
for (const file of ['deck', 'hand', 'scores'])
  vm.runInThisContext(fs.readFileSync(__dirname + '/docs/' + file + '.js', 'utf8'));
const { scan } = require('./docs/reader.js');
async function test(path) {
  const im = await loadImage(path);
  let expected;
  for (const n of [0, 1, 2, 3]) {
    const w = n % 2 ? im.height : im.width,
      h = n % 2 ? im.width : im.height;
    const ctx = createCanvas(w, h).getContext('2d');
    ctx.translate(w / 2, h / 2);
    ctx.rotate((n * Math.PI) / 2);
    ctx.drawImage(im, -im.width / 2, -im.height / 2);
    const now = Date.now();
    const { result, turns } = await scan(ctx.getImageData(0, 0, w, h), () => {});
    const ids = result.map((m) => m.id),
      total = ids.length ? bestHand(ids).total : 0;
    console.log(path, n * 90, turns * 90, ids.join(' '), total, (Date.now() - now) / 1000);
    assert.ok(ids.length > 0);
    assert.equal((turns + n) % 4, 0);
    if (!n) expected = { ids, total };
    assert.deepEqual({ ids, total }, expected);
  }
}
(async () => {
  for (const filename of process.argv.slice(2)) await test(filename);
})();
