'use strict';
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { createHash } = require('node:crypto');
const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
const html = read('index.html');
const worker = read('sw.js');
const build = html.match(/name="praxis-build" content="(\d+)"/)?.[1];
assert.ok(build && worker.includes("const RELEASE = '" + build + "'"), 'build identifier matches offline release');
for (const name of ['app.js', 'styles.css', 'legal.js', 'legal-texts.js']) {
  const tag = html.match(new RegExp('(\\./' + name.replace('.', '\\.') + '\\?v=\\d+)'))?.[1];
  assert.ok(tag, name + ' is versioned in the app shell');
  assert.ok(worker.includes("'" + tag + "'"), name + ' matches worker asset version');
}
const inline = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(inline, 'startup diagnostic exists');
const hash = createHash('sha256').update(inline).digest('base64');
assert.ok(html.includes("'sha256-" + hash + "'"), 'startup diagnostic matches CSP hash');
const manifest = JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.scope, './');
assert.equal(manifest.start_url, './');
assert.equal(manifest.name, 'Stamilevo: Becoming');
assert.equal(manifest.short_name, manifest.name, 'even compact installation label uses the full brand name');
assert.ok(html.includes('name="apple-mobile-web-app-title" content="Stamilevo: Becoming"'));
assert.equal(manifest.description, 'Your potential, in motion.');
assert.ok(html.includes('<title>Stamilevo: Becoming</title>'));
const font = './assets/praxis-wordmark.ttf';
assert.ok(read('styles.css').includes(font), 'local wordmark is declared');
assert.ok(worker.includes(font), 'local wordmark is cached for offline use');
assert.ok(read('.github/workflows/pages.yml').includes(font.slice(2)), 'local wordmark is included in the published artifact');
const mark = './assets/becoming-circle-mark.svg';
assert.ok(html.includes(mark), 'favicon references the brand mark');
assert.ok(read('app.js').includes('./assets/becoming-app-icon-192.png'), 'Home references the approved installation icon');
const touchIcon = './assets/becoming-app-icon-180.png';
assert.ok(html.includes('rel="apple-touch-icon" sizes="180x180" href="' + touchIcon + '"'), 'iPhone install icon is linked');
assert.deepEqual(manifest.icons.map(x => x.sizes), ['192x192', '512x512']);
for (const url of [mark,touchIcon,...manifest.icons.map(x => x.src)]) {
  assert.ok(worker.includes(url), 'asset is included in the offline shell: ' + url);
  assert.ok(read('.github/workflows/pages.yml').includes(url.slice(2)), 'asset is included in the published artifact: ' + url);
  if (url.endsWith('.png')) {
    const n = Number(url.match(/-(\d+)\.png$/)[1]);
    const bytes = readFileSync(join(__dirname, '..', url));
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
    assert.equal(bytes.readUInt32BE(16), n);
    assert.equal(bytes.readUInt32BE(20), n);
    assert.equal(bytes[25], 2, 'Becoming install icon is RGB, fully opaque without alpha');
  }
}
assert.ok(worker.includes('./assets/Becoming-Legal-Package.pdf'), 'the legal PDF is cached offline');
assert.ok(read('.github/workflows/pages.yml').includes('assets/Becoming-Legal-Package.pdf'), 'the legal PDF is published');
console.log('PASS: versions, scope and startup content policy match the release');

assert(worker.includes('./assets/becoming-wordmark.svg'));assert(read('.github/workflows/pages.yml').includes('assets/becoming-wordmark.svg'));assert(read('app.js').includes('stamilevo-becoming-wordmark.svg')&&read('app.js').includes('becoming-brand-title'));
const familyMark='./assets/stamilevo-becoming-wordmark.svg';
assert(html.includes(familyMark));
assert(worker.includes(familyMark));
assert(worker.includes('Pearl silver wordmark has not finished propagating.'), 'offline worker guards against stale gradient artwork');
assert(read('.github/workflows/pages.yml').includes(familyMark.slice(2)));
assert(read('assets/stamilevo-becoming-wordmark.svg').includes('aria-label="Stamilevo: Becoming"'));
assert.equal(manifest.theme_color,'#C7DCF8');
assert(html.includes('name="theme-color" content="#C7DCF8"'));
assert(read('styles.css').includes('linear-gradient(180deg,#C7DCF8 0px'));
const pearl = read('assets/stamilevo-becoming-wordmark.svg');
assert(pearl.includes('fill="#F4F7FA"') && pearl.includes('fill="#26455f"'));
assert(pearl.includes('fill="#66819D"') && pearl.includes('fill="#7890A8"'));
assert(!/linearGradient|url\(#chrome\)|<filter|blur/i.test(pearl), 'wordmark has solid colors and no gradient or blur');
assert.equal(manifest.background_color, '#C7DCF8', 'launch canvas matches theme color');
assert(read('styles.css').includes('min-height:100dvh;background:#C7DCF8 linear-gradient(180deg,#C7DCF8 0px'), 'native status canvas keeps the exact family color as gradient fallback');
assert(read('styles.css').includes('#e6f0fe 100%) no-repeat!important'), 'root gradient reaches the bottom inset in the body color');
assert(/body\{\s*background:transparent!important/.test(read('styles.css')),'body is transparent to the single canvas');
console.log('PASS: solid Pearl silver artwork, stale-artwork protection, launch color and continuous header-safe-area color');

assert.equal(String(JSON.parse(read('version.json')).build),build);
assert(read('.github/workflows/pages.yml').includes('version.json ../site/'),'network release metadata is published');
assert(!worker.includes("asset('./version.json')"),'version metadata never enters the offline cache');
assert(worker.includes('PRAXIS_GET_RELEASE')&&read('legal.js').includes('./version.json?check='));
console.log('PASS: independent network release metadata, reload identity and cache-busting updater published coherently');

assert(html.includes('navigator.standalone===true')&&html.includes("classList.add('stamilevo-installed')"),'iOS installed-mode detection includes the native navigator fallback');
assert(read('styles.css').includes(':root.stamilevo-installed{min-height:100dvh;background:#C7DCF8 linear-gradient(180deg,#C7DCF8 0px'));
assert(html.includes('name="apple-mobile-web-app-status-bar-style" content="default"'),'status text remains dark');
console.log('PASS: one continuous native status-area-to-bottom canvas and iOS standalone fallback');
