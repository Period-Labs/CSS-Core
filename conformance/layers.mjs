// node conformance/layers.mjs [tailwind-build.css]    CC-12 to CC-16
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const playwright = await import('playwright').catch(() => import(process.env.PLAYWRIGHT_PATH));
const here = path.dirname(fileURLToPath(import.meta.url)), src = f => fs.readFileSync(path.join(here, '../src', f), 'utf8');
const browser = await playwright[process.env.BROWSER ?? 'chromium'].launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {});
const page = await browser.newPage(); let failed = 0, n = 0;
const order = '@layer reset, theme, base, components, css-core, utilities;', all = [order, src('core.css'), src('abstract.css'), src('physical.css')];
const look = () => page.evaluate(() => { const t = document.querySelector('#t'); if (!t) return null; const s = getComputedStyle(t);
  return {translate: s.translate, rotate: s.rotate, transform: s.transform === 'none' ? 'none' : 'some', opacity: s.opacity, duration: s.transitionDuration, delay: s.transitionDelay, curve: s.transitionTimingFunction, property: s.transitionProperty,
    fill: s.backgroundColor, radius: s.borderTopLeftRadius, pad: s.paddingLeft, size: s.fontSize, line: s.borderTopWidth, family: s.fontFamily}; });
const read = async (css, body, reduced) => { await page.emulateMedia({reducedMotion: reduced ? 'reduce' : 'no-preference'});
  await page.setContent(`<!doctype html><style>${css.join('</style><style>')}</style><body>${body}`); return look(); };
const is = (id, got, want) => { for (const [k, v] of Object.entries(want)) { n++; if (got[k] !== v) { failed++; console.log(`FAIL ${id} ${k}: expected ${v}, got ${got[k]}`); } } };
const M = {x: '40px', y: '-20px', z: '-50px', rotate: '10deg', opacity: '0.2', duration: '0.4s', curve: 'linear', delay: '0.1s', perspective: '600px'};
const rule = (s, o) => `${s}{${Object.entries(o).map(([k, v]) => `--motion-${k}:${v}`).join(';')}}`, el = '<p id=t data-reason=a>x</p>', still = {translate: 'none', rotate: 'none', transform: 'none', opacity: '1'};
const full = {translate: '40px -20px', rotate: '10deg', transform: 'some', opacity: '0.2', duration: '0.4s', curve: 'linear', delay: '0.1s'};
is('motion', await read([...all, rule('[data-reason~=a]', M)], el), full);
const without = {x: {translate: '0px -20px'}, y: {translate: '40px'}, z: {transform: 'none'}, rotate: {rotate: 'none'}, opacity: {opacity: '1'}, duration: {duration: '0s'}, curve: {curve: 'ease'}, delay: {delay: '0s'}, perspective: {transform: 'none'}};
for (const [k, w] of Object.entries(without)) { const o = {...M}; delete o[k]; is(`without-${k}`, await read([...all, rule('[data-reason~=a]', o)], el), {...full, ...w}); }
// CC-14: reasons compose value by value; the nearer one wins; a displacement stays on its own element.
is('site-and-element', await read([...all, rule('[data-reason~=slow]', {duration: '0.9s', perspective: '600px'}), rule('[data-reason~=a]', {z: '-50px'})], `<div data-reason=slow>${el}</div>`), {...still, transform: 'some', duration: '0.9s'});
is('nearer-wins', await read([...all, rule('[data-reason~=slow]', {duration: '0.9s'}), rule('[data-reason~=a]', {duration: '0.1s'})], `<div data-reason=slow>${el}</div>`), {duration: '0.1s'});
is('two-on-one-element', await read([...all, rule('[data-reason~=a]', {x: '40px'}), rule('[data-reason~=b]', {rotate: '10deg'})], '<p id=t data-reason="a b">x</p>'), {...still, translate: '40px', rotate: '10deg'});
is('displacement-does-not-leak', await read([...all, rule('[data-reason~=b]', M)], `<div data-reason=b>${el}</div>`), {...still, delay: '0s', duration: '0.4s'});
// CC-13: no reason, no motion. CC-01
is('no-reason-no-motion', await read([...all, rule('#t', M)], '<p id=t>x</p>'), {...still, duration: '0s'});
is('reason-without-motion-is-left-alone', await read([...all, '@layer components{#t{translate:3px;transform:scale(2);opacity:.5}}'], el), {translate: '3px', transform: 'some', opacity: '0.5'});
is('reduced-motion', await read([...all, rule('[data-reason~=a]', M)], el, true), {...still, opacity: '0.2', duration: '0s'});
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
