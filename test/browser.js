// Starts a real browser with the extension in it, and a small website that sends all kinds of files.
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import puppeteer from 'puppeteer';

const EXTENSION = resolve(import.meta.dirname, '../extension');

/** /slow/trip.zip takes 3 seconds, /long/ takes 12, /quick/ is instant, /nosize/ doesn't say how big it is, /broken/ stops halfway, and /flaky/ breaks 12 times before it works. */
async function startSite() {
  const tries = {};
  const server = createServer(async ({ url, headers: { range } }, response) => {
    const [, kind, name] = url.split('/');
    if (!name) return response.writeHead(200, { 'content-type': 'text/html' }).end('<h1>Files</h1>');
    const parts = kind === 'quick' ? 1 : 20, part = Buffer.alloc(100_000, name);
    const headers = { 'content-type': 'application/octet-stream', 'content-disposition': `attachment; filename="${name}"` };
    const from = kind === 'flaky' && range ? Number(range.match(/\d+/)[0]) : 0, size = parts * part.length;
    if (kind !== 'nosize') headers['content-length'] = size - from;
    if (kind === 'flaky') Object.assign(headers, { etag: `"${name}"`, 'accept-ranges': 'bytes', ...from && { 'content-range': `bytes ${from}-${size - 1}/${size}` } });
    const time = tries[url] = (tries[url] ?? 0) + 1;
    response.writeHead(from ? 206 : 200, headers);
    if (from) response.write(Buffer.alloc((part.length - from % part.length) % part.length, name));
    for (let i = Math.ceil(from / part.length); i < parts; i++) {
      if ((kind === 'broken' && i === 8) || (kind === 'flaky' && time < 13 && i === time)) return response.destroy();
      response.write(part);
      if (kind !== 'quick') await sleep(kind === 'long' ? 600 : 150);
    }
    response.end();
  });
  await new Promise(ready => server.listen(0, '127.0.0.1', ready));
  return { server, site: `http://127.0.0.1:${server.address().port}` };
}

export async function start() {
  const { server, site } = await startSite();
  const browser = await puppeteer.launch({
    headless: false,
    pipe: true,
    enableExtensions: true,
    executablePath: process.env.BROWSER || undefined,
    channel: process.env.BROWSER ? undefined : process.env.CHANNEL || undefined,
    args: ['--no-first-run', ...process.env.CI || process.getuid?.() === 0 ? ['--no-sandbox'] : []],
  });
  const id = await browser.installExtension(EXTENSION);
  const hello = await browser.waitForTarget(target => target.url().includes('choose.html?welcome'), { timeout: 15000 });
  const welcome = await hello.page();

  let page;

  return {
    browser, id, welcome,
    /** Runs something inside the extension, from its own page, so it works even when the helper is asleep. */
    inside: (run, ...values) => welcome.evaluate(run, ...values),
    batch: () => welcome.evaluate(async () => (await chrome.storage.session.get('batch')).batch ?? null),
    /** Clicks a link to a file. Every file gets a new tab, because browsers don't let one page start many downloads by itself. */
    async get(kind, name) {
      await page?.close();
      page = await browser.newPage();
      await page.goto(site);
      for (let i = 0; i < 40 && browser.targets().some(target => target.url().includes('panel.html')); i++) await sleep(50); // a new tab closes the panel
      await page.evaluate(href => { const link = document.createElement('a'); link.href = href; document.body.append(link); link.click(); }, `/${kind}/${name}`);
    },
    async until(what, check, limit = 20000) {
      const end = Date.now() + limit;
      for (;;) {
        const batch = await this.batch();
        if (await check(batch)) return batch;
        if (Date.now() > end) throw new Error(`Waited too long for: ${what}. Last seen: ${JSON.stringify(batch)}`);
        await sleep(60);
      }
    },
    /** What a click on the head does. */
    async openPanel() {
      // The browser says no while the last panel is still closing. A person would click again.
      for (const end = Date.now() + 5000; ; await sleep(100)) {
        try {
          await welcome.bringToFront();
          await page?.bringToFront();
          await this.inside(() => chrome.action.openPopup());
          return this.panel();
        } catch (error) {
          if (Date.now() > end) throw error;
        }
      }
    },
    /** The red mark on the head. It's drawn a moment after the extension knows about the problem. */
    async redMark(limit = 3000) {
      for (const end = Date.now() + limit; await this.inside(() => chrome.action.getBadgeText({})) !== '!'; await sleep(30)) {
        if (Date.now() > end) throw new Error('The red mark is missing');
      }
    },
    /** The panel, if it is open. */
    async panel(limit = 4000) {
      const target = await browser.waitForTarget(target => target.url().includes('panel.html'), { timeout: limit }).catch(() => null);
      return target && target.asPage();
    },
    /** What a click anywhere else does. */
    async closePanel() {
      await (await this.panel(300))?.close();
    },
    /** Chrome does this by itself when an extension has nothing to do for a while. */
    async putToSleep() {
      const helper = browser.targets().find(target => target.type() === 'service_worker' && target.url().includes(id));
      await (await helper.worker()).close();
    },
    async tidyUp() {
      await this.inside(async () => {
        for (const { id, state } of await chrome.downloads.search({})) {
          if (state === 'in_progress') await chrome.downloads.cancel(id);
          await chrome.downloads.removeFile(id).catch(() => {});
          await chrome.downloads.erase({ id });
        }
        await chrome.storage.session.clear();
      });
    },
    async stop() {
      await this.tidyUp();
      await browser.close();
      server.closeAllConnections();
      server.close();
    },
  };
}
