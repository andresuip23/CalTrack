// Ejecutar: node src/lib/repeatDay.check.mjs
import assert from 'node:assert/strict';
import { prevDayStr, slotSummary } from './repeatDay.js';

assert.equal(prevDayStr('2026-03-01'), '2026-02-28');
assert.equal(prevDayStr('2026-01-01'), '2025-12-31');
assert.equal(prevDayStr('2024-03-01'), '2024-02-29');
const ms = [{ slot: 'a', calories: 100.4 }, { slot: 'b', calories: 50 }, { slot: 'a', calories: '200' }];
assert.deepEqual(slotSummary(ms, 'a'), { items: [ms[0], ms[2]], kcal: 300 });
assert.deepEqual(slotSummary(ms, 'z'), { items: [], kcal: 0 });
console.log('repeatDay ok');
