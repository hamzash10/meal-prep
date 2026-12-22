// Keeps the book on the phone so the installed app opens without a connection.
// The page, data and fonts are stored as one set and replaced together when the book changes (VERSION).
// Pictures are stored one by one under their content hash, so an updated picture is fetched again
// and an unchanged one never is. In the installed app the page asks for all of them once ('warm').
// Every file is checked against the hash it should have before it is kept, so a copy that is still
// stale somewhere on the way (a cache, the CDN right after a change) is never stored as the new one.
const VERSION = '691673d4e9dc';
const CORE = {
"index.html": "afc7617a5c",
"data.js": "4fc1add96c",
"credits.js": "a3e484977d",
"manifest.webmanifest": "55f7dcc3b2",
"icons/favicon-32.png": "f1b949d692",
"icons/icon-192.png": "0dd8b9f44d",
"icons/maskable-192.png": "3637b31c02",
"fonts/fonts.css": "d5cadc5eac",
"fonts/rakkas-arabic-400-normal.woff2": "01ac7bf284",
"fonts/rakkas-latin-400-normal.woff2": "74ec677ee6",
"fonts/readex-pro-arabic-400-normal.woff2": "2c23706a72",
"fonts/readex-pro-arabic-500-normal.woff2": "5e3d5d429f",
"fonts/readex-pro-arabic-600-normal.woff2": "39fb881337",
"fonts/readex-pro-arabic-700-normal.woff2": "eb35ca966f",
"fonts/readex-pro-latin-400-normal.woff2": "e846a3aa9f",
"fonts/readex-pro-latin-500-normal.woff2": "c555ffb8c6",
"fonts/readex-pro-latin-600-normal.woff2": "d6318c6fc4",
"fonts/readex-pro-latin-700-normal.woff2": "35fe80e4ca"
};
const IMGS = {
"cut/arayes-beef-pita.webp": "70b205a097",
"cut/beef-aubergine-bake.webp": "ed2888e2e6",
"cut/beef-bean-chili.webp": "45bc74db9e",
"cut/beef-birria-tacos.webp": "b6a9a37f6c",
"cut/beef-broccoli-rice.webp": "fd4bdfee29",
"cut/beef-kimbap.webp": "096e595b65",
"cut/beef-kofta-bulgur-box.webp": "9b26c9a3d6",
"cut/beef-lasagna.webp": "9bbe53b8fc",
"cut/beef-lentil-bolognese.webp": "c2cb5d97d8",
"cut/beef-rice-stuffed-peppers.webp": "b26b802f92",
"cut/blackened-salmon-bowl.webp": "a3b985f912",
"cut/buffalo-chicken-sweet-potato.webp": "3c5e4f8670",
"cut/burger-bowl.webp": "a0fe9b416e",
"cut/butter-chicken.webp": "02dc2a3696",
"cut/cheeseburger-pasta.webp": "3cf54d9af2",
"cut/chermoula-tuna-couscous.webp": "49d94375e1",
"cut/chicken-biryani.webp": "e734d9f605",
"cut/chicken-cabbage-skillet.webp": "7dbe3a0573",
"cut/chicken-fajita-bowl.webp": "6bf45d4c9d",
"cut/chicken-fried-rice.webp": "e33f28fea7",
"cut/chicken-kabsa.webp": "59627a3278",
"cut/chicken-katsu-curry.webp": "7846bee279",
"cut/chicken-loaded-fries.webp": "6919949a50",
"cut/chicken-meatballs-tomato-orzo.webp": "c49213733e",
"cut/chicken-quesadilla.webp": "07b513b6ff",
"cut/chicken-salad-wraps.webp": "59c6a61268",
"cut/chicken-souvlaki-box.webp": "08208e585c",
"cut/chicken-tikka-raita.webp": "05a61f1dc7",
"cut/crispy-chicken-roll.webp": "e55624bf18",
"cut/crispy-chilli-beef.webp": "d1717f27d9",
"cut/crispy-rice-spicy-tuna.webp": "39d7167a52",
"cut/empty.webp": "261f1dbe9d",
"cut/fish-and-chips.webp": "92232a1c92",
"cut/harissa-chicken-traybake.webp": "5be8bdd4dc",
"cut/harissa-salmon-couscous.webp": "4f91deeed0",
"cut/honey-garlic-salmon-rice.webp": "fdac5aa2bc",
"cut/hot-honey-chicken-tenders.webp": "e96e4e7fd5",
"cut/kibbeh-air-fried.webp": "46ffde4893",
"cut/kofta-potato-tomato-bake.webp": "52ad717ee0",
"cut/korean-chicken.webp": "6b4acedbb4",
"cut/lemon-chicken-soup.webp": "0289fa8a48",
"cut/lemon-cod-white-beans.webp": "275cf80cd6",
"cut/lemon-dill-salmon-potatoes.webp": "d3a3335419",
"cut/lemon-herb-chicken-quinoa.webp": "c72bb86c33",
"cut/lemony-tuna-pasta-salad.webp": "e74e6cbcfc",
"cut/lentil-roasted-vegetable-salad.webp": "1210c94e51",
"cut/marry-me-chicken-pasta.webp": "c9f700843c",
"cut/mediterranean-salmon-traybake.webp": "66104c8227",
"cut/mezze-protein-box.webp": "f5a3c231b8",
"cut/orange-chicken-broccoli.webp": "00bbb5ccf5",
"cut/peri-peri-chicken-rice.webp": "f46cf95dc0",
"cut/philadelphia-roll.webp": "e94f604d4d",
"cut/philly-cheesesteak-pita.webp": "4612ef5526",
"cut/pulled-chicken-burrito-bowl.webp": "c856a07499",
"cut/red-lentil-spinach-dal.webp": "0f78653394",
"cut/salmon-bites.webp": "1c1e40b946",
"cut/salmon-burger-dill.webp": "ee35a3a31d",
"cut/salmon-cakes-dill-yogurt.webp": "66d8480240",
"cut/salmon-egg-futomaki.webp": "931c9b7b9f",
"cut/salmon-lemon-pea-pasta.webp": "ab8f07e482",
"cut/salmon-onigiri.webp": "18c83649d3",
"cut/salmon-rice-bowl.webp": "fbf5734cc9",
"cut/salmon-sushi-bake.webp": "8101107957",
"cut/salmon-sushi-pizza.webp": "37e86617f3",
"cut/sauce-amba.webp": "e57a1b5b29",
"cut/sauce-bbq.webp": "e57cdafef3",
"cut/sauce-buffalo.webp": "b964f5849f",
"cut/sauce-burger-sauce.webp": "9567c2cce2",
"cut/sauce-caesar.webp": "e8864d1ef2",
"cut/sauce-cheese-sauce.webp": "e2df78ee00",
"cut/sauce-chimichurri.webp": "d209fc329c",
"cut/sauce-chipotle.webp": "fa58cf5e52",
"cut/sauce-green-shatta.webp": "ec5602009d",
"cut/sauce-honey-mustard.webp": "49c56c001d",
"cut/sauce-italian.webp": "0560c38754",
"cut/sauce-ketchup.webp": "487006d101",
"cut/sauce-light-mayo.webp": "d6697bfc12",
"cut/sauce-peri-peri.webp": "0af52f250e",
"cut/sauce-pesto.webp": "5c161e75e3",
"cut/sauce-raita.webp": "6d73911803",
"cut/sauce-ranch.webp": "d9f51c3018",
"cut/sauce-red-shatta.webp": "e0388fd019",
"cut/sauce-satay.webp": "0133c5aca3",
"cut/sauce-spicy-mayo.webp": "8d130ab76c",
"cut/sauce-sweet-chili.webp": "1d507edb1b",
"cut/sauce-sweet-sour.webp": "abf621c7a4",
"cut/sauce-tahini.webp": "48571881c1",
"cut/sauce-tartar.webp": "9442e39638",
"cut/sauce-teriyaki.webp": "a111da4be3",
"cut/sauce-toum.webp": "64d7304972",
"cut/sesame-ginger-chicken-noodles.webp": "225f627ede",
"cut/sesame-tuna-soba-salad.webp": "0277d74d23",
"cut/shakshuka.webp": "a60fcc5599",
"cut/shawarma-chicken-bowl.webp": "f3672443fe",
"cut/shish-tawook.webp": "85ad6ca086",
"cut/smash-burger-tacos.webp": "0895ad18de",
"cut/smoked-salmon-temari.webp": "daa09fe452",
"cut/soy-ginger-glazed-chicken.webp": "5f6322d3a2",
"cut/soy-sesame-beef-bowl.webp": "291bfd7748",
"cut/spiced-fish-taco-bowl.webp": "17cd9aa3b4",
"cut/spicy-tomato-fish-couscous.webp": "8f9444c20f",
"cut/spicy-tuna-rice-bowl.webp": "cebc8441fa",
"cut/spicy-tuna-roll.webp": "4e0c257f26",
"cut/steak-sweet-potato-chimichurri.webp": "7d3e38248f",
"cut/street-corn-chicken-bowl.webp": "23bfe07ac5",
"cut/teriyaki-salmon-roll.webp": "f6a0b68be6",
"cut/thai-basil-turkey.webp": "32fa5e476e",
"cut/tomato-coconut-chicken-curry.webp": "43aaec5227",
"cut/tuna-mayo-kimbap.webp": "65be365894",
"cut/tuna-nicoise-box.webp": "4b1f22f61e",
"cut/tuna-onigirazu.webp": "bd54875278",
"cut/tuna-stuffed-sweet-potato.webp": "c0a2a55716",
"cut/tuna-sushi-cups.webp": "e2c51b04d8",
"cut/tuna-sweet-potato-cakes.webp": "ed7040d0a5",
"cut/tuna-white-bean-salad.webp": "c5cb993bbe",
"cut/turkey-feta-burger.webp": "21e55559fd",
"cut/turkey-taco-lettuce-cups.webp": "ce04d8be94",
"cut/turkish-pasta-beef.webp": "1538041153",
"cut/vegetable-frittata-squares.webp": "0c7a50af8f",
"cut/zaatar-chicken-cauliflower.webp": "637a493b10",
"cut/zinger-chicken-wrap.webp": "1b827d6981",
"spice/allspice.webp": "44af8247f5",
"spice/caraway.webp": "e8572b849d",
"spice/cardamom.webp": "67f674db72",
"spice/chili.webp": "db07cbf5fe",
"spice/cinnamon.webp": "3cd29b1722",
"spice/cloves.webp": "a5b64a2203",
"spice/cumin.webp": "3d95493e68",
"spice/cuminseed.webp": "5b29669528",
"spice/curry.webp": "42cd033436",
"spice/fenugreek.webp": "6fb6607f6e",
"spice/flakes.webp": "18ac8e9b7d",
"spice/garam.webp": "ba1e24ed5a",
"spice/garlic.webp": "5ca5072b75",
"spice/heap.webp": "8983a1702f",
"spice/mint.webp": "43a9d48193",
"spice/nutmeg.webp": "b6fb3c72d8",
"spice/onion.webp": "c59ce01665",
"spice/oregano.webp": "351cfa2d14",
"spice/paprika.webp": "cc03c9b864",
"spice/pepper.webp": "9bf83941c5",
"spice/salt.webp": "aafd36f0c8",
"spice/sugar.webp": "89fe9ce3ee",
"spice/sumac.webp": "5679fdea19",
"spice/sweetpaprika.webp": "d1d856157b",
"spice/thread.webp": "0c928bb381",
"spice/turmeric.webp": "b1bf38f713",
"spice/whitepepper.webp": "2a9cc288b5",
"spice/zaatar.webp": "1483b2fa6f"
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
