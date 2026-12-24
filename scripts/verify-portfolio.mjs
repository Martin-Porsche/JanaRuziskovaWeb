// Real browser checks on an isolated local GitHub Pages-style URL. Never sends email.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const base = '/JanaRuziskovaWeb/';
const mime = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.jpeg':'image/jpeg', '.jpg':'image/jpeg', '.webp':'image/webp' };
const server = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, 'http://127.0.0.1').pathname;
    if (!pathname.startsWith(base)) return res.writeHead(404).end();
    const relative = decodeURIComponent(pathname.slice(base.length)) || 'index.html';
    const file = resolve(root, relative);
    if (!file.startsWith(resolve(root) + sep)) return res.writeHead(403).end();
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': mime[extname(file).toLowerCase()] ?? 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
});
let browser;
let views = 0;
try {
  await new Promise((ok, fail) => server.listen(0, '127.0.0.1', ok).once('error', fail));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const { chromium } = await import(process.env.JANA_PLAYWRIGHT_MODULE ?? 'playwright');
  browser = await chromium.launch({ executablePath: process.env.JANA_BROWSER_EXECUTABLE, headless: true });
  for (const [width, height] of [[320,568],[390,844],[768,1024],[1024,768],[1440,900]]) for (const scale of [100, 200]) {
    const context = await browser.newContext({viewport:{width,height}, serviceWorkers:'block'});
    try {
      await context.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
      const page = await context.newPage();
      const errors = [], unavailable = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', r => { if (new URL(r.url()).origin === origin && r.status() >= 400) unavailable.push(r.url()) });
      for (const file of ['index.html','sluzby.html','galerie.html','kontakt.html','obchodni-podminky.html']) {
        await page.goto(origin+base+file);
        if (scale === 200) {
          const cdp = await context.newCDPSession(page);
          await cdp.send('Page.enable');
          await cdp.send('Page.setFontSizes',{fontSizes:{standard:32,fixed:26}});
          await cdp.detach();
        }
        await page.evaluate(() => document.fonts.ready);
        const m = await page.evaluate(() => ({
          viewport:document.documentElement.clientWidth, width:document.documentElement.scrollWidth,
          h1:document.querySelectorAll('h1').length, missing:[...document.querySelectorAll('[aria-controls],[aria-labelledby],[aria-describedby]')].flatMap(e=>['aria-controls','aria-labelledby','aria-describedby'].flatMap(a => (e.getAttribute(a)||'').split(/\s+/).filter(Boolean).filter(id=>!document.getElementById(id))))
        }));
        assert.equal(m.h1,1,file); assert.deepEqual(m.missing,[],file);
        assert(m.width <= m.viewport+1, `${file} @ ${width}px, ${scale}%: ${JSON.stringify(m)}`); views++;
      }
      assert.deepEqual(errors,[]); assert.deepEqual(unavailable,[]);
    } finally { await context.close(); }
  }
  const ctx = await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  try {
    let submissions = [], reply = 503;
    await ctx.route('**/*', async route => {
      const u = new URL(route.request().url());
      if (u.origin===origin) return route.continue();
      if (u.origin==='https://api.emailjs.com' && u.pathname==='/api/v1.0/email/send' && route.request().method()==='POST') {
        submissions.push(route.request().postDataJSON().template_params);
        return route.fulfill({ status:reply, contentType:'text/plain', headers:{'Access-Control-Allow-Origin':origin},body:reply===200?'OK':'Mock failure' });
      }
      return route.abort();
    });
    const page=await ctx.newPage();
    await page.goto(origin+base+'galerie.html');
    await page.locator('[data-filter=svatebni]').click();
    const items=page.locator('.gallery-item:visible'); assert.equal(await items.count(),4);
    const first=items.first(); await first.focus(); await page.keyboard.press('Enter');
    await page.locator('.lightbox[open]').waitFor(); await page.locator('[data-view=both]').click();
    await page.keyboard.press('Escape'); await page.locator('.lightbox[open]').waitFor({state:'hidden'});
    assert(await first.evaluate(e=>document.activeElement===e), 'Escape restores gallery opener');
    await page.goto(origin+base+'kontakt.html?sluzba=foto');
    assert.equal(await page.locator('#service').inputValue(),'foto');
    assert(await page.locator('[data-form-fallback]').isHidden());
    await page.locator('#name').fill('Testovací osoba'); await page.locator('#email').fill('test@example.invalid');
    await page.locator('#message').fill('Pouze místní testovací poptávka.'); await page.locator('#consent').check();
    await page.locator('#phone').fill('------'); await page.locator('button[type=submit]').click();
    assert.equal(await page.locator('#phone').getAttribute('aria-invalid'),'true'); assert.equal(submissions.length,0);
    await page.locator('#phone').fill('+420 123 456 789'); await page.locator('button[type=submit]').click();
    await page.waitForFunction(()=>!document.querySelector('.contact-form').hasAttribute('aria-busy'));
    assert.equal(submissions.length,1); assert.equal(await page.locator('#name').inputValue(),'Testovací osoba');
    reply=200; await page.locator('button[type=submit]').click(); await page.locator('[data-new-request]').waitFor();
    assert.equal(submissions.length,2); assert.equal(submissions[0].service, submissions[1].service);
    assert.equal(submissions[1].reply_to,'test@example.invalid');
  } finally { await ctx.close(); }
  const unavailableJs=await browser.newContext({viewport:{width:320,height:568}});
  try {
    await unavailableJs.route('**/*',r=>new URL(r.request().url()).origin===origin && !new URL(r.request().url()).pathname.endsWith('/script.js')?r.continue():r.abort());
    const page=await unavailableJs.newPage(); await page.goto(origin+base+'kontakt.html');
    assert(await page.locator('[data-form-fallback] a[href^="mailto:"]').isVisible(), 'fallback visible if JS fails');
    assert(await page.locator('button[type=submit]').isDisabled());
  } finally { await unavailableJs.close(); }
  console.log(`PASS: ${views} responsive page views, gallery filter/dialog/focus, contact validation + mocked retry, unavailable script fallback.`);
} finally { await browser?.close(); await new Promise(ok=>server.close(ok)); }
