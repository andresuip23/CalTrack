import assert from 'node:assert/strict';
import { settle } from './write.js';

const setOnline = (v) => Object.defineProperty(globalThis, 'navigator', { value: { onLine: v }, configurable: true });
const origErr = console.error;
let logged = 0;
console.error = () => { logged++; };
process.on('unhandledRejection', () => { throw new Error('unhandled rejection'); });

setOnline(true);
await assert.rejects(settle(Promise.reject(new Error('x'))), /x/);
assert.equal(await settle(Promise.resolve(1)), 1);

setOnline(false);
await settle(new Promise(() => {})); // pendiente para siempre: resuelve igual
await settle(Promise.reject(new Error('y'))); // rechazo: resuelve y loguea
await new Promise((r) => setTimeout(r, 10));
assert.equal(logged, 1);

console.error = origErr;
console.log('write.check ok');
