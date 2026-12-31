const fs = require('fs'),
  vm = require('vm'),
  assert = require('assert/strict');
for (const file of ['deck', 'hand', 'scores'])
  vm.runInThisContext(fs.readFileSync(__dirname + '/docs/' + file + '.js', 'utf8'));
const cases = [
  ['01 08 13 14 15 16 52', 260],
  ['03 17 32 43 46 47 49', 380],
  ['03 17 28 38 43 46 47 49', 397],
  ['21 24 25 31 32 43 46', 265],
  ['06 07 08 09 10 11 26', 326],
  ['08 12 16', 65],
  ['02 08 12 16', 62],
  ['21 13 45', 47],
  ['22 31 36 43 44 46 47', 206],
];
for (const [list, expected] of cases) {
  let ids = list.split(' ').map((x) => 'FR' + x),
    res = bestHand(ids);
  console.log(list, res.total, res.actions);
  assert.equal(res.total, expected);
}
assert.equal(bestHand(['FR37', 'FR53'], { FR53: ['FR37'] }).total, 0);
for (let i = 0; i < 55; i++) {
  let ids = Array.from({ length: 7 }, (_, j) => pack[(i + j) % 55].id);
  let r = bestHand(ids);
  assert.equal(
    r.rows.reduce((a, b) => a + b.score, 0),
    r.total,
  );
}
assert.equal(bestHand(['FR40', 'FR01', 'FR16', 'FR13', 'FR07', 'FR09', 'FR06']).total, 239);
assert.equal(
  bestHand(['FR40', 'FR01', 'FR16', 'FR13', 'FR07', 'FR09', 'FR06'], { FR09: null }).total,
  140,
);
