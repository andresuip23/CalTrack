// Ejecutar: node src/lib/addSearch.check.mjs
import assert from 'node:assert/strict';
import { normalize, filterByName, parseQuickKcal, scalePortion } from './addSearch.js';
import { MAX_NAME } from './limits.js';

assert.equal(normalize('  Ñandú CAFÉ '), 'nandu cafe');
const items = [{ name: 'Café con leche' }, { name: 'Avena' }];
assert.deepEqual(filterByName(items, 'CAFE'), [items[0]]);
assert.deepEqual(filterByName(items, ''), items);
assert.deepEqual(filterByName(items, 'zzz'), []);

assert.equal(parseQuickKcal('350'), 350);
assert.equal(parseQuickKcal(' 350 '), 350);
assert.equal(parseQuickKcal('0'), null);
assert.equal(parseQuickKcal('20001'), null);
assert.equal(parseQuickKcal('20000'), 20000);
assert.equal(parseQuickKcal('3 pollos'), null);
assert.equal(parseQuickKcal('3.5'), null);
assert.equal(parseQuickKcal(''), null);

const m = { name: 'Avena', calories: 301, protein: 10.3, carbs: 50, fats: 5 };
assert.deepEqual(scalePortion(m, 1), { name: 'Avena', calories: 301, protein: 10.3, carbs: 50, fats: 5 });
assert.deepEqual(scalePortion(m, 1.5), { name: 'Avena ×1.5', calories: 452, protein: 15.5, carbs: 75, fats: 7.5 });
assert.equal(scalePortion(m, 0.5).calories, 151);
assert.equal(scalePortion({ ...m, calories: 15000 }, 2), null);
assert.equal(scalePortion({ ...m, protein: 3000 }, 2), null);
const long = scalePortion({ ...m, name: 'x'.repeat(MAX_NAME) }, 2);
assert.equal(long.name.length, MAX_NAME);
assert.ok(long.name.endsWith(' ×2'));
console.log('addSearch ok');
