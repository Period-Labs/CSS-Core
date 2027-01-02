// node conformance/site.mjs    the site system (SS-01 to SS-11). SCSS=folder examines another implementation in place of scss/.
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath, pathToFileURL} from 'node:url';
const load = async (name, env) => await import(name).catch(() => import(process.env[env]));
const sass = await load('sass', 'SASS_PATH_MJS'), playwright = await load('playwright', 'PLAYWRIGHT_PATH');
const here = path.dirname(fileURLToPath(import.meta.url)), lib = path.resolve(process.env.SCSS ?? path.join(here, '../scss'));
const warnings = [], build = (body, config = '') => { warnings.length = 0; return sass.compileString(`@use 'sass:map';\n@use '${pathToFileURL(lib)}' as core${config};\n${body}`, {url: new URL('file:///site.scss'), importer: undefined, loadPaths: [path.dirname(lib)], logger: {warn: m => warnings.push(m)}}).css; };
let n = 0, failed = 0; const is = (id, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { failed++; console.log(`FAIL ${id}: expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`); } };
const flat = css => css.replace(/@charset "UTF-8";/, '').replace(/\s+/g, ' ').trim(), made = (m, config) => flat(build(`a { @include core.apply(${m}); }`, config));
const stops = (id, m, ...says) => { n++; try { made(m); failed++; console.log(`FAIL ${id}: the build did not stop`); } catch (e) { for (const s of says) if (!String(e.sassMessage ?? e).includes(s)) { failed++; console.log(`FAIL ${id}: the message does not say ${s}: ${e.sassMessage}`); } } };

// SS-01: what is not written is not emitted.
is('nothing', made('()'), '');
is('one-value', made('(coloring: (text: red))'), 'a { color: red; }');
// SS-02: a name outside the contract stops the build, and the message says which names may be used.
stops('name', '(shpae: 1px)', 'shpae', 'shape', 'coloring'); stops('inner-name', '(space: (insde: 1))', 'space.insde', 'inside');
stops('state-name', '(hover: (colring: (fill: red)))', 'hover.colring'); stops('enter-has-no-time', '(enter: (time: (duration: 1s)))', 'enter.time'); stops('not-a-map', '(shape: 1px)', 'shape');
// SS-03: so does a value of the wrong type.
for (const [k, v] of [['coloring: (fill', '12px'], ['coloring: (text', 'blu'], ['text: (leading', '2px'], ['text: (size', '12'], ['text: (weight', 'fat'], ['text: (weight', '0'], ['shape: (radius', '4'], ['shape: (radius', '1s'], ['shape: (ratio', '1px'], ['space: (inside', 'auto'], ['space: (inside', '1 2 3 4 5'], ['space: (outside', 'wide'], ['time: (duration', '0'], ['time: (duration', '1px'], ['time: (curve', 'smooth'], ['hover: (motion: (opacity', '2)'], ['hover: (motion: (x', '10deg)'], ['hover: (motion: (rotate', '0)']]) stops(`type ${k}: ${v}`, `(${k}: ${v}))`, k.split(': (').join('.'));
stops('align', '(align: middle)', 'align'); stops('z-needs-perspective', '(press: (motion: (z: -10px)))', 'motion.perspective');
is('references-pass', made('(coloring: (fill: var(--k), text: currentColor), shape: (radius: calc(1px + 1vw)), space: (inside: var(--s) 1))'), 'a { background-color: var(--k); color: currentColor; border-radius: calc(1px + 1vw); padding: var(--s) 1rem; }');
// SS-04: steps.
is('unit', made('(space: (outside: 0 auto, inside: .25 1 2px 50%))', ' with ($unit: 1em)'), 'a { margin: 0 auto; padding: 0.25em 1em 2px 50%; }');
is('ratio', made('(text: core.text($step: 2, $tracking: 40))', ' with ($ratio: 2, $text-size: 10px)'), 'a { font-size: 40px; letter-spacing: 0.04em; }');
is('step-down', made('(text: core.text($step: -1))', ' with ($ratio: 2)'), 'a { font-size: 0.5rem; }');
// SS-05: parts are combined value by value, and a later one wins.
is('combine', made('(coloring: (fill: red, text: white), shape: (radius: 1px)), (coloring: (fill: blue))'), 'a { background-color: blue; color: white; border-radius: 1px; }');
is('style-is-stable', made('core.style(core.style((align: center)), (shape: core.$circle))'), 'a { border-radius: 50%; aspect-ratio: 1; text-align: center; }');
made('(coloring: core.coloring($fill: red))'); is('fill-without-text-warns', warnings.length, 1); made('(coloring: core.coloring($fill: red, $text: white), hover: (coloring: (fill: blue)))'); is('hover-fill-does-not-warn', warnings.length, 0);
// SS-06: presets.
is('presets', flat(build('a { b: core.$aspect-hd == 16/9; c: map.get(core.$racetrack, radius); d: core.$aspect-silver * core.$aspect-silver; e: core.$aspect-golden * (core.$aspect-golden - 1); f: core.$screen-full-hd; }').replace('16/9', '')).replace(/b: [^;]+; /, ''), 'a { c: 9999px; d: 2; e: 1; f: 1920px; }');
is('aspects', ['sd', 'hd', 'scope', 'photo'].map(k => +flat(build(`a { b: core.$aspect-${k}; }`)).match(/b: ([\d.]+)/)[1].slice(0, 7)), [1.33333, 1.77777, 2.4, 1.5]);
is('screens', ['vga', 'hd', 'full-hd', 'wqhd', 'uhd-4k', 'dci-4k'].map(k => +flat(build(`a { b: core.$screen-${k}; }`)).match(/(\d+)px/)[1]), [640, 1280, 1920, 2560, 3840, 4096]);
is('shapes', made('(shape: core.$circle), (coloring: (line: red))') + made('(shape: core.$square)') + made('(shape: core.$racetrack)'), 'a { border-color: red; border-radius: 50%; aspect-ratio: 1; }a { border-radius: 0; aspect-ratio: 1; }a { border-radius: 9999px; }');
// Every name of the contract reaches the property it stands for.
is('every look', made('(coloring: (fill: red, text: white, line: blue), text: (family: serif, size: 2em, weight: 500, leading: 1.5, tracking: 100), shape: (radius: 1px, ratio: 2, line: 3px), align: end, space: (outside: 4px, inside: 5px), effect: (shadow: none, surface: linear-gradient(red, blue)))'), 'a { background-color: red; color: white; border-color: blue; border-style: solid; border-width: 3px; border-radius: 1px; aspect-ratio: 2; text-align: end; margin: 4px; padding: 5px; font-family: serif; font-size: 2em; font-weight: 500; line-height: 1.5; letter-spacing: 0.1em; box-shadow: none; background-image: linear-gradient(red, blue); }');
is('every motion', made('(press: (motion: (x: 1px, y: 2px, z: 3px, perspective: 4px, rotate: 5deg, opacity: .6)))').match(/(opacity|translate|rotate|transform): [^;]+/g), ['opacity: 0.6', 'translate: 1px 2px', 'rotate: 5deg', 'transform: perspective(4px) translateZ(3px)']);
is('time', made('(time: (duration: 1s, curve: ease-in, delay: 2ms))').match(/(duration|function|delay): [^;]+/g), ['duration: 1s', 'function: ease-in', 'delay: 2ms']);
is('widths', flat(build('@include core.below(9px) { a { b: 1; } } @include core.above(9px) { a { b: 2; } } @include core.between(9px, 10px) { a { b: 3; } }')), '@media (width < 9px) { a { b: 1; } } @media (width >= 9px) { a { b: 2; } } @media (9px <= width < 10px) { a { b: 3; } }');
is('other tools', flat(build('a { @include core.center-block(9px); @include core.center-inside; @include core.marker(red, 2px); @include core.edged-text(red, 2px); } b { @include core.wrapped-image; }')), 'a { max-width: 9px; margin-inline: auto; display: grid; place-items: center; background-image: linear-gradient(transparent calc(100% - 2px), red 0); -webkit-text-stroke: calc(2 * 2px) red; paint-order: stroke fill; } b { display: block; width: 100%; height: auto; }');

