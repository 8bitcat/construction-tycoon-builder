// Byggfirmans siffror: tio byggen, stationerna på gården, arbetslaget, nivåmålen, uppdragen och hjälmarna.
// Texter skrivs som par [engelska, svenska]; övriga språk översätts med engelskan som nyckel (js/i18n/<kod>.js).

// ---------- byggdelarna ----------
// Varje del görs på en station. vaggU = vägg till våning 2 och uppåt (kranen lyfter den när den finns).
export const DELAR = {
  grund:   { station: 'blandare',   namn: ['Foundation', 'Grund'],      ra: 'sten' },
  vagg:    { station: 'snickarbod', namn: ['Wall', 'Vägg'],             ra: 'plank' },
  vaggU:   { station: 'snickarbod', namn: ['Upper wall', 'Övre vägg'],  ra: 'plank' },
  tak:     { station: 'snickarbod', namn: ['Roof', 'Tak'],              ra: 'plank' },
  farg:    { station: 'maleri',     namn: ['Paint', 'Färg'],            ra: 'burk' },
  el:      { station: 'el',         namn: ['Wiring', 'El'],             ra: 'kabel' },
  fonster: { station: 'glas',       namn: ['Windows', 'Fönster'],       ra: 'glas' },
};

// ---------- byggena, ett per nivå ----------
// van = våningar, vpv = väggar per våning, w = bredd i bildpunkter, typ = hur det ritas, pris = betalning för huset
export const BYGGEN = [
  null,
  { id: 'friggebod', namn: ['Garden Shed', 'Friggebod'], van: 1, vpv: 2, w: 34, typ: 'stuga', grund: 1, el: 0, fonster: 0, farg: 0, pris: 30, kropp: 'tra', tak: 'rod' },
  { id: 'stuga', namn: ['Summer Cottage', 'Sommarstuga'], van: 1, vpv: 2, w: 44, typ: 'stuga', grund: 1, el: 0, fonster: 0, farg: 1, pris: 100, kropp: 'rod', tak: 'gra' },
  { id: 'villa', namn: ['Villa', 'Villa'], van: 2, vpv: 2, w: 50, typ: 'villa', grund: 1, el: 0, fonster: 0, farg: 1, pris: 220, kropp: 'gul', tak: 'rod' },
  { id: 'radhus', namn: ['Terraced Houses', 'Radhus'], van: 2, vpv: 3, w: 74, typ: 'radhus', grund: 2, el: 1, fonster: 0, farg: 1, pris: 520, kropp: 'tegel', tak: 'gra' },
  { id: 'flerfamilj', namn: ['Apartment Block', 'Flerfamiljshus'], van: 3, vpv: 3, w: 70, typ: 'block', grund: 2, el: 2, fonster: 0, farg: 2, pris: 1200, kropp: 'gul', tak: 'platt' },
  { id: 'skola', namn: ['School', 'Skola'], van: 3, vpv: 3, w: 82, typ: 'skola', grund: 2, el: 2, fonster: 2, farg: 2, pris: 2800, kropp: 'tegel', tak: 'platt' },
  { id: 'sjukhus', namn: ['Hospital', 'Sjukhus'], van: 4, vpv: 3, w: 78, typ: 'sjukhus', grund: 2, el: 2, fonster: 2, farg: 2, pris: 6200, kropp: 'vit', tak: 'platt' },
  { id: 'kontor', namn: ['Office Tower', 'Kontorshus'], van: 5, vpv: 3, w: 64, typ: 'kontor', grund: 3, el: 3, fonster: 3, farg: 2, pris: 13500, kropp: 'bla', tak: 'platt' },
  { id: 'bro', namn: ['Bridge', 'Bro'], van: 1, vpv: 4, w: 108, typ: 'bro', grund: 3, el: 2, fonster: 0, farg: 2, pris: 29000, kropp: 'rod', tak: 'ingen' },
  { id: 'skyskrapa', namn: ['Skyscraper', 'Skyskrapa'], van: 7, vpv: 3, w: 56, typ: 'skyskrapa', grund: 3, el: 3, fonster: 4, farg: 2, pris: 62000, kropp: 'glas', tak: 'spira' },
];
export const MAXNIVA = 10;

