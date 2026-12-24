// Byggfirmans ekonomi på ett ställe: priser, nivåmål, tiden borta, maskinparken och vad bultarna räcker till. Mäts av balansagenten
// (C:/GamesProjects/balansagenten, node agent.mjs constructiontycoonbuilder). Ändra siffrorna här, aldrig i sim.js, och mät om.
// Sparfiler från 1.0–1.1.1 har v = 1. De behåller alla sina priser, mål och pengar borta (GAMLA), så att inget blir dyrare eller sämre.
// Nya firmor har v = 2 (NYA). Maskinparken är ny för alla. Husens betalning (BYGGEN i data.js) är lika för alla.
// station: pris[i] = från nivå i till i+1 (pris[0] = bygga den). arb: pris[i] = arbetare nummer i+1. yrke: pris[i] = från nivå i till i+1.
const GAMLA = {
  station: {
    lager: [0, 50, 600, 7000, 90000, 1200000], snickarbod: [0, 80, 900, 9000, 110000, 1500000], blandare: [0, 80, 900, 9000, 110000, 1500000],
    maleri: [250, 1200, 12000, 140000, 1800000, 20000000], kran: [900, 4000, 30000, 300000, 3500000, 40000000],
    el: [8000, 30000, 110000, 1200000, 14000000, 150000000], betong: [25000, 60000, 500000, 5000000, 60000000, 600000000],
    glas: [80000, 200000, 1600000, 16000000, 180000000, 2000000000], hiss: [400000, 700000, 6000000, 60000000, 700000000, 8000000000],
  },
  arb: [0, 60, 450, 3200, 22000, 160000, 1200000, 9000000],
  yrke: {
    snickare: [120, 1100, 11000, 130000], betongare: [400, 3500, 40000, 450000], malare: [600, 5000, 60000, 700000],
    kranforare: [2000, 18000, 200000, 2400000], elektriker: [6000, 50000, 600000, 7000000], glasmastare: [80000, 700000, 8000000, 90000000],
  },
  mal: [null,
    [{ t: 'stj', n: 3 }, { t: 'arb', n: 2 }],
    [{ t: 'stj', n: 5 }, { t: 'station', id: 'maleri', n: 1 }, { t: 'station', id: 'snickarbod', n: 2 }],
    [{ t: 'stj', n: 6 }, { t: 'station', id: 'kran', n: 1 }, { t: 'arb', n: 3 }],
    [{ t: 'stj', n: 8 }, { t: 'station', id: 'el', n: 1 }, { t: 'station', id: 'kran', n: 2 }, { t: 'yrke', id: 'snickare', n: 2 }],
    [{ t: 'stj', n: 10 }, { t: 'station', id: 'betong', n: 1 }, { t: 'arb', n: 5 }, { t: 'station', id: 'maleri', n: 3 }],
    [{ t: 'stj', n: 12 }, { t: 'station', id: 'glas', n: 1 }, { t: 'station', id: 'kran', n: 3 }, { t: 'station', id: 'el', n: 2 }],
    [{ t: 'stj', n: 14 }, { t: 'station', id: 'hiss', n: 1 }, { t: 'arb', n: 6 }, { t: 'yrke', id: 'elektriker', n: 2 }],
    [{ t: 'stj', n: 16 }, { t: 'station', id: 'glas', n: 3 }, { t: 'arb', n: 7 }, { t: 'station', id: 'maleri', n: 5 }],
    [{ t: 'stj', n: 18 }, { t: 'station', id: 'kran', n: 5 }, { t: 'yrke', id: 'kranforare', n: 3 }, { t: 'station', id: 'hiss', n: 3 }],
    [{ t: 'stj', n: 20 }, { t: 'arb', n: 8 }, { t: 'station', id: 'lager', n: 6 }],
  ],
  vaxlaMin: 30,      // 50 bultar = så många minuters intäkter
  hyraMin: 15,       // hyran en gång om dagen = så många minuters intäkter
  uppdragDel: 1, uppdragBonus: 25,       // andel av uppdragens bultar (UPPDRAG i data.js) och bonusen för alla tre
  etapper: [10, 20, 30, 50, 100],        // bultarna för veckobyggets fem etapper
  borta: null,       // 60 % av intäkterna hela tiden borta, i högst 8 timmar (24 med Platschefen)
};
const NYA = {
  station: {
    lager: [0, 120, 2700, 85000, 2900000, 88000000],
    snickarbod: [0, 160, 7500, 200000, 2900000, 23000000],
    blandare: [0, 180, 6600, 170000, 2600000, 21000000],
    maleri: [500, 5400, 100000, 1500000, 6600000, 55000000],
    kran: [4500, 32000, 950000, 4400000, 26000000, 100000000],
    el: [63000, 680000, 2900000, 8800000, 39000000, 110000000],
    betong: [310000, 1900000, 6400000, 15000000, 55000000, 130000000],
    glas: [1300000, 4800000, 8800000, 31000000, 70000000, 140000000],
    hiss: [3800000, 8800000, 23000000, 50000000, 88000000, 150000000],
  },
  arb: [0, 60, 2700, 42000, 370000, 2200000, 7700000, 75000000],
  yrke: {
    snickare: [300, 21000, 570000, 8800000],
    betongare: [1500, 32000, 760000, 11000000],
    malare: [2100, 42000, 950000, 16000000],
    kranforare: [11000, 170000, 21000000, 63000000],
    elektriker: [85000, 1600000, 13000000, 63000000],
    glasmastare: [1100000, 4400000, 26000000, 88000000],
  },
  mal: [null,
    [{ t: 'stj', n: 3 }, { t: 'arb', n: 2 }],
    [{ t: 'stj', n: 6 }, { t: 'station', id: 'maleri', n: 1 }, { t: 'station', id: 'snickarbod', n: 2 }],
    [{ t: 'stj', n: 9 }, { t: 'station', id: 'kran', n: 1 }, { t: 'arb', n: 3 }],
    [{ t: 'stj', n: 20 }, { t: 'station', id: 'el', n: 1 }, { t: 'station', id: 'kran', n: 2 }, { t: 'yrke', id: 'snickare', n: 2 }],
    [{ t: 'stj', n: 34 }, { t: 'station', id: 'betong', n: 1 }, { t: 'arb', n: 5 }, { t: 'station', id: 'maleri', n: 3 }],
    [{ t: 'stj', n: 42 }, { t: 'station', id: 'glas', n: 1 }, { t: 'station', id: 'kran', n: 3 }, { t: 'station', id: 'el', n: 2 }],
    [{ t: 'stj', n: 50 }, { t: 'station', id: 'hiss', n: 1 }, { t: 'arb', n: 6 }, { t: 'yrke', id: 'elektriker', n: 2 }],
    [{ t: 'stj', n: 58 }, { t: 'station', id: 'glas', n: 3 }, { t: 'arb', n: 7 }, { t: 'station', id: 'maleri', n: 5 }],
    [{ t: 'stj', n: 64 }, { t: 'station', id: 'kran', n: 5 }, { t: 'yrke', id: 'kranforare', n: 3 }, { t: 'station', id: 'hiss', n: 3 }],
    [{ t: 'stj', n: 85 }, { t: 'arb', n: 8 }, { t: 'station', id: 'lager', n: 6 }],
  ],
  vaxlaMin: 3,
  hyraMin: 5,
  uppdragDel: 0.5, uppdragBonus: 12,
  etapper: [5, 10, 15, 20, 40],
  // en timme borta ger minPerTim minuters intäkter, och aldrig mer än tak gånger det bästa av de tre senaste passen
  borta: { minPerTim: 1.6, tak: 2, takChef: 3 },
};
export const regler = (v) => (v >= 2 ? NYA : GAMLA);
export const NY_VERSION = 2;   // S.v för en ny firma

