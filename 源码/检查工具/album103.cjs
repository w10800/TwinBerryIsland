'use strict';
// 在完整解压目录里检查 10.3 指南和三册。每个视口使用独立的离线浏览器环境。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

const root = path.resolve(process.argv[2] || path.join(__dirname, '../..'));
const tools = path.join(root, '源码', '检查工具');
const launch = require(require.resolve('./launchCheck10.cjs', {paths: [__dirname, tools]}));
const {chromium} = require(require.resolve('playwright', {
  paths: [__dirname, path.join(tools, '../光照工具'), process.cwd()]
}));
const out = process.env.OUT;
const booksOnly = process.env.BOOK_ONLY === '1';
const views = [
  ['desktop', 1440, 930, 'banyan'], ['phone', 390, 844, 'tinglan'],
  ['wide', 844, 390], ['tablet', 768, 1024]
];

function fileUrl(name) {
  const file = path.join(root, name);
  assert(fs.statSync(file, {throwIfNoEntry: false})?.size > 0, '完整包缺少 ' + name);
  return pathToFileURL(file).href;
}
const preview = name => fileUrl('实机预览/' + name);
const guide = preview('00_10.3_旅行指南.html');
const historyBook = preview('00_第十版实机图鉴.html');
const film = preview('双莓岛_从双帆到月牙湾.mp4');
const road = preview('双莓岛_道路实拍对照册.html');
const floors = preview('月牙湾_逐层图鉴.html');
const comparison = preview('月牙湾_实机对照.html');
const game = fileUrl('双莓岛_一起度假.html');
const maps = ['双莓岛总图', '中央港与月牙湾', '澜江与望星湖', '林野公园与观鸟径']
  .map(name => fileUrl('docs/' + name + '.png'));
const places = ['road=banyan', 'road=tinglan', 'bay=floor032-sail10-01',
  'bay=floor128-crescent-05', 'bay=floor157-laguna-14'].map(key => game + '#' + key);

async function journal({p, press, snap, desktop}) {
  const links = await p.evaluate(async () => {
    await Promise.all([...document.images].map(i => i.decode()));
    return {photos: document.images.length, film: document.querySelector('#film').src,
      history: document.querySelector('footer a').href, urls: [...document.links].map(a => a.href)};
  });
  assert.equal(links.photos, 3);
  assert.equal(links.film, film);
  assert.equal(links.history, historyBook);
  assert.deepEqual(links.urls, [game, film, road, floors, comparison, ...places, ...maps, historyBook]);
  if (desktop) await p.evaluate(async urls => {
    for (const url of urls) {
      const image = new Image();
      image.src = url;
      await image.decode();
    }
  }, maps);
  await snap('guide', true);
  await press('#play');
  await p.waitForFunction(() => document.querySelector('#film').currentTime > 0.4);
  const [w, h, seconds] = await p.locator('#film').evaluate(v => {
    v.pause();
    return [v.videoWidth, v.videoHeight, v.duration];
  });
  assert(w === 1920 && h === 1080 && Math.abs(seconds - 62.5) < 0.01, [w, h, seconds].join(' / '));
}

