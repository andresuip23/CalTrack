// Ejecutar: node src/lib/pickSlot.check.mjs
import assert from 'node:assert/strict';
import { pickSlotByTime } from './pickSlot.js';

const at = (h, m = 0) => new Date(2026, 0, 1, h, m);
const def = ['breakfast', 'lunch', 'dinner', 'snack'].map((id) => ({ id }));
const custom = [{ id: 'a' }, { id: 'b' }];
const h = (slot, ...hrs) => hrs.map((x) => ({ slot, createdAt: at(x) }));

assert.equal(pickSlotByTime(def, [], at(8)), 'breakfast');
assert.equal(pickSlotByTime(def, [], at(12)), 'lunch');
assert.equal(pickSlotByTime(def, [], at(17)), 'snack');
assert.equal(pickSlotByTime(def, [], at(20)), 'dinner');
assert.equal(pickSlotByTime(custom, [], at(20)), 'a');
assert.equal(pickSlotByTime([], [], at(9)), undefined);
// historial manda sobre franjas
const hist = [...h('a', 7, 8), ...h('b', 21, 22)];
assert.equal(pickSlotByTime(custom, hist, at(9)), 'a');
assert.equal(pickSlotByTime(custom, hist, at(19)), 'b');
// <2 comidas no cuenta
assert.equal(pickSlotByTime(custom, h('b', 20), at(20)), 'a');
// circular: media 23:00 vs 02:00 ahora -> b más cerca
assert.equal(pickSlotByTime(custom, [...h('a', 12, 12), ...h('b', 23, 23)], at(2)), 'b');
// createdAt estilo Timestamp de Firestore
assert.equal(pickSlotByTime(custom, [1, 2].map(() => ({ slot: 'b', createdAt: { toDate: () => at(21) } })), at(20)), 'b');
// cruza medianoche: 23:30 y 00:30 -> media 00:00 (aritmética daría 12:00 y elegiría 'a')
const half = (slot, hh, mm) => { const d = at(hh); d.setMinutes(mm); return { slot, createdAt: d }; };
assert.equal(pickSlotByTime(custom, [half('b', 23, 30), half('b', 0, 30), ...h('a', 12, 12)], at(1)), 'b');
console.log('pickSlot ok');
