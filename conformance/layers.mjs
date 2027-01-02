// node conformance/layers.mjs [tailwind-build.css]    CC-01, CC-05, CC-12 to CC-16, and the first half of CC-17
// CORE=folder examines another implementation, with the same three file names, in place of src/.
// The Tailwind build: npx @tailwindcss/cli -i conformance/tailwind.css -o tailwind-build.css    (tailwindcss and @tailwindcss/cli 4.3.5)
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const playwright = await import('playwright').catch(() => import(process.env.PLAYWRIGHT_PATH));
const here = path.dirname(fileURLToPath(import.meta.url)), src = f => fs.readFileSync(path.join(process.env.CORE ?? path.join(here, '../src'), f), 'utf8');
const browser = await playwright[process.env.BROWSER ?? 'chromium'].launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {});
const page = await browser.newPage(); let failed = 0, n = 0;
const order = '@layer reset, theme, base, components, css-core, utilities;', all = [order, src('core.css'), src('abstract.css'), src('physical.css')];
// A list whose items are all the same is read as that one item.
const look = () => page.evaluate(() => { const one = v => { const l = v.split(/,\s*(?![^(]*\))/); return new Set(l).size === 1 ? l[0] : v; }; const t = document.querySelector('#t'); if (!t) return null; const s = getComputedStyle(t);
  return {translate: s.translate, rotate: s.rotate, transform: s.transform === 'none' ? 'none' : 'some', opacity: s.opacity, duration: one(s.transitionDuration), delay: one(s.transitionDelay), curve: one(s.transitionTimingFunction), property: s.transitionProperty,
    fill: s.backgroundColor, radius: s.borderTopLeftRadius, pad: s.paddingLeft, size: s.fontSize, line: s.borderTopWidth, family: s.fontFamily}; });
const read = async (css, body, reduced) => { await page.emulateMedia({reducedMotion: reduced ? 'reduce' : 'no-preference'});
  await page.setContent(`<!doctype html><style>${css.join('</style><style>')}</style><body>${body}`); return look(); };
