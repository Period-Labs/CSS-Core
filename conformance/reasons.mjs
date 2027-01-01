// node conformance/reasons.mjs page.html[,b.html] presentation.css[,b.css]    CC-17: reasons that supply nothing
import fs from 'node:fs';
const [pages, sheets] = process.argv.slice(2).map(a => a.split(',').map(f => fs.readFileSync(f, 'utf8')).join('\n'));
const used = new Set([...pages.matchAll(/data-reason\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].flatMap(m => (m[1] ?? m[2] ?? m[3]).trim().split(/\s+/)).filter(Boolean));
const defined = new Set([...sheets.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]*)\{([^{}]*)\}/g)].filter(m => /(^|[\s;])--[\w-]+\s*:/.test(m[2]))
  .flatMap(m => [...m[1].matchAll(/\[data-reason~?=["']?([\w-]+)/g)].map(x => x[1])));
const missing = [...used].filter(r => !defined.has(r)); missing.forEach(r => console.log(`UNDECIDED  ${r}`));
console.log(`reason check: ${used.size} used, ${missing.length} without values`); process.exit(missing.length ? 1 : 0);
