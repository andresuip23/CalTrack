// Ejecutar: node src/lib/off.check.mjs
import assert from 'node:assert/strict';
import { fetchOffProduct, parseBarcode, parseOffProduct } from './off.js';
import { parseQuickKcal } from './addSearch.js';

assert.equal(parseBarcode('7501234567890'), '7501234567890');
assert.equal(parseBarcode(' 12345678 '), '12345678');
assert.equal(parseBarcode('1234567'), null);
assert.equal(parseBarcode('123456789012345'), null);
assert.equal(parseBarcode('12345678a'), null);
assert.equal(parseQuickKcal('12345678'), null); // barcode no es kcal rápidas
assert.equal(parseQuickKcal('20000'), 20000);

const p = { code: '1', product_name: 'Choc', product_name_es: 'Chocolate', brands: 'Acme, Otra',
  nutriments: { 'energy-kcal_100g': 500, proteins_100g: 6, carbohydrates_100g: 55.5, fat_100g: 30 } };
assert.deepEqual(parseOffProduct(p), { id: '1', name: 'Chocolate · Acme', calories: 500, protein: 6, carbs: 55.5, fats: 30 });
const kj = parseOffProduct({ code: '2', product_name: 'X', nutriments: { energy_100g: 418.4 } });
assert.equal(Math.round(kj.calories), 100);
assert.equal(kj.name, 'X');
assert.equal(kj.protein, 0);
assert.equal(parseOffProduct({ code: '3', product_name: 'Y', nutriments: {} }), null);
assert.equal(parseOffProduct({ code: '4' }), null);
assert.equal(parseOffProduct(null), null);
// código no numérico (rawValue del escáner) no llega a fetch
globalThis.fetch = () => { throw new Error('no debe llamar fetch'); };
assert.equal(await fetchOffProduct('../../x?y=1'), null);
assert.equal(await fetchOffProduct('12345'), null);
console.log('off ok');
