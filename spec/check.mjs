// node check.mjs twin.json [more.json]   ->  exit code 1 if any file breaks a rule
import { readFileSync } from 'node:fs';
import { check } from './answerable.mjs';
const schema = JSON.parse(readFileSync(new URL('./answerable-twin.schema.json', import.meta.url), 'utf8'));
const files = process.argv.slice(2);
if (!files.length) { console.error('Usage: node check.mjs twin.json [more.json]'); process.exit(2); }
let failed = 0;
for (const f of files) {
  let r; try { r = await check(JSON.parse(readFileSync(f, 'utf8')), schema); } catch (e) { r = { ok: false, problems: [{ rule: 'SHAPE', text: `cannot be read: ${e.message}` }], looks: [] }; }
  console.log(`${r.ok ? 'Follows the framework' : 'Breaks the framework '}  ${f}`);
  for (const p of r.problems) console.log(`   ${p.rule.padEnd(8)} ${p.text}`);
  for (const l of r.looks) console.log(`   look     ${l.text}`);
  if (!r.ok) failed++;
}
process.exit(failed ? 1 : 0);