// 顺序读取页面当前选中的实拍，避免同时常驻上千张解码后的大图。
async function inspectAll(p, kind) {
  const totals = await p.evaluate(async ({kind, game}) => {
    const entries = kind === 'road' ? pages : kind === 'floors' ? all : rows;
    const el = id => document.getElementById(id);
    const destinations = new Set(), ids = new Set();
    let photos = 0, thumbnails = 0, extra = 0;
    for (const [i, row] of entries.entries()) {
      const check = (ok, what) => { if (!ok) throw Error(kind + ' / ' + row.id + ' / ' + what); };
      const shot = async (img, encoded, thumbnail = false) => {
        check(img && !img.hidden && encoded && img.src === 'data:image/webp;base64,' + encoded, '图源');
        if (thumbnail) img.loading = 'eager';
        try { await img.decode(); } catch { check(false, '不能解码 ' + (img.id || '缩略图')); }
        check(img.naturalWidth >= (thumbnail ? 200 : 900) && img.naturalWidth > img.naturalHeight, '尺寸');
        if (thumbnail) thumbnails++; else photos++;
      };
      const jump = key => {
        check(!el('play').hidden && el('play').href === game + '#' + key, '游戏入口 ' + key);
        destinations.add(key);
      };
      check(row.id && !ids.has(row.id), '编号');
      ids.add(row.id);
      if (kind === 'road') {
        show(i, true, false);
        check(el('folio').textContent === String(i + 1).padStart(2, '0') + ' / 77', '页码');
        check(row.road && row.photos.length === 3, '道路数据');
        jump('road=' + row.road);
        await shot(el('first'), row.photos[0]);
        await shot(el('second'), row.photos[1]);
        await shot(document.querySelector('#stops [aria-current="true"] img'), row.photos[2], true);
        if (row.art) {
          show(i, true, true);
          await shot(el('artPhoto'), row.art.photo);
          jump('road=' + row.road);
          extra++;
        }
      } else if (kind === 'floors') {
        show(row);
        jump('bay=' + encodeURIComponent(row.id));
        check(el('goText').textContent === (row.private ? '前往酒店' : '去这一层'), '房卡提示');
        if (row.private) extra++;
        await shot(el('front'), row.pic);
        check(!el('alternate').hidden && row.second, '缺少细节入口');
        el('alternate').click();
        await shot(el('front'), row.second.pic);
        jump('bay=' + encodeURIComponent(row.id));
      } else {
        show(i, false);
        check(el('title').textContent === row.title && el('tab').hidden === !row.old, '对照状态');
        await shot(document.querySelector('#elements [aria-current="true"] img'), row.mini, true);
        await shot(el('new'), row.pic);
        if (row.old) { await shot(el('old'), row.old); extra++; }
        else check(!el('old').hasAttribute('src') && el('old').hidden, '单幅残留旧图');
      }
    }
    if (kind === 'floors' && new Set(entries.map(r => r.buildingId)).size !== 32) throw Error('建筑数');
    return {entries: ids.size, photos, thumbnails, extra, destinations: destinations.size};
  }, {kind, game});
  const expected = {
    road: {entries: 77, photos: 181, thumbnails: 77, extra: 27, destinations: 70},
    floors: {entries: 250, photos: 500, thumbnails: 0, extra: 28, destinations: 250},
    comparison: {entries: 149, photos: 265, thumbnails: 149, extra: 116, destinations: 0}
  };
  assert.deepEqual(totals, expected[kind]);
  console.log(kind, totals.entries, '条，实拍', totals.photos, '张，缩略图', totals.thumbnails, '张');
}

async function enterGame({p, press, snap, destination}) {
  if (booksOnly || !destination) return;
  const [tab] = await Promise.all([p.context().waitForEvent('page'), press('#play')]);
  try {
    await tab.waitForFunction(() => document.body?.dataset.ready === 'true' ||
      document.querySelector('#err')?.hidden === false, null, {timeout: 160000});
    assert.equal(tab.url(), game + '#road=' + destination);
    assert(await tab.evaluate(() => document.body.dataset.ready === 'true' &&
      document.querySelector('#err')?.hidden !== false), '游戏未就绪 ' + destination);
    await snap(destination, false, tab);
    console.log('游戏已就绪 #road=' + destination);
  } finally { await tab.close(); }
}

async function streets(run) {
  const {p, press, snap, desktop, destination} = run;
  const ready = () => p.locator('#stage:not(.pending)').waitFor();
  const target = () => p.locator('#play').evaluate(a => a.href);
  await ready();
  assert.equal(await p.locator('#chapters button').count(), 6);
  assert.equal(await target(), places[0]);
  const stage = p.locator('#stage');
  await stage.scrollIntoViewIfNeeded();
  const box = await stage.boundingBox();
  const x = box.x + box.width * 0.68, y = box.y + box.height / 2;
  if (desktop) {
    await p.mouse.move(box.x + box.width * 0.2, y);
    await p.mouse.down();
    await p.mouse.move(x, y, {steps: 8});
    await p.mouse.up();
  } else await p.touchscreen.tap(x, y);
  await p.waitForFunction(() => Math.abs(Number(document.querySelector('#stage').getAttribute('aria-valuenow')) - 68) < 3);
  const split = await stage.getAttribute('aria-valuenow');
  await press('[data-mode="after"]');
  assert.equal(await stage.getAttribute('aria-valuenow'), '0');
  await press('[data-mode="split"]');
  assert.equal(await stage.getAttribute('aria-valuenow'), split);
  await snap('road');
  await press('#big');
  await press('#scale');
  assert.equal(await p.locator('#scale').getAttribute('aria-pressed'), 'true');
  await press('#exitLens');
  if (destination === 'banyan') await enterGame(run);
  await press('#ahead');
  await ready();
  assert.equal(await target(), places[1]);
  if (destination === 'tinglan') await enterGame(run);
  await press('#searchBtn');
  await p.locator('#search').fill('南屿');
  await p.locator('#search').blur();
  await press('#results button');
  await ready();
  assert.match(await p.locator('#title').innerText(), /南屿/);
  if (desktop) await inspectAll(p, 'road');
}

