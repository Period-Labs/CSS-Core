// node conformance/reasons.mjs page.html [presentation.css ...] [--click selector ...]    CC-17: reasons that supply nothing
// Opens the page in a browser, so reasons written by a script are seen. Each --click is performed in order, and what appears is examined too.
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const playwright = await import('playwright').catch(() => import(process.env.PLAYWRIGHT_PATH));
const files = [], clicks = []; for (let a = process.argv.slice(2), i = 0; i < a.length; i++) a[i] === '--click' ? clicks.push(a[++i]) : files.push(a[i]);
// The inputs are read from the implementation, so this list cannot fall behind it.
const physical = fs.readFileSync(fileURLToPath(new URL('../src/physical.css', import.meta.url)), 'utf8'), head = physical.slice(0, physical.indexOf('*/'));
const inputs = [...new Set(head.match(/--(?:shape|space|color|font|effect|motion)-[a-z-]+/g))];
const root = process.cwd(), types = {'.css': 'text/css', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript'};
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, {'content-type': types[path.extname(f)] ?? 'application/octet-stream'}); fs.createReadStream(f).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await playwright[process.env.BROWSER ?? 'chromium'].launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {});
const page = await browser.newPage(), used = new Set(), supplied = new Set();
const look = async () => { const r = await page.evaluate(inputs => {
  const used = new Set(), supplied = new Set(), role = /^--(?:[\w-]+-)?(?:primary|secondary|strike|disabled)-(?:hover-)?(?:ink|fill|line)$/;
  const all = [...document.querySelectorAll('[data-reason]')], list = e => e.dataset.reason.trim().split(/\s+/).filter(Boolean);
  all.forEach(e => list(e).forEach(r => used.add(r)));
  const unescape = s => s.replace(/\\([0-9a-f]{1,6}) ?|\\(.)/gi, (_, h, c) => h ? String.fromCodePoint(parseInt(h, 16)) : c);
  // When a state holds is not the question here, so states and pseudo-elements are taken out of the selector.
  const resting = s => s.replace(/::[\w-]+/g, '').replace(/:(?:hover|active|focus-visible|focus-within|focus|disabled|enabled|checked|popover-open|target|open)(?![\w-(])/g, '').replace(/(^|[\s>+~,(])(?=$|[\s>+~,)])/g, (m, a) => a);
  const walk = (rules, parent) => { for (const r of rules) { let s = parent;
    if (r.selectorText) s = parent ? (r.selectorText.includes('&') ? r.selectorText.replaceAll('&', `:is(${parent})`) : `:is(${parent}) ${r.selectorText}`) : r.selectorText;
    if (r.style && s && [...r.style].some(p => inputs.includes(p) || role.test(p))) {
      const names = [...s.matchAll(/\[data-reason(?:~|\|)?="((?:[^"\\]|\\.)*)"\]/g)].flatMap(m => unescape(m[1]).split(/\s+/));
      let hit = []; try { hit = [...document.querySelectorAll(resting(s))]; } catch { }
      // A rule counts for a reason when it reaches an element that declares the reason, or one inside it.
      for (const n of names) if (hit.some(e => { for (let x = e; x; x = x.parentElement) if (x.dataset?.reason !== undefined && list(x).includes(n)) return true; })) supplied.add(n); }
    if (r.cssRules) walk(r.cssRules, s); if (r.styleSheet) walk(r.styleSheet.cssRules, parent); } };
  for (const s of document.styleSheets) walk(s.cssRules, '');
  return {used: [...used], supplied: [...supplied]}; }, inputs); r.used.forEach(x => used.add(x)); r.supplied.forEach(x => supplied.add(x)); };
await page.goto(`http://127.0.0.1:${server.address().port}/${path.relative(root, path.resolve(files[0])).split(path.sep).map(encodeURIComponent).join('/')}`);
for (const f of files.slice(1)) await page.addStyleTag({content: fs.readFileSync(f, 'utf8')});
await look(); for (const c of clicks) { await page.click(c); await look(); }
const missing = [...used].filter(r => !supplied.has(r)); missing.forEach(r => console.log(`UNDECIDED  ${r}`));
console.log(`reason check: ${used.size} used, ${missing.length} without values`);
await browser.close(); server.close(); server.closeAllConnections?.(); process.exit(missing.length || !used.size ? 1 : 0);