const is = (id, got, want) => { for (const [k, v] of Object.entries(want)) { n++; if (got[k] !== v) { failed++; console.log(`FAIL ${id} ${k}: expected ${v}, got ${got[k]}`); } } };
const M = {x: '40px', y: '-20px', z: '-50px', rotate: '10deg', opacity: '0.2', duration: '0.4s', curve: 'linear', delay: '0.1s', perspective: '600px'};
const rule = (s, o) => `${s}{${Object.entries(o).map(([k, v]) => `--motion-${k}:${v}`).join(';')}}`, el = '<p id=t data-reason=a>x</p>', still = {translate: 'none', rotate: 'none', transform: 'none', opacity: '1'};
const full = {translate: '40px -20px', rotate: '10deg', transform: 'some', opacity: '0.2', duration: '0.4s', curve: 'linear', delay: '0.1s'};
is('motion', await read([...all, rule('[data-reason~=a]', M)], el), full);
const without = {x: {translate: '0px -20px'}, y: {translate: '40px'}, z: {transform: 'none'}, rotate: {rotate: 'none'}, opacity: {opacity: '1'}, /* the delay and the curve need the duration (CC-14) */ duration: {duration: '0s', delay: '0s', curve: 'ease'}, curve: {curve: 'ease'}, delay: {delay: '0s'}, perspective: {transform: 'none'}};
for (const [k, w] of Object.entries(without)) { const o = {...M}; delete o[k]; is(`without-${k}`, await read([...all, rule('[data-reason~=a]', o)], el), {...full, ...w}); }
// CC-14: reasons compose value by value; the nearer one wins; a displacement stays on its own element.
is('site-and-element', await read([...all, rule('[data-reason~=slow]', {duration: '0.9s', perspective: '600px'}), rule('[data-reason~=a]', {z: '-50px'})], `<div data-reason=slow>${el}</div>`), {...still, transform: 'some', duration: '0.9s'});
is('nearer-wins', await read([...all, rule('[data-reason~=slow]', {duration: '0.9s'}), rule('[data-reason~=a]', {duration: '0.1s'})], `<div data-reason=slow>${el}</div>`), {duration: '0.1s'});
is('two-on-one-element', await read([...all, rule('[data-reason~=a]', {x: '40px'}), rule('[data-reason~=b]', {rotate: '10deg'})], '<p id=t data-reason="a b">x</p>'), {...still, translate: '40px', rotate: '10deg'});
is('displacement-does-not-leak', await read([...all, rule('[data-reason~=b]', M)], `<div data-reason=b>${el}</div>`), {...still, delay: '0s', duration: '0.4s'});
// CC-17: no reason, no motion.
is('no-reason-no-motion', await read([...all, rule('#t', M)], '<p id=t>x</p>'), {...still, duration: '0s'});
is('empty-list-is-no-reason', await read([...all, rule('#t', M)], '<p id=t data-reason="">x</p>'), {...still, duration: '0s'});
// CC-14: a zero with or without a unit is a value like any other.
for (const zero of ['0', '0px']) {
  is(`x-${zero}-keeps-y`, await read([...all, rule('[data-reason~=a]', {x: zero, y: '20px'})], el), {...still, translate: '0px 20px'});
  is(`y-${zero}-keeps-x`, await read([...all, rule('[data-reason~=a]', {x: '20px', y: zero})], el), {...still, translate: '20px'});
  is(`x-reset-to-${zero}-by-another-reason`, await read([...all, rule('[data-reason~=b]', {x: '40px', y: '20px'}), rule('[data-reason~=a]', {x: zero})], '<p id=t data-reason="a b">x</p>'), {...still, translate: '0px 20px'});
}
is('zero-elsewhere', await read([...all, rule('[data-reason~=a]', {...M, z: '0', rotate: '0deg', opacity: '0'})], el), {...full, rotate: '0deg', opacity: '0'});
is('broken-reference-is-not-supplied', await read([...all, rule('[data-reason~=a]', {x: 'var(--nothing)', y: '20px'})], el), {...still, translate: '0px 20px'});
// CC-13: a component keeps its own transition until a reason supplies time, with and without reduced motion.
const own = '@layer components{#t{transition:background-color .3s}}', kept = {property: 'background-color', duration: '0.3s'};
for (const reduced of [false, true]) {
  is(`transition-left-alone${reduced ? '-reduced' : ''}`, await read([...all, own, '[data-reason~=a]{--primary-fill:red}'], el, reduced), kept);
  is(`displacement-alone-leaves-transition${reduced ? '-reduced' : ''}`, await read([...all, own, rule('[data-reason~=a]', {x: '40px'})], el, reduced), kept);
}
is('time-replaces-transition', await read([...all, own, rule('[data-reason~=a]', {duration: '0.4s'})], el), {property: 'translate, rotate, transform, opacity', duration: '0.4s'});
is('time-replaces-transition-reduced', await read([...all, own, rule('[data-reason~=a]', {duration: '0.4s', delay: '0.1s'})], el, true), {duration: '0s', delay: '0s'});
// CC-01
is('reason-without-motion-is-left-alone', await read([...all, '@layer components{#t{translate:3px;rotate:5deg;transform:scale(2);opacity:.5}}'], el), {translate: '3px', rotate: '5deg', transform: 'some', opacity: '0.5'});
is('reduced-motion', await read([...all, rule('[data-reason~=a]', M)], el, true), {...still, opacity: '0.2', duration: '0s'});
await read([...all, '@layer components{html{transition:background-color .3s}}', rule('[data-reason~=slow]', {duration: '1s'})], '<p id=t>x</p>');
is('root-keeps-its-transition', await page.evaluate(() => { document.documentElement.dataset.reason = 'slow'; return {property: getComputedStyle(document.documentElement).transitionProperty}; }), {property: 'background-color'});
await read([...all, rule('[data-reason~=slow]', M)], '<p id=t>x</p>');
is('root-never-moves', await page.evaluate(() => { const r = document.documentElement; r.dataset.reason = 'slow'; const s = getComputedStyle(r); return {translate: s.translate, rotate: s.rotate, transform: s.transform, opacity: s.opacity}; }), still);
// A value of the wrong type takes nothing with it but the one input read by the same declaration.
is('delay-without-unit-is-no-delay', await read([...all, rule('[data-reason~=a]', {...M, delay: '0'})], el), {...full, delay: '0s'});
is('wrong-curve-leaves-displacement', await read([...all, rule('[data-reason~=a]', {...M, curve: 'smooth'})], el), {translate: full.translate, rotate: full.rotate, transform: 'some', opacity: '0.2'});
is('wrong-x-leaves-the-rest', await read([...all, rule('[data-reason~=a]', {...M, x: 'red'})], el), {...full, translate: 'none'});
is('curve-reaches-inside', await read([...all, rule('[data-reason~=slow]', {duration: '0.9s', curve: 'linear'})], `<div data-reason=slow>${el}</div>`), {duration: '0.9s', curve: 'linear'});
// z moves in depth, by the viewing distance supplied.
for (const [z, d] of [['-50px', '600px'], ['30px', '200px']]) {
  await read([...all, rule('[data-reason~=a]', {z, perspective: d})], `${el}<p id=e style="transform:perspective(${d}) translateZ(${z})">x</p>`);
  const [got, want] = await page.evaluate(() => ['t', 'e'].map(i => getComputedStyle(document.getElementById(i)).transform)); is(`depth-${z}-${d}`, {transform: got}, {transform: want}); }
