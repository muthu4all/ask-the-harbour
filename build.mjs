// node build.mjs  ->  site/ : the simulator at the root, with the book, the framework and the proposal beside it
// The book's text and pictures: see book/build.py and book/all.sh. The two papers: see pages/build.py and pages/print.mjs.
import { execSync } from 'node:child_process'; import { cpSync, rmSync, writeFileSync, copyFileSync, existsSync, readFileSync } from 'node:fs';
execSync('npx vite build', { cwd: 'app', stdio: 'inherit' });
rmSync('site/assets', { recursive: true, force: true }); cpSync('app/dist', 'site', { recursive: true });
copyFileSync('ask-the-harbour.pdf', 'site/book/ask-the-harbour.pdf'); writeFileSync('site/.nojekyll', '');
const from = ['three', '@fontsource/b612', '@fontsource/b612-mono', '@fontsource/barlow-condensed', '@fontsource/source-serif-4'];
writeFileSync('site/licences.txt', from.map((n) => `${n}\n${'='.repeat(n.length)}\n\n${readFileSync(`app/node_modules/${n}/LICENSE`, 'utf8').trim()}\n`).join('\n\n'));
for (const f of ['index.html', 'icon.svg', 'book/index.html', 'framework/index.html', 'framework/answerable.mjs', 'framework/examples.mjs', 'framework/answerable-twin.schema.json', 'framework/answerable-twins.pdf', 'proposal/index.html', 'proposal/one-harbour-ten-questions.pdf']) if (!existsSync(`site/${f}`)) throw new Error(`site/${f} is missing`);
console.log('site/ is ready');
