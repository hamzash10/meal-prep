// Keeps the book on the phone so the installed app opens without a connection.
// The page, data and fonts are stored as one set and replaced together when the book changes (VERSION).
// Pictures are stored one by one under their content hash, so an updated picture is fetched again
// and an unchanged one never is. In the installed app the page asks for all of them once ('warm').
// Every file is checked against the hash it should have before it is kept, so a copy that is still
// stale somewhere on the way (a cache, the CDN right after a change) is never stored as the new one.
const VERSION = '1f847b73780d';
const CORE = {
"index.html": "5e8b368f7b",
"data.js": "3cf557f992",
"credits.js": "a3e484977d",
"manifest.webmanifest": "7f2836233d",
"fonts/fonts.css": "45644c44f7",
"fonts/rubik-hebrew-460.woff2": "f29693ee14",
"fonts/baloo-bhaijaan-2-arabic-500-normal.woff2": "0d5a498481",
"fonts/baloo-bhaijaan-2-arabic-600-normal.woff2": "f4f68cbbb8",
"fonts/baloo-bhaijaan-2-arabic-700-normal.woff2": "2e9b69de92",
"fonts/baloo-bhaijaan-2-arabic-800-normal.woff2": "37f880f2e5",
"fonts/baloo-bhaijaan-2-latin-500-normal.woff2": "bcefb0dc11",
"fonts/baloo-bhaijaan-2-latin-600-normal.woff2": "62afec805c",
"fonts/baloo-bhaijaan-2-latin-700-normal.woff2": "7a1cc893d3",
"fonts/baloo-bhaijaan-2-latin-800-normal.woff2": "db67ceedbb",
"kitchen.css": "7239a5f1a2",
"icons/tomato-32.png": "f1dbff7862",
"icons/tomato-180.png": "db5b093728",
"icons/tomato-192.png": "342516496d",
"icons/tomato-512.png": "63f0ad1a8c"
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
"food/almonds.webp": "f8801dff13",
"food/apple.webp": "bcd6e9bf22",
"food/avocado.webp": "d99c22656f",
"food/basil.webp": "4f1d1de220",
"food/beef_chuck.webp": "b1aedc0286",
"food/beef_mince.webp": "502bdbbfb6",
"food/beef_steak.webp": "7ecb8375d2",
"food/black_beans.webp": "0af0fe8c5b",
"food/breadcrumbs.webp": "948d9561bb",
"food/broccoli.webp": "198231f239",
"food/bulgur.webp": "74606c98f7",
"food/bun_ww.webp": "fb9269bad6",
"food/butter.webp": "8968893b49",
"food/cabbage.webp": "f4143d0378",
"food/canned_tomato.webp": "99bf0aec84",
"food/capers.webp": "e55403bc41",
"food/carrot.webp": "926ef91a2b",
"food/cauliflower.webp": "87fca9136f",
"food/celery.webp": "431062c98e",
"food/cheddar_light.webp": "98d25ac963",
"food/cherry_tomato.webp": "4e3ffa5a14",
"food/chicken_breast.webp": "b2b3d802a6",
"food/chicken_mince.webp": "93d3fbf1b7",
"food/chicken_thigh.webp": "75dda871e2",
"food/chickpeas.webp": "51802161c5",
"food/coconut_milk_light.webp": "aacc395e1c",
"food/corn.webp": "5beb1f01b5",
"food/cornflakes.webp": "adf0aa563e",
"food/cornflour.webp": "a8b8d53ec0",
"food/cottage.webp": "4ee83a44f7",
"food/courgette.webp": "eb388ef70a",
"food/couscous.webp": "8a1d7599e5",
"food/cream.webp": "1bb2d52631",
"food/cream_cheese_light.webp": "e85a19f21e",
"food/cucumber.webp": "a72877e740",
"food/date_syrup.webp": "fbe8ee7f14",
"food/dill.webp": "aff82832b2",
"food/edamame.webp": "262265b180",
"food/egg.webp": "f517036232",
"food/eggplant.webp": "dc231001bc",
"food/feta.webp": "3609a5583c",
"food/gari.webp": "9816288f40",
"food/garlic.webp": "330e72f50b",
"food/ginger.webp": "2d5c10b45a",
"food/green_beans.webp": "461456fa60",
"food/green_chili.webp": "e9a8b25ccc",
"food/harissa.webp": "208b4ce10a",
"food/honey.webp": "96c7a1a5d0",
"food/hot_sauce.webp": "a1d024aa33",
"food/hummus.webp": "443535a5f4",
"food/jalapeno.webp": "4a1218205d",
"food/ketchup.webp": "19f426c43a",
"food/kidney_beans.webp": "1866a19dbd",
"food/lasagna_sheets.webp": "0968f256ea",
"food/lemon.webp": "1021c09008",
"food/lemonzest.webp": "d1ad36b951",
"food/lentils_cooked.webp": "12218a54fa",
"food/lentils_red.webp": "775c3e75b8",
"food/lettuce.webp": "3df98aba1f",
"food/light_mayo.webp": "d0560b870d",
"food/lime.webp": "94fd989a7c",
"food/limezest.webp": "23ea192d4a",
"food/mango.webp": "ff03f0728f",
"food/milk.webp": "0fd413ba1c",
"food/mint.webp": "134341c4ef",
"food/mix.webp": "3e8d91510a",
"food/mozzarella.webp": "f661dc72af",
"food/mushrooms.webp": "61337f2779",
"food/mustard.webp": "42c9c06a2a",
"food/noodles.webp": "09f4708dc3",
"food/nori.webp": "da411d0085",
"food/oats.webp": "25ef59a756",
"food/olive_oil.webp": "35c1beeeed",
"food/olives.webp": "46bc09d7d8",
"food/onion.webp": "cf5abd9426",
"food/orange.webp": "e1189db3f0",
"food/orangezest.webp": "243d669aaf",
"food/orzo.webp": "403a5759d0",
"food/parmesan.webp": "e293fa202f",
"food/parsley.webp": "3ea96e8744",
"food/passata.webp": "c3e882dce5",
"food/pasta_ww.webp": "118162ec33",
"food/peanut_butter.webp": "69915baf6b",
"food/peas.webp": "5015c7482b",
"food/pepper.webp": "a4a00befb3",
"food/pepper_whole.webp": "7a94914cb9",
"food/pickles.webp": "3c679c9478",
"food/pine_nuts.webp": "b5cfb17732",
"food/pineapple_juice.webp": "f7035def7b",
"food/pita_ww.webp": "6b7dd42a0c",
"food/potato.webp": "f1d7682d96",
"food/quinoa.webp": "b505e667c2",
"food/raisins.webp": "5af1368257",
"food/red_chili.webp": "5f6bfd6d5a",
"food/red_onion.webp": "5f7b00a161",
"food/rice_sushi.webp": "964892877d",
"food/rice_white.webp": "6954c8045d",
"food/roasted_pepper.webp": "3ef582beab",
"food/salmon.webp": "24e4c45972",
"food/salmon_smoked.webp": "e8c14e7761",
"food/sesame_oil.webp": "010a1e575b",
"food/sesame_seeds.webp": "ab57e14108",
"food/soba.webp": "faf4edd44f",
"food/soy.webp": "579f0f414c",
"food/spice-allspice.webp": "59d86cc1aa",
"food/spice-caraway.webp": "4d0af211da",
"food/spice-cardamom.webp": "7f5ee1820c",
"food/spice-chili.webp": "91fabf41c4",
"food/spice-cinnamon.webp": "912302275e",
"food/spice-cloves.webp": "92a108871e",
"food/spice-cumin.webp": "2ed113450d",
"food/spice-cuminseed.webp": "905f229e72",
"food/spice-curry.webp": "8e3dc24ebd",
"food/spice-fenugreek.webp": "2424cc5276",
"food/spice-fenuleaf.webp": "53a1286e03",
"food/spice-flakes.webp": "ec60376459",
"food/spice-garam.webp": "d23c29f7bd",
"food/spice-garlic.webp": "1443d3006a",
"food/spice-mint.webp": "cc5b54f159",
"food/spice-nutmeg.webp": "3f330f3fc7",
"food/spice-onion.webp": "150fc03b99",
"food/spice-oregano.webp": "61bf161b15",
"food/spice-paprika.webp": "f95db9be21",
"food/spice-pepper.webp": "e2627357d9",
"food/spice-salt.webp": "54121e437a",
"food/spice-sugar.webp": "a6f12a8b6d",
"food/spice-sumac.webp": "1459b3b8d5",
"food/spice-sweetpaprika.webp": "ac278fc0d2",
"food/spice-turmeric.webp": "f35ec22ed9",
"food/spice-whitepepper.webp": "0be42d1080",
"food/spice-zaatar.webp": "e3f89981c3",
"food/spinach.webp": "c40bac9132",
"food/spring_onion.webp": "784198e7b4",
"food/sriracha.webp": "b8a794ff94",
"food/stock_powder.webp": "96391833c9",
"food/sundried_tomato.webp": "68e31e1190",
"food/sweet_potato.webp": "344c957c60",
"food/tahini.webp": "bb5dedb17e",
"food/tomato.webp": "35977f2e76",
"food/tomato_paste.webp": "b8a329ddb3",
"food/tortilla_mini.webp": "4d180ad201",
"food/tortilla_ww.webp": "2b9ec8c892",
"food/tuna_can.webp": "8e6bc53587",
"food/tuna_steak.webp": "1bf7af5e90",
"food/turkey_mince.webp": "9716fe7f10",
"food/turnip.webp": "be406f042b",
"food/vermicelli.webp": "84eae27363",
"food/vinegar_acv.webp": "7879985ac4",
"food/vinegar_rice.webp": "e4f98d47b0",
"food/water.webp": "20dfd6b42e",
"food/white_beans.webp": "9a9bab4f17",
"food/white_fish.webp": "45654ab823",
"food/yogurt.webp": "cfbf96bcb6",
"cut/dubai-chocolate-cup.webp": "73ea63f509",
"cut/san-sebastian.webp": "cf7bbbbc45",
"cut/tiramisu-cup.webp": "e4b8090724",
"cut/kunafa-nests.webp": "6d0339a5b2",
"cut/lava-cake.webp": "944b662761",
"cut/black-forest-cup.webp": "61625d81f4",
"cut/date-snickers-bark.webp": "355501d513",
"cut/mango-panna-cotta.webp": "be91048c11",
"cut/sweet-potato-brownies.webp": "60d47084aa",
"cut/rose-muhallabia.webp": "8bc139ae9c",
"cut/carrot-cake.webp": "bf54fdc299",
"cut/chocolate-mousse.webp": "82d496217a",
"cut/berry-cheesecake.webp": "b1edbd4aa6",
"cut/date-cake.webp": "cdc7f194b0",
"cut/tahini-cookies.webp": "303cd5a07d",
"cut/cinnamon-rolls.webp": "8be0aebfd5",
"cut/basbousa.webp": "c66c800a81",
"cut/banana-bread.webp": "7e606c2102",
"cut/baked-apples.webp": "41d2ad6d03",
"cut/yogurt-bark.webp": "374d08a787",
"food/dark_choc.webp": "266469d8d2",
"food/cocoa.webp": "7330aad735",
"food/dates.webp": "44161508a1",
"food/kataifi.webp": "f0836af0e4",
"food/pistachio.webp": "1fefb9bf61",
"food/peanuts.webp": "ef532fe262",
"food/walnuts.webp": "07c7d08186",
"food/almonds_whole.webp": "9b27d708af",
"food/ground_almonds.webp": "724d22445b",
"food/coconut.webp": "2474476992",
"food/semolina.webp": "0d2560c6f7",
"food/flour_ww.webp": "f674e62509",
"food/flour.webp": "584ea237b0",
"food/biscuits.webp": "2903cbbfca",
"food/ladyfingers.webp": "c0a7fbf230",
"food/strawberries.webp": "14e0102de2",
"food/raspberries.webp": "f8ab124708",
"food/cherries.webp": "19a732589f",
"food/banana.webp": "f5ecaed405",
"food/coffee.webp": "a295b48690",
"food/gelatin.webp": "9911387a77",
"food/spice-vanilla.webp": "6a801c9212",
"food/spice-baking.webp": "08d9cfb57e",
"food/rose_water.webp": "86d444665a",
"food/blossom_water.webp": "d7ee10a561",
"food/spice-brownsugar.webp": "8e0e1b5161",
"food/veg_oil.webp": "80fc9d9ea9",
"food/spice-petals.webp": "f380e54754",
"food/spice-ginger.webp": "f5648541a0",
"food/spice-flakysalt.webp": "eaeac87298",
"food/apple_whole.webp": "bcd6e9bf22",
"cut/light-nachos.webp": "feb1d70b49",
"cut/choc-strawberries.webp": "363bd514fa",
"cut/garlic-edamame.webp": "9b8dfbc0b0",
"cut/hot-cauliflower.webp": "108c424d02",
"cut/banana-ice-cream.webp": "e4349fa905",
"cut/labneh-balls.webp": "f90f4986c7",
"cut/zaatar-popcorn.webp": "a512068262",
"cut/tuna-boats.webp": "9408fa4fe1",
"cut/light-sahlab.webp": "0a81e9af27",
"cut/courgette-fries.webp": "37c1f31bc5",
"cut/smashed-cucumber.webp": "12e2b68290",
"cut/apple-slices.webp": "cad40d838e",
"cut/crispy-chickpeas.webp": "1cb6daf76e",
"cut/turkey-rolls.webp": "11874f7062",
"cut/berry-jelly.webp": "f1dc40c929",
"cut/egg-bites.webp": "c5f7ebcb27",
"cut/egg-drop-soup.webp": "6fa0394a7b",
"cut/cottage-rice-cakes.webp": "94ce9039c8",
"cut/lemon-lupini.webp": "5bbdccf31a",
"cut/roasted-chestnuts.webp": "1dcb0d67d6",
"food/popcorn.webp": "c0afad6753",
"food/turkey_slices.webp": "63cc78f9a9",
"food/edamame_pods.webp": "d82bfdc08a",
"food/lupini.webp": "283d20e7d7",
"food/rice_cakes.webp": "6d085111db",
"food/chestnuts.webp": "108e7aa32b"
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
async function missingImages() {
  const cache = await caches.open(IMG_CACHE);
  const saved = new Set((await cache.keys()).map(r => r.url));
  return Object.keys(IMGS).filter(p => !saved.has(imgKey(p)));
}
function warm() {
  if (!warming) warming = (async () => {
    const todo = await missingImages();
    let i = 0;
    const worker = async () => { while (i < todo.length) { const p = todo[i++]; try { await picture(p); } catch (err) {} } };
    await Promise.all([worker(), worker(), worker()]);
  })().finally(() => { warming = null; });
  return warming;
}

self.addEventListener('message', e => {
  if (e.data === 'warm') e.waitUntil(warm());
  if (e.data === 'cache-info' && e.ports[0]) {
    e.waitUntil((async () => {
      const busy = !!warming, total = Object.keys(IMGS).length;
      const saved = total - (await missingImages()).length;
      e.ports[0].postMessage({saved, total, busy});
    })());
  }
});