// CC-13, CC-01: with nothing supplied, CSS Core changes no property at all, whatever the reasons are called, and supplies no input.
const spec = fs.readFileSync(path.join(here, '../docs/css-core-spec.md'), 'utf8'), section = spec.slice(spec.indexOf('### Physical input'), spec.indexOf('### States'));
const inputs = [...new Set(section.match(/--(?:shape|space|color|font|effect|motion)-[a-z]+(?:-[a-z]+)*/g))];
const everything = async css => { await read(css, '<section id=s data-reason="calm"><button id=t data-reason="felt hospitable caution a">x</button><i id=u>x</i></section>');
  return page.evaluate(inputs => { const o = {}; for (const q of ['html', '#s', '#t', '#u']) { const s = getComputedStyle(document.querySelector(q)); for (const p of s) if (!p.startsWith('--')) o[`${q} ${p}`] = s.getPropertyValue(p); for (const i of inputs) o[`${q} ${i}`] = s.getPropertyValue(i); } return o; }, inputs); };
const differing = (a, b) => ({differing: Object.keys(a).filter(k => a[k] !== b[k]).join(', ')});
is('nothing-supplied-nothing-changed', differing(await everything([]), await everything([order, src('abstract.css'), src('physical.css')])), {differing: ''});
const reset = await everything(all); is('reset-supplies-no-input', {supplied: Object.keys(reset).filter(k => / --/.test(k) && reset[k]).join(', ')}, {supplied: ''});
// CC-05
const focus = async css => { await read(css, '<button id=t data-reason="felt a" data-key=primary>x</button>'); await page.evaluate(() => document.body.prepend(Object.assign(document.createElement('input')))); await page.focus('input');
  return page.evaluate(() => { document.querySelector('#t').focus({focusVisible: true}); const s = getComputedStyle(document.querySelector('#t')); return {style: s.outlineStyle, width: s.outlineWidth, shadow: s.boxShadow}; }); };
is('focus-indicator-untouched', await focus(all), await focus([]));
// CC-12: motion without the reset.
const bare = [order, src('physical.css')];
is('motion-without-reset', await read([...bare, rule('[data-reason~=a]', M)], el), full);
is('no-leak-without-reset', await read([...bare, rule('[data-reason~=b]', M)], `<div data-reason=b>${el}</div>`), {...still, delay: '0s', duration: '0.4s'});
// CC-16: strength, and the files in any order without the page stating it.
const moved = rule('[data-reason~=a]', {x: '40px'}), at = (layer, v) => layer ? `@layer ${layer}{#t{translate:${v}}}` : `:where(#t){translate:${v}}`;
is('motion-over-component', await read([...all, moved, at('components', '1px')], el), {translate: '40px'});
is('utility-over-motion', await read([...all, moved, at('utilities', '2px')], el), {translate: '2px'});
is('unlayered-over-motion', await read([...all, moved, at('', '3px')], el), {translate: '3px'});
for (const files of [['core', 'abstract', 'physical'], ['physical', 'abstract', 'core'], ['abstract', 'core', 'physical']])
  is(`files-in-order-${files.join('-')}`, await read([...files.map(f => src(`${f}.css`)), moved, '@layer components{#t{background-color:rgb(9, 9, 9);translate:1px}}', ':root{--primary-fill:rgb(2, 0, 0)}'], '<button id=t data-key=primary data-reason=a>x</button>'), {fill: 'rgb(2, 0, 0)', translate: '40px'});
