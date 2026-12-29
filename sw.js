/* Copyright (c) 2026 Salim El Khoury. All Rights Reserved for proprietary material. Third-party rights and the applicable terms in LICENSE and legal/THIRD-PARTY.md prevail. */
'use strict';

// A complete, coherent release waits until all old windows close OR a user
// explicitly requests activation from the only open Stamilevo: Becoming window.
// Match these versioned asset URLs to index.html.
const RELEASE = '11';
const scope = new URL(self.registration.scope);
const asset = path => new URL(path, scope).href;
// Keep the original cache prefix so this release can retire the previous cache.
const PREFIX = 'becoming-shell:' + scope.href + ':';
const CACHE = PREFIX + RELEASE;
const HOME = asset('./');
const INDEX = asset('./index.html');
const CSS = asset('./styles.css?v=11');
const APP = asset('./app.js?v=11');
const LEGAL = asset('./legal.js?v=11');
const TEXTS = asset('./legal-texts.js?v=11');
const LEGAL_PDF = asset('./assets/Becoming-Legal-Package.pdf');
const WORDMARK = asset('./assets/stamilevo-becoming-wordmark.svg');
const CLASSICS=asset('./assets/praxis-classics.js?v=11');
const ASSETS = new Set([CLASSICS, CSS, APP, LEGAL, TEXTS, LEGAL_PDF, asset('./manifest.webmanifest'), asset('./assets/praxis-wordmark.ttf'), asset('./assets/becoming-wordmark.ttf'), asset('./assets/becoming-wordmark.svg'), WORDMARK,
  asset('./assets/becoming-circle-mark.svg'), asset('./assets/becoming-app-icon-180.png'), asset('./assets/becoming-app-icon-192.png'), asset('./assets/becoming-app-icon-512.png')]);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      await Promise.all([HOME, INDEX, ...ASSETS].map(async url => {
        const fresh=new URL(url);
        fresh.searchParams.set('_release', RELEASE);
        const response=await fetch(fresh.href,{cache:'reload'});
        if(!response.ok)throw new Error('Release asset unavailable: '+url);
        await cache.put(url,response);
      }));
      for (const url of [HOME, INDEX]) {
        const html = await (await cache.match(url)).text();
        if (!html.includes('./assets/praxis-classics.js?v=11') || !html.includes('./styles.css?v=11') || !html.includes('./app.js?v=11') || !html.includes('./legal.js?v=11') || !html.includes('./legal-texts.js?v=11') || !html.includes('name="praxis-build" content="'+RELEASE+'"')) {
          throw new Error('Stamilevo: Becoming release has not finished propagating.');
        }
      }
      const updater = await (await cache.match(LEGAL)).text();
      if (!updater.includes('PRAXIS_GET_RELEASE') || !updater.includes('./version.json?check=')) throw new Error('Stamilevo: Becoming updater has not finished propagating.');
      const mark = await (await cache.match(WORDMARK)).text();
      if (!mark.includes('fill="#F4F7FA"') || mark.includes('linearGradient')) {
        throw new Error('Stamilevo: Becoming Pearl silver wordmark has not finished propagating.');
      }
      for (const [url, type] of [[WORDMARK, /image\/svg\+xml/i], [CLASSICS, /javascript/i], [APP, /javascript/i], [LEGAL, /javascript/i], [TEXTS, /javascript/i], [LEGAL_PDF, /application\/pdf/i], [CSS, /text\/css/i]]) {
        if (!type.test((await cache.match(url)).headers.get('Content-Type') || '')) {
          throw new Error('Stamilevo: Becoming release contains an unexpected asset type.');
        }
      }
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});

// The install event fully verifies the new offline shell before this worker waits.
// Only an explicit request from a Stamilevo: Becoming page can promote a waiting worker.
// Refuse if another Stamilevo: Becoming window could have an unfinished editor or timer.
function praxisWindow(client) {
  try {
    const u = new URL(client.url);
    return u.origin === scope.origin && u.pathname.startsWith(scope.pathname);
  } catch (_) { return false; }
}
self.addEventListener('message', event => {
  if (event.data?.type === 'PRAXIS_GET_RELEASE') {
    const from=event.source;
    if(from?.type==='window'&&praxisWindow(from)&&event.ports?.[0])event.ports[0].postMessage({type:'PRAXIS_RELEASE',release:RELEASE});
    return;
  }
  if (event.data?.type !== 'PRAXIS_APPLY_UPDATE') return;
  event.waitUntil((async () => {
    const from = event.source;
    const reply = result => {
      if (event.ports?.[0]) event.ports[0].postMessage({type:'PRAXIS_UPDATE_RESULT', result});
      else from?.postMessage({type:'PRAXIS_UPDATE_RESULT', result});
    };
    if (!from || from.type !== 'window' || !praxisWindow(from)) {reply('denied'); return;}
    try {
      const windows = await self.clients.matchAll({type:'window',includeUncontrolled:true});
      if (windows.some(c => c.id !== from.id && praxisWindow(c))) {reply('other-windows'); return;}
      reply('activating');
      await self.skipWaiting();
    } catch (_) { reply('failed'); }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(PREFIX) && key !== CACHE)
    .map(key => caches.delete(key)))));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const current = new URL(request.url);
  const path = current.origin + current.pathname;
  // Serve a calendar export from device-local Cache Storage only. The opaque URL
  // contains no appointment details and is never fetched from the host.
  const relative = current.pathname.startsWith(scope.pathname) ? current.pathname.slice(scope.pathname.length) : '';
  if (current.origin === scope.origin && /^becoming-calendar-[0-9a-f-]{36}\.ics$/.test(relative)) {
    event.respondWith((async () => {
      try {
        const local = await caches.open('becoming-calendar-local-v1');
        const response = await local.match(request.url);
        if (response && Number(response.headers.get('X-Becoming-Expires')) > Date.now()) return response;
        if (response) await local.delete(request.url);
      } catch (_) {}
      return new Response('Calendar file unavailable. Return to Stamilevo: Becoming and try again.', {status:404,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
    })());
    return;
  }
  if (request.mode === 'navigate' && (path === HOME || path === INDEX)) {
    event.respondWith((async () => {
      try {
        const cache = await caches.open(CACHE);
        const shell = await cache.match(HOME) || await cache.match(INDEX);
        if (shell) return shell;
      } catch (_) { /* An online visit is still possible if Cache Storage is unavailable. */ }
      try { return await fetch(request); } catch (_) {
        return new Response('Stamilevo: Becoming is offline. Open it online once, then try again.', {
          status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })());
  } else if (ASSETS.has(request.url)) {
    event.respondWith((async () => {
      try {
        const cached = await (await caches.open(CACHE)).match(request);
        if (cached) return cached;
      } catch (_) { /* Try the network if the local cache cannot be read. */ }
      return fetch(request);
    })());
  }
});
