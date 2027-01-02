// node conformance/reasons.mjs page.html [presentation.css ...] [--click selector ...]    CC-17: reasons that supply nothing, and values of the wrong type
// Opens the page in a browser, so reasons written by a script are seen. Each --click is performed in order, and what appears is examined too.
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
const playwright = await import('playwright').catch(() => import(process.env.PLAYWRIGHT_PATH));
const files = [], clicks = []; for (let a = process.argv.slice(2), i = 0; i < a.length; i++) a[i] === '--click' ? clicks.push(a[++i]) : files.push(a[i]);
// The inputs are those the specification names.
const spec = fs.readFileSync(new URL('../docs/css-core-spec.md', import.meta.url), 'utf8'), section = spec.slice(spec.indexOf('### Physical input'), spec.indexOf('### States'));
const inputs = [...new Set(section.match(/--(?:shape|space|color|font|effect|motion)-[a-z]+(?:-[a-z]+)*/g))];
const root = process.cwd(), types = {'.css': 'text/css', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript'};
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, {'content-type': types[path.extname(f)] ?? 'application/octet-stream'}); fs.createReadStream(f).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await playwright[process.env.BROWSER ?? 'chromium'].launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {});
const page = await browser.newPage(), seen = {used: new Set(), supplied: new Set(), invalid: new Set(), skipped: new Set()};
const look = async () => { const r = await page.evaluate(inputs => {
  const used = new Set(), supplied = new Set(), invalid = new Set(), skipped = new Set(), role = /^--(?:[\w-]+-)?(?:primary|secondary|strike|disabled)-(?:hover-)?(?:ink|fill|line)$/;
  const list = e => e.dataset.reason.trim().split(/\s+/).filter(Boolean);
  for (const e of document.querySelectorAll('[data-reason]')) { list(e).forEach(r => used.add(r)); if (e.dataset.reason && !list(e).length) invalid.add(`data-reason="${e.dataset.reason}" on <${e.localName}>: only spaces`); }
  const reads = {'--motion-x': 'margin-left', '--motion-y': 'margin-left', '--motion-z': 'letter-spacing', '--motion-rotate': 'rotate', '--motion-opacity': 'opacity', '--motion-duration': 'transition-duration', '--motion-delay': 'transition-delay', '--motion-curve': 'transition-timing-function', '--motion-perspective': 'perspective'};
  const unescape = s => s.replace(/\\([0-9a-f]{1,6}) ?|\\(.)/gi, (_, h, c) => h ? String.fromCodePoint(parseInt(h, 16)) : c);
  // When a state holds is not the question here, so a state is read as "any element", and its negation as nothing.
  const state = '(?:hover|active|focus-visible|focus-within|focus|disabled|enabled|checked|popover-open|target|open)(?![\\w(-])';
  const resting = s => s.replace(/::[\w-]+(?:\([^)]*\))?/g, '').replace(new RegExp(`:not\\(\\s*:${state}\\s*\\)`, 'g'), ':is(*)').replace(new RegExp(`:${state}`, 'g'), ':is(*)');
  // A reason named inside :not() is the one the rule is not for.
  const positive = s => { let o = '', i = 0; while (i < s.length) { if (s.startsWith(':not(', i)) { let d = 1; i += 5; while (i < s.length && d) { if (s[i] === '(') d++; if (s[i] === ')') d--; i++; } } else o += s[i++]; } return o; };
  const value = (e, v) => { e.style.setProperty('--_probe', v); const r = getComputedStyle(e).getPropertyValue('--_probe').trim(); e.style.removeProperty('--_probe'); return r; };
  const walk = (rules, parent) => { for (const r of rules) { let s = parent;
    if (r.media && !matchMedia(r.media.mediaText).matches && !/prefers-reduced-motion/.test(r.media.mediaText)) continue;
    if (r.constructor.name === 'CSSSupportsRule' && !CSS.supports(r.conditionText)) continue;
    if (r.selectorText) s = parent ? (r.selectorText.includes('&') ? r.selectorText.replaceAll('&', `:is(${parent})`) : `:is(${parent}) ${r.selectorText}`) : r.selectorText;
    const given = r.style && s ? [...r.style].filter(p => inputs.includes(p) || role.test(p)) : [];
    if (given.length) { const names = [...positive(s).matchAll(/\[data-reason(?:~|\|)?="((?:[^"\\]|\\.)*)"(?: [is])?\]/g)].flatMap(m => unescape(m[1]).split(/\s+/));
      let hit = []; try { hit = [...document.querySelectorAll(resting(s))]; } catch { if (names.length) skipped.add(`selector ${s}`); }
      for (const e of hit) for (const p of given) { const raw = r.style.getPropertyValue(p), v = value(e, raw); if (!v && raw.trim()) continue;
        if (!v || (reads[p] && !CSS.supports(reads[p], v))) { invalid.add(`${p}: ${raw.trim() || '(empty)'} in ${s}`); continue; }
        // A rule counts for a reason when it reaches an element that declares the reason, or one inside it.
        for (const n of names) for (let x = e; x; x = x.parentElement) if (x.dataset?.reason !== undefined && list(x).includes(n)) { supplied.add(n); break; } } }
    if (r.cssRules) walk(r.cssRules, s); if (r.styleSheet) sheet(r.styleSheet, parent); } };
  const sheet = (s, parent) => { let rules; try { rules = s.cssRules; } catch { return skipped.add(`stylesheet ${s.href}`); } walk(rules, parent); };
  for (const s of document.styleSheets) sheet(s, '');
  return {used: [...used], supplied: [...supplied], invalid: [...invalid], skipped: [...skipped]}; }, inputs);
  for (const k in seen) r[k].forEach(x => seen[k].add(x)); };
await page.goto(`http://127.0.0.1:${server.address().port}/${path.relative(root, path.resolve(files[0])).split(path.sep).map(encodeURIComponent).join('/')}`);
for (const f of files.slice(1)) await page.addStyleTag({content: fs.readFileSync(f, 'utf8')});
await look(); for (const c of clicks) { await page.click(c); await look(); }
const missing = [...seen.used].filter(r => !seen.supplied.has(r)); missing.forEach(r => console.log(`UNDECIDED  ${r}`));
seen.invalid.forEach(x => console.log(`INVALID    ${x}`)); seen.skipped.forEach(x => console.log(`NOT READ   ${x}`));
console.log(`reason check: ${seen.used.size} used, ${missing.length} without values, ${seen.invalid.size} invalid`);
await browser.close(); server.close(); server.closeAllConnections?.(); process.exit(missing.length || seen.invalid.size || !seen.used.size ? 1 : 0);
