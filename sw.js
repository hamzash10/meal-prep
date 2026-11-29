// Keeps the book on the phone so the installed app opens without a connection.
// The page, data and fonts are stored as one set and replaced together when the book changes (VERSION).
// Pictures are stored one by one under their content hash, so an updated picture is fetched again
// and an unchanged one never is. In the installed app the page asks for all of them once ('warm').
// Every file is checked against the hash it should have before it is kept, so a copy that is still
// stale somewhere on the way (a cache, the CDN right after a change) is never stored as the new one.
const VERSION = '619ae21aca5e';
const CORE = {
"index.html": "3a379795c3",
"data.js": "32839312e5",
"credits.js": "a3e484977d",
"manifest.webmanifest": "e8e22675ad",
"icons/favicon-32.png": "f1b949d692",
"icons/icon-192.png": "0dd8b9f44d",
"icons/maskable-192.png": "3637b31c02",
"fonts/fonts.css": "3c8785e421",
"fonts/lalezar-arabic-400-normal.woff2": "661cc9e7a8",
"fonts/lalezar-latin-400-normal.woff2": "226ae39f52",
"fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2": "6010e7fd0d",
"fonts/ibm-plex-sans-arabic-latin-400-normal.woff2": "9ed8dcb02e",
"fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2": "90aef64fea",
"fonts/ibm-plex-sans-arabic-latin-500-normal.woff2": "be6a3b2e37",
"fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2": "16734a5adb",
"fonts/ibm-plex-sans-arabic-latin-600-normal.woff2": "63f4757271",
"fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2": "04c730b429",
"fonts/ibm-plex-sans-arabic-latin-700-normal.woff2": "ae2d59f91e",
"fonts/anton-latin-400-normal.woff2": "d0fa07ff63",
"fonts/caveat-latin-700-normal.woff2": "15f9638095",
"chalk/board.webp": "54953688c6",
"chalk/box2-y.svg": "4bd5e17915",
"chalk/box2.svg": "1ca8be0097",
"chalk/crumbs.svg": "411a80b7b0",
"chalk/hdr-l.webp": "0dfba2ac0c",
"chalk/hdr-r.webp": "0b396ae79c",
"chalk/hline.svg": "67b497a455",
"chalk/mk-chip.svg": "b835a7b393",
"chalk/mk-tab.svg": "0a6281f138",
"chalk/mk-title.svg": "43408b3d88",
"chalk/mk-wide.svg": "9a47592c69",
"chalk/o-B1.webp": "75e12b2885",
"chalk/o-B2.webp": "162265adfb",
"chalk/o-B4.webp": "3841c902e4",
"chalk/o-B5.webp": "962b82c61f",
"chalk/o-B6.webp": "fafd66dd25",
"chalk/o-B7.webp": "649d990130",
"chalk/o-B8.webp": "47a1f687a6",
"chalk/o-C1.webp": "bea148add4",
"chalk/o-C2v.webp": "804413a7fd",
"chalk/o-C3.webp": "96f055ce55",
"chalk/o-D1.webp": "e848973e7d",
"chalk/o-D5.webp": "764792bae8",
"chalk/o-D9.webp": "b4fee3638f",
"chalk/o-E1.webp": "f33f9321bc",
"chalk/o-E4.webp": "c166c454ee",
"chalk/pill.svg": "9a32640d84",
"chalk/rule-dots.webp": "9f716e844b",
"chalk/side-l.svg": "4bb2af7ece",
"chalk/side-r.svg": "8e4af6375d",
"chalk/slate.webp": "bd2587b8a4",
"chalk/smudge-b.svg": "d69fc21ece",
"chalk/top-l.svg": "cef4b8b1d7",
"chalk/underline.svg": "c816818abe",
"chalk/vp-corner-r.webp": "ecfe02bd3b",
"chalk/vp-corner.webp": "45a90faf4e"
};
const IMGS = {
"img/arayes-beef-pita.webp": "e83ae43058",
"img/beef-aubergine-bake.webp": "30230caedd",
"img/beef-bean-chili.webp": "249767d4a9",
"img/beef-birria-tacos.webp": "10927cb97a",
"img/beef-broccoli-rice.webp": "fd233d8346",
"img/beef-kimbap.webp": "ebea143128",
"img/beef-kofta-bulgur-box.webp": "d2610ed3d1",
"img/beef-lasagna.webp": "19c43cfd1b",
"img/beef-lentil-bolognese.webp": "a5a3c8cd1b",
"img/beef-rice-stuffed-peppers.webp": "098030fe87",
"img/blackened-salmon-bowl.webp": "8220364004",
"img/buffalo-chicken-sweet-potato.webp": "3d9059db02",
"img/burger-bowl.webp": "c6212dc306",
"img/butter-chicken.webp": "68735fc052",
"img/cheeseburger-pasta.webp": "f5df0609d1",
"img/chermoula-tuna-couscous.webp": "575d3e0092",
"img/chicken-biryani.webp": "7810340cd3",
"img/chicken-cabbage-skillet.webp": "53340c1fed",
"img/chicken-fajita-bowl.webp": "13799477f6",
"img/chicken-fried-rice.webp": "fcafb702f8",
"img/chicken-kabsa.webp": "54745a7bfb",
"img/chicken-katsu-curry.webp": "ba852fa7d1",
"img/chicken-loaded-fries.webp": "fa4c6743ea",
"img/chicken-meatballs-tomato-orzo.webp": "84ac3c646f",
"img/chicken-quesadilla.webp": "9f7bcc0651",
"img/chicken-salad-wraps.webp": "dd58498e48",
"img/chicken-souvlaki-box.webp": "8cb080d288",
"img/chicken-tikka-raita.webp": "eba34c23e3",
"img/crispy-chicken-roll.webp": "6dca885e3c",
"img/crispy-chilli-beef.webp": "74e38b2009",
"img/crispy-rice-spicy-tuna.webp": "eee2533c71",
"img/fish-and-chips.webp": "c0dd5ffbad",
"img/harissa-chicken-traybake.webp": "24e4be35bb",
"img/harissa-salmon-couscous.webp": "cee4195026",
"img/honey-garlic-salmon-rice.webp": "7edf7cb9ed",
"img/hot-honey-chicken-tenders.webp": "66fda32c39",
"img/kibbeh-air-fried.webp": "a3f750e6c6",
"img/kofta-potato-tomato-bake.webp": "e4d546b99f",
"img/korean-chicken.webp": "4ccb79755f",
"img/lemon-chicken-soup.webp": "bee8073f5d",
"img/lemon-cod-white-beans.webp": "f5d800663d",
"img/lemon-dill-salmon-potatoes.webp": "f0d38882c4",
"img/lemon-herb-chicken-quinoa.webp": "fd066bb525",
"img/lemony-tuna-pasta-salad.webp": "09343bec30",
"img/lentil-roasted-vegetable-salad.webp": "3189d777f7",
"img/marry-me-chicken-pasta.webp": "0f19fa7383",
"img/mediterranean-salmon-traybake.webp": "94bbfe6e2a",
"img/mezze-protein-box.webp": "65b74b923f",
"img/orange-chicken-broccoli.webp": "ab1c132f55",
"img/peri-peri-chicken-rice.webp": "4f60f25733",
"img/philadelphia-roll.webp": "a41f5bd3eb",
"img/philly-cheesesteak-pita.webp": "6d4fc2727a",
"img/pulled-chicken-burrito-bowl.webp": "1cbc58c3d2",
"img/red-lentil-spinach-dal.webp": "520d015aac",
"img/salmon-bites.webp": "c3b28a9827",
"img/salmon-burger-dill.webp": "969362ed4c",
"img/salmon-cakes-dill-yogurt.webp": "f7df5e6a89",
"img/salmon-egg-futomaki.webp": "3eecc1abd2",
"img/salmon-lemon-pea-pasta.webp": "ba4de8f405",
"img/salmon-onigiri.webp": "a9ef2f5ba1",
"img/salmon-rice-bowl.webp": "35429849cc",
"img/salmon-sushi-bake.webp": "d4b61041e0",
"img/salmon-sushi-pizza.webp": "63071f228a",
"img/sauce-amba.webp": "5f36138a35",
"img/sauce-bbq.webp": "9ecb98e1c3",
"img/sauce-buffalo.webp": "6a08715949",
"img/sauce-burger-sauce.webp": "3803c21187",
"img/sauce-caesar.webp": "5a4080e8b1",
"img/sauce-cheese-sauce.webp": "ce252f171e",
"img/sauce-chimichurri.webp": "9de651b9f3",
"img/sauce-chipotle.webp": "1aa5083c87",
"img/sauce-green-shatta.webp": "9ea971b273",
"img/sauce-honey-mustard.webp": "6cb5bfecd0",
"img/sauce-italian.webp": "96dafd0264",
"img/sauce-ketchup.webp": "8098b391b9",
"img/sauce-light-mayo.webp": "d26a9721d6",
"img/sauce-peri-peri.webp": "5dbb3e3e22",
"img/sauce-pesto.webp": "e1bf5e30d3",
"img/sauce-raita.webp": "d1c1784098",
"img/sauce-ranch.webp": "4b7142ca46",
"img/sauce-red-shatta.webp": "4579e8c0f8",
"img/sauce-satay.webp": "22b91d6012",
"img/sauce-spicy-mayo.webp": "4e072078d1",
"img/sauce-sweet-chili.webp": "e78a04c757",
"img/sauce-sweet-sour.webp": "6c15885da8",
"img/sauce-tahini.webp": "b11777c876",
"img/sauce-tartar.webp": "46de127196",
"img/sauce-teriyaki.webp": "48f95ac583",
"img/sauce-toum.webp": "e115646e4f",
"img/sesame-ginger-chicken-noodles.webp": "c1a67a2460",
"img/sesame-tuna-soba-salad.webp": "afb40ad810",
"img/shakshuka.webp": "f14e98e003",
"img/shawarma-chicken-bowl.webp": "cb50490cf4",
"img/shish-tawook.webp": "5ab19996fb",
"img/smash-burger-tacos.webp": "9b32c9395a",
"img/smoked-salmon-temari.webp": "2ddd2dcdac",
"img/soy-ginger-glazed-chicken.webp": "ade5221722",
"img/soy-sesame-beef-bowl.webp": "abc2918126",
"img/spiced-fish-taco-bowl.webp": "83c3b09cf0",
"img/spicy-tomato-fish-couscous.webp": "f7acfe7159",
"img/spicy-tuna-rice-bowl.webp": "ea90185a89",
"img/spicy-tuna-roll.webp": "58d328fa44",
"img/steak-sweet-potato-chimichurri.webp": "c1ad9a8cbf",
"img/street-corn-chicken-bowl.webp": "f796af892e",
"img/teriyaki-salmon-roll.webp": "159ba1ca11",
"img/thai-basil-turkey.webp": "4227bd69a5",
"img/tomato-coconut-chicken-curry.webp": "b2fd7118bb",
"img/tuna-mayo-kimbap.webp": "d7047d8dfa",
"img/tuna-nicoise-box.webp": "13998fc13a",
"img/tuna-onigirazu.webp": "af148b1347",
"img/tuna-stuffed-sweet-potato.webp": "eea162976f",
"img/tuna-sushi-cups.webp": "47e543a23b",
"img/tuna-sweet-potato-cakes.webp": "f4018d3d87",
"img/tuna-white-bean-salad.webp": "0326d065c5",
"img/turkey-feta-burger.webp": "4b6d0e8f40",
"img/turkey-taco-lettuce-cups.webp": "5e87ddab65",
"img/turkish-pasta-beef.webp": "28fea7b1e1",
"img/vegetable-frittata-squares.webp": "bb10c0e3a9",
"img/zaatar-chicken-cauliflower.webp": "a171c456ad",
"img/zinger-chicken-wrap.webp": "f4d43af60e"
};
const CORE_CACHE = 'prepbook-core-' + VERSION;
const IMG_CACHE = 'prepbook-img';
const SCOPE = self.registration.scope;

