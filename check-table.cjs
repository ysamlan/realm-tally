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

async function check() {
  const image = example(true, createCanvas(1, 1));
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
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