// ---------- stationerna på gården ----------
// niva = nivån då den går att bygga, pris[i] = priset för att gå från nivå i till i+1 (pris[0] = bygga den),
// tid = sekunder per del på nivå 1 (−15 % per nivå). start = finns från början.
export const STATIONER = {
  lager:      { niva: 1, start: true, pris: [0, 50, 600, 7000, 90000, 1200000], tid: 0.9, ikon: 'plank', namn: ['Yard store', 'Lagret'],
    text: ['Planks, stones and cans. The crew loads faster here.', 'Plank, sten och burkar. Arbetslaget lastar fortare här.'] },
  snickarbod: { niva: 1, start: true, pris: [0, 80, 900, 9000, 110000, 1500000], tid: 2.2, ikon: 'hammare', namn: ['Carpentry shed', 'Snickarboden'],
    text: ['Turns planks into walls and roofs.', 'Gör väggar och tak av planken.'] },
  blandare:   { niva: 1, start: true, pris: [0, 80, 900, 9000, 110000, 1500000], tid: 2.6, ikon: 'blandare', namn: ['Cement mixer', 'Blandaren'],
    text: ['Mixes stones into concrete for the foundation.', 'Blandar sten till betong för grunden.'] },
  maleri:     { niva: 2, pris: [250, 1200, 12000, 140000, 1800000, 20000000], tid: 2.0, ikon: 'pensel', namn: ['Paint shop', 'Måleriet'],
    text: ['Paint for the finished walls: houses with paint pay more.', 'Färg till de färdiga väggarna: målade hus ger mer betalt.'] },
  kran:       { niva: 3, pris: [900, 4000, 30000, 300000, 3500000, 40000000], tid: 2.4, ikon: 'kran', namn: ['Tower crane', 'Tornkranen'],
    text: ['Lifts the walls to the upper floors. Without it the crew carries them up the ladder.', 'Lyfter väggarna till de övre våningarna. Utan den bär arbetslaget upp dem på stegen.'] },
  el:         { niva: 4, pris: [8000, 30000, 110000, 1200000, 14000000, 150000000], tid: 2.2, ikon: 'blixt', namn: ['Electric workshop', 'Elverkstaden'],
    text: ['Cables and lamps: wired houses pay more.', 'Kablar och lampor: hus med el ger mer betalt.'] },
  betong:     { niva: 5, pris: [25000, 60000, 500000, 5000000, 60000000, 600000000], tid: 1.6, ikon: 'betongbil', namn: ['Concrete plant', 'Betongstationen'],
    text: ['The concrete truck pours the foundation itself. No carrying.', 'Betongbilen gjuter grunden själv. Ingen behöver bära.'] },
  glas:       { niva: 6, pris: [80000, 200000, 1600000, 16000000, 180000000, 2000000000], tid: 2.0, ikon: 'fonster', namn: ['Glass workshop', 'Glasverkstaden'],
    text: ['Windows for the big buildings: glazed houses pay more.', 'Fönster till de stora husen: hus med glas ger mer betalt.'] },
  hiss:       { niva: 7, pris: [400000, 700000, 6000000, 60000000, 700000000, 8000000000], tid: 2.6, ikon: 'hiss', namn: ['Builder\'s lift', 'Bygghissen'],
    text: ['Lifts walls up the side of the building, next to the crane.', 'Lyfter väggar längs husets sida, bredvid kranen.'] },
};
export const STATION_MAX = 6;
export const RAVAROR = { plank: ['Planks', 'Plank'], sten: ['Stones', 'Sten'], burk: ['Paint', 'Färg'], kabel: ['Cable', 'Kabel'], glas: ['Glass', 'Glas'] };

