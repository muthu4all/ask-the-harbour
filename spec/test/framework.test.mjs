import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { check, RULES, handover, balance, running, seal, obeys } from '../answerable.mjs'; import { good, broken, BREAKS } from '../examples.mjs';
import { Gateway, HARBOUR, ROLES } from '../../app/src/engine/ask.js'; import { SMALL } from '../../app/src/engine/twins.js';
const schema = JSON.parse(readFileSync(new URL('../answerable-twin.schema.json', import.meta.url), 'utf8')), all = await good();

for (const [k, v] of Object.entries(all)) test(`the ${k} follows the framework, with nothing to look at`, async () => { const r = await check(v, schema); assert.deepEqual(r.problems, []); assert.deepEqual(r.looks, []); });
test('there is a broken example for every rule, and no other', () => assert.deepEqual(Object.keys(BREAKS).sort(), Object.keys(RULES).sort()));
for (const id of Object.keys(RULES)) test(`${id} is caught, and nothing else is blamed`, async () => { const r = await check(await broken(all, id), schema); assert.equal(r.ok, false); assert.deepEqual([...new Set(r.problems.map((p) => p.rule))], [id]); });
test('the files on disk are the ones the tests use', async () => { for (const [k, v] of Object.entries(all)) assert.deepEqual(JSON.parse(readFileSync(new URL(`../examples/good/${k}.json`, import.meta.url), 'utf8')), v); });

test('a missing load is a look and never a problem', async () => {
  const t = structuredClone(all.factory); t.flows[0].received.quantity = 4278; const r = await check(t, schema);
  assert.equal(r.ok, true); assert.equal(r.looks.length, 1); assert.match(r.looks[0].text, /744 kg missing/); assert.ok(handover(t.flows[0]).times > 19);
});
test('the same missing load is lost in the noise of the factory’s own books', () => { const b = structuredClone(all.factory.balances[0]); b.closing.quantity -= 0; assert.ok(balance(b).times < 3); });
test('one owner at both ends is shown', async () => { const t = structuredClone(all.factory); t.things[2].controlledBy = 'Casting Shop Ltd'; const r = await check(t, schema); assert.equal(r.ok, true); assert.match(r.looks[0].text, /both ends belong to/); });
test('a little hidden every month shows up in the running total', () => {
  const month = { opening: { quantity: 100, doubt: 5 }, in: { quantity: 1000, doubt: 5 }, out: { quantity: 985, doubt: 5 }, closing: { quantity: 100, doubt: 5 } }, year = Array(12).fill(month);
  assert.ok(balance(month).times < 3); assert.ok(running(year).times > 3);
});
test('two lies that agree still balance, and the checker says that no outside record was used', async () => {
  const t = structuredClone(all.factory), b = t.balances[0]; b.in.quantity -= 5000; b.out.quantity -= 5000; delete b.outsideAnchor; const r = await check(t, schema);
  assert.equal(r.ok, true); assert.match(r.looks[0].text, /two false numbers could balance/);
});
test('removing a line from the middle of the log is caught', async () => { const t = structuredClone(all.harbour); t.log.splice(1, 1); const r = await check(t, schema); assert.ok(r.problems.some((p) => p.rule === 'LOG-1')); });
test('danger to life is never counted', async () => {
  const t = structuredClone(all.harbour), e = t.log[0]; t.log = await seal(Array.from({ length: 9 }, (_, i) => ({ ...e, asker: { person: 'S. Lund', office: 'Fire service' }, purpose: 'safety', legalBasis: 'Fire law', question: { id: 'H-04', version: 1, of: `Block ${i}` } })));
  assert.deepEqual((await check(t, schema)).problems, []);
});
test('asking the same thing twice is free', async () => { const t = structuredClone(all.harbour); t.log = await seal(Array(9).fill(t.log[0])); assert.deepEqual((await check(t, schema)).problems, []); });
test('rubbish is refused politely', async () => { for (const v of [null, 7, [], {}, { answerable: '2.0' }]) assert.equal((await check(v, schema)).ok, false); });
test('limits include the limit itself', () => { assert.ok(obeys({ is: 'at-most', limit: 10 }, 10)); assert.ok(!obeys({ is: 'at-least', limit: 10 }, 9.9)); });

// The simulator is an implementation of the same rules, so its own register has to keep them.
test('no question in the simulator breaks the register rules', () => { for (const q of [...HARBOUR, ...SMALL]) { if (q.never) assert.equal(q.roles.length, 0, q.id); else { assert.ok(q.roles.length && q.purposes.length, q.id); assert.ok(q.roles.every((r) => ROLES[r]), q.id); } } });
test('the simulator’s gateway will not let customs sign for customs', async () => {
  const g = new Gateway(HARBOUR), ask = (authority) => g.ask({ id: 'H-08', role: 'customs', purpose: 'customs', args: { box: 0 }, authority }, { boxes: [{ no: 'X', goods: 'tea', w: 1, real: 1 }] });
  assert.equal((await ask(null)).ok, false); assert.equal((await ask({ by: 'customs', case: '1' })).ok, false); assert.equal((await ask({ by: 'judge', case: '1' })).ok, true); assert.equal(await g.verify(), true);
});
