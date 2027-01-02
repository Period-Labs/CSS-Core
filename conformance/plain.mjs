// node conformance/plain.mjs    examines the plain Presentation: that every number follows an origin, and what its README states.
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath, pathToFileURL} from 'node:url';
const load = async (name, env) => await import(name).catch(() => import(process.env[env]));
const sass = await load('sass', 'SASS_PATH_MJS'), playwright = await load('playwright', 'PLAYWRIGHT_PATH');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), at = f => path.join(root, 'examples/plain', f);
let n = 0, failed = 0; const is = (id, got, want = true) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { failed++; console.log(`FAIL ${id}: expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`); } };
for (const f of ['plain', 'refined']) is(`${f}.css is up to date`, sass.compile(at(`${f}.scss`)).css.trim(), fs.readFileSync(at(`${f}.css`), 'utf8').trim());
// No length, time or color stands outside the origins. em is a multiple of the text it stands in.
const css = fs.readFileSync(at('plain.css'), 'utf8'), start = css.indexOf(':root {'), end = css.indexOf('}', start), rest = css.slice(end);
is('nothing absolute outside the origins', rest.match(/#[0-9a-f]{3,8}\b|\b(white|black|rgba?|hsla?|oklch)\b(?!-)|(?<![\w-])\d*\.?\d+(px|rem|pt|pc|cm|mm|in|vw|vh|ms|s)\b/gi) ?? [], []);
const origins = Object.fromEntries([...css.slice(start, end).matchAll(/--plain-(\w+): ([^;]+)/g)].map(m => [m[1], m[2]])); is('origins', Object.keys(origins), ['text', 'step', 'lead', 'space', 'round', 'time', 'ink', 'ground', 'key']);

const browser = await playwright[process.env.BROWSER ?? 'chromium'].launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {}), page = await browser.newPage({viewport: {width: 1600, height: 900}});
await page.goto(pathToFileURL(at('index.html')).href); await page.addStyleTag({content: '*{transition:none!important}'});
const set = v => page.evaluate(v => { const s = document.documentElement.style; s.cssText = ''; for (const k in v) s.setProperty(`--plain-${k}`, v[k]); }, v);
const read = () => page.evaluate(() => { const px = {}; document.querySelectorAll('body, body *').forEach((e, i) => { const s = getComputedStyle(e); for (const p of ['fontSize', 'lineHeight', 'paddingTop', 'paddingLeft', 'paddingBottom', 'marginTop', 'borderTopWidth', 'borderBottomWidth', 'borderTopLeftRadius', 'maxWidth', 'rowGap', 'columnGap']) { const v = parseFloat(s[p]); if (v && !s[p].endsWith('%')) px[`${i} ${e.tagName} ${p}`] = v; } }); return px; });
const moved = (a, b) => Object.fromEntries(Object.keys(a).map(k => [k, b[k] / a[k]]));
// The origin of text carries every length with it. main and its neighbours stand in the middle of the page, which does not grow.
const inPage = k => /(HEADER|FOOTER) padding(Left|Right)|(MAIN) margin/.test(k), one = await read(); await set({text: '2rem'}); const two = moved(one, await read());
is('twice the text, twice every length', Object.entries(two).filter(([k, v]) => !inPage(k) && Math.abs(v - 2) > .03), []); is('and there are many', Object.keys(two).length > 150);
// Every other origin moves what it stands for, and not the size of text.
const changes = async v => { await set(v); const m = moved(one, await read()); return [...new Set(Object.entries(m).filter(([, x]) => Math.abs(x - 1) > .02).map(([k]) => k.split(' ')[2]))].sort(); };
is('space', await changes({space: 2}), ['columnGap', 'marginTop', 'paddingBottom', 'paddingLeft', 'paddingTop', 'rowGap']); is('round', await changes({round: 2}), ['borderTopLeftRadius']);
is('step moves text', (await changes({step: 1.5})).includes('fontSize')); is('lead moves lines', (await changes({lead: 2})).includes('lineHeight'));

for (const sheet of ['plain', 'refined']) {
  await set({}); await page.evaluate(f => new Promise(done => { const l = document.querySelector('link'); l.onload = done; l.href = f; }), `${sheet}.css?${sheet}`);
  const facts = await page.evaluate(() => {
    const c = document.createElement('canvas').getContext('2d', {willReadFrequently: true}), rgb = v => { c.clearRect(0, 0, 1, 1); c.fillStyle = v; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data]; };
    const light = v => rgb(v).slice(0, 3).map(x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0), ratio = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
    const ground = e => { for (; e; e = e.parentElement) { const v = getComputedStyle(e).backgroundColor; if (rgb(v)[3]) return v; } return 'white'; };
    const shown = [...document.querySelectorAll('body *')].filter(e => e.checkVisibility() && e.getClientRects().length), own = shown.filter(e => [...e.childNodes].some(t => t.nodeType === 3 && t.data.trim()) && e.tagName !== 'OPTION');
    const p = document.querySelector('main > p'), size = parseFloat(getComputedStyle(p).fontSize);
    return {text: Math.min(...own.map(e => ratio(getComputedStyle(e).color, ground(e)))), field: Math.min(...shown.filter(e => e.matches('input:not([type=checkbox]), select, textarea')).map(e => ratio(getComputedStyle(e).borderTopColor, ground(e.parentElement)))),
      line: parseFloat(getComputedStyle(p).lineHeight) / size, chars: p.getBoundingClientRect().width / size, body: size, small: Math.min(...own.map(e => parseFloat(getComputedStyle(e).fontSize))),
      press: Math.min(...shown.filter(e => e.matches('button, input:not([type=checkbox]), select')).map(e => e.getBoundingClientRect().height)), link: Math.min(...shown.filter(e => e.matches('nav a, summary, label:has(input)')).map(e => e.getBoundingClientRect().height)),
      edges: [document.querySelector('header strong').getBoundingClientRect().left - document.querySelector('h1').getBoundingClientRect().left].map(Math.round), fields: [...document.querySelectorAll('#name, #kind')].map(e => e.getBoundingClientRect().height)};
  });
  is(`${sheet}: text contrast 4.5`, facts.text >= 4.5 || facts.text); is(`${sheet}: field contrast 3`, facts.field >= 3 || facts.field); is(`${sheet}: body 16px`, facts.body, 16); is(`${sheet}: small text 14px`, facts.small >= 14 || facts.small); is(`${sheet}: line 1.5`, facts.line >= 1.5 || facts.line); is(`${sheet}: 40 characters`, facts.chars <= 40.01 || facts.chars);
  is(`${sheet}: height to press 44px`, facts.press >= 44 || facts.press); is(`${sheet}: links 24px`, facts.link >= 24 || facts.link); is(`${sheet}: one left edge`, facts.edges, [0]); is(`${sheet}: one height of field`, Math.abs(facts.fields[0] - facts.fields[1]) <= 1 || facts.fields);
  for (const w of [320, 390, 768, 1280]) { await page.setViewportSize({width: w, height: 800}); is(`${sheet}: fits ${w}`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); } await page.setViewportSize({width: 1600, height: 900});
}
// A site's own rule is stronger, however simple.
await page.addStyleTag({content: 'h1 { color: rgb(1, 2, 3); } p { max-width: none; }'}); is('a site wins', await page.evaluate(() => [getComputedStyle(document.querySelector('h1')).color, getComputedStyle(document.querySelector('main > p')).maxWidth]), ['rgb(1, 2, 3)', 'none']);
await browser.close(); console.log(`plain on ${process.env.BROWSER ?? 'chromium'}: ${n} checks, ${failed} mismatches`); process.exit(failed ? 1 : 0);