// ---------- arbetslaget ----------
// arbetare: pris[i] = priset för arbetare nummer i+1 (den första finns från början)
export const ARBETARE = { max: 8, pris: [0, 60, 450, 3200, 22000, 160000, 1200000, 9000000] };
// yrkena gör sin station fortare: +30 % per nivå
export const YRKEN = {
  snickare:   { niva: 1, station: 'snickarbod', pris: [120, 1100, 11000, 130000], ikon: 'hammare', namn: ['Carpenter', 'Snickare'],
    text: ['Walls and roofs 30% faster per level.', 'Väggar och tak 30 % fortare per nivå.'] },
  betongare:  { niva: 2, station: 'blandare', pris: [400, 3500, 40000, 450000], ikon: 'blandare', namn: ['Concrete worker', 'Betongarbetare'],
    text: ['The foundation 30% faster per level.', 'Grunden 30 % fortare per nivå.'] },
  malare:     { niva: 2, station: 'maleri', pris: [600, 5000, 60000, 700000], ikon: 'pensel', namn: ['Painter', 'Målare'],
    text: ['Paint 30% faster per level.', 'Färgen 30 % fortare per nivå.'] },
  kranforare: { niva: 3, station: 'kran', pris: [2000, 18000, 200000, 2400000], ikon: 'kran', namn: ['Crane operator', 'Kranförare'],
    text: ['The crane lifts 30% faster per level.', 'Kranen lyfter 30 % fortare per nivå.'] },
  elektriker: { niva: 4, station: 'el', pris: [6000, 50000, 600000, 7000000], ikon: 'blixt', namn: ['Electrician', 'Elektriker'],
    text: ['Wiring 30% faster per level.', 'Elen 30 % fortare per nivå.'] },
  glasmastare:{ niva: 6, station: 'glas', pris: [80000, 700000, 8000000, 90000000], ikon: 'fonster', namn: ['Glazier', 'Glasmästare'],
    text: ['Windows 30% faster per level.', 'Fönstren 30 % fortare per nivå.'] },
};
export const YRKE_MAX = 4;

// ---------- nivåmålen (för att nå nästa nivå) ----------
// stj = stjärnor på den här nivån (1 per färdigt hus, 2 för dagens kund), station = stationens nivå,
// arb = antal arbetare, yrke = yrkets nivå
export const NIVAER = [
  null,
  { mal: [{ t: 'stj', n: 3 }, { t: 'arb', n: 2 }] },
  { mal: [{ t: 'stj', n: 5 }, { t: 'station', id: 'maleri', n: 1 }, { t: 'station', id: 'snickarbod', n: 2 }] },
  { mal: [{ t: 'stj', n: 6 }, { t: 'station', id: 'kran', n: 1 }, { t: 'arb', n: 3 }] },
  { mal: [{ t: 'stj', n: 8 }, { t: 'station', id: 'el', n: 1 }, { t: 'station', id: 'kran', n: 2 }, { t: 'yrke', id: 'snickare', n: 2 }] },
  { mal: [{ t: 'stj', n: 10 }, { t: 'station', id: 'betong', n: 1 }, { t: 'arb', n: 5 }, { t: 'station', id: 'maleri', n: 3 }] },
  { mal: [{ t: 'stj', n: 12 }, { t: 'station', id: 'glas', n: 1 }, { t: 'station', id: 'kran', n: 3 }, { t: 'station', id: 'el', n: 2 }] },
  { mal: [{ t: 'stj', n: 14 }, { t: 'station', id: 'hiss', n: 1 }, { t: 'arb', n: 6 }, { t: 'yrke', id: 'elektriker', n: 2 }] },
  { mal: [{ t: 'stj', n: 16 }, { t: 'station', id: 'glas', n: 3 }, { t: 'arb', n: 7 }, { t: 'station', id: 'maleri', n: 5 }] },
  { mal: [{ t: 'stj', n: 18 }, { t: 'station', id: 'kran', n: 5 }, { t: 'yrke', id: 'kranforare', n: 3 }, { t: 'station', id: 'hiss', n: 3 }] },
  { mal: [{ t: 'stj', n: 20 }, { t: 'arb', n: 8 }, { t: 'station', id: 'lager', n: 6 }] },
];

// ---------- kunderna ----------
export const KUNDER = [['Lisa', 'Lisa'], ['Omar', 'Omar'], ['Greta', 'Greta'], ['Ali', 'Ali'], ['Maja', 'Maja'], ['Sven', 'Sven'],
  ['Nora', 'Nora'], ['Ivan', 'Ivan'], ['Elsa', 'Elsa'], ['Kim', 'Kim'], ['Rut', 'Rut'], ['Leo', 'Leo']];