// SS-11: named colors. The fixture has a canonical value for both names, and a compatible value for the first only.
const names = (body, config = '') => flat(sass.compileString(`@use 'names' as n${config};\n${body}`, {loadPaths: [path.join(here, 'fixtures')], logger: sass.Logger.silent}).css);
is('canonical by default', names('a { b: n.$見本色; c: n.$片方色; }'), 'a { b: #111111; c: #333333; }');
is('compatible, else canonical', names('a { b: n.$見本色; c: n.$片方色; }', ' with ($prefer: compatible)'), 'a { b: #222222; c: #333333; }');
is('one name at a time', names("a { b: n.color('見本色', compatible); c: n.color('見本色'); d: n.source('片方色', compatible); }"), 'a { b: #222222; c: #111111; d: canonical; }');
// The site's own set lies over the shared one, and never changes it.
const own = " with ($prefer: compatible, $own: ('見本色': canonical, '片方色': #444444, '店の色': #555555))";
is('own value, own choice, own name', names("a { b: n.$見本色; c: n.$片方色; d: n.color('店の色'); }", own), 'a { b: #111111; c: #444444; d: #555555; }');
is('shared values stay', names("a { b: n.color('見本色', compatible); c: n.color('片方色', canonical); d: n.source('片方色'); e: n.source('片方色', compatible); }", own), 'a { b: #222222; c: #333333; d: own; e: canonical; }');
for (const [id, body, config, say] of [['unknown name', "a { b: n.color('無い色'); }", '', '無い色'], ['unknown series', 'a { b: n.$見本色; }', ' with ($prefer: popular)', 'popular'], ['own of a wrong type', 'a { b: 1; }', " with ($own: ('見本色': 12px))", '見本色'], ['own series of an unknown name', 'a { b: 1; }', " with ($own: ('無い色': compatible))", '無い色'], ['a series of an own name', "a { b: n.color('店の色', canonical); }", own, '店の色']]) { n++; try { names(body, config); failed++; console.log(`FAIL ${id}: the build did not stop`); } catch (e) { if (!String(e.sassMessage).includes(say)) { failed++; console.log(`FAIL ${id}: ${e.sassMessage}`); } } }

