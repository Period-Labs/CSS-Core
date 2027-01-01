// node conformance/run.mjs [implementation.css]            conformance (CC-01 to CC-10)
// node conformance/run.mjs --brand a.css,b.css [--scope 'class="x"'] [--reason name]   brand check (CC-06, CC-11)
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const playwright = await import('playwright').catch(() => import(process.env.PLAYWRIGHT_PATH));
const here = path.dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2);
const opt = n => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const read = f => fs.readFileSync(f, 'utf8'), src = path.join(here, '../src/abstract.css');
const engine = process.env.BROWSER ?? 'chromium';  // chromium, firefox or webkit
const browser = await playwright[engine].launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {});
const page = await browser.newPage();
const show = async (css, body) => { await page.mouse.move(0, 0);
  await page.setContent(`<!doctype html><style>${[...css, '*{transition:none!important}'].join('</style><style>')}</style><body style="padding:60px">${body}`); };
const look = async (c = {}) => {
  const shot = async () => { const b = await page.locator('#t').boundingBox(); return (await page.screenshot({clip: {x: b.x - 8, y: b.y - 8, width: b.width + 16, height: b.height + 16}})).toString('base64'); };
  let picture = null;
  if (c.hover) { const b = await page.locator('#t').boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); }
  if (c.focus) { const idle = await shot(); await page.keyboard.press('Tab');
    if (!await page.evaluate(() => document.querySelector('#t').matches(':focus-visible'))) throw Error('the target did not receive visible focus');
    picture = await shot(); if (picture === idle) picture = 'no focus indicator'; }
  return {picture, ...await page.evaluate(() => { const s = getComputedStyle(document.querySelector('#t')); return {ink: s.color, fill: s.backgroundColor, line: s.borderTopColor}; })};
};
let failed = 0;

if (opt('--brand')) {
  const css = ['@layer base, css-core;', read(src), ...opt('--brand').split(',').map(read), '@layer base{#t{border:1px solid;background-color:transparent;color:inherit}}'];
  const roles = {key: '', primary: 'data-key=primary', secondary: 'data-key=secondary', strike: 'data-strike'}, reason = opt('--reason');
  const probe = async (attr, t, hover) => { await show(css, `<div ${opt('--scope') ?? ''}><div ${t ? `data-reason="${t}"` : ''}><button id=t ${attr}>x</button></div></div>`);
    const v = await page.evaluate(() => { const s = getComputedStyle(document.querySelector('#t')); return ['ink', 'fill', 'line'].map(c => s.getPropertyValue('--_' + c).trim()).join(''); });
    const l = await look({hover}); return {decided: !!v, look: [l.ink, l.fill, l.line].join(' | ')}; };
  const all = {};
  for (const [r, a] of Object.entries(roles)) { all[r] = {rest: await probe(a), hover: await probe(a, null, true)};
    if (r !== 'key' && !all[r].rest.decided) { failed++; console.log(`UNDECIDED  ${r}`); } }
  if (reason) for (const [r, a] of Object.entries(roles)) { const x = {rest: await probe(a, reason), hover: await probe(a, reason, true)};
    if (x.rest.look !== all[r].rest.look) all[`${r} in ${reason}`] = x; }
  const names = Object.keys(all).filter(n => n === 'key' || all[n].rest.decided);
  for (const a of names) for (const b of names) { if (a === b) continue;
    if (a < b && all[a].rest.look === all[b].rest.look) { failed++; console.log(`SAME       ${a} = ${b}`); }
    else if (all[a].rest.look === all[b].hover.look && all[b].hover.look !== all[b].rest.look) { failed++; console.log(`SAME       ${a} = ${b} on hover`); } }
  console.log(`brand check: ${names.join(', ')} — ${failed} findings`);
} else {
  const V = JSON.parse(read(path.join(here, 'vectors.json'))), core = read(args[0] ?? src); let n = 0;
  for (const c of V.cases) {
    const brand = `:root{${Object.entries(V.brand).filter(([k]) => !c.unset?.includes(k)).map(([k, v]) => `${k}:${v}`).join(';')}}${c.reasons ?? ''}${c.direct ?? ''}`;
    const base = `@layer base{${c.base ?? ''}}`;
    // A focused element must look exactly as if the same colors had been written directly. Computed outline values are not
    // compared, because some engines report the text color there while painting something else.
    const direct = c.focus ? `#t{color:${c.expect.ink};background-color:${c.expect.fill};border-color:${c.expect.line}}` : '';
    await show([base, brand, direct], c.html); const plain = await look(c);
    if (c.focus) c.expect.picture = null;
    for (const [order, css] of [['brand-first', [base, brand, core]], ['core-first', ['@layer base, css-core;', core, base, brand]]]) {
      await show(css, c.html); const got = await look(c); n++;
      for (const [k, v] of Object.entries(c.expect)) if (got[k] !== (v ?? plain[k])) { failed++; console.log(`FAIL ${c.id} [${order}] ${k}: expected ${k === 'picture' ? 'the picture with the colors written directly' : v ?? plain[k]}, got ${k === 'picture' ? 'another' : got[k]}`); }
    }
  }
  console.log(`${V.contract} on ${engine} ${browser.version()}: ${n} runs of ${V.cases.length} cases, ${failed} mismatches`);
}
await browser.close(); process.exit(failed ? 1 : 0);