async function buildings({p, press, snap, desktop}) {
  const front = p.locator('#front'), query = p.locator('#query');
  const check = async () => {
    await front.evaluate(img => img.decode());
    const hash = new URL(p.url()).hash.slice(1);
    assert(hash && await p.locator('#play').evaluate(a => a.href) === game + '#bay=' + hash);
  };
  assert.equal(await p.locator('header a').evaluate(a => a.href), comparison);
  assert.equal(await p.locator('#areas button').count(), 7);
  await check();
  await press('#next');
  await press('#previous');
  for (let i = 0; i < 7; i++) {
    await press('#areas button', i);
    await press('#venues button:last-child');
    await press('#floor button:last-child');
    await check();
  }
  await query.fill('501');
  await query.blur();
  await check();
  assert.equal(await p.locator('#goText').textContent(), '前往酒店');
  await snap('room501');
  await press('#alternate');
  await check();
  assert.equal(await p.locator('#time').textContent(), '细节实拍');
  await query.fill('不存在的地点');
  assert.match(await p.locator('#summary').textContent(), /没有匹配/);
  await query.fill('');
  await query.blur();
  if (desktop) {
    await press('#zoom');
    await p.waitForFunction(() => !!document.fullscreenElement || document.querySelector('#frame').classList.contains('full'));
    await press('#exit');
    await inspectAll(p, 'floors');
  }
}

async function changes({p, press, snap, desktop}) {
  const title = p.locator('#title'), slider = p.locator('#divider');
  const first = await title.textContent();
  await press('#next');
  assert.notEqual(await title.textContent(), first);
  await press('#back');
  assert.equal(await title.textContent(), first);
  await slider.scrollIntoViewIfNeeded();
  const b = await slider.boundingBox();
  await p.mouse.move(b.x + b.width / 4, b.y + b.height / 3);
  await p.mouse.down();
  await p.mouse.move(b.x + b.width * 0.73, b.y + b.height / 3, {steps: 6});
  await p.mouse.up();
  const value = Number(await slider.inputValue());
  assert(value > 69 && value < 78, '改造册分界线 ' + value);
  await press('[data-mode="0"]');
  assert(await slider.isHidden());
  await press('[data-mode="2"]');
  assert(await p.locator('#old').isHidden());
  await press('[data-mode="1"]');
  assert(await slider.isVisible());
  await snap('comparison');
  if (desktop) {
    await press('#help');
    await press('#ok');
    await press('#big');
    await p.waitForFunction(() => !!document.fullscreenElement);
    await press('#closeBig');
  }
  assert.equal(await p.locator('#tabs button').count(), 8);
  for (let i = 0; i < 8; i++) {
    await press('#tabs button', i);
    await p.locator('#new, #old[src]').evaluateAll(images => Promise.all(images.map(img => img.decode())));
    assert.equal(await p.locator('#elements [aria-current="true"]').count(), 1);
  }
  if (desktop) await inspectAll(p, 'comparison');
}

async function viewport(browser, [name, width, height, destination]) {
  const desktop = name === 'desktop', errors = [];
  const context = await browser.newContext({viewport: {width, height}, hasTouch: !desktop,
    isMobile: !desktop, deviceScaleFactor: 1, offline: true, serviceWorkers: 'block'});
  context.setDefaultTimeout(25000);
  context.on('request', r => { if (/^https?:/.test(r.url())) errors.push('页面尝试联网'); });
  context.on('page', page => {
    page.on('pageerror', e => errors.push(e.message.slice(0, 200)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  });
  try {
    await context.addInitScript(() => {
      if (location.protocol === 'file:' && location.hash.startsWith('#road=')) {
        localStorage.setItem('isles.graphics.v8', 'high');
        localStorage.setItem('twinberry.sound10', 'off');
      }
    });
    const p = await context.newPage();
    const press = (selector, index = 0) => {
      const button = p.locator(selector).nth(index);
      return desktop ? button.click() : button.tap();
    };
    const snap = async (key, fullPage = false, page = p) => {
      if (out) await page.screenshot({path: path.join(out, name + '-' + key + '.jpg'), fullPage, quality: 88});
    };
    for (const [url, test] of [[guide, journal], [road, streets], [floors, buildings], [comparison, changes]]) {
      console.log(name, width + '×' + height, test.name);
      await p.goto(url);
      await test({p, press, snap, desktop, destination});
      const scroll = await p.evaluate(() => document.documentElement.scrollWidth);
      assert(scroll <= width + 1, test.name + ' 横向超出 ' + (scroll - width) + 'px');
      assert.deepEqual(errors, []);
    }
  } finally { await context.close(); }
}

(async () => {
  if (out) fs.mkdirSync(out, {recursive: true});
  const browser = await launch(chromium, {headless: true, executablePath: process.env.CHROME_BIN ||
    (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : undefined),
    args: ['--disable-background-networking', '--no-first-run']});
  try {
    for (const view of views) await viewport(browser, view);
    console.log('10.3 旅行指南与三册通过。' + (booksOnly ? 'BOOK_ONLY=1，未启动游戏。' : '已验证双帆环岛和鹭湾弧桥入口。'));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
