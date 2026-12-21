// Quiz in demo mode: one page hosts (with bots), a second page joins with the code over the demo channel,
// answers in its own language, and both reach the results.
import { chromium } from 'playwright';
import { createServer } from 'http';
import { readFile, mkdir } from 'fs/promises';
import { extname, join } from 'path';

const root = new URL('..', import.meta.url).pathname;
const types = { '.woff': 'font/woff', '.json': 'application/json', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (req, res) => {
  const p = join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  let file; try { file = await readFile(p); } catch { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(file);
}).listen(0);
const url = `http://localhost:${server.address().port}/`;
await mkdir(join(root, 'tests/shots'), { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const errors = [];
const check = (c, m) => { if (!c) errors.push('FAIL: ' + m); };
const shot = (p, n) => p.screenshot({ path: join(root, 'tests/shots', n + '.png') });
async function open(id) {
  const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message));
  await p.goto(url); await p.waitForSelector('.login, .hello'); if (await p.locator('[data-act="demo-on"]').count()) { await p.click('[data-act="demo-on"]'); await p.waitForSelector('.demo-banner'); }
  await p.goto(url + '#/me'); const b = p.locator('[data-act="switch"]'); if (await b.count()) await b.click();
  await p.click(`[data-act="login"][data-id="${id}"]`); await p.waitForSelector('.hello');
  await p.goto(url + '#/games'); await p.waitForSelector('[data-act="qz-host"]');
  return p;
}
const host = await open('c1');
await host.setViewportSize({ width: 1280, height: 720 });
await host.click('[data-act="qz-host"]'); await host.waitForSelector('.qz-setup');
check(await host.locator('.qz-chip').count() >= 14, 'setup shows categories, counts and times');
await host.click('[data-q="n"][data-v="10"]'); await host.click('[data-q="time"][data-v="15"]');
await shot(host, 'q1-setup');
await host.click('[data-q="open"]'); await host.waitForSelector('.qz-code');
const code = (await host.locator('.qz-code').innerText()).replace(/\D/g, '');
check(code.length === 6, 'six-digit room code');
await host.waitForFunction(() => document.querySelectorAll('.qz-names span').length >= 3);

const pl = await open('p8');
await pl.click('[data-act="qz-join"]'); await pl.fill('#qzc', code); await pl.click('#qzgo');
await pl.waitForSelector('.qz-ok-ic', { timeout: 8000 });
await host.waitForFunction(n => document.querySelectorAll('.qz-names span').length >= n, 6);
await shot(host, 'q2-lobby');
await host.click('[data-q="start"]');
for (let i = 0; i < 10; i++) {
  await pl.waitForSelector('.qz-grid.qz-ph .qz-a', { timeout: 20000 });
  if (i === 0) { await shot(host, 'q3-question'); await shot(pl, 'q4-phone'); check(await pl.locator('.qz-grid.qz-ph .qz-a').count() === 4, 'four answers on the phone'); }
  await pl.locator('.qz-grid.qz-ph .qz-a').nth(i % 4).click();
  await host.waitForSelector('.qz-rev', { timeout: 20000 });
  await pl.waitForSelector('.qz-res', { timeout: 8000 });
  if (i === 0) { await shot(host, 'q5-reveal'); await shot(pl, 'q6-phone-result'); }
  await host.click('[data-q="next"]');
}
await host.waitForSelector('.qz-podium'); await pl.waitForSelector('.qz-board li');
await shot(host, 'q7-podium'); await shot(pl, 'q8-phone-end');
check(await host.locator('.qz-board li, .qz-pod span').count() >= 6, 'everyone on the final board');
await host.click('[data-q="x"]'); check(await host.locator('#qz').count() === 0, 'quiz closes');
await browser.close(); server.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('quiz ok');
