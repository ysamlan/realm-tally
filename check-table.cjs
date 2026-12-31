// End-to-end OCR with the app's two synthetic rows. No photos needed.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
// Use the bundled serif for the sample's Georgia text on every test runner.
process.env.DISABLE_SYSTEM_FONTS_LOAD = '1';
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
assert.ok(GlobalFonts.registerFromPath(__dirname + '/docs/crimson-pro-latin-500-normal.woff2', 'Georgia'));
for (const file of ['deck', 'hand', 'scores', 'sample'])
  vm.runInThisContext(fs.readFileSync(__dirname + '/docs/' + file + '.js', 'utf8'));
const { scan } = require('./docs/reader.js');
const { groupCards } = require('./docs/groups.js');

async function checkTable(image) {
  const pixels = image.getContext('2d').getImageData(0, 0, image.width, image.height);
  const { result, w, h } = await scan(pixels, () => {});
  const groups = groupCards(result, w, h);
  console.log(groups);
  assert.deepEqual(
    groups.map((g) => g.slice().sort()),
    [
      ['FR01', 'FR08', 'FR13', 'FR14', 'FR15', 'FR16', 'FR52'],
      ['FR03', 'FR17', 'FR32', 'FR43', 'FR46', 'FR47', 'FR49'],
    ],
  );
  assert.deepEqual(
    groups.map((g) => bestHand(g).total),
    [260, 380],
  );
  return result;
}
async function check() {
  const table = example(true, createCanvas(1, 1));
  await checkTable(table);

  // A distant two-row hand and a closer player facing the other way.
  // The small titles need a second look. Pins must map back to the table.
  const wide = createCanvas(2600, 1450);
  const ctx = wide.getContext('2d');
  ctx.fillStyle = '#352524';
  ctx.fillRect(0, 0, wide.width, wide.height);
  ctx.drawImage(example(false, createCanvas(1, 1)), 360, 430, 550, 376);
  ctx.translate(2420, 1330);
  ctx.rotate(Math.PI);
  ctx.drawImage(table, 0, 610, 2600, 540, 0, 0, 1750, 364);
  const hits = await checkTable(wide);
  for (const hit of hits) {
    const x = hit.x * wide.width;
    const y = hit.y * wide.height;
    if (hit.facing === 0) assert.ok(x >= 360 && x <= 910 && y >= 430 && y <= 806);
    else {
      assert.equal(hit.facing, 2);
      assert.ok(x >= 670 && x <= 2420 && y >= 966 && y <= 1330);
    }
  }
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