// ---------- maskinparken: små köp hela vägen. Varje verktyg ger PLUS mer betalt, och vid vissa antal kommer en ny maskin ----------
// kurva: [antal verktyg spelaren har, priset på nästa]; mellan punkterna stiger priset lika många procent per verktyg
// maskinparken öppnar på VERKTYG_NIVA, så att de billiga verktygen inte äter upp mynten till första verkstaden
export const VERKTYG_NIVA = 3;
export const VERKTYG = { max: 400, plus: 0.01, kurva: [[0, 120], [45, 2500], [100, 60000], [160, 400000], [240, 2000000], [320, 6500000], [400, 15000000]] };
export function verktygPris(n){
  if(n >= VERKTYG.max) return null;
  const k = VERKTYG.kurva, i = Math.max(1, k.findIndex(([x]) => x > n)), [n0, p0] = k[i - 1], [n1, p1] = k[i];
  const p = p0 * (p1 / p0) ** ((n - n0) / (n1 - n0)), e = 10 ** Math.max(0, Math.floor(Math.log10(p)) - 1);
  return Math.round(p / e) * e;
}
export const MASKIN_VID = [8, 30, 82, 122, 135, 170, 184, 193, 218, 240, 300];

// ---------- dagens gåva: +10 % per hämtad gåva, högst +100 %. Räknas på antalet gåvor och går aldrig ner ----------
export const gavoBonus = (antal) => Math.min(1, Math.max(0, antal) * 0.1);
