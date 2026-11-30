// Keeps the book on the phone so the installed app opens without a connection.
// The page, data and fonts are stored as one set and replaced together when the book changes (VERSION).
// Pictures are stored one by one under their content hash, so an updated picture is fetched again
// and an unchanged one never is. In the installed app the page asks for all of them once ('warm').
// Every file is checked against the hash it should have before it is kept, so a copy that is still
// stale somewhere on the way (a cache, the CDN right after a change) is never stored as the new one.
const VERSION = 'ee6d766d1580';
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
"img/beef-aubergine-bake.webp": "8795f0fdea",
"img/beef-bean-chili.webp": "71268b806c",
"img/beef-birria-tacos.webp": "10927cb97a",
"img/beef-broccoli-rice.webp": "22e25784e4",
"img/beef-kimbap.webp": "3cbfe972b7",
"img/beef-kofta-bulgur-box.webp": "d2610ed3d1",
"img/beef-lasagna.webp": "19c43cfd1b",
"img/beef-lentil-bolognese.webp": "1d9e6aba72",
"img/beef-rice-stuffed-peppers.webp": "b3d5899570",
"img/blackened-salmon-bowl.webp": "022f166f20",
"img/buffalo-chicken-sweet-potato.webp": "3d9059db02",
"img/burger-bowl.webp": "c6212dc306",
"img/butter-chicken.webp": "6bd1436e94",
"img/cheeseburger-pasta.webp": "d852a9d4a0",
"img/chermoula-tuna-couscous.webp": "7e050afa88",
"img/chicken-biryani.webp": "099854bc68",
"img/chicken-cabbage-skillet.webp": "6e3b2a874d",
"img/chicken-fajita-bowl.webp": "4d676b9a35",
"img/chicken-fried-rice.webp": "c8ca2e549d",
"img/chicken-kabsa.webp": "a2ac888172",
"img/chicken-katsu-curry.webp": "15c908538e",
"img/chicken-loaded-fries.webp": "2bf2cb6406",
"img/chicken-meatballs-tomato-orzo.webp": "e9f444a630",
"img/chicken-quesadilla.webp": "9f7bcc0651",
"img/chicken-salad-wraps.webp": "f106796195",
"img/chicken-souvlaki-box.webp": "d0a70e3a83",
"img/chicken-tikka-raita.webp": "eba34c23e3",
"img/crispy-chicken-roll.webp": "01d50fc922",
"img/crispy-chilli-beef.webp": "ac29944e7e",
"img/crispy-rice-spicy-tuna.webp": "c0a173b0dc",
"img/fish-and-chips.webp": "5a442f8ba5",
"img/harissa-chicken-traybake.webp": "789bd487a9",
"img/harissa-salmon-couscous.webp": "1ff70597a3",
"img/honey-garlic-salmon-rice.webp": "85c704b88f",
"img/hot-honey-chicken-tenders.webp": "38bdbb6eb7",
"img/kibbeh-air-fried.webp": "a3f750e6c6",
"img/kofta-potato-tomato-bake.webp": "46cf133f80",
"img/korean-chicken.webp": "4ccb79755f",
"img/lemon-chicken-soup.webp": "cba3601e95",
"img/lemon-cod-white-beans.webp": "879bea32e0",
"img/lemon-dill-salmon-potatoes.webp": "22adca39d4",
"img/lemon-herb-chicken-quinoa.webp": "ab329fde28",
"img/lemony-tuna-pasta-salad.webp": "e77b412b25",
"img/lentil-roasted-vegetable-salad.webp": "5acf30e08f",
"img/marry-me-chicken-pasta.webp": "9fc92d2293",
"img/mediterranean-salmon-traybake.webp": "185b478e9c",
"img/mezze-protein-box.webp": "08e4b67c03",
"img/orange-chicken-broccoli.webp": "2c626cc646",
"img/peri-peri-chicken-rice.webp": "f57da14f0a",
"img/philadelphia-roll.webp": "80febe26a3",
"img/philly-cheesesteak-pita.webp": "2274a3b769",
"img/pulled-chicken-burrito-bowl.webp": "1cbc58c3d2",
"img/red-lentil-spinach-dal.webp": "fa5db69966",
"img/salmon-bites.webp": "c3b28a9827",
"img/salmon-burger-dill.webp": "eb6d86d7e1",
"img/salmon-cakes-dill-yogurt.webp": "24065b1c8c",
"img/salmon-egg-futomaki.webp": "21a3242603",
"img/salmon-lemon-pea-pasta.webp": "e7d207b49a",
"img/salmon-onigiri.webp": "ff10c2de18",
"img/salmon-rice-bowl.webp": "b1f0d5065b",
"img/salmon-sushi-bake.webp": "22dc1b5edf",
"img/salmon-sushi-pizza.webp": "9de3099a57",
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
"img/sesame-ginger-chicken-noodles.webp": "6f920c2e0a",
"img/sesame-tuna-soba-salad.webp": "12d85d15ad",
"img/shakshuka.webp": "f14e98e003",
"img/shawarma-chicken-bowl.webp": "cb50490cf4",
"img/shish-tawook.webp": "556e166913",
"img/smash-burger-tacos.webp": "9b32c9395a",
"img/smoked-salmon-temari.webp": "f6e67c908a",
"img/soy-ginger-glazed-chicken.webp": "337f15082d",
"img/soy-sesame-beef-bowl.webp": "abc2918126",
"img/spiced-fish-taco-bowl.webp": "33a5ef85d7",
"img/spicy-tomato-fish-couscous.webp": "13500fdf45",
"img/spicy-tuna-rice-bowl.webp": "58cece08d3",
"img/spicy-tuna-roll.webp": "f9b4eaa801",
"img/steak-sweet-potato-chimichurri.webp": "d4b865cd37",
"img/street-corn-chicken-bowl.webp": "5dd58d494f",
"img/teriyaki-salmon-roll.webp": "1b2af22888",
"img/thai-basil-turkey.webp": "4227bd69a5",
"img/tomato-coconut-chicken-curry.webp": "c63e8772a7",
"img/tuna-mayo-kimbap.webp": "f9616b29af",
"img/tuna-nicoise-box.webp": "5baf667c2b",
"img/tuna-onigirazu.webp": "ae7c18c425",
"img/tuna-stuffed-sweet-potato.webp": "eea162976f",
"img/tuna-sushi-cups.webp": "a914b377c9",
"img/tuna-sweet-potato-cakes.webp": "b181ac191c",
"img/tuna-white-bean-salad.webp": "fadc290e42",
"img/turkey-feta-burger.webp": "4b6d0e8f40",
"img/turkey-taco-lettuce-cups.webp": "5e87ddab65",
"img/turkish-pasta-beef.webp": "28fea7b1e1",
"img/vegetable-frittata-squares.webp": "1f82b52757",
"img/zaatar-chicken-cauliflower.webp": "c96b3108d8",
"img/zinger-chicken-wrap.webp": "cd376f88d1"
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