// The names that are supplied: every one can be read, in both series, and the site's example lays its own over them.
const ja = (body, file) => flat(sass.compileString(`@use '${file}' as n;\n${body}`, {loadPaths: [path.join(here, '..')]}).css);
const table = fs.readFileSync(path.join(here, '../scss/colors/ja.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(','));
is('ja', ja(`a { ${table.map(([t], i) => `a${i}: n.$${t}; b${i}: n.color('${t}', compatible);`).join(' ')} }`, 'scss/colors/ja').match(/#\w{6}/g).map(x => x.toUpperCase()), table.flatMap(r => [r[3], r[4]]));
is('the set of the example', ja("a { b: n.$藍色; c: n.$桜色; d: n.$縹色; e: n.color('暖簾の藍'); }", 'examples/site/colors'), 'a { b: #234B6A; c: #fbe4e6; d: #2792C3; e: #14536b; }');

// SS-07 to SS-10, in a browser.
const browser = await playwright[process.env.BROWSER ?? 'chromium'].launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {}), page = await browser.newPage();
const css = build(`button { @include core.apply((coloring: (fill: rgb(1, 1, 1), text: white), time: (duration: 10s, curve: linear), hover: (coloring: (fill: rgb(2, 2, 2))), press: (motion: (y: 9px), time: (duration: 0s)), disabled: (coloring: (fill: rgb(3, 3, 3))), enter: (motion: (x: 100px, opacity: 0)))); }`) + 'body{padding:50px}button{width:100px;height:50px}';
const put = async (attr, reduced, extra = '') => { await page.mouse.move(0, 0); await page.emulateMedia({reducedMotion: reduced ? 'reduce' : 'no-preference'}); await page.setContent(`<!doctype html><style>${css}${extra}</style><body>`); await page.evaluate(a => { document.body.innerHTML = `<button id=t ${a}>x</button>`; getComputedStyle(document.querySelector('#t')).opacity; }, attr); };
const look = () => page.evaluate(() => { const t = document.querySelector('#t'); t.getAnimations().forEach(a => a.finish()); const s = getComputedStyle(t); return {fill: s.backgroundColor, translate: s.translate, outline: s.outlineStyle}; });
// The entrance is finished first, or the pointer would not be over the element.
const over = async () => { await look(); await page.mouse.move(100, 75); if (!await page.evaluate(() => document.querySelector('#t').matches(':hover'))) throw Error('the pointer is not over the element'); return look(); };
await put(''); is('enter', await page.evaluate(() => { const t = document.querySelector('#t'), a = t.getAnimations(); a.forEach(x => { x.pause(); x.currentTime = 5000; }); const s = getComputedStyle(t); return [s.translate, s.opacity, a.length]; }), ['50px', '0.5', 2]);
is('rest', (await look()).fill, 'rgb(1, 1, 1)'); is('hover', (await over()).fill, 'rgb(2, 2, 2)'); await page.mouse.down(); is('press', (await look()).translate, '0px 9px'); await page.mouse.up();
for (const a of ['disabled', 'aria-disabled=true']) { await put(a); await over(); await page.mouse.down(); const l = await look(); is(`no reaction when ${a}`, [l.fill, l.translate], ['rgb(3, 3, 3)', 'none']); await page.mouse.up(); }
await put('aria-disabled=false'); is('aria-disabled=false reacts', (await over()).fill, 'rgb(2, 2, 2)');
await put('', true); is('reduced: at once, without travel', await page.evaluate(() => [document.querySelector('#t').getAnimations().length, getComputedStyle(document.querySelector('#t')).transitionDuration]), [0, '0s']); await over(); await page.mouse.down(); is('reduced: press does not travel', (await look()).translate, 'none'); await page.mouse.up();
await put(''); await page.evaluate(() => document.querySelector('#t').focus({focusVisible: true})); const mine = (await look()).outline; await page.evaluate(() => { document.querySelector('style').remove(); }); is('focus indicator untouched', mine, (await look()).outline);
is('hover only where a pointer can hover', /@media \(hover: hover\) \{ button:where/.test(flat(css)), true);
// The example is up to date, and every part of it builds.
const example = path.join(here, '../examples/site/parts'); is('example', sass.compile(`${example}.scss`).css.trim(), fs.readFileSync(`${example}.css`, 'utf8').trim());
console.log(`site system on ${process.env.BROWSER ?? 'chromium'}: ${n} checks, ${failed} mismatches`); await browser.close(); process.exit(failed ? 1 : 0);
