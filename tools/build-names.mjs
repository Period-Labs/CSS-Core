// node tools/build-names.mjs colors.csv out.scss [path-to-_names.scss]    writes a file of named colors from the columns name, canonical and compatible
import fs from 'node:fs';
const [csv, out, lib = 'names'] = process.argv.slice(2), hex = /^#[0-9a-f]{6}$/i, seen = new Set();
const [head, ...lines] = fs.readFileSync(csv, 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/).map(l => l.split(',').map(x => x.trim()));
for (const c of ['name', 'canonical', 'compatible']) if (!head.includes(c)) throw Error(`no column: ${c}`);
const rows = lines.map((l, i) => { const r = Object.fromEntries(head.map((h, j) => [h, l[j] ?? ''])), {name, canonical, compatible} = r;
  if (l.length > head.length || !name || seen.has(name) || !hex.test(canonical) || (compatible && !hex.test(compatible))) throw Error(`line ${i + 2}: ${l}`);
  seen.add(name); return {name, canonical: canonical.toUpperCase(), compatible: compatible.toUpperCase()}; });
const file = csv.split('/').pop();
fs.writeFileSync(out, `// Generated from ${file} by tools/build-names.mjs. Do not edit. Sources: ${file.replace(/csv$/, 'md')}
@use '${lib}' as names;
$prefer: canonical !default;  // the series for the whole site: canonical or compatible
$own: () !default;            // the site's own: name: color, or name: series
$names: (
${rows.map(r => `  '${r.name}': (canonical: ${r.canonical}${r.compatible ? `, compatible: ${r.compatible}` : ''}),`).join('\n')}
);
$own: names.check-own($names, $own);
@function color($name, $from: null) { @return names.pick($names, $own, $name, $from, $prefer); }
@function source($name, $from: null) { @return names.source($names, $own, $name, $from, $prefer); }
${rows.map(r => `$${r.name}: color('${r.name}');`).join('\n')}
`);
console.log(`${rows.length} names, ${rows.filter(r => r.compatible).length} with a compatible value`);