function rel(url) { const u = new URL(url); return (u.origin + u.pathname).slice(SCOPE.length); }
function imgKey(path) { return new URL(path + '?h=' + IMGS[path], SCOPE).href; }
async function hashOf(res) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', await res.clone().arrayBuffer()));
  return Array.from(d, x => x.toString(16).padStart(2, '0')).join('').slice(0, 10);
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CORE_CACHE);
    try {
      await Promise.all(Object.keys(CORE).map(async p => {
        const res = await fetch(p, { cache: 'reload' });
        if (!res.ok || await hashOf(res) !== CORE[p]) throw new Error('not the new copy yet: ' + p);
        await c.put(p, res);
      }));
    } catch (err) {
      await caches.delete(CORE_CACHE);   // keep the old version; the phone tries again next time
      throw err;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('prepbook-core-') && k !== CORE_CACHE) await caches.delete(k);
    const ic = await caches.open(IMG_CACHE);
    for (const r of await ic.keys()) if (!IMGS[rel(r.url)]) await ic.delete(r);   // pictures no longer in the book
    await self.clients.claim();
  })());
});

async function fromCore(path, req) {
  const hit = await (await caches.open(CORE_CACHE)).match(path);
  if (hit) return hit;
  try { return await fetch(req); } catch (err) { return Response.error(); }
}

