const { groupCards } = require('./docs/groups.js');
const assert = require('node:assert/strict');
const row = (x, y, n = 7, skew = 0) => Array.from({ length: n }, (_, i) => [x + i, y + skew * i]);
const cluster = (x, y) => [...row(x, y, 4), ...row(x + 0.5, y + 1.4, 3)];
function test(label, groups, nec = -1) {
  const data = groups.flatMap((g, i) =>
    g.map(([x, y, facing = 0], j) => ({
      x: x / 30,
      y: y / 15,
      facing,
      id: i === nec && !j ? 'FR28' : i + '-' + j,
    })),
  );
  const got = groupCards(data.slice().reverse(), 30, 15);
  const keys = got.map((g) => g.map((id) => (id === 'FR28' ? nec : +id.split('-')[0])));
  console.log(
    label,
    got.map((g) => g.length),
  );
  assert.equal(got.length, groups.length);
  for (const g of keys) assert.equal(new Set(g).size, 1, label);
  assert.equal(got.flat().length, data.length);
}
test('one hand in two rows', [cluster(0, 0)]);
test('two rows', [row(0, 0), row(0, 1.2)]);
test('three sloping rows', [row(0, 0, 7, 0.13), row(0, 1.5, 7, 0.13), row(0, 3, 7, 0.13)]);
test('side by side', [cluster(0, 0), cluster(5, 0)]);
test('four corners', [cluster(0, 0), cluster(6, 0.1), cluster(0, 4), cluster(6, 4)]);
test('islands', [cluster(0, 1), cluster(6, 4), cluster(12, 1)]);
test('opposite players', [row(0, 0), row(0, 1.2).map(([x, y]) => [x, y, 2])]);
test('missed titles', [row(0, 0, 6), row(0, 1.4, 6)]);
test('8 cards', [row(1, 1, 8)], 0);
test('8 and 7', [row(0, 1, 8), row(0.2, 2.2)], 0);
test('single line with gap', [row(0, 1), row(9, 1)]);
test(
  'six rows',
  Array.from({ length: 6 }, (_, i) => row(0, i * 1.5)),
);
