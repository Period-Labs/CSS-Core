// node conformance/site.mjs    the site system (SS-01 to SS-13) and the library supplied with it.
// SCSS=folder examines another Sass implementation in place of scss/. It may leave the library out.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {fileURLToPath, pathToFileURL} from 'node:url';
const load = async (name, env) => await import(name).catch(() => import(process.env[env]));
const sass = await load('sass', 'SASS_PATH_MJS'), playwright = await load('playwright', 'PLAYWRIGHT_PATH');
const here = path.dirname(fileURLToPath(import.meta.url)), lib = path.resolve(process.env.SCSS ?? path.join(here, '../scss')), name = path.basename(lib);
const warnings = [], logger = {warn: m => warnings.push(m)}, site = ' with ($unit: 1rem, $text-size: 1rem, $ratio: 1.25, $radius: 4px, $line: 1px, $time: .2s)';
const build = (body, config = site) => { warnings.length = 0; return sass.compileString(`@use 'sass:map';\n@use 'sass:list';\n@use '${pathToFileURL(lib)}' as core${config};\n${body}`, {url: new URL('file:///site.scss'), loadPaths: [path.dirname(lib)], logger}).css; };
let n = 0, failed = 0; const fail = m => { failed++; console.log(`FAIL ${m}`); };
const is = (id, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${id}: expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`); };
// The order of declarations within a rule is the implementation's.
const flat = css => css.replace(/@charset "UTF-8";/, '').replace(/^\uFEFF/, '').replace(/\s+/g, ' ').trim().replace(/\{ ([^{}]*;) \}/g, (_, d) => `{ ${d.split(/; ?/).filter(Boolean).sort().join('; ')}; }`);
const same = (id, got, want) => is(id, got, flat(want)), made = (m, config) => flat(build(`a { @include core.apply(${m}); }`, config));
const refuses = (id, run, ...says) => { n++; try { run(); } catch (e) { const m = String(e.sassMessage ?? e); for (const s of says) if (!m.includes(s)) fail(`${id}: the message does not say ${s}: ${m}`); return; } fail(`${id}: the build did not stop`); };
const stops = (id, m, ...says) => refuses(id, () => made(m), 'CSS Core', ...says);

// SS-01: what is not written is not emitted.
same('nothing', made('()'), '');
same('one value', made('(coloring: (text: red))'), 'a { color: red; }');
const every = '(coloring: (fill: red, text: white, line: blue), text: (family: serif, size: 2em, weight: 500, leading: 1.5, tracking: 100), shape: (radius: 1px, ratio: 2, line: 3px), align: end, space: (outside: 4px, inside: 5px), effect: (shadow: none, surface: linear-gradient(red, blue)))';
const everyMotion = '(motion: (x: 1px, y: 2px, z: 3px, perspective: 4px, rotate: 5deg, opacity: .6))', everyTime = '(time: (duration: 1s, curve: ease-in, delay: 2ms))', everyState = `map.merge(map.merge(${every}, ${everyMotion}), ${everyTime})`;
// SS-02: a name outside the contract stops the build, and the message says which names may be used.
stops('name', '(shpae: 1px)', 'shpae', 'shape', 'coloring'); stops('inner name', '(space: (insde: 1))', 'space.insde', 'inside'); stops('not a map', '(shape: 1px)', 'shape'); stops('time in enter', '(enter: (time: (duration: 1s)))', 'enter.time');
stops('motion at rest', '(motion: (x: 1px))', 'motion');
for (const s of ['hover', 'press', 'disabled', 'enter']) { stops(`name in ${s}`, `(${s}: (colring: (fill: red)))`, `${s}.colring`); stops(`type in ${s}`, `(${s}: (coloring: (fill: 1px)))`, `${s}.coloring.fill`); stops(`inside auto in ${s}`, `(${s}: (space: (inside: auto)))`, `${s}.space.inside`); }
// SS-03: a value is of the type the specification gives. [takes, refuses]
const types = {
  'coloring: (fill': [['red', '#123456', 'rgb(1 2 3 / .5)', 'currentColor', 'var(--a)', 'color-mix(in srgb, red, blue)'], ['12px', 'blu', '"red"', '"currentColor"', '"red("', '0']],
  'text: (size': [['2em', '50%', '0', '1cqw', '1lh', '1vmin', 'clamp(1rem, 2vw, 3rem)'], ['12', '-1px', '1s', '4foo', '1dpi', '1fr', '1Hz', '"1px"']],
  'text: (weight': [['1', '1000', '450', 'normal', 'bold', 'var(--w)'], ['0', '1001', 'fat', '"bold"', '400px']], 'text: (leading': [['0', '1.5'], ['2px', '-1', 'normal']], 'text: (tracking': [['-20', '0', '40'], ['1px', '1em']],
  'shape: (radius': [['0', '4', '1px', '50%', 'max(1px, 2px)'], ['-1', '-1px', '1s', '4foo']], 'shape: (ratio': [['1', '1.5', 'var(--r)'], ['0', '-1', '1px']], 'shape: (line': [['0', '1', '1px', '.1em'], ['10%', '-1px', '-1']],
  'space: (outside': [['0 auto', '-1', '1 2 3 4', '-2px 10%', 'var(--a) 1'], ['wide', '1 2 3 4 5', '(1, 2)', '[1 2]', '"auto"', '1s', 'list.slash(1, 2)']], 'space: (inside': [['0', '1 2px 3% 4em'], ['auto', '-1', '1 -2px', '1 2 3 4 5']],
  'time: (duration': [['0', '.5', '0s', '150ms', 'var(--t)'], ['1px', '-1s', '-1']], 'time: (delay': [['-1s', '0s', '-1', '2'], ['1px']], 'time: (curve': [['linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out', 'cubic-bezier(.4, 0, .2, 1)'], ['smooth', '"ease"', '1']],
  'hover: (motion: (x': [['-1px', '10%', '0', '-1'], ['10deg', '1s']], 'hover: (motion: (rotate': [['-5deg', '.5turn', 'calc(1deg * 2)'], ['0', '1px']], 'hover: (motion: (opacity': [['0', '1', '.5', 'var(--o)'], ['-.1', '1.1', '50%']], 'hover: (motion: (perspective: 9px, z': [['-9px', '0', '-2'], ['10%', '1deg']], 'hover: (motion: (z: 1px, perspective': [['9px', '9'], ['10%', '-1px', '-1']],
};
for (const [k, [yes, no]] of Object.entries(types)) { const close = ')'.repeat(k.split('(').length); for (const v of yes) { n++; try { made(`(${k}: ${v}${close}`); } catch (e) { fail(`takes ${k}: ${v}: ${e.sassMessage}`); } } for (const v of no) stops(`refuses ${k}: ${v}`, `(${k}: ${v}${close}`, k.split(': (').map(x => x.split(', ').pop()).join('.')); }
for (const v of ['start', 'center', 'end']) same(`align ${v}`, made(`(align: ${v})`), `a { text-align: ${v}; }`); stops('align middle', '(align: middle)', 'align'); stops('align quoted', '(align: "center")', 'align');
stops('z needs perspective', '(press: (motion: (z: -10px)))', 'motion.perspective');
same('functions pass', made('(coloring: (fill: var(--k), text: currentColor), shape: (radius: calc(1px + 1vw)), space: (inside: var(--s) 1))'), 'a { background-color: var(--k); color: currentColor; border-radius: calc(1px + 1vw); padding: var(--s) 1rem; }');
// SS-04: what the site decides once. Nothing stands in for what it has not given.
same('unit', made('(space: (outside: 0 auto, inside: .25 1 2px 50%))', ' with ($unit: 1em)'), 'a { margin: 0 auto; padding: 0.25em 1em 2px 50%; }');
same('ratio', made('(text: core.text($step: 2, $tracking: 40))', ' with ($ratio: 2, $text-size: 10px)'), 'a { font-size: 40px; letter-spacing: 0.04em; }');
same('step down', made('(text: core.text($step: -1))', ' with ($ratio: 2, $text-size: 1rem)'), 'a { font-size: 0.5rem; }'); same('step 0 needs no ratio', made('(text: core.text($step: 0))', ' with ($text-size: 2rem)'), 'a { font-size: 2rem; }');
for (const [id, m, config, say] of [['no unit', '(space: (inside: 1))', '', '$unit'], ['no text size', '(text: core.text($step: 1))', ' with ($ratio: 2)', '$text-size'], ['no ratio', '(text: core.text($step: 1))', ' with ($text-size: 1rem)', '$ratio'], ['unit without a unit', '(space: (inside: 1))', ' with ($unit: 5)', '$unit'], ['unit of time', '(space: (inside: 1))', ' with ($unit: 1s)', '$unit'], ['ratio of 0', '(text: core.text($step: 1))', ' with ($text-size: 1rem, $ratio: 0)', '$ratio'], ['unit below 0', '(space: (inside: 1))', ' with ($unit: -1px)', '$unit'], ['text size of time', '(text: core.text($step: 0))', ' with ($text-size: 1s)', '$text-size'],
  ['no radius', '(shape: (radius: 1))', '', '$radius'], ['no line', '(shape: (line: 1))', '', '$line'], ['no time', '(time: (duration: 1))', '', '$time'], ['time of length', '(time: (duration: 1))', ' with ($time: 1px)', '$time'], ['time without a unit', '(time: (duration: 1))', ' with ($time: 1)', '$time'], ['a step with a unit', '(text: core.text($step: 1px))', site, 'step']]) refuses(id, () => made(m, config), 'CSS Core', say);
same('nothing needed', made('(space: (inside: 0 2px), shape: (radius: 0, line: 0))', ''), 'a { padding: 0 2px; border-radius: 0; border-style: solid; border-width: 0; }');
// SS-13: a number without a unit counts steps of what the site has decided.
const steps = ' with ($unit: 10px, $radius: 4px, $line: 2px, $time: .2s)';
same('steps', made('(shape: (radius: 2, line: .5), space: (inside: 1.5))', steps), 'a { border-radius: 8px; border-style: solid; border-width: 1px; padding: 15px; }');
is('steps of time', made('(time: (duration: .5, delay: 10))', steps).match(/(duration|delay): [^;]+/g).sort(), ['delay: 2s', 'duration: 0.1s']); is('no time at all', made('(time: (duration: 0))', '').match(/duration: [^;]+/)[0], 'duration: 0s');
is('steps of movement', made('(press: (motion: (x: -1, y: .5, z: -3, perspective: 50)))', steps).match(/(translate|transform): [^;]+/g).sort(), ['transform: perspective(500px) translateZ(-30px)', 'translate: -10px 5px']);
// SS-05: parts are combined value by value, and a later one wins. null takes away.
same('combine', made('(coloring: (fill: red, text: white), shape: (radius: 1px)), (coloring: (fill: blue))'), 'a { background-color: blue; color: white; border-radius: 1px; }');
same('style is stable', made('core.style(core.style((align: center)), (shape: (radius: 1px)))'), 'a { border-radius: 1px; text-align: center; }');
same('an empty group', made('(time: (duration: 1s), hover: (time: (duration: 1s))), (time: (duration: null), hover: (time: (duration: null)), press: ())'), '');
same('null', made('core.style((coloring: (fill: red, text: white), align: end, hover: (align: end), press: (align: end), disabled: (align: end), enter: (align: end), time: (duration: 1s)), (coloring: (fill: null), hover: null, press: null, disabled: null, enter: null, time: null))'), 'a { color: white; text-align: end; }');
made('core.style((coloring: core.coloring($fill: red)))'); is('a fill without text warns once', warnings.length, 1); build('$a: core.style((coloring: core.coloring($fill: red)));'); is('a part does not warn', warnings.length, 0);
made('(coloring: core.coloring($fill: red, $text: white), hover: (coloring: (fill: blue)))'); is('a state does not warn', warnings.length, 0); made('(enter: (motion: (opacity: 0)))'); is('enter without time warns', warnings.length, 1);
// The table of properties.
same('every look', made(every), 'a { background-color: red; color: white; border-color: blue; border-style: solid; border-width: 3px; border-radius: 1px; aspect-ratio: 2; text-align: end; margin: 4px; padding: 5px; font-family: serif; font-size: 2em; font-weight: 500; line-height: 1.5; letter-spacing: 0.1em; box-shadow: none; background-image: linear-gradient(red, blue); }');

// SS-11: named colors. The fixture has a canonical value for both names, and a compatible value for the first only.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'names-')); fs.writeFileSync(path.join(tmp, '_names.scss'), fs.readFileSync(path.join(here, 'fixtures/_names.scss'), 'utf8').replace('../../scss/colors/names', `${name}/colors/names`));
const names = (body, config = '') => flat(sass.compileString(`@use 'names' as n${config};\n${body}`, {loadPaths: [tmp, path.dirname(lib)], logger: sass.Logger.silent}).css);
const own = " with ($prefer: compatible, $own: ('見本色': canonical, '片方色': #444444, '店の色': #555555))";
same('canonical by default', names('a { b: n.$見本色; c: n.$片方色; }'), 'a { b: #111111; c: #333333; }');
same('compatible, else canonical', names('a { b: n.$見本色; c: n.$片方色; }', ' with ($prefer: compatible)'), 'a { b: #222222; c: #333333; }');
same('one name at a time', names("a { b: n.color('見本色', compatible); c: n.color('見本色'); d: n.source('片方色', compatible); }"), 'a { b: #222222; c: #111111; d: canonical; }');
// The site's own set lies over the shared one, and never changes it.
same('own value, own choice, own name', names("a { b: n.$見本色; c: n.$片方色; d: n.color('店の色'); }", own), 'a { b: #111111; c: #444444; d: #555555; }');
same('shared values stay', names("a { b: n.color('見本色', compatible); c: n.color('片方色', canonical); d: n.source('片方色'); e: n.source('片方色', compatible); }", own), 'a { b: #222222; c: #333333; d: own; e: canonical; }');
for (const [id, body, config, say] of [['unknown name', "a { b: n.color('無い色'); }", '', '無い色'], ['unknown series', 'a { b: n.$見本色; }', ' with ($prefer: popular)', 'popular'], ['own of a wrong type', 'a { b: 1; }', " with ($own: ('見本色': 12px))", '見本色'], ['own series of an unknown name', 'a { b: 1; }', " with ($own: ('無い色': compatible))", '無い色'], ['a series of an own name', "a { b: n.color('店の色', canonical); }", own, '店の色']]) refuses(id, () => names(body, config), 'CSS Core', say);
fs.rmSync(tmp, {recursive: true});

// In a browser.
const browser = await playwright[process.env.BROWSER ?? 'chromium'].launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {}), page = await browser.newPage();
const states = '(coloring: (fill: rgb(1, 1, 1), text: white), time: (duration: 10s, curve: linear), hover: (coloring: (fill: rgb(2, 2, 2)), shape: (radius: 9px)), press: (coloring: (fill: rgb(4, 4, 4)), motion: (y: 9px, opacity: .5), time: (duration: 0s)), disabled: (coloring: (fill: rgb(3, 3, 3))), enter: (motion: (x: 100px, opacity: 0)))';
// The border is stated, because a browser may give its own button another one on hover.
const put = async (attr, {reduced = false, style = states, before = '', after = '', rest = true} = {}) => { await page.mouse.move(0, 0); await page.emulateMedia({reducedMotion: reduced ? 'reduce' : 'no-preference'});
  await page.setContent(`<!doctype html><style>body{padding:50px}button{width:100px;height:50px;border:2px solid black}${before}</style><style id=s>${build(`button { @include core.apply(${style}); }`)}</style><style>${after}</style><body>`);
  await page.evaluate(a => { document.body.innerHTML = `<button id=t ${a}>x</button>`; getComputedStyle(document.querySelector('#t')).opacity; }, attr); if (rest) await look(); };
const look = (finish = true) => page.evaluate(f => { const t = document.querySelector('#t'); if (f) t.getAnimations().forEach(a => a.finish()); const s = getComputedStyle(t); return {fill: s.backgroundColor, translate: s.translate, opacity: s.opacity, radius: s.borderTopLeftRadius}; }, finish);
const over = async () => { await page.mouse.move(100, 75); if (!await page.evaluate(() => document.querySelector('#t').matches(':hover'))) throw Error('the pointer is not over the element'); };
const running = () => page.evaluate(() => { const t = document.querySelector('#t'); getComputedStyle(t).opacity; return [...new Set(t.getAnimations().map(a => a.transitionProperty.replace(/^(border|margin|padding)-(top|right|bottom|left)-?/, '$1-').replace(/^border-(left|right)-radius$/, 'border-radius').replace(/-$/, '')))].sort(); });
// SS-06 and SS-07: which state is seen.
await put(''); is('rest', (await look()).fill, 'rgb(1, 1, 1)'); await over(); is('hover', (await look()).fill, 'rgb(2, 2, 2)'); await page.mouse.down(); { const l = await look(); is('press over hover', [l.fill, l.translate, l.opacity, l.radius], ['rgb(4, 4, 4)', '0px 9px', '0.5', '9px']); } await page.mouse.up();
for (const a of ['disabled', 'aria-disabled=true']) { await put(a); await over(); await page.mouse.down(); const l = await look(); is(`no reaction when ${a}`, [l.fill, l.translate, l.opacity, l.radius], ['rgb(3, 3, 3)', 'none', '1', '0px']); await page.mouse.up(); }
await put('aria-disabled=false'); await over(); is('aria-disabled=false reacts', (await look()).fill, 'rgb(2, 2, 2)');
// SS-08: every rule for hover stands where a pointer can hover.
is('hover only where a pointer can hover', await page.evaluate(() => { const out = []; const walk = (rules, media) => { for (const r of rules) { const m = r.conditionText ? [...media, r.conditionText] : media; if (r.selectorText?.includes(':hover')) out.push(m.some(x => /\(hover: hover\)/.test(x))); if (r.cssRules) walk(r.cssRules, m); } }; walk(document.querySelector('#s').sheet.cssRules, []); return [out.length > 0, out.every(Boolean)]; }), [true, true]);
// SS-09: what is in time, and the entrance.
await put('', {rest: false}); is('enter', await page.evaluate(() => { const t = document.querySelector('#t'), a = t.getAnimations(); a.forEach(x => { x.pause(); x.currentTime = 5000; }); const s = getComputedStyle(t); return [s.translate, s.opacity, a.length]; }), ['50px', '0.5', 2]);
await put('', {style: '(coloring: (fill: red, text: white), time: (duration: 10s))'}); await page.evaluate(() => Object.assign(document.querySelector('#t').style, {backgroundColor: 'blue', color: 'red', borderColor: 'blue', boxShadow: '0 0 9px red', opacity: .5, translate: '9px', rotate: '9deg', transform: 'scale(2)', padding: '9px', width: '200px', borderRadius: '9px'}));
is('time covers', await running(), ['background-color', 'border-color', 'box-shadow', 'color', 'opacity', 'rotate', 'transform', 'translate']);
await put(''); await over(); is('and what a state writes', await running(), ['background-color', 'border-radius']);
await put('', {rest: false, style: '(time: (duration: 10s), shape: (radius: 0, line: 1px), space: (outside: 0, inside: 0), text: (size: 1em, weight: 400, leading: 1, tracking: 0), enter: (shape: (radius: 9px, line: 9px), space: (outside: 9px, inside: 9px), text: (size: 2em, weight: 900, leading: 2, tracking: 100)))'}); is('enter from every look', await running(), ['border-radius', 'border-width', 'font-size', 'font-weight', 'letter-spacing', 'line-height', 'margin', 'padding']);
await put('', {style: '(hover: (coloring: (fill: blue), time: (duration: 10s)))'}); await over(); await page.evaluate(() => { document.querySelector('#t').style.width = '200px'; }); is('time in a state only', await running(), ['background-color']);
await put('', {style: '(coloring: (fill: red, text: white), time: (duration: 10s), shape: (ratio: 1), press: (shape: (radius: 9px)), disabled: (shape: (ratio: 2), text: (tracking: 50)))'}); await over(); await page.mouse.down(); is('what press alone writes', await running(), ['border-radius']); await page.mouse.up(); await look(); await page.evaluate(() => { document.querySelector('#t').disabled = true; }); is('what disabled alone writes', await running(), ['aspect-ratio', 'letter-spacing']);
for (const [s, act] of [['press', () => page.mouse.down()], ['disabled', () => page.evaluate(() => { document.querySelector('#t').disabled = true; })]]) { await put('', {style: `(coloring: (fill: red, text: white), ${s}: (coloring: (fill: blue), time: (duration: 10s)))`}); await over(); await act(); await page.evaluate(() => { document.querySelector('#t').style.width = '200px'; }); is(`time in ${s} only`, await running(), ['background-color']); await page.mouse.up(); }
// SS-10: reduced motion. No travel, no time, whoever wrote it. Color and opacity stay.
await put('', {reduced: true, rest: false}); is('reduced: there at once', [await running(), (await look(false)).opacity], [[], '1']); await over(); is('reduced: hover at once', [await running(), (await look(false)).fill, (await look(false)).radius], [[], 'rgb(2, 2, 2)', '9px']); await page.mouse.down(); { const l = await look(false); is('reduced: press without travel', [l.fill, l.translate, l.opacity], ['rgb(4, 4, 4)', 'none', '0.5']); } await page.mouse.up();
await put('', {reduced: true, rest: false, before: 'button{transition:all 3s}', after: 'button{transition-delay:2s}'}); is('reduced: a delay written elsewhere', [await running(), (await look(false)).opacity], [[], '1']); await over(); is('reduced: a transition written elsewhere', await running(), []);
await put('', {before: 'button{transition:all 3s}'}); await page.evaluate(() => { document.querySelector('#t').style.width = '200px'; }); is('time replaces a transition written elsewhere', await running(), []);
// SS-12: the focus indicator.
for (const a of ['', 'aria-disabled=true']) { await put(a); const ring = () => page.evaluate(() => { const t = document.querySelector('#t'); t.focus({focusVisible: true}); t.getAnimations().forEach(x => x.finish()); const s = getComputedStyle(t); return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.outlineOffset]; }); const mine = await ring(); await page.evaluate(() => document.querySelector('#s').remove()); await page.evaluate(() => { document.querySelector('#t').style.color = 'white'; }); is(`focus indicator ${a}`, mine, await ring()); }
// SS-01 again: with everything written, only the properties of the table, and time.
{ const css = build(`button { @include core.apply(map.merge(map.merge(${every}, ${everyTime}), (hover: ${everyState}, press: ${everyState}, disabled: ${everyState}, enter: map.merge(${every}, ${everyMotion})))); }`), base = ['aspect-ratio', 'background-color', 'background-image', 'border-color', 'border-radius', 'border-style', 'border-width', 'box-shadow', 'color', 'font-family', 'font-size', 'font-weight', 'letter-spacing', 'line-height', 'margin', 'padding', 'text-align'];
  is('only the properties of the table', [...new Set([...css.matchAll(/^\s*([a-z-]+): [^{}\n]*;$/gm)].map(m => m[1]))].sort(), [...base, 'opacity', 'rotate', 'transform', 'transition-delay', 'transition-duration', 'transition-property', 'transition-timing-function', 'translate'].sort()); }
// Functions, by what they come to.
const comes = async (style, config, prop, vars = '') => { await page.setContent(`<!doctype html><style>:root{${vars}}p{font-size:20px}${build(`p { @include core.apply(${style}); }`, config)}</style><p id=t>x</p>`); return page.evaluate(p => parseFloat(getComputedStyle(document.querySelector('#t'))[p]), prop); };
is('tracking by var()', await comes('(text: (tracking: var(--a)))', '', 'letterSpacing', '--a:100'), 2); is('tracking by calc()', await comes('(text: (tracking: calc(50 + var(--a))))', '', 'letterSpacing', '--a:50'), 2);
const fluid = ' with ($ratio: var(--r), $text-size: clamp(1px, var(--t), 99px), $unit: calc(1px + var(--u)), $radius: var(--u), $line: var(--u), $time: var(--s))', vars = '--r:2;--t:10px;--u:4px;--s:2s';
for (const [style, prop, want] of [['(text: core.text($step: 2))', 'fontSize', 40], ['(text: core.text($step: -1))', 'fontSize', 5], ['(space: (inside: 3))', 'paddingTop', 15], ['(space: (outside: -1))', 'marginTop', -5], ['(shape: (radius: 2))', 'borderTopLeftRadius', 8], ['(shape: (line: .5))', 'borderTopWidth', 2], ['(time: (duration: 3))', 'transitionDuration', 6]]) is(`${style} of var()`, await comes(style, fluid, prop, vars), want);
// In the site's own layer, a later layer is stronger.
await page.setContent(`<!doctype html><style>@layer components, utilities; ${build('@layer components { button { @include core.apply((coloring: (fill: red, text: white))); } }')} @layer utilities { button { background-color: rgb(5, 5, 5); } }</style><button id=t>x</button>`); is('in a layer', (await look()).fill, 'rgb(5, 5, 5)');
await browser.close();

// The library: presets, tools, and the supplied names. It is not part of the contract.
const supplied = !process.env.SCSS || ['_presets.scss', '_tools.scss', 'colors/_ja.scss'].every(f => fs.existsSync(path.join(lib, f)));
if (supplied) {
  const num = v => +flat(build(`a { b: core.$${v}; }`)).match(/b: ([\d.]+)/)[1];
  is('aspects', ['sd', 'hd', 'scope', 'photo', 'silver', 'golden'].map(k => num(`aspect-${k}`).toFixed(4)), [4 / 3, 16 / 9, 12 / 5, 3 / 2, Math.SQRT2, (1 + Math.sqrt(5)) / 2].map(x => x.toFixed(4)));
  is('screens', ['vga', 'hd', 'fhd', 'wqhd', 'uhd-4k', 'dci-4k'].map(k => [num(`${k}-ls`), num(`${k}-ss`)]), [[640, 480], [1280, 720], [1920, 1080], [2560, 1440], [3840, 2160], [4096, 2160]]);
  same('shapes', made('(shape: core.$circle)') + ' ' + made('(shape: core.$square)') + ' ' + made('(shape: core.$racetrack)'), 'a { border-radius: 50%; aspect-ratio: 1; } a { border-radius: 0; aspect-ratio: 1; } a { border-radius: 9999px; }');
  same('widths', flat(build('@include core.below(9px) { a { b: 1; } } @include core.above(9px) { a { b: 2; } } @include core.between(9px, 10px) { a { b: 3; } }')), '@media (width < 9px) { a { b: 1; } } @media (width >= 9px) { a { b: 2; } } @media (9px <= width < 10px) { a { b: 3; } }');
  same('widths in characters', flat(build('a { b: core.chars(40); } @include core.below(core.chars(40)) { a { b: 1; } } @include core.between(20em, core.$hd-ss) { a { b: 2; } }', ' with ($text-size: 1.25rem)')), 'a { b: 50rem; } @media (width < 50rem) { a { b: 1; } } @media (20em <= width < 720px) { a { b: 2; } }');
  for (const t of ['room-below', 'room-above', 'below', 'above']) { same(`${t} by calc()`, flat(build(`@include core.${t}(calc(1em + 2px)) { a { b: 1; } }`)).replace(/^@\w+ \(width (<|>=) /, ''), 'calc(1em + 2px)) { a { b: 1; } }'); for (const w of ['20', '0', '-1px', '50%', '2s', 'wide', 'var(--w)', 'calc(var(--w) * 2)']) refuses(`${t}(${w})`, () => build(`@include core.${t}(${w}) { a { b: 1; } }`), 'CSS Core', t, t.startsWith('room') ? '20em' : 'chars(40)'); }
  for (const t of ['room-between', 'between']) for (const w of ['20, 30em', '20em, 30']) refuses(`${t}(${w})`, () => build(`@include core.${t}(${w}) { a { b: 1; } }`), 'CSS Core', t);
  const rooms = build('div { @include core.room; } @include core.room-below(20em) { p { color: rgb(1, 1, 1); } } @include core.room-between(20em, 30em) { p { color: rgb(2, 2, 2); } } @include core.room-above(30em) { p { color: rgb(3, 3, 3); } }'), b2 = await playwright[process.env.BROWSER ?? 'chromium'].launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {}), p2 = await b2.newPage();
  await p2.setContent(`<!doctype html><style>div{width:400px}${rooms}</style><div><p>x</p></div>`); is('room, by the size of text there', await p2.evaluate(() => [25, 20, 16, 10].map(t => { document.querySelector('div').style.fontSize = `${t}px`; return getComputedStyle(document.querySelector('p')).color; })), ['rgb(1, 1, 1)', 'rgb(2, 2, 2)', 'rgb(2, 2, 2)', 'rgb(3, 3, 3)']); await b2.close();
  same('other tools', flat(build('a { @include core.center-block(9px); @include core.center-inside; @include core.marker(red, 2px); @include core.edged-text(red, 2px); } b { @include core.wrapped-image; }')), 'a { max-width: 9px; margin-inline: auto; display: grid; place-items: center; background-image: linear-gradient(transparent calc(100% - 2px), red 0); -webkit-text-stroke: calc(2 * 2px) red; paint-order: stroke fill; } b { display: block; width: 100%; height: auto; }');
  const table = fs.readFileSync(path.join(here, '../scss/colors/ja.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(','));
  const ja = sass.compileString(`@use '${name}/colors/ja' as n;\na { ${table.map(([t], i) => `a${i}: n.$${t}; b${i}: n.color('${t}', compatible);`).join(' ')} }`, {loadPaths: [path.dirname(lib)]}).css;
  is('every Japanese name, in both series', ja.match(/#\w{6}/g).map(x => x.toUpperCase()), table.flatMap(r => [r[3], r[4]]));
} else console.log('The library is not supplied whole, and was not examined.');
// The example uses scss/ of this repository.
if (!process.env.SCSS) {
  same('the set of the example', flat(sass.compileString("@use 'examples/site/colors' as n; a { b: n.$藍色; c: n.$桜色; d: n.$縹色; e: n.color('暖簾の藍'); }", {loadPaths: [path.join(here, '..')]}).css), 'a { b: #234B6A; c: #fbe4e6; d: #2792C3; e: #14536b; }');
  const example = path.join(here, '../examples/site/parts'); is('the example is up to date', sass.compile(`${example}.scss`).css.trim(), fs.readFileSync(`${example}.css`, 'utf8').trim());
}
console.log(`site system on ${process.env.BROWSER ?? 'chromium'}: ${n} checks, ${failed} mismatches`); process.exit(failed ? 1 : 0);