async function picture(path) {
  const c = await caches.open(IMG_CACHE);
  const key = imgKey(path);
  const hit = await c.match(key);
  if (hit) return hit;
  try {
    const res = await fetch(path, { cache: 'reload' });
    if (res.ok && await hashOf(res) === IMGS[path]) {
      await c.put(key, res.clone());
      for (const old of await c.keys(path, { ignoreSearch: true })) if (old.url !== key) await c.delete(old);
    }
    return res;
  } catch (err) {
    return (await c.match(path, { ignoreSearch: true })) || Response.error();   // offline: an older copy beats a blank
  }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(SCOPE)) return;
  const path = rel(req.url);
  if (IMGS[path]) { e.respondWith(picture(path)); return; }
  if (CORE[path] && path !== 'index.html') { e.respondWith(fromCore(path, req)); return; }
  // opening the book itself (any address in it that is not a file) gets the stored page
  if (req.mode === 'navigate' && (path === 'index.html' || !/\.[a-z0-9]+$/i.test(path))) e.respondWith(fromCore('index.html', req));
});

let warming = null;
function warm() {
  if (!warming) warming = (async () => {
    const c = await caches.open(IMG_CACHE), todo = [];
    for (const p of Object.keys(IMGS)) if (!(await c.match(imgKey(p)))) todo.push(p);
    let i = 0;
    const worker = async () => { while (i < todo.length) { const p = todo[i++]; try { await picture(p); } catch (err) {} } };
    await Promise.all([worker(), worker(), worker()]);
  })().finally(() => { warming = null; });
  return warming;
}

self.addEventListener('message', e => { if (e.data === 'warm') e.waitUntil(warm()); });