// Starting and pressing are standard CSS. The same inputs serve both.
await read([...all, rule('[data-reason~=a]', {duration: '10s', curve: 'linear'}), `@starting-style{${rule('[data-reason~=a]', {x: '100px', opacity: '0'})}}`], '');
const enter = await page.evaluate(() => { document.body.innerHTML = '<p id=t data-reason=a>x</p>'; const t = document.querySelector('#t'); getComputedStyle(t).opacity; const a = t.getAnimations(); a.forEach(x => { x.pause(); x.currentTime = 5000; });
  const s = getComputedStyle(t); return {count: a.length, translate: s.translate, opacity: s.opacity}; });
is('enter-half-way', enter, {count: 2, translate: '50px', opacity: '0.5'});
// A fixed element inside a site-wide reason must still be fixed to the window.
await read([...all, rule('[data-reason~=slow]', {duration: '1s', perspective: '600px'})], '<div style="height:3000px"></div><p id=t style="position:fixed;top:0">x</p>');
is('fixed-stays-fixed', await page.evaluate(() => { document.documentElement.dataset.reason = 'slow'; document.body.dataset.reason = 'slow'; scrollTo(0, 500); return {top: document.querySelector('#t').getBoundingClientRect().top, y: scrollY}; }), {top: 0, y: 500});
// CC-12, CC-16
const fill = ':root{--primary-fill:rgb(2, 0, 0)}', b = '<button id=t class=u data-key=primary>x</button>';
is('role-over-reset', await read([...all, fill], b), {fill: 'rgb(2, 0, 0)'});
is('role-without-reset', await read([order, src('abstract.css'), fill], b), {fill: 'rgb(2, 0, 0)'});
is('role-over-component', await read([...all, fill, '@layer components{.u{background-color:rgb(9, 9, 9)}}'], b), {fill: 'rgb(2, 0, 0)'});
is('utility-over-role', await read([...all, fill, '@layer utilities{.u{background-color:rgb(9, 9, 9)}}'], b), {fill: 'rgb(9, 9, 9)'});
if (process.argv[2]) {
  const tw = fs.readFileSync(process.argv[2], 'utf8'), ex = fs.readFileSync(path.join(here, '../presentation/example.css'), 'utf8') + ':root{--font-body:serif}', pick = ({fill, radius, pad, size, line, family}) => ({fill, radius, pad, size, line, family});
  const plain = '@layer components{.card{background:var(--color-surface);border-width:var(--shape-line);border-radius:var(--shape-surface);padding:calc(var(--space-unit)*6);font-family:var(--font-body);font-size:var(--font-size)}}';
  for (const r of ['usable', 'usable hospitable', 'usable at-ease', 'usable at-ease irreversible']) { const wrap = k => `<div data-reason="${r}"><div id=t class="${k}">x</div></div>`;
    is(`tailwind-equals-plain (${r})`, pick(await read([tw, ex], wrap('bg-surface border-shape rounded-surface p-6 font-body text-body'))), pick(await read([...all, ex, plain], wrap('card')))); }
  is('tailwind-unsupplied-is-neutral', await read([tw], '<div id=t class="bg-surface rounded-surface p-6">x</div>'), {fill: 'rgba(0, 0, 0, 0)', radius: '0px', pad: '0px'});
}
console.log(`layers on ${process.env.BROWSER ?? 'chromium'}: ${n} checks, ${failed} mismatches`); await browser.close(); process.exit(failed ? 1 : 0);