// ---------- hjälmarna (bara utseende) ----------
export const HJALMAR = [
  { id: 'gul', namn: ['Classic yellow', 'Klassisk gul'], bultar: 0 },
  { id: 'vit', namn: ['Site white', 'Platsvit'], bultar: 150 },
  { id: 'rod', namn: ['Fire red', 'Brandröd'], bultar: 300 },
  { id: 'bla', namn: ['Steel blue', 'Stålblå'], bultar: 300 },
  { id: 'guld', namn: ['Gold helmet', 'Guldhjälm'], kop: 'bygglada' },
  { id: 'svart', namn: ['Night black', 'Nattsvart'], kop: 'byggbolaget' },
  { id: 'rosa', namn: ['Candy pink', 'Godisrosa'], kop: 'byggbolaget' },
  { id: 'diamant', namn: ['Diamond', 'Diamant'], kop: 'byggbolaget' },
  { id: 'vinter', namn: ['Winter helmet', 'Vinterhjälm'], handelse: 'vinterbygget' },
];

// ---------- nya städer efter nivå 10 (rapporten s4) ----------
// Spelaren börjar om från friggeboden i nästa stad, med +50 % betalt på allt för varje flytt, för alltid.
export const STADER = [
  { id: 'hem', namn: ['Hometown', 'Hemstaden'] },
  { id: 'hamn', namn: ['Harbour Town', 'Hamnstaden'] },
  { id: 'fjall', namn: ['Mountain Village', 'Fjällbyn'] },
  { id: 'oken', namn: ['Desert City', 'Ökenstaden'] },
];
export const STADBONUS = 0.5;

// ---------- händelser med start och slut (rapporten s7) ----------
// Vinterbygget: tre dagar i januari (fre–sön), samtidigt som ett In-App Event i App Store. Tiden är telefonens.
export const HANDELSER = [
  { id: 'vinterbygget', start: '2027-01-15', dagar: 3, namn: ['Winter Build', 'Vinterbygget'], hjalm: 'vinter',
    mal: [{ t: 'hus', n: 8, b: 20 }, { t: 'uppdrag', n: 3, b: 30 }, { t: 'hus', n: 25, b: 50, hjalm: 1 }] },
];

// ---------- dagens gåva (sju dagar) ----------
export const DAGKORT = [{ m: 80 }, { b: 10 }, { m: 160 }, { b: 15 }, { m: 250, b: 25, sallsynt: 1 }, { m: 400 }, { m: 800, b: 60, stor: 1 }];

// ---------- dagens tre uppdrag (n skalas med nivån) ----------
export const UPPDRAG = [
  { t: 'hus', n: 3, b: 10, text: ['Finish {0} buildings', 'Bygg klart {0} hus'] },
  { t: 'del', n: 25, b: 10, text: ['Deliver {0} building parts', 'Leverera {0} byggdelar'] },
  { t: 'hammare', n: 30, b: 10, text: ['Tap the workshops {0} times', 'Tryck på verkstäderna {0} gånger'] },
  { t: 'kassa', n: 3, b: 15, text: ['Empty the cash box {0} times', 'Töm kassan {0} gånger'] },
  { t: 'bygg', n: 2, b: 20, text: ['Upgrade or hire {0} times', 'Uppgradera eller anställ {0} gånger'] },
  { t: 'lyft', n: 10, b: 15, text: ['Lift {0} walls with the crane', 'Lyft {0} väggar med kranen'], niva: 3, station: 'kran' },
];

// ---------- kunden väljer färg (rapporten s8): rätt färg från måleriet ger 20 % mer ----------
export const FARGVAL = [
  { id: 'rod', namn: ['red', 'röd'] }, { id: 'gul', namn: ['yellow', 'gul'] }, { id: 'bla', namn: ['blue', 'blå'] },
  { id: 'vit', namn: ['white', 'vit'] }, { id: 'tegel', namn: ['brick', 'tegelröd'] },
];
// ---------- veckobygget: ett jättebygge i fem etapper, en etapp per antal hus i veckan ----------
export const VECKOBYGGEN = [
  { id: 'bron', namn: ['The Harbour Bridge', 'Hamnbron'] },
  { id: 'arenan', namn: ['The Arena', 'Arenan'] },
  { id: 'tornet', namn: ['The TV Tower', 'TV-tornet'] },
  { id: 'dammen', namn: ['The Dam', 'Dammen'] },
];
export const ETAPPER = [{ hus: 3, b: 10 }, { hus: 8, b: 20 }, { hus: 15, b: 30 }, { hus: 25, b: 50 }, { hus: 40, b: 100 }];
