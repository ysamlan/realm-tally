// Exercise the same fuzzy ranking and number geometry used by the worker.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
vm.runInThisContext(fs.readFileSync(__dirname + '/docs/deck.js', 'utf8'));
const { identify, closest, numberPosition } = require('./docs/reader.js');
function guess(word, number) {
  return identify({ word, confidence: 0.95, ...closest(word) }, number, false);
}
assert.equal(guess('Warlllord').id, 'FR34'); // Warlord
assert.equal(guess('Warlllord', 25).id, 'FR29'); // Warlock Lord
assert.equal(guess('Warlllord', 4).id, 'FR34');
assert.equal(guess('Warlord', 25).conflict, true);
assert.equal(guess('Warlord', 25).id, 'FR34');
assert.equal(guess('Mouti'), null);
assert.equal(guess('Mouti', 9).id, 'FR01');
assert.equal(guess('Wizard', 30), null);
assert.equal(guess('', 40), null);
assert.equal(guess('Mirage', 0).conflict, false);
assert.equal(guess('Mirage', 9).conflict, true);
const title = { x: 200, y: 300, H: 10, W: 90, c: 1, s: 0 };
const box = { x: 100, y: 300, H: 10, W: 12 };
assert.equal(numberPosition(title, box).layout, 'classic');
assert.equal(numberPosition(title, { ...box, y: 110 }).layout, 'deluxe');
assert.equal(numberPosition(title, { ...box, x: 310 }), null);
assert.equal(numberPosition(title, { ...box, y: 400 }), null);
console.log('Strength and title checks passed');
