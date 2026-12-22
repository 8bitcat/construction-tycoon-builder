// Byggarbetsplatsens grafik i Drömgården-stilen, ritad i kod med kit.js (window.ARK). 1 bildpunkt = 2×2 skärmpixlar.
// Ljus uppifrån vänster, 3–5 toner per material, sel-out-kontur på föremål (aldrig på marken), varma bruna skuggor.
// Här finns: gården (en bild), stationerna, tornkranen, bygghissen, betongbilen, huset i byggsteg, kassan,
// menyernas plywood och varningsrand, och ikonerna (16×16).
const A = window.ARK, PAL = A.PAL, css = A.css;
const GUL = PAL.gul, ROD = PAL.rod, TRA = PAL.tra, STEN = PAL.sten, GRAS = PAL.gras, VIT = PAL.vitt, JORD = PAL.jord, SAND = PAL.sand;

// ---------- egna ramper ----------
export const RF = {
  natt: 0x2a1c1e, skiffer: [0x6a5a58, 0x4e4040, 0x3a2e30, 0x2a2024],
  betong: [0xd6d2c8, 0xb8b2a6, 0x968e84, 0x746c64], grus: [0xd8bc8a, 0xc4a472, 0xa8885a, 0x8a6c46],
  orange: [0xffb06a, 0xf08a3c, 0xc8642a, 0x8e4220], gron: [0xc4e89a, 0x8cc96b, 0x5f9c40, 0x3f6e2e],
  bla: [0xa8c8ec, 0x6f9cc8, 0x4f7fa8, 0x36587c], glas: [0xd8f4fa, 0x9ad8ec, 0x5cb4d8, 0x3a86b4],
  tegel: [0xe08a60, 0xc4643e, 0x9c4a30, 0x6e3422], falu: [0xd8584a, 0xb03c34, 0x842c2a, 0x5c1e20],
  plywood: [0xf4d49a, 0xe8bc78, 0xcc9a58, 0xa47440, 0x7a5430], blueprint: [0xfff6e2, 0xf1e6c8, 0xdcc8a0, 0xb49a72],
};
const C = (c) => css(c);
const GRON_K = [0xa4cc8a, 0x86b46c, 0x6c9a56];
const H = (x, y, s = 0) => A.hash(x, y, s);
const CACHE = new Map();
function bild(nyckel, w, h, fn, kontur = true){
  let c = CACHE.get(nyckel); if(c) return c;
  const P = A.Pix(w, h); fn(P); if(kontur) P.kontur();
  c = P.canvas(); CACHE.set(nyckel, c); return c;
}
export const glom = (prefix) => { for(const k of [...CACHE.keys()]) if(k.startsWith(prefix)) CACHE.delete(k); };

// =====================================================================================
// gårdens mått (bildpunkter). Lanerna är gångarna där arbetslaget går.
// =====================================================================================
export const G = {
  W: 192, H: 312,
  HIMMEL: 26,             // stadssiluetten ovanför tomten
  BAS: 150,               // husets grund (marknivå på tomten)
  L1: 162, L2: 213, L3: 265,   // gångarna: under tomten, mellan raderna, under rad B
  X1: 64, X2: 128,        // de lodräta gångarna mellan stationerna
  GATA: 300,              // gatan längst ner
  HUSX: 72,               // husets mitt
  KRANX: 172, KRANTOPP: 22, BOM: 30,   // tornkranen: tornets mitt, toppen, bommens höjd
};
// stationernas rutor: rad A (dörr mot L2) och rad B (dörr mot L3)
export const PLATS = {
  lager: { x: 4, y: 170, w: 56, h: 38 }, snickarbod: { x: 68, y: 170, w: 56, h: 38 }, blandare: { x: 132, y: 170, w: 56, h: 38 },
  maleri: { x: 4, y: 222, w: 56, h: 38 }, el: { x: 68, y: 222, w: 56, h: 38 }, glas: { x: 132, y: 222, w: 56, h: 38 },
};
PLATS.betong = PLATS.blandare;
export const dorr = (id) => { const p = PLATS[id]; return { x: p.x + (p.w >> 1), y: p.y < G.L2 ? G.L2 : G.L3 }; };
export const KASSA = { x: 138, y: 272, w: 50, h: 26 };
export const kassaDorr = () => ({ x: KASSA.x + 18, y: G.L3 });
export const UPPLAG = () => ({ x: G.HUSX + 30, y: G.L1 });          // materialhögen framför huset
export const KRANFOT = () => ({ x: G.KRANX - 8, y: G.L1 });          // där väggarna läggs för kranen
export const HISSX = (w) => G.HUSX + (w >> 1) + 5;
export const VAN_H = 14;                                              // en våning

// =====================================================================================
// marken: himmel, stadssiluett, tomten, gruset med gångar, staket och gatan (en bild, ingen kontur)
// =====================================================================================
function grus(P, x0, y0, w, h, s){
  for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++){
    const r = H(x, y, s); P.px(x, y, r < 0.07 ? RF.grus[2] : r < 0.12 ? RF.grus[0] : r < 0.125 ? STEN[1] : RF.grus[1]);
  }
}
function gras(P, x0, y0, w, h, s){
  for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++){
    const r = H(x, y, s); P.px(x, y, r < 0.06 ? GRAS[2] : r < 0.1 ? GRAS[0] : r < 0.104 ? GUL[0] : GRAS[1]);
  }
}
export function mark(niva, stad = 0){
  return bild('mark' + Math.min(niva, 10) + '_' + stad, G.W, G.H, (P) => {
    // himmel med en varm ton nere vid horisonten (öknen är varmare)
    const okn = stad === 3;
    for(let y = 0; y < G.BAS; y++) for(let x = 0; x < G.W; x++) P.px(x, y, y < 60 ? (okn ? 0xb4d6ee : 0xa8d4f0) : y < 110 ? (okn ? 0xd2e2e4 : 0xb8ddf2) : (okn ? 0xf0e2c0 : 0xcbe6f0));
    // solen uppe till vänster (ljuset kommer därifrån)
    P.ellips(22, 20, 9, 9, 0xfff0b8); P.ellips(21, 19, 7, 7, 0xfff8dc);
    // varje stad har sin horisont (rapporten s4): kullar, hav med fyr, fjäll med snö eller sanddyner
    const nara = okn ? [0xecd29e, 0xdcbc84, 0xc8a46c] : GRON_K;
    for(let x = 0; x < G.W; x++){
      const h1 = 18 + Math.round(Math.sin(x / 23) * 6 + Math.sin(x / 9 + 1) * 2), h2 = 9 + Math.round(Math.sin(x / 17 + 2) * 4 + Math.sin(x / 7) * 1.5);
      if(stad === 1){ for(let y = G.BAS - 13; y < G.BAS - 3; y++) P.px(x, y, y === G.BAS - 13 ? 0xb8dcee : ((x + y * 3) % 11 === 0 ? 0xa8d0e8 : 0x84bcdc)); }
      else if(stad === 2){ const top = Math.min(...[[26, 66], [84, 78], [146, 70], [196, 60]].map(([px, ph]) => G.BAS - ph + Math.abs(x - px) * 1.25));
        for(let y = Math.max(8, Math.round(top)); y < G.BAS - 3; y++) P.px(x, y, y < top + 12 ? (y === Math.round(top) ? 0xffffff : 0xeef4fa) : ((x * 7 + y) % 5 === 0 ? 0x9ab0c4 : 0x8aa2b8)); }
      else for(let y = G.BAS - h1; y < G.BAS - 3; y++) P.px(x, y, okn ? (y === G.BAS - h1 ? 0xf6e2b8 : 0xe6cc9a) : (y === G.BAS - h1 ? 0xb4d0e0 : 0x9cbcd2));
      if(stad === 1 && x > 44 && x < 156) continue;   // hamnen: havet syns mellan kullarna
      for(let y = G.BAS - h2; y < G.BAS - 3; y++) P.px(x, y, y === G.BAS - h2 ? nara[0] : y < G.BAS - h2 + 3 ? nara[1] : nara[2]);
    }
    if(stad === 1){
      // fyren och en liten båt
      for(let y = 0; y < 26; y++) P.rect(176, G.BAS - 30 + y, 5, 1, ((y >> 2) & 1) ? 0xf8f4ec : 0xc84a3e);
      P.rect(175, G.BAS - 34, 7, 4, 0x3a3a48); P.rect(176, G.BAS - 33, 5, 2, 0xfff0a0); P.rect(174, G.BAS - 35, 9, 1, 0xc84a3e);
      P.rect(96, G.BAS - 9, 14, 2, 0x8a4a3a); P.rect(97, G.BAS - 7, 12, 1, 0x6a3a2e); P.rect(103, G.BAS - 18, 1, 9, 0x6a5040);
      for(let k = 0; k < 7; k++) P.rect(104, G.BAS - 17 + k, 1 + k, 1, 0xfbf8f0);
    }
    for(const tx of [8, 31, 118, 150, 184]){
      if(stad === 1 && tx > 44 && tx < 156) continue;
      const ty = G.BAS - 10 - (tx % 5);
      if(okn){ P.rect(tx, ty - 3, 2, 9, 0x5a8a3a); P.rect(tx - 2, ty, 1, 3, 0x5a8a3a); P.rect(tx - 2, ty + 2, 2, 1, 0x5a8a3a); P.rect(tx + 3, ty - 1, 1, 3, 0x5a8a3a); P.rect(tx + 2, ty + 1, 2, 1, 0x5a8a3a); P.rect(tx, ty - 3, 1, 9, 0x7aaa52); }
      else if(stad === 2){ for(let k = 0; k < 8; k++) P.rect(tx - (k >> 1), ty - 5 + k, 1 + (k >> 1) * 2, 1, k & 1 ? 0x3e6a48 : 0x4c7a52); P.rect(tx, ty + 3, 1, 3, TRA[3]); }
      else { P.rect(tx, ty, 1, 6, TRA[3]); P.ellips(tx, ty - 2, 3, 4, GRON_K[2]); P.ellips(tx - 1, ty - 3, 2, 2, GRON_K[1]); }
    }
    // tomten: jord med hjulspår
    for(let y = G.BAS - 2; y < G.L1 - 4; y++) for(let x = 0; x < G.W; x++){ const r = H(x, y, 7); P.px(x, y, r < 0.08 ? JORD[2] : r < 0.14 ? JORD[0] : JORD[1]); }
    gras(P, 0, G.BAS - 4, G.W, 3, 3);
    // staketet mot gården (gul-svarta byggstaket)
    for(let x = 0; x < G.W; x++){ const y = G.L1 - 5; P.px(x, y, ((x >> 2) & 1) ? GUL[1] : RF.skiffer[2]); P.px(x, y + 1, ((x >> 2) & 1) ? GUL[2] : RF.skiffer[3]); }
    for(let x = 2; x < G.W; x += 12){ P.rect(x, G.L1 - 9, 1, 5, STEN[3]); }
    // gården: grus
    grus(P, 0, G.L1 - 3, G.W, G.GATA - G.L1 - 1, 11);
    // gångarna: plankor över gruset
    const gang = (x0, y0, w, h) => { for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++){ const lo = w > h ? (x % 9 === 0) : (y % 9 === 0); P.px(x, y, lo ? TRA[3] : (w > h ? (y === y0 ? TRA[1] : TRA[2]) : (x === x0 ? TRA[1] : TRA[2]))); } };
    gang(0, G.L1 - 2, G.W, 5); gang(0, G.L2 - 2, G.W, 5); gang(0, G.L3 - 2, G.W, 5);
    gang(G.X1 - 2, G.L1 - 2, 5, G.L3 - G.L1 + 4); gang(G.X2 - 2, G.L1 - 2, 5, G.L3 - G.L1 + 4);
    // gatan och trottoaren
    for(let x = 0; x < G.W; x++){ P.px(x, G.GATA - 2, STEN[0]); P.px(x, G.GATA - 1, STEN[2]); }
    for(let y = G.GATA; y < G.H; y++) for(let x = 0; x < G.W; x++){ const r = H(x, y, 5); P.px(x, y, r < 0.05 ? 0x5e5652 : 0x6e6662); }
    for(let x = 4; x < G.W; x += 14) P.rect(x, G.GATA + 6, 7, 1, VIT[1]);
    // grässtrimlor vid gårdens kanter
    gras(P, 0, G.L3 + 3, 4, G.GATA - G.L3 - 5, 9);
  }, false);
}
// staden vid horisonten: varje hus man har byggt står där (blekt, långt bort), ritas ovanpå kullarna
// var hus nummer i står i stadssiluetten (bildpunkter); samma läge för ritningen och tryckytorna (rapporten s5)
export function stadHus(i){ return { x: (i * 37 + (i >> 2) * 11) % (G.W - 10), h: 8 + (H(i, 3, 1) * (6 + Math.min(i, 30) * 1.4)) | 0, w: 6 + (H(i, 4, 1) * 7 | 0), botten: G.BAS - 4 }; }
export function stad(antal, niva, kvall = false, vinter = false){
  return bild('stad' + Math.min(antal, 40) + '_' + niva + (kvall ? 'k' : '') + (vinter ? 'v' : ''), G.W, G.BAS, (P) => {
    const n = Math.min(40, antal), botten = G.BAS - 4;
    for(let i = 0; i < n; i++){
      const { x, h, w } = stadHus(i);
      const ton = [0xa8c2d4, 0x9cb6ca, 0xb2cadb][i % 3];
      P.rect(x, botten - h, w, h, ton); P.rect(x, botten - h, 1, h, 0xc2d8e6); P.rect(x + w - 1, botten - h, 1, h, 0x8ea8bc);
      if(h < 14){ for(let k = 0; k < (w >> 1) + 1; k++) P.rect(x + k, botten - h - 1 - k, w - 2 * k, 1, 0xb88a7c); }
      // på kvällen lyser fönstren i husen spelaren har byggt (rapporten s6)
      for(let yy = botten - h + 2; yy < botten - 1; yy += 3) for(let xx = x + 2; xx < x + w - 1; xx += 3) P.px(xx, yy, kvall ? (H(xx, yy, 7) < 0.55 ? 0xf6d878 : 0x7a8aa8) : 0xe4f0f6);
      if(vinter){ if(h < 14){ for(let k = Math.max(0, (w >> 1) - 1); k < (w >> 1) + 1; k++) if(w - 2 * k > 0) P.rect(x + k, botten - h - 1 - k, w - 2 * k, 1, 0xf8fafc); } else P.rect(x, botten - h - 1, w, 1, 0xf8fafc); }
    }
  }, false);
}
// veckans jättebygge vid horisonten (rapporten s2/m10): växer en etapp i taget (0–5), blekt som staden men lite
// mörkare, med en liten kran medan det byggs. 60×48 bildpunkter, nederkanten på horisonten.
export const JATTE = { w: 60, h: 48 };
export function jatte(id, n){
  return bild(`jatte_${id}_${n}`, JATTE.w, JATTE.h, (P) => {
    const B = JATTE.h - 1, l = 0xc8dae6, m = 0x94b0c4, d = 0x7894aa, s = 0x6a8298, vatten = 0x8cc0dc;
    const torn = (x, top) => { P.rect(x, top, 4, B - top, m); P.rect(x, top, 1, B - top, l); P.rect(x + 3, top, 1, B - top, d); };
    if(id === 'bron'){
      P.rect(0, B - 3, 60, 3, vatten); P.rect(0, B - 3, 60, 1, 0xb4d8ea);
      if(n >= 1){ P.rect(12, B - 6, 6, 4, d); P.rect(42, B - 6, 6, 4, d); }
      if(n >= 2){ const t = n >= 3 ? B - 40 : B - 22; torn(13, t); torn(43, t); }
      if(n >= 4){ P.rect(0, B - 16, 60, 3, m); P.rect(0, B - 16, 60, 1, l); P.rect(0, B - 14, 60, 1, d); }
      if(n >= 5){ for(let x = 0; x <= 30; x++){ const y = B - 40 + Math.round(((x - 15) * (x - 15)) / 9.4); if(y < B - 16) { P.px(x, y, s); P.px(x + 30, y, s); } }
        for(let x = 3; x < 60; x += 4) if(Math.abs(x - 15) > 2 && Math.abs(x - 45) > 2) P.rect(x, B - 16 - Math.max(0, 24 - Math.round(((x % 30 - 15) ** 2) / 9.4)), 1, Math.max(0, 24 - Math.round(((x % 30 - 15) ** 2) / 9.4)), 0xa8c0d0); }
    } else if(id === 'arenan'){
      const rad = Math.min(n, 5);
      for(let r = 0; r < rad; r++){ const y = B - 4 - r * 6, inset = r * 3; P.rect(4 + inset, y - 5, 52 - inset * 2, 6, r & 1 ? m : l); P.rect(4 + inset, y - 5, 52 - inset * 2, 1, 0xdbe8f0);
        for(let x = 7 + inset; x < 54 - inset; x += 4) P.rect(x, y - 3, 2, 2, d); }
      if(n >= 5){ P.rect(10, B - 34, 40, 3, d); P.linje(10, B - 34, 30, B - 40, s); P.linje(50, B - 34, 30, B - 40, s); for(const x of [8, 52]) P.rect(x, B - 42, 1, 12, s); }
    } else if(id === 'tornet'){
      const top = [B, B - 10, B - 20, B - 30, B - 36, B - 36][n];
      if(n >= 1){ P.rect(24, B - 3, 12, 3, d); }
      if(n >= 1) { P.rect(27, top, 6, B - top, m); P.rect(27, top, 2, B - top, l); P.rect(32, top, 1, B - top, d); }
      if(n >= 4){ P.ellips(30, B - 37, 7, 3, m); P.rect(23, B - 37, 15, 1, l); P.rect(24, B - 35, 13, 1, d); for(let x = 25; x < 36; x += 2) P.px(x, B - 36, 0xe4f0f6); }
      if(n >= 5){ P.rect(29, B - 47, 2, 8, s); P.px(30, B - 47, 0xe08a60); }
    } else {
      // dammen: en vägg mellan två berg som växer, vatten bakom när den är klar
      P.linje(0, B - 30, 12, B, s); for(let y = B - 30; y <= B; y++) P.rect(0, y, Math.round((y - (B - 30)) * 12 / 30), 1, d);
      P.linje(59, B - 30, 47, B, s); for(let y = B - 30; y <= B; y++){ const w = Math.round((y - (B - 30)) * 12 / 30); P.rect(60 - w, y, w, 1, d); }
      const h = [0, 6, 12, 18, 24, 28][n];
      if(n >= 5) P.rect(8, B - 30, 44, 4, vatten);
      if(h){ for(let y = B - h; y < B; y++){ const in_ = Math.round((y - (B - 30)) * 12 / 30); P.rect(in_, y, 60 - in_ * 2, 1, (y & 3) ? m : l); } P.rect(4, B - h, 52, 1, 0xdbe8f0); }
    }
    // en liten byggkran tills bygget är klart
    if(n < 5){ const kx = id === 'tornet' ? 40 : 52, kt = B - 44; P.rect(kx, kt, 1, B - kt, 0xd8b060); P.rect(kx - 14, kt, 20, 1, 0xd8b060); P.rect(kx - 10, kt + 1, 1, 8, 0x8a7a68); P.rect(kx - 11, kt + 9, 3, 2, 0xb88a7c); }
  }, false);
}
export const moln = (i) => bild('moln' + i, 30, 12, (P) => { P.ellips(9, 7, 7, 4, VIT[0]); P.ellips(18, 5, 8, 5, VIT[0]); P.ellips(24, 8, 5, 3, VIT[1]); P.rect(3, 10, 24, 1, VIT[2]); }, false);

// =====================================================================================
// stationerna (56×38): tak och framsida, öppna verkstäder med arbetsbänk
// =====================================================================================
function bod(P, w, h, takfarg, vagg){
  // tak (sadeltak sett snett uppifrån)
  P.rect(1, 2, w - 2, 12, takfarg[1]); P.rect(1, 2, w - 2, 2, takfarg[0]); P.rect(1, 12, w - 2, 2, takfarg[2]);
  for(let x = 3; x < w - 2; x += 5) P.rect(x, 4, 1, 8, takfarg[2]);
  // vägg
  P.rect(3, 14, w - 6, h - 18, vagg[1]); P.rect(3, 14, 1, h - 18, vagg[0]); P.rect(w - 4, 14, 1, h - 18, vagg[2]);
  for(let x = 6; x < w - 4; x += 4) P.rect(x, 14, 1, h - 18, vagg[2]);
  P.rect(3, h - 5, w - 6, 1, vagg[3] ?? vagg[2]);
  P.skugga(w >> 1, h - 3, (w >> 1) - 2, 2, 0.3);
}
function oppning(P, x, y, w, h){ P.rect(x, y, w, h, 0x3a2a22); P.rect(x, y, w, 1, 0x2a1c1e); P.rect(x + 1, y + h - 2, w - 2, 2, 0x5a4232); }
function skylt(P, x, y, w, ikonfn){ P.rect(x, y, w, 7, RF.plywood[1]); P.rect(x, y, w, 1, RF.plywood[0]); P.rect(x, y + 6, w, 1, RF.plywood[3]); if(ikonfn) ikonfn(P, x, y); }
const BYGGD = {
  // tornkranen i sin ruta (rapporten u4): fackverkstorn, bom åt vänster, krok med en väggskiva, betongfot. Guld med Guldkranen.
  kran(P, fi, guld){
    const r = guld ? [0xfff0a0, 0xf6d050, 0xd8a030] : [GUL[1], GUL[2], GUL[3]];
    P.skugga(36, 34, 14, 2, 0.3);
    P.rect(28, 30, 18, 4, RF.betong[1]); P.rect(28, 30, 18, 1, RF.betong[0]); P.rect(28, 33, 18, 1, RF.betong[3]);
    P.rect(33, 9, 1, 21, r[1]); P.rect(40, 9, 1, 21, r[2]);
    for(let y = 10; y < 29; y += 6){ P.linje(33, y, 40, y + 5, r[1]); P.linje(40, y, 33, y + 5, r[2]); P.rect(33, y, 8, 1, r[0]); }
    // bommen åt vänster och motvikten åt höger
    P.rect(4, 4, 49, 1, r[0]); P.rect(4, 7, 49, 1, r[2]);
    for(let x = 4; x < 51; x += 4){ P.linje(x, 4, x + 3, 7, r[1]); }
    P.rect(44, 6, 8, 4, RF.betong[2]); P.rect(44, 6, 8, 1, RF.betong[1]);
    P.rect(36, 0, 2, 4, r[2]); P.linje(37, 0, 8, 4, STEN[3]); P.linje(37, 0, 50, 4, STEN[3]);
    // hytten
    P.rect(31, 7, 9, 5, r[1]); P.rect(31, 7, 9, 1, r[0]); P.rect(33, 8, 4, 2, RF.glas[1]);
    // vagn, lina och krok med en vägg som gungar lite
    const sv = (fi >> 1) & 1;
    P.rect(10, 8, 6, 2, RF.skiffer[1]); P.rect(12, 10, 1, 10 + sv, RF.skiffer[2]);
    P.rect(10, 20 + sv, 5, 2, r[2]);
    P.rect(5, 22 + sv, 15, 8, TRA[1]); P.rect(5, 22 + sv, 15, 1, TRA[0]); P.rect(5, 29 + sv, 15, 1, TRA[2]);
    P.rect(9, 24 + sv, 4, 4, RF.glas[1]); P.rect(9, 24 + sv, 4, 1, RF.glas[0]);
  },
  // bygghissen i sin ruta: mast, orange korg med plank och en våningsmarkering
  hiss(P, fi){
    P.skugga(28, 34, 18, 2, 0.3);
    P.rect(14, 30, 28, 4, RF.betong[1]); P.rect(14, 30, 28, 1, RF.betong[0]); P.rect(14, 33, 28, 1, RF.betong[3]);
    P.rect(24, 2, 1, 28, STEN[1]); P.rect(31, 2, 1, 28, STEN[3]);
    for(let y = 3; y < 29; y += 5){ P.linje(24, y, 31, y + 4, STEN[2]); P.rect(24, y, 8, 1, STEN[0]); }
    P.rect(22, 0, 12, 2, RF.skiffer[1]); P.rect(22, 0, 12, 1, RF.skiffer[0]);
    // korgen åker upp och ner
    const ky = 6 + ((fi >> 1) & 3) * 4;
    P.rect(33, ky, 16, 9, RF.orange[1]); P.rect(33, ky, 16, 1, RF.orange[0]); P.rect(34, ky + 2, 14, 6, RF.orange[2]);
    P.rect(35, ky - 3, 12, 3, TRA[1]); P.rect(35, ky - 3, 12, 1, TRA[0]);
    for(let x = 34; x < 49; x += 3) P.px(x, ky + 1, RF.orange[3]);
    // våningsplattor bredvid
    for(const y of [10, 20]){ P.rect(8, y, 15, 2, RF.betong[2]); P.rect(8, y, 15, 1, RF.betong[1]); }
  },
  lager(P, fi){
    // öppet förråd med pallar: plank, sten, burkar, kabel och glas
    P.rect(2, 4, 52, 3, RF.skiffer[1]); P.rect(2, 4, 52, 1, RF.skiffer[0]);
    for(const x of [3, 52]) P.rect(x, 7, 2, 24, TRA[3]);
    // plankhög
    for(let i = 0; i < 4; i++){ P.rect(6, 18 - i * 3, 20, 3, i & 1 ? TRA[1] : TRA[0]); P.rect(6, 20 - i * 3, 20, 1, TRA[2]); P.px(6, 18 - i * 3, TRA[3]); P.px(25, 18 - i * 3, TRA[3]); }
    // stenpall
    P.rect(30, 22, 18, 2, TRA[2]);
    for(let r = 0; r < 3; r++) for(let c = 0; c < 4; c++){ const x = 31 + c * 4 + (r & 1) * 2, y = 19 - r * 3; P.rect(x, y, 3, 3, STEN[1]); P.px(x, y, STEN[0]); P.px(x + 2, y + 2, STEN[2]); }
    // burkar och kabeltrumma
    P.rect(8, 25, 4, 5, RF.bla[1]); P.rect(13, 25, 4, 5, ROD[1]); P.rect(8, 25, 4, 1, VIT[0]); P.rect(13, 25, 4, 1, VIT[0]);
    P.ellips(24, 27, 4, 3, TRA[2]); P.ellips(24, 27, 2, 1, 0x3a2a22);
    P.skugga(28, 32, 24, 3, 0.25);
  },
  snickarbod(P, fi){
    bod(P, 56, 38, RF.falu, [TRA[0], TRA[1], TRA[2], TRA[3]]);
    oppning(P, 10, 19, 36, 13);
    // hyvelbänk och sågbock
    P.rect(13, 26, 22, 3, TRA[1]); P.rect(13, 26, 22, 1, TRA[0]); P.rect(14, 29, 2, 3, TRA[3]); P.rect(32, 29, 2, 3, TRA[3]);
    P.rect(37, 23, 7, 1, STEN[1]); P.rect(36 + (fi & 1), 24, 1, 6, STEN[3]);
    P.rect(16, 24, 10, 2, TRA[0]);
    skylt(P, 20, 7, 16, (Q, x, y) => { Q.rect(x + 4, y + 2, 8, 2, STEN[2]); Q.rect(x + 7, y + 4, 2, 2, TRA[2]); });
  },
  blandare(P, fi){
    // betongblandare på en gjuten platta med sandhög och stenhög
    P.rect(4, 28, 48, 4, RF.betong[1]); P.rect(4, 28, 48, 1, RF.betong[0]);
    P.ellips(12, 25, 8, 4, SAND[1]); P.ellips(11, 23, 5, 2, SAND[0]);
    for(let i = 0; i < 6; i++) P.rect(42 + (i % 3) * 3, 22 + (i / 3 | 0) * 3, 3, 3, STEN[i & 1 ? 1 : 2]);
    // trumman lutar och snurrar (ränderna flyttar sig)
    const cx = 28, cy = 17;
    P.ellips(cx, cy, 9, 8, ROD[1]); P.ellips(cx - 2, cy - 2, 6, 5, ROD[0]);
    for(let i = 0; i < 3; i++){ const a = (fi * 0.7 + i * 2.1); P.linje(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, cx + Math.cos(a) * 8, cy + Math.sin(a) * 7, ROD[2]); }
    P.ellips(cx + 6, cy - 6, 3, 2, 0x3a2a22);
    P.rect(cx - 1, cy + 7, 3, 5, STEN[3]); P.rect(cx - 8, cy + 10, 17, 2, STEN[2]);
    P.ellips(cx - 7, cy + 12, 2, 2, RF.skiffer[2]); P.ellips(cx + 8, cy + 12, 2, 2, RF.skiffer[2]);
    P.skugga(28, 33, 24, 3, 0.25);
  },
  betong(P, fi){
    // betongstation: silo, transportband och tak över blandningen
    P.rect(4, 28, 48, 4, RF.betong[1]); P.rect(4, 28, 48, 1, RF.betong[0]);
    P.rect(36, 2, 14, 24, RF.betong[0]); P.rect(36, 2, 3, 24, VIT[0]); P.rect(47, 2, 3, 24, RF.betong[2]);
    P.rect(38, 26, 2, 4, STEN[3]); P.rect(46, 26, 2, 4, STEN[3]); P.rect(40, 25, 6, 2, STEN[2]);
    P.rect(36, 2, 14, 2, GUL[1]); P.rect(37, 10, 12, 2, GUL[1]);
    for(let i = 0; i < 6; i++) P.px(38 + i * 2, 11, RF.skiffer[2]);
    P.linje(8, 24, 34, 6, STEN[2]); P.linje(8, 25, 34, 7, STEN[3]);
    for(let i = 0; i < 6; i++){ const t = ((i * 5 + fi * 2) % 26); P.px(8 + t, 24 - t * 0.7, STEN[0]); }
    P.rect(4, 22, 10, 6, ROD[1]); P.rect(4, 22, 10, 1, ROD[0]);
    P.skugga(28, 33, 24, 3, 0.25);
  },
  maleri(P, fi){
    bod(P, 56, 38, [RF.bla[1], RF.bla[2], RF.bla[3]], [VIT[0], VIT[1], VIT[2], STEN[2]]);
    oppning(P, 10, 19, 36, 13);
    // hyllor med burkar i olika färger
    const f = [ROD[1], GUL[1], RF.bla[1], RF.gron[1], RF.orange[1], 0xa874d0];
    for(let i = 0; i < 6; i++){ P.rect(13 + i * 5, 22, 4, 4, f[i]); P.rect(13 + i * 5, 22, 4, 1, VIT[0]); }
    P.rect(12, 26, 32, 1, TRA[2]);
    P.rect(14, 28, 6, 2, f[(fi >> 1) % 6]); P.rect(30, 27, 10, 3, TRA[1]);
    // färgklickar på skylten
    skylt(P, 20, 7, 16, (Q, x, y) => { Q.rect(x + 3, y + 2, 3, 3, ROD[1]); Q.rect(x + 7, y + 2, 3, 3, GUL[1]); Q.rect(x + 11, y + 2, 3, 3, RF.bla[1]); });
  },
  el(P, fi){
    bod(P, 56, 38, [RF.skiffer[0], RF.skiffer[1], RF.skiffer[2]], [GUL[0], GUL[1], GUL[2], GUL[3]]);
    oppning(P, 10, 19, 36, 13);
    // kabeltrummor och ett elskåp med lampa
    P.ellips(18, 27, 4, 3, TRA[2]); P.ellips(18, 27, 2, 1, RF.orange[1]);
    P.ellips(28, 27, 4, 3, TRA[2]); P.ellips(28, 27, 2, 1, RF.bla[1]);
    P.rect(36, 20, 8, 11, STEN[1]); P.rect(36, 20, 8, 1, STEN[0]); P.px(40, 23, (fi & 2) ? GUL[0] : RF.gron[1]);
    skylt(P, 20, 7, 16, (Q, x, y) => { Q.linje(x + 9, y + 1, x + 6, y + 4, GUL[2]); Q.linje(x + 6, y + 4, x + 10, y + 3, GUL[2]); Q.linje(x + 10, y + 3, x + 7, y + 6, GUL[2]); });
  },
  glas(P, fi){
    bod(P, 56, 38, [RF.gron[1], RF.gron[2], RF.gron[3]], [VIT[0], VIT[1], VIT[2], STEN[2]]);
    oppning(P, 10, 19, 36, 13);
    // glasskivor i ställ som blänker
    for(let i = 0; i < 4; i++){ P.rect(14 + i * 7, 20, 5, 11, RF.glas[1]); P.rect(14 + i * 7, 20, 1, 11, RF.glas[0]); P.rect(18 + i * 7, 20, 1, 11, RF.glas[3]); }
    const b = (fi >> 1) % 4; P.px(15 + b * 7, 22, VIT[0]); P.px(16 + b * 7, 23, VIT[0]);
    skylt(P, 20, 7, 16, (Q, x, y) => { Q.rect(x + 4, y + 1, 8, 5, RF.glas[1]); Q.rect(x + 7, y + 1, 1, 5, VIT[0]); });
  },
};
export const station = (id, niva, fi = 0, guld = false) => bild(`st_${id}_${Math.min(niva, 6)}_${fi & 7}${guld ? 'g' : ''}`, 56, 38, (P) => {
  (BYGGD[id] || BYGGD.lager)(P, fi & 7, guld);
  // nivån syns som stjärnor på taket/skylten (max 5)
  for(let i = 1; i < Math.min(niva, 6); i++){ const x = 4 + (i - 1) * 4; P.rect(x, 1, 3, 3, GUL[1]); P.px(x + 1, 1, GUL[0]); }
});
// en tom plats som går att bygga på (avspärrad med koner och en skylt)
export const tomPlats = (las) => bild('tom' + (las ? 1 : 0), 56, 38, (P) => {
  for(let y = 8; y < 34; y++) for(let x = 4; x < 52; x++) if(H(x, y, 12) < 0.14) P.px(x, y, RF.grus[2]);
  for(const [x, y] of [[6, 10], [48, 10], [6, 30], [48, 30]]){ P.rect(x - 1, y + 3, 4, 1, RF.orange[2]); P.rect(x, y, 2, 3, RF.orange[1]); P.px(x, y + 1, VIT[0]); }
  for(let x = 8; x < 48; x++){ P.px(x, 11, ((x >> 1) & 1) ? RF.orange[1] : VIT[0]); P.px(x, 31, ((x >> 1) & 1) ? RF.orange[1] : VIT[0]); }
  P.rect(22, 14, 12, 10, las ? STEN[1] : RF.plywood[1]); P.rect(22, 14, 12, 1, las ? STEN[0] : RF.plywood[0]); P.rect(27, 24, 2, 6, TRA[3]);
  if(las){ P.rect(25, 18, 6, 5, GUL[2]); P.rect(26, 16, 1, 2, STEN[3]); P.rect(29, 16, 1, 2, STEN[3]); P.rect(26, 15, 4, 1, STEN[3]); }
  else { P.rect(27, 16, 2, 6, RF.gron[2]); P.rect(25, 18, 6, 2, RF.gron[2]); }
});

// =====================================================================================
// kassan: byggkontoret (en bod på gården) med en myntkista som fylls
// =====================================================================================
export const kassa = (fyll, fi) => bild(`kassa${fyll}_${fi & 1}`, 50, 26, (P) => {
  P.rect(2, 4, 34, 18, RF.bla[2]); P.rect(2, 4, 34, 2, RF.bla[1]); P.rect(2, 20, 34, 2, RF.bla[3]);
  for(let x = 5; x < 34; x += 4) P.rect(x, 6, 1, 14, RF.bla[3]);
  P.rect(6, 8, 10, 7, RF.glas[1]); P.rect(6, 8, 10, 1, RF.glas[0]); P.rect(11, 8, 1, 7, VIT[1]);
  P.rect(22, 9, 8, 11, RF.bla[3]); P.px(28, 15, GUL[1]);
  P.rect(1, 2, 36, 3, RF.skiffer[1]); P.rect(1, 2, 36, 1, RF.skiffer[0]);
  // myntkistan framför
  P.rect(37, 13, 12, 9, TRA[2]); P.rect(37, 13, 12, 2, TRA[1]); P.rect(37, 17, 12, 1, TRA[3]); P.rect(42, 15, 2, 3, GUL[2]);
  const n = Math.min(6, fyll);
  for(let i = 0; i < n; i++){ const x = 38 + (i % 3) * 3 + (i >= 3 ? 1 : 0), y = 11 - (i >= 3 ? 2 : 0); P.ellips(x + 1, y + 1, 1, 1, GUL[1]); P.px(x, y, GUL[0]); }
  if(fyll > 0 && (fi & 1)) P.px(40, 8, VIT[0]);
  P.skugga(25, 23, 22, 2, 0.25);
});

// =====================================================================================
// tornkranen: tornet, bommen, motvikten, hytten; vagnen och kroken ritas för sig
// =====================================================================================
export const kranTorn = (guld) => bild('krantorn' + (guld ? 1 : 0), 22, G.BAS - G.KRANTOPP + 6, (P) => {
  const h = G.BAS - G.KRANTOPP + 6, r = guld ? [0xfff0a0, 0xf6d050, 0xd8a030] : [GUL[1], GUL[2], GUL[3]];
  // fackverkstornet
  P.rect(7, 8, 1, h - 12, r[1]); P.rect(14, 8, 1, h - 12, r[2]);
  for(let y = 10; y < h - 6; y += 7){ P.linje(7, y, 14, y + 6, r[1]); P.linje(14, y, 7, y + 6, r[2]); P.rect(7, y, 8, 1, r[0]); }
  // hytten
  P.rect(4, 0, 14, 9, r[1]); P.rect(4, 0, 14, 1, r[0]); P.rect(6, 2, 6, 4, RF.glas[1]); P.rect(6, 2, 6, 1, RF.glas[0]);
  // foten: betongklossar
  P.rect(2, h - 6, 18, 5, RF.betong[1]); P.rect(2, h - 6, 18, 1, RF.betong[0]); P.rect(2, h - 2, 18, 1, RF.betong[3]);
});
export const kranBom = (guld) => bild('kranbom' + (guld ? 1 : 0), G.W, 12, (P) => {
  const r = guld ? [0xfff0a0, 0xf6d050, 0xd8a030] : [GUL[1], GUL[2], GUL[3]], x0 = 10, x1 = G.W - 2;
  P.rect(x0, 4, x1 - x0, 1, r[0]); P.rect(x0, 8, x1 - x0, 1, r[2]);
  for(let x = x0; x < x1 - 1; x += 5){ P.linje(x, 4, x + 4, 8, r[1]); P.px(x, 5, r[1]); }
  // motvikten och spetsen
  P.rect(x1 - 14, 6, 10, 5, RF.betong[2]); P.rect(x1 - 14, 6, 10, 1, RF.betong[1]);
  P.rect(G.KRANX - 1, 0, 3, 5, r[2]); P.linje(G.KRANX, 0, x0 + 4, 4, STEN[3]); P.linje(G.KRANX, 0, x1 - 6, 4, STEN[3]);
  for(let x = x0; x < x0 + 10; x += 2){ P.px(x, 9, ((x >> 1) & 1) ? ROD[1] : VIT[0]); }
});
export const kranVagn = () => bild('kranvagn', 8, 4, (P) => { P.rect(0, 0, 8, 3, RF.skiffer[1]); P.rect(0, 0, 8, 1, RF.skiffer[0]); });
export const krok = () => bild('krok', 6, 6, (P) => { P.rect(1, 0, 4, 3, GUL[2]); P.rect(2, 3, 1, 2, STEN[3]); P.px(3, 5, STEN[3]); P.px(1, 4, STEN[3]); });
export const kranLina = (g, sx, sy0, sy1) => { g.fillStyle = C(RF.skiffer[2]); g.fillRect(sx, sy0, 2, Math.max(0, sy1 - sy0)); };

// bygghissen: ett smalt torn vid husets sida med en korg
export const hissTorn = (h) => bild('hisstorn' + h, 8, h, (P) => {
  P.rect(1, 0, 1, h, STEN[2]); P.rect(6, 0, 1, h, STEN[3]);
  for(let y = 2; y < h; y += 5) P.linje(1, y, 6, y + 4, STEN[2]);
});
export const hissKorg = (last) => bild('hisskorg' + (last ? 1 : 0), 10, 8, (P) => {
  P.rect(0, 2, 10, 6, RF.orange[1]); P.rect(0, 2, 10, 1, RF.orange[0]); P.rect(1, 3, 8, 4, RF.orange[2]);
  if(last) { P.rect(2, 0, 6, 3, TRA[1]); P.rect(2, 0, 6, 1, TRA[0]); }
});

// =====================================================================================
// fordonen: betongbilen (röd med snurrande trumma) och kundens bil
// =====================================================================================
export const betongbil = (dir, fi) => bild(`bbil${dir}_${fi & 3}`, 32, 18, (P) => {
  const v = dir === 2 ? (x) => 31 - x : (x) => x;
  const R = (x, y, w, h, c) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) P.px(v(x + i), y + j, c); };
  R(2, 12, 28, 2, RF.skiffer[2]);
  R(22, 5, 8, 8, ROD[1]); R(22, 5, 8, 1, ROD[0]); R(25, 6, 4, 3, RF.glas[1]);
  // trumman med randen som snurrar
  for(let j = 0; j < 9; j++) for(let i = 0; i < 18; i++){ const dx = i - 9, dy = j - 4.5; if(dx * dx / 90 + dy * dy / 22 <= 1) P.px(v(3 + i), 3 + j, j < 3 ? RF.orange[0] : RF.orange[1]); }
  for(let j = 0; j < 9; j++){ const i = ((fi * 4 + j * 2) % 16) + 1; const dx = i - 9, dy = j - 4.5; if(dx * dx / 90 + dy * dy / 22 <= 1) P.px(v(3 + i), 3 + j, RF.orange[3]); }
  for(const x of [6, 18, 26]){ P.ellips(v(x), 15, 2, 2, RF.natt); P.px(v(x), 15, STEN[1]); }
  P.skugga(16, 17, 14, 1, 0.3);
});
export const kundbil = (dir, farg) => bild(`kbil${dir}_${farg}`, 22, 12, (P) => {
  const v = dir === 2 ? (x) => 21 - x : (x) => x, r = [[RF.bla[1], RF.bla[2]], [RF.gron[1], RF.gron[2]], [GUL[1], GUL[2]], [VIT[0], VIT[2]]][farg % 4];
  const R = (x, y, w, h, c) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) P.px(v(x + i), y + j, c); };
  R(1, 5, 20, 5, r[0]); R(1, 9, 20, 1, r[1]); R(5, 1, 11, 4, r[0]); R(6, 2, 4, 3, RF.glas[1]); R(11, 2, 4, 3, RF.glas[1]);
  for(const x of [5, 16]){ P.ellips(v(x), 10, 2, 1, RF.natt); }
  P.skugga(11, 11, 10, 1, 0.3);
});

// =====================================================================================
// sakerna som bärs och ligger i högar (8×6 eller mindre)
// =====================================================================================
const SAK = {
  plank(P){ P.rect(0, 1, 9, 2, TRA[0]); P.rect(0, 3, 9, 1, TRA[2]); P.rect(1, 0, 8, 1, TRA[1]); },
  sten(P){ P.rect(1, 1, 3, 3, STEN[1]); P.rect(4, 2, 3, 3, STEN[2]); P.px(1, 1, STEN[0]); P.rect(3, 0, 2, 2, STEN[1]); },
  burk(P){ P.rect(1, 1, 5, 5, RF.bla[1]); P.rect(1, 1, 5, 1, VIT[0]); P.rect(2, 3, 3, 1, VIT[1]); P.rect(3, 0, 1, 1, STEN[3]); },
  kabel(P){ P.ellips(3, 3, 3, 3, RF.orange[1]); P.ellips(3, 3, 1, 1, RF.orange[3]); P.px(1, 1, RF.orange[0]); },
  glas(P){ P.rect(0, 0, 6, 6, RF.glas[1]); P.rect(0, 0, 1, 6, RF.glas[0]); P.rect(5, 0, 1, 6, RF.glas[3]); P.px(2, 1, VIT[0]); },
  vagg(P){ P.rect(0, 0, 10, 7, TRA[1]); P.rect(0, 0, 10, 1, TRA[0]); for(let x = 2; x < 10; x += 3) P.rect(x, 1, 1, 6, TRA[2]); P.rect(3, 2, 4, 3, RF.glas[2]); },
  vaggU(P){ SAK.vagg(P); },
  tak(P){ P.rect(0, 2, 10, 5, ROD[1]); P.rect(0, 2, 10, 1, ROD[0]); for(let x = 1; x < 10; x += 3) P.rect(x, 3, 1, 4, ROD[2]); P.rect(2, 0, 6, 2, ROD[2]); },
  grund(P){ P.rect(0, 2, 8, 4, RF.betong[1]); P.rect(0, 2, 8, 1, RF.betong[0]); P.px(2, 1, RF.betong[2]); P.px(5, 1, RF.betong[2]); },
  farg(P){ P.rect(1, 1, 6, 6, ROD[1]); P.rect(1, 1, 6, 1, VIT[0]); P.rect(2, 3, 4, 2, GUL[1]); P.rect(3, 0, 2, 1, STEN[3]); },
  el(P){ P.ellips(3, 3, 3, 3, GUL[1]); P.ellips(3, 3, 1, 1, GUL[3]); P.rect(5, 4, 3, 1, RF.orange[1]); P.px(1, 1, GUL[0]); },
  fonster(P){ P.rect(0, 0, 7, 7, VIT[1]); P.rect(1, 1, 5, 5, RF.glas[1]); P.rect(3, 1, 1, 5, VIT[0]); P.rect(1, 3, 5, 1, VIT[0]); },
};
export const sak = (typ) => bild('sak_' + typ, 10, 8, SAK[typ] || SAK.plank);

// =====================================================================================
// huset i byggsteg. tillstand: { grund, vagg[] per våning, tak, el, fonster, farg } (antal klara delar)
// =====================================================================================
const KROPP = { tra: [TRA[0], TRA[1], TRA[2], TRA[3]], rod: RF.falu, gul: [0xfff0b0, 0xf6d878, 0xdcb450, 0xa88430], tegel: RF.tegel,
  vit: [VIT[0], 0xf0eadc, 0xd6ccb8, 0xa89c88], bla: RF.bla, glas: RF.glas };
export const kroppFarg = (id) => css((KROPP[id] || KROPP.tra)[1]);
const TAKF = { rod: [ROD[1], ROD[2], ROD[3]], gra: [RF.skiffer[0], RF.skiffer[1], RF.skiffer[2]], platt: [RF.betong[1], RF.betong[2], RF.betong[3]], spira: [STEN[1], STEN[2], STEN[3]] };
const RA = { tra: [0xead2a8, 0xd8b884, 0xbc9a64, 0x96764a], betong: [RF.betong[0], RF.betong[1], RF.betong[2], RF.betong[3]] };
export function husBredd(b){ return b.w; }
export function husHojd(b){ return b.typ === 'bro' ? 34 : b.van * VAN_H + (b.typ === 'stuga' || b.typ === 'villa' || b.typ === 'radhus' ? 14 : b.tak === 'spira' ? 16 : 4) + 4; }
export function hus(b, s, fi = 0){
  const nyckel = `hus_${b.id}_${s.fargVal || ''}_${s.grund}_${s.vagg.join('.')}_${s.tak}_${s.el}_${s.fonster}_${s.farg}_${s.klar ? 1 : 0}_${fi & 1}`;
  const W = b.w + 12, Hh = husHojd(b) + 6;
  return bild(nyckel, W, Hh, (P) => (b.typ === 'bro' ? bro : husKropp)(P, b, s, W, Hh, fi), true);
}
function husKropp(P, b, s, W, Hh, fi){
  const x0 = 6, w = b.w, bas = Hh - 3, tra = ['stuga', 'villa'].includes(b.typ) || (b.typ === 'radhus' && false);
  const ra = tra ? RA.tra : RA.betong, kr = KROPP[s.fargVal || b.kropp] || KROPP.tra;
  const allaVagg = s.vagg.every((v, i) => v >= b.vpv), klar = s.klar;
  const fargVan = b.farg ? Math.floor(s.farg / b.farg * b.van + 0.001) : (allaVagg && s.tak ? b.van : 0);
  // ritningen: streckad kontur av hela huset (bara medan det byggs)
  if(!klar){
    const top = bas - 2 - b.van * VAN_H;
    for(let x = x0; x < x0 + w; x += 2){ P.px(x, top, 0xffffff, 0.55); }
    for(let y = top; y < bas; y += 2){ P.px(x0, y, 0xffffff, 0.55); P.px(x0 + w - 1, y, 0xffffff, 0.55); }
  }
  // grunden
  const gw = b.grund ? Math.round(w * s.grund / b.grund) : w;
  if(s.grund > 0){ P.rect(x0 - 1, bas - 2, gw + 2, 3, RF.betong[1]); P.rect(x0 - 1, bas - 2, gw + 2, 1, RF.betong[0]); P.rect(x0 - 1, bas, gw + 2, 1, RF.betong[3]); }
  // våningarna, vägg för vägg
  const segW = w / b.vpv;
  for(let v = 0; v < b.van; v++){
    const n = s.vagg[v] || 0; if(!n) continue;
    const yTop = bas - 2 - (v + 1) * VAN_H, malad = v < fargVan, r = malad ? kr : ra;
    for(let k = 0; k < n; k++){
      const sx = Math.round(x0 + k * segW), ex = Math.round(x0 + (k + 1) * segW);
      P.rect(sx, yTop, ex - sx, VAN_H, r[1]);
      if(k === 0) P.rect(sx, yTop, 1, VAN_H, r[0]);
      if(k === b.vpv - 1) P.rect(ex - 1, yTop, 1, VAN_H, r[2]);
      P.rect(sx, yTop + VAN_H - 1, ex - sx, 1, r[2]);
      if(b.kropp === 'tegel' && malad) for(let y = yTop + 2; y < yTop + VAN_H - 1; y += 3) for(let x = sx + ((y >> 1) & 1) * 2; x < ex; x += 5) P.px(x, y, r[2]);
      if(tra && !malad) for(let x = sx + 2; x < ex - 1; x += 3) P.rect(x, yTop + 1, 1, VAN_H - 2, r[2]);
      // fönster (öppningar, glas när fönstren är monterade, ljus när elen är dragen)
      const fw = b.typ === 'kontor' || b.typ === 'skyskrapa' ? 5 : 4;
      for(let fx = sx + 3; fx + fw <= ex - 2; fx += fw + 4){
        const dorr = v === 0 && k === Math.floor(b.vpv / 2) && fx === sx + 3 && b.typ !== 'radhus';
        if(dorr){ P.rect(fx, yTop + 4, 5, VAN_H - 5, malad ? RF.falu[3] : 0x3a2a22); P.px(fx + 3, yTop + 9, GUL[1]); continue; }
        const glas = b.fonster ? s.fonster / b.fonster > (v + 0.5) / b.van - 0.001 : malad || allaVagg && s.tak;
        const ljus = b.el && s.el / b.el > (v + 0.5) / b.van - 0.001;
        P.rect(fx, yTop + 3, fw, 6, glas ? (ljus && ((fx + v + (fi & 1)) % 3 === 0) ? GUL[0] : RF.glas[1]) : 0x3a2a22);
        if(glas){ P.rect(fx, yTop + 3, fw, 1, RF.glas[0]); P.px(fx + 1, yTop + 4, VIT[0]); }
        P.rect(fx - 1, yTop + 9, fw + 2, 1, malad ? VIT[1] : r[2]);
      }
    }
    if(b.typ === 'radhus' && n >= b.vpv && v === 0) for(let k = 0; k < 3; k++){ const dx = Math.round(x0 + (k + 0.5) * w / 3) - 2; P.rect(dx, bas - 2 - 9, 4, 9, malad ? RF.falu[2] : 0x3a2a22); }
    if(b.typ === 'block' && malad && v > 0) for(let fx = x0 + 4; fx < x0 + w - 8; fx += 16){ P.rect(fx, yTop + 9, 9, 3, STEN[1]); P.rect(fx, yTop + 9, 9, 1, VIT[0]); }
  }
  // taket
  if(s.tak && allaVagg){
    const top = bas - 2 - b.van * VAN_H, t = TAKF[b.tak] || TAKF.rod;
    if(b.tak === 'rod' || b.tak === 'gra'){
      const th = 13;
      for(let j = 0; j < th; j++){ const in_ = Math.round((th - j) * (w / 2 + 3) / th); const y = top - j - 1; P.rect(x0 + w / 2 - in_, y, in_ * 2, 1, j < 2 ? t[2] : j % 3 === 0 ? t[1] : t[0]); }
      if(b.typ === 'stuga' || b.typ === 'villa'){ P.rect(x0 + w - 12, top - 11, 4, 7, RF.tegel[2]); P.rect(x0 + w - 12, top - 11, 4, 1, RF.tegel[1]); }
    } else {
      P.rect(x0 - 2, top - 3, w + 4, 3, t[0]); P.rect(x0 - 2, top - 3, w + 4, 1, VIT[1]); P.rect(x0 - 2, top - 1, w + 4, 1, t[2]);
      if(b.typ === 'skola'){ P.rect(x0 + w / 2 - 4, top - 11, 8, 8, VIT[0]); P.ellips(x0 + w / 2, top - 7, 3, 3, VIT[1]); P.rect(x0 + w / 2, top - 9, 1, 3, RF.natt); P.rect(x0 + w / 2, top - 7, 2, 1, RF.natt); }
      if(b.typ === 'sjukhus'){ P.rect(x0 + w / 2 - 5, top - 13, 10, 10, VIT[0]); P.rect(x0 + w / 2 - 1, top - 11, 3, 7, ROD[1]); P.rect(x0 + w / 2 - 3, top - 9, 7, 3, ROD[1]); }
      if(b.tak === 'spira'){ for(let j = 0; j < 12; j++){ const in_ = Math.max(1, 6 - (j >> 1)); P.rect(x0 + w / 2 - in_, top - 4 - j, in_ * 2, 1, j & 1 ? STEN[1] : STEN[0]); } P.px(x0 + w / 2, top - 17, ROD[1]); }
      if(b.typ === 'kontor' || b.typ === 'block'){ P.rect(x0 + 4, top - 6, 8, 3, STEN[2]); P.rect(x0 + 4, top - 6, 8, 1, STEN[1]); }
    }
  }
  // byggställning runt det som byggs
  if(!klar){
    const vMax = s.vagg.reduce((a, v, i) => v > 0 ? i + 1 : a, 0); if(vMax > 0){
      const top = bas - 2 - vMax * VAN_H - 2;
      for(const sx of [x0 - 4, x0 + w + 2]){ P.rect(sx, top, 1, bas - top, STEN[2]); P.rect(sx + 2, top, 1, bas - top, STEN[3]); }
      for(let y = bas - 2 - VAN_H; y >= top; y -= VAN_H){ P.rect(x0 - 5, y, 5, 1, TRA[1]); P.rect(x0 + w + 1, y, 5, 1, TRA[1]); }
    }
  }
}
function bro(P, b, s, W, Hh, fi){
  const x0 = 6, w = b.w, bas = Hh - 3;
  // vattnet under bron ritas av gården? nej: en kanal på tomten hör till bron
  for(let x = x0 - 4; x < x0 + w + 4; x++) for(let y = bas - 8; y < bas + 1; y++) P.px(x, y, y === bas - 8 ? PAL.vatten[0] : ((x + y + fi) % 7 === 0 ? PAL.vatten[1] : PAL.vatten[2]));
  const pel = b.grund, delW = w / b.vpv;
  for(let i = 0; i < s.grund; i++){ const px = Math.round(x0 + (i + 0.5) * w / pel) - 3; P.rect(px, bas - 22, 6, 22, RF.betong[1]); P.rect(px, bas - 22, 2, 22, RF.betong[0]); P.rect(px + 5, bas - 22, 1, 22, RF.betong[3]); }
  const n = s.vagg[0] || 0, malad = b.farg ? s.farg >= b.farg : true;
  for(let k = 0; k < n; k++){ const sx = Math.round(x0 + k * delW), ex = Math.round(x0 + (k + 1) * delW);
    P.rect(sx, bas - 26, ex - sx, 5, malad ? RF.falu[1] : RF.betong[2]); P.rect(sx, bas - 26, ex - sx, 1, malad ? RF.falu[0] : RF.betong[1]); P.rect(sx, bas - 22, ex - sx, 1, malad ? RF.falu[3] : RF.betong[3]);
    if(malad) for(let x = sx + 1; x < ex; x += 4) P.linje(x, bas - 27, x + 2, bas - 31, RF.falu[2]); }
  if(s.tak && n >= b.vpv){ P.rect(x0, bas - 32, w, 1, malad ? RF.falu[1] : STEN[2]); }
  if(b.el) for(let i = 0; i < s.el * 3; i++){ const lx = Math.round(x0 + 8 + i * (w - 16) / (b.el * 3)); P.rect(lx, bas - 34, 1, 8, STEN[3]); P.rect(lx - 1, bas - 35, 3, 1, GUL[(fi & 1) ? 0 : 1]); }
}

// =====================================================================================
// effekter: damm när en del sätts på plats, gnistor, konfetti, mynt
// =====================================================================================
export const damm = (i) => bild('damm' + i, 12, 8, (P) => { const r = 2 + i; P.ellips(6, 5, Math.min(5, r + 1), Math.min(3, r - 1), 0xeadcc4, 0.85); P.ellips(4, 4, Math.min(3, r), 2, 0xf6ecd8, 0.8); }, false);
export const gnista = (i) => bild('gn' + (i & 3), 5, 5, (P) => { const c = [GUL[0], VIT[0], GUL[1], RF.orange[0]][i & 3]; P.px(2, 0, c); P.px(2, 4, c); P.px(0, 2, c); P.px(4, 2, c); P.px(2, 2, VIT[0]); }, false);
export const konfetti = (i) => bild('konf' + (i % 6), 4, 3, (P) => { P.rect(0, 0, 4, 2, [ROD[1], GUL[1], RF.bla[1], RF.gron[1], 0xa874d0, RF.orange[1]][i % 6]); P.px(0, 0, VIT[0]); }, false);
export const nyckel = () => bild('nyckel', 9, 6, (P) => { P.ellips(2, 3, 2, 2, GUL[1]); P.px(2, 3, -1); P.rect(4, 2, 5, 1, GUL[2]); P.px(7, 3, GUL[2]); P.px(8, 3, GUL[2]); P.px(1, 2, GUL[0]); });

// =====================================================================================
// menyerna: plywoodskivor med varningsrand, papperslappar med rutnät, knappar som platta skyltar
// =====================================================================================
function hazard(P, x0, y0, w, h, fas = 0){ for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++) P.px(x, y, (((x + y + fas) >> 2) & 1) ? RF.natt : GUL[1]); }
// rutan: plywood med mörk rubrikskena och en tunn varningsrand under, spikar i hörnen
export const kort = (w, h) => bild(`kort${w}x${h}`, w, h, (P) => {
  for(let y = 1; y < h - 1; y++) for(let x = 1; x < w - 1; x++){ const r = H(x >> 2, y, 41), lin = Math.sin(y * 0.55 + Math.sin(x * 0.05) * 2) > 0.92; P.px(x, y, lin ? RF.plywood[2] : r < 0.04 ? RF.plywood[0] : RF.plywood[1]); }
  P.rect(1, h - 2, w - 2, 1, RF.plywood[3]); P.rect(w - 2, 1, 1, h - 2, RF.plywood[3]); P.rect(1, 1, 1, h - 2, RF.plywood[0]);
  P.rect(1, 1, w - 2, 12, RF.skiffer[2]); P.rect(1, 1, w - 2, 1, RF.skiffer[1]);
  hazard(P, 1, 13, w - 2, 2);
  for(const [x, y] of [[4, 18], [w - 5, 18], [4, h - 5], [w - 5, h - 5]]){ P.px(x, y, STEN[2]); P.px(x - 1, y, STEN[1]); }
  P.px(1, 1, -1); P.px(w - 2, 1, -1); P.px(1, h - 2, -1); P.px(w - 2, h - 2, -1);
});
// guidebubblan: ljus plywood utan rubrik, med gul rand till vänster
export const bubbla = (w, h) => bild(`bub${w}x${h}`, w, h, (P) => {
  P.rect(1, 1, w - 2, h - 2, RF.blueprint[0]); P.rect(1, h - 2, w - 2, 1, RF.blueprint[2]); P.rect(w - 2, 1, 1, h - 2, RF.blueprint[2]);
  hazard(P, 1, 1, 3, h - 2);
  P.px(1, 1, -1); P.px(w - 2, 1, -1); P.px(1, h - 2, -1); P.px(w - 2, h - 2, -1);
});
// en rad: ritningspapper med svagt blått rutnät
export const lapp = (w, h, markerad) => bild(`lapp${w}x${h}${markerad ? 1 : 0}`, w, h, (P) => {
  const bas = markerad ? 0xfff2b8 : RF.blueprint[0];
  for(let y = 1; y < h - 1; y++) for(let x = 1; x < w - 1; x++) P.px(x, y, (x % 8 === 0 || y % 8 === 0) ? (markerad ? 0xf6e08e : 0xe8e8e4) : bas);
  P.rect(1, h - 2, w - 2, 1, RF.blueprint[3]); P.rect(w - 2, 1, 1, h - 2, RF.blueprint[2]);
  if(markerad) hazard(P, 1, 1, 2, h - 2); else P.rect(1, 1, 2, h - 2, RF.bla[1]);
  P.px(1, 1, -1); P.px(w - 2, h - 2, -1);
});
const PLATTA = { gul: [GUL[0], GUL[1], GUL[2], GUL[3]], gron: RF.gron, bla: RF.bla, orange: RF.orange, gra: [STEN[0], STEN[1], STEN[2], STEN[3]],
  natt: [RF.skiffer[0], RF.skiffer[1], RF.skiffer[2], RF.skiffer[3]], rod: [ROD[0], ROD[1], ROD[2], ROD[3]] };
// knappen: en kraftig skylt med fasad kant och en tjock läpp som trycks ner
export const platta = (w, h, farg = 'gron', nere = false) => bild(`pl${w}x${h}${farg}${nere ? 1 : 0}`, w, h, (P) => {
  const r = PLATTA[farg] || PLATTA.gron, lapp = nere ? 0 : 3, top = nere ? 3 : 0, hh = h - 3;
  P.rect(1, top + 1, w - 2, hh - 1, r[1]);
  P.rect(1, top + 1, w - 2, 1, r[0]); P.rect(1, top + 1, 1, hh - 2, r[0]);
  P.rect(w - 2, top + 2, 1, hh - 2, r[2]);
  if(lapp) P.rect(1, hh, w - 2, 2, r[3]);
  P.rect(1, top + hh - 1, w - 2, 1, r[2]);
  // nitar
  if(w > 20){ P.px(3, top + 3, r[0]); P.px(w - 4, top + 3, r[2]); }
  P.px(1, top + 1, -1); P.px(w - 2, top + 1, -1);
});
// HUD-brickan: en mörk skylt med två nitar
export const bricka = (w, h) => bild(`br${w}x${h}`, w, h, (P) => {
  P.rect(1, 1, w - 2, h - 2, RF.skiffer[2]); P.rect(1, 1, w - 2, 1, RF.skiffer[1]); P.rect(1, h - 2, w - 2, 1, RF.skiffer[3]);
  P.px(3, 3, STEN[2]); P.px(w - 4, 3, STEN[2]); P.px(3, h - 4, STEN[3]); P.px(w - 4, h - 4, STEN[3]);
  P.px(1, 1, -1); P.px(w - 2, 1, -1);
});
// mätaren: varningsrandig när den är full, annars fylld i en färg
export function matare(g, x, y, w, h, andel, farg = 'gron'){
  const r = { gron: RF.gron, gul: [GUL[0], GUL[1], GUL[2]], bla: RF.bla, orange: RF.orange }[farg] || RF.gron;
  g.fillStyle = C(RF.natt); g.fillRect(x, y, w * 2, h * 2);
  g.fillStyle = C(RF.skiffer[1]); g.fillRect(x + 2, y + 2, (w - 2) * 2, (h - 2) * 2);
  const f = Math.round((w - 2) * Math.max(0, Math.min(1, andel)));
  if(f > 0){ g.fillStyle = C(r[1]); g.fillRect(x + 2, y + 2, f * 2, (h - 2) * 2); g.fillStyle = C(r[0]); g.fillRect(x + 2, y + 2, f * 2, 2); }
}
// en liten stjärna (7×7) till brickan med dagar i rad på Gåva (rapporten u1)
export const smaStjarna = () => bild('smastj', 7, 7, (P) => { P.rect(3, 0, 1, 2, GUL[0]); P.rect(0, 2, 7, 1, GUL[1]); P.rect(1, 3, 5, 1, GUL[1]); P.rect(2, 4, 3, 1, GUL[2]); P.px(1, 5, GUL[2]); P.px(5, 5, GUL[2]); P.px(0, 6, GUL[3]); P.px(6, 6, GUL[3]); P.rect(2, 2, 3, 2, GUL[0]); }, false);
export const prick = () => bild('prick', 8, 8, (P) => { P.ellips(4, 4, 3, 3, ROD[1]); P.px(3, 3, ROD[0]); });

// =====================================================================================
// ikoner 16×16
// =====================================================================================
function stjarnaForm(P, c0, c1){
  const pts = [[8, 1], [10, 6], [15, 6], [11, 9], [13, 14], [8, 11], [3, 14], [5, 9], [1, 6], [6, 6]];
  for(let y = 0; y < 16; y++) for(let x = 0; x < 16; x++){ let inne = false; for(let i = 0, j = 9; i < 10; j = i++){ const [xi, yi] = pts[i], [xj, yj] = pts[j]; if(((yi > y) !== (yj > y)) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inne = !inne; } if(inne) P.px(x, y, y < 7 ? c0 : c1); }
}
// bygghjälmen: en kupol (halv ellips) med en rand över mitten och ett brett brätte
function hjalmForm(P, c, y0 = 4){
  for(let y = 0; y <= 5; y++) for(let x = -6; x <= 6; x++) if(x * x / 36 + (5 - y) * (5 - y) / 25 <= 1) P.px(8 + x, y0 + y, y < 2 || x < -3 ? c[0] : c[1]);
  P.rect(7, y0, 2, 6, c[0]); P.rect(1, y0 + 6, 14, 2, c[2]); P.rect(1, y0 + 6, 14, 1, c[1]);
}
const IK = {
  // pekande hand (kranen med fingret, rapporten s1)
  hand(P){ const l = 0xf6d2aa, m = 0xe8b488, d = 0xc88a64;
    P.rect(6, 1, 3, 8, l); P.rect(8, 1, 1, 8, m); P.rect(6, 1, 3, 1, 0xfbe4c8);
    P.rect(4, 7, 9, 7, l); P.rect(4, 13, 9, 1, d); P.rect(12, 7, 1, 7, m); P.rect(2, 8, 2, 3, l); P.rect(2, 10, 2, 1, m);
    for(const x of [9, 11]) P.px(x, 7, m); P.rect(5, 14, 7, 1, m); },
  mynt(P){ P.ellips(8, 8, 6, 6, GUL[2]); P.ellips(7, 7, 5, 5, GUL[1]); P.rect(5, 6, 5, 1, GUL[3]); P.rect(5, 9, 5, 1, GUL[3]); P.rect(6, 4, 1, 7, GUL[3]); P.px(4, 5, GUL[0]); P.px(5, 4, GUL[0]); },
  bult(P){ P.rect(5, 2, 7, 4, GUL[1]); P.rect(5, 2, 7, 1, GUL[0]); P.rect(11, 3, 1, 3, GUL[3]); P.rect(7, 6, 3, 9, GUL[2]); P.rect(7, 6, 1, 9, GUL[0]); for(let y = 7; y < 15; y += 2) P.rect(7, y, 3, 1, GUL[3]); },
  stjarna(P){ stjarnaForm(P, GUL[0], GUL[1]); },
  stjarnaTom(P){ stjarnaForm(P, STEN[1], STEN[2]); },
  hammare(P){ P.rect(7, 5, 2, 10, TRA[2]); P.rect(7, 5, 1, 10, TRA[1]); P.rect(3, 2, 10, 4, STEN[2]); P.rect(3, 2, 10, 1, STEN[0]); P.rect(12, 3, 2, 2, STEN[3]); P.rect(2, 3, 1, 2, STEN[1]); },
  plank(P){ for(let i = 0; i < 3; i++){ P.rect(1, 4 + i * 4, 14, 3, i & 1 ? TRA[1] : TRA[0]); P.rect(1, 6 + i * 4, 14, 1, TRA[2]); P.px(14, 4 + i * 4, TRA[3]); } },
  sten(P){ for(let r = 0; r < 3; r++) for(let c = 0; c < 3; c++){ const x = 1 + c * 5 - (r & 1) * 2, y = 4 + r * 4; P.rect(Math.max(1, x), y, 4, 3, STEN[1 + ((r + c) & 1)]); P.px(Math.max(1, x), y, STEN[0]); } },
  blandare(P){ P.ellips(8, 7, 6, 5, ROD[1]); P.ellips(6, 5, 3, 2, ROD[0]); P.linje(4, 9, 11, 4, ROD[2]); P.ellips(12, 3, 2, 1, RF.natt); P.rect(7, 12, 2, 2, STEN[3]); P.rect(2, 14, 12, 1, STEN[2]); },
  pensel(P){ P.rect(7, 1, 3, 7, TRA[1]); P.rect(7, 1, 1, 7, TRA[0]); P.rect(6, 8, 5, 2, STEN[1]); P.rect(6, 10, 5, 4, ROD[1]); P.rect(6, 10, 5, 1, ROD[0]); P.rect(7, 14, 3, 1, ROD[2]); },
  kran(P){ P.rect(11, 2, 2, 13, GUL[2]); P.rect(11, 2, 1, 13, GUL[1]); for(let y = 4; y < 14; y += 3) P.px(12, y, GUL[3]); P.rect(1, 2, 15, 2, GUL[1]); P.rect(1, 2, 15, 1, GUL[0]); P.rect(3, 4, 1, 6, STEN[3]); P.rect(2, 10, 3, 2, STEN[2]); P.rect(9, 14, 6, 2, RF.betong[2]); },
  blixt(P){ for(let i = 0; i < 6; i++) P.rect(9 - i, 1 + i, 3, 1, GUL[1]); P.rect(4, 7, 8, 2, GUL[1]); for(let i = 0; i < 6; i++) P.rect(9 - i + 1, 9 + i, 2, 1, GUL[2]); P.px(9, 1, GUL[0]); },
  betongbil(P){ P.ellips(6, 7, 5, 4, RF.orange[1]); P.linje(3, 9, 9, 4, RF.orange[3]); P.rect(11, 5, 4, 6, ROD[1]); P.rect(12, 6, 2, 2, RF.glas[1]); P.rect(1, 11, 14, 1, RF.skiffer[2]); P.ellips(4, 13, 1, 1, RF.natt); P.ellips(12, 13, 1, 1, RF.natt); },
  fonster(P){ P.rect(2, 2, 12, 12, VIT[1]); P.rect(3, 3, 10, 10, RF.glas[1]); P.rect(3, 3, 10, 1, RF.glas[0]); P.rect(7, 3, 2, 10, VIT[0]); P.rect(3, 7, 10, 2, VIT[0]); P.px(4, 4, VIT[0]); },
  hiss(P){ P.rect(3, 1, 1, 14, STEN[2]); P.rect(12, 1, 1, 14, STEN[3]); P.rect(4, 6, 8, 6, RF.orange[1]); P.rect(4, 6, 8, 1, RF.orange[0]); P.rect(6, 3, 4, 3, TRA[1]); P.rect(7, 1, 1, 2, STEN[3]); },
  arbetare(P){ P.ellips(8, 7, 3, 3, PAL.hud[1][1]); hjalmForm(P, [GUL[0], GUL[1], GUL[2]], 1); P.rect(4, 10, 9, 6, RF.orange[1]); P.rect(4, 10, 9, 1, RF.orange[0]); P.rect(5, 12, 7, 1, GUL[0]); },
  hjalm(P){ hjalmForm(P, [GUL[0], GUL[1], GUL[2]], 3); },
  gava(P){ P.rect(2, 6, 12, 8, ROD[1]); P.rect(2, 6, 12, 2, ROD[0]); P.rect(7, 6, 2, 8, GUL[1]); P.rect(1, 5, 14, 2, ROD[2]); P.rect(7, 5, 2, 2, GUL[2]); P.ellips(5, 3, 2, 1, GUL[1]); P.ellips(10, 3, 2, 1, GUL[1]); },
  meny(P){ for(let i = 0; i < 3; i++){ P.rect(2, 3 + i * 4, 12, 2, RF.blueprint[0]); P.rect(2, 4 + i * 4, 12, 1, RF.blueprint[2]); } },
  stang(P){ for(let i = 0; i < 10; i++){ P.rect(3 + i, 3 + i, 2, 2, RF.blueprint[0]); P.rect(12 - i, 3 + i, 2, 2, RF.blueprint[0]); } },
  bock(P){ for(let i = 0; i < 4; i++) P.rect(2 + i, 8 + i, 2, 2, RF.gron[2]); for(let i = 0; i < 7; i++) P.rect(6 + i, 10 - i, 2, 2, RF.gron[2]); P.px(3, 8, RF.gron[0]); },
  las(P){ P.rect(3, 7, 10, 7, GUL[2]); P.rect(3, 7, 10, 1, GUL[1]); P.rect(5, 3, 1, 4, STEN[2]); P.rect(10, 3, 1, 4, STEN[2]); P.rect(5, 2, 6, 1, STEN[2]); P.rect(7, 9, 2, 3, GUL[3]); },
  pil(P){ P.rect(6, 1, 4, 8, VIT[0]); for(let i = 0; i < 6; i++) P.rect(2 + i, 9 + i, 12 - i * 2, 1, VIT[0]); P.rect(9, 1, 1, 8, VIT[2]); },
  info(P){ P.ellips(8, 8, 6, 6, RF.bla[2]); P.rect(7, 7, 2, 5, VIT[0]); P.rect(7, 4, 2, 2, VIT[0]); },
  butik(P){ P.rect(2, 6, 12, 8, RF.blueprint[0]); P.rect(2, 3, 12, 3, RF.orange[1]); for(let x = 2; x < 14; x += 4) P.rect(x, 3, 2, 3, VIT[0]); P.rect(6, 9, 4, 5, RF.bla[2]); P.rect(10, 8, 3, 3, RF.glas[2]); },
  uppdrag(P){ P.rect(3, 2, 10, 13, RF.blueprint[0]); P.rect(5, 1, 6, 2, TRA[2]); for(let i = 0; i < 3; i++){ P.rect(5, 5 + i * 3, 2, 2, RF.gron[1]); P.rect(8, 6 + i * 3, 4, 1, RF.blueprint[3]); } },
  klocka(P){ P.ellips(8, 8, 6, 6, RF.bla[3]); P.ellips(8, 8, 5, 5, RF.blueprint[0]); P.rect(8, 4, 1, 5, RF.natt); P.rect(8, 8, 3, 1, RF.natt); },
  rusning(P){ for(let i = 0; i < 6; i++) P.rect(8 - i, 1 + i, 4, 1, GUL[1]); P.rect(4, 7, 8, 2, GUL[1]); for(let i = 0; i < 6; i++) P.rect(8 - i + 4, 9 + i, 4, 1, GUL[2]); P.rect(0, 5, 3, 1, VIT[1]); P.rect(1, 9, 3, 1, VIT[1]); },
  kassa(P){ P.rect(2, 6, 12, 8, TRA[2]); P.rect(2, 6, 12, 2, TRA[1]); P.rect(2, 10, 12, 1, TRA[3]); P.rect(7, 8, 2, 3, GUL[2]); for(let i = 0; i < 3; i++) P.ellips(5 + i * 3, 4, 1, 1, GUL[1]); P.px(5, 3, GUL[0]); },
  notis(P){ P.ellips(8, 7, 5, 5, GUL[1]); P.rect(3, 7, 11, 5, GUL[1]); P.rect(2, 11, 13, 2, GUL[2]); P.rect(7, 13, 2, 2, GUL[3]); P.px(6, 4, GUL[0]); },
  musik(P){ P.rect(5, 3, 2, 9, RF.natt); P.rect(11, 2, 2, 9, RF.natt); P.rect(5, 2, 8, 2, RF.natt); P.ellips(4, 12, 2, 2, RF.bla[2]); P.ellips(10, 11, 2, 2, RF.bla[2]); },
  ljud(P){ P.rect(2, 6, 4, 4, STEN[2]); for(let i = 0; i < 4; i++) P.rect(6 + i, 5 - i, 1, 6 + i * 2, STEN[1]); P.rect(12, 6, 1, 4, RF.bla[2]); P.rect(14, 4, 1, 8, RF.bla[2]); },
  sprak(P){ P.ellips(8, 8, 6, 6, RF.bla[2]); P.ellips(6, 6, 2, 2, RF.gron[1]); P.ellips(10, 10, 3, 2, RF.gron[1]); P.rect(2, 8, 12, 1, RF.bla[1]); P.rect(8, 2, 1, 12, RF.bla[1]); },
  kompis(P){ P.ellips(5, 6, 3, 3, PAL.hud[0][1]); P.ellips(11, 6, 3, 3, PAL.hud[3][1]); P.rect(2, 3, 7, 2, GUL[1]); P.rect(8, 3, 7, 2, RF.orange[1]); P.rect(2, 10, 6, 5, RF.orange[1]); P.rect(8, 10, 6, 5, RF.bla[2]); },
  spel(P){ P.rect(1, 5, 14, 8, 0x7a4ca8); P.rect(1, 5, 14, 1, 0xa874d0); P.rect(3, 8, 4, 1, VIT[0]); P.rect(4, 7, 1, 3, VIT[0]); P.px(11, 7, GUL[1]); P.px(12, 9, ROD[1]); },
  dela(P){ P.ellips(4, 8, 2, 2, RF.gron[1]); P.ellips(12, 4, 2, 2, RF.gron[1]); P.ellips(12, 12, 2, 2, RF.gron[1]); P.linje(4, 8, 12, 4, RF.gron[3]); P.linje(4, 8, 12, 12, RF.gron[3]); },
  betyg(P){ stjarnaForm(P, GUL[0], GUL[1]); P.rect(6, 6, 4, 4, ROD[1]); },
  aterstall(P){ for(let a = 0; a < 26; a++){ const t = a / 26 * 5.2; P.px(Math.round(8 + Math.cos(t) * 5), Math.round(8 + Math.sin(t) * 5), RF.gron[2]); P.px(Math.round(8 + Math.cos(t) * 4), Math.round(8 + Math.sin(t) * 4), RF.gron[1]); } P.rect(11, 1, 4, 2, RF.gron[1]); P.rect(13, 1, 2, 4, RF.gron[1]); },
  hus(P){ for(let j = 0; j < 6; j++) P.rect(8 - j - 1, 1 + j, j * 2 + 2, 1, ROD[j < 2 ? 2 : 1]); P.rect(3, 7, 10, 8, VIT[0]); P.rect(3, 7, 1, 8, VIT[1]); P.rect(7, 10, 3, 5, RF.falu[2]); P.rect(4, 9, 2, 2, RF.glas[1]); P.rect(11, 9, 1, 2, RF.glas[1]); },
  platschef(P){ P.ellips(8, 8, 3, 3, PAL.hud[0][1]); hjalmForm(P, [VIT[0], VIT[1], VIT[2]], 2); P.rect(4, 11, 9, 5, RF.bla[2]); P.rect(4, 11, 9, 1, RF.bla[1]); P.rect(9, 12, 3, 3, RF.blueprint[0]); P.px(10, 13, RF.bla[3]); },
  guldkran(P){ P.rect(11, 2, 2, 13, GUL[1]); for(let y = 4; y < 14; y += 3) P.px(12, y, GUL[2]); P.rect(1, 2, 15, 2, GUL[0]); P.rect(3, 4, 1, 5, STEN[3]); P.rect(1, 9, 5, 3, GUL[1]); P.px(2, 10, VIT[0]); P.rect(9, 14, 6, 2, GUL[2]); },
  lada(P){ P.rect(1, 6, 14, 9, TRA[1]); P.rect(1, 6, 14, 2, TRA[0]); P.rect(1, 10, 14, 1, TRA[3]); P.rect(6, 6, 4, 9, GUL[1]); hjalmForm(P, [GUL[0], GUL[1], GUL[2]], -1); },
  hog(P){ for(const [x, y] of [[5, 11], [10, 11], [8, 8], [3, 7], [12, 6], [7, 4]]){ P.ellips(x, y, 3, 2, GUL[2]); P.ellips(x, y - 1, 3, 2, GUL[1]); P.px(x - 1, y - 2, GUL[0]); } },
  krona(P){ P.rect(2, 7, 12, 6, GUL[1]); P.rect(2, 12, 12, 1, GUL[3]); for(const x of [2, 7, 12]) P.rect(x, 3, 2, 4, GUL[1]); P.px(2, 3, GUL[0]); P.px(7, 3, GUL[0]); P.rect(7, 9, 2, 2, ROD[1]); P.rect(3, 9, 2, 2, RF.bla[1]); P.rect(11, 9, 2, 2, RF.gron[1]); },
  vecka(P){ P.rect(1, 9, 14, 3, RF.falu[1]); P.rect(1, 9, 14, 1, RF.falu[0]); P.rect(3, 12, 2, 4, RF.betong[1]); P.rect(11, 12, 2, 4, RF.betong[1]); for(let x = 2; x < 15; x += 3) P.linje(x, 8, x + 2, 5, RF.falu[2]); P.rect(1, 5, 14, 1, RF.falu[1]); },
  plus(P){ P.rect(6, 2, 4, 12, RF.gron[1]); P.rect(2, 6, 12, 4, RF.gron[1]); P.rect(6, 2, 4, 1, RF.gron[0]); P.rect(2, 6, 4, 1, RF.gron[0]); },
  kund(P){ P.ellips(8, 5, 3, 3, PAL.hud[2][1]); P.rect(5, 1, 6, 2, TRA[3]); P.rect(4, 9, 9, 6, RF.gron[1]); P.rect(4, 9, 9, 1, RF.gron[0]); P.rect(12, 10, 3, 2, GUL[1]); },
  stad(P){ P.rect(1, 6, 4, 9, RF.bla[1]); P.rect(5, 2, 5, 13, RF.bla[2]); P.rect(10, 8, 5, 7, RF.bla[1]); for(let y = 4; y < 14; y += 3){ P.px(7, y, GUL[0]); P.px(3, y + 4 > 14 ? 14 : y + 4, VIT[0]); } },
  ledsen(P){ P.ellips(8, 8, 6, 6, RF.blueprint[0]); P.px(5, 6, RF.natt); P.px(10, 6, RF.natt); P.rect(6, 11, 4, 1, RF.natt); P.px(5, 12, RF.natt); P.px(10, 12, RF.natt); },
  pause(P){ P.rect(4, 3, 3, 10, RF.blueprint[0]); P.rect(9, 3, 3, 10, RF.blueprint[0]); },
};
// fler ikoner som bara är en sak i en ram
for(const t of ['burk', 'kabel', 'glas']) IK[t] = (P) => { P.rect(2, 2, 12, 12, RF.blueprint[1]); const s = A.Pix(10, 8); SAK[t](s); for(let y = 0; y < 8; y++) for(let x = 0; x < 10; x++){ const c = s.get(x, y); if(c >= 0) P.px(x + 4, y + 4, c); } };
export const ikon = (namn) => bild('ik_' + namn, 16, 16, IK[namn] || IK.info);
export const ikonNamn = () => Object.keys(IK);
export const hjalmIkon = (farg) => bild('hik_' + farg, 16, 16, (P) => hjalmForm(P, HJALMFARG[farg] || HJALMFARG.gul, 3));
export const HJALMFARG = { gul: [GUL[0], GUL[1], GUL[2]], vit: [VIT[0], VIT[1], VIT[2]], rod: [ROD[0], ROD[1], ROD[2]], bla: [RF.bla[0], RF.bla[1], RF.bla[2]],
  guld: [0xfff6c0, 0xf2c640, 0xc89420], svart: [0x6a5a58, 0x3a2e30, 0x2a2024], rosa: [0xffd0e4, 0xf490b8, 0xc85a8a], diamant: [0xe8fcff, 0x9ae6f4, 0x5ab4d0], vinter: [0xfbfdff, 0xdfe9f2, 0xb8404a] };

// =====================================================================================
// appikonen (64×64, förstoras ×16 av tools/ikon.cjs): en gul tornkran över ett halvbyggt hus
// =====================================================================================
export function appikon(){
  const B = A.Pix(64, 64), P = A.Pix(64, 64);
  for(let y = 0; y < 64; y++) for(let x = 0; x < 64; x++) B.px(x, y, y < 46 ? (y < 20 ? 0x8ec8ee : 0xb4dcf2) : (H(x, y, 3) < 0.08 ? JORD[2] : JORD[1]));
  B.ellips(14, 10, 7, 3, VIT[0]); B.ellips(20, 8, 5, 3, VIT[0]);
  // huset: grund, två våningar väggar, en halv tredje
  P.rect(6, 44, 34, 4, RF.betong[1]); P.rect(6, 44, 34, 1, RF.betong[0]);
  P.rect(8, 26, 30, 18, RF.falu[1]); P.rect(8, 26, 1, 18, RF.falu[0]); P.rect(37, 26, 1, 18, RF.falu[2]);
  for(const [x, y] of [[11, 29], [20, 29], [29, 29], [11, 37], [29, 37]]){ P.rect(x, y, 6, 5, RF.glas[1]); P.rect(x, y, 6, 1, RF.glas[0]); P.px(x + 1, y + 1, VIT[0]); }
  P.rect(20, 36, 6, 8, RF.falu[3]); P.px(24, 40, GUL[1]);
  P.rect(8, 18, 14, 8, RA.tra[1]); for(let x = 10; x < 22; x += 3) P.rect(x, 18, 1, 8, RA.tra[2]);
  // byggställning
  for(const x of [5, 40]){ P.rect(x, 16, 1, 30, STEN[2]); } for(let y = 24; y < 46; y += 9) P.rect(4, y, 38, 1, TRA[1]);
  // kranen
  P.rect(48, 6, 4, 42, GUL[1]); P.rect(48, 6, 1, 42, GUL[0]); P.rect(51, 6, 1, 42, GUL[3]);
  for(let y = 8; y < 46; y += 5){ P.linje(48, y, 51, y + 4, GUL[2]); }
  P.rect(4, 4, 60, 3, GUL[1]); P.rect(4, 4, 60, 1, GUL[0]); P.rect(4, 6, 60, 1, GUL[3]);
  P.rect(46, 0, 8, 6, GUL[2]); P.rect(47, 1, 4, 3, RF.glas[1]);
  P.rect(56, 7, 7, 5, RF.betong[2]);
  // linan, kroken och en vägg i luften
  P.rect(28, 7, 1, 7, RF.skiffer[2]); P.rect(26, 14, 5, 2, GUL[2]);
  P.rect(22, 16, 13, 8, RA.tra[0]); P.rect(22, 16, 13, 1, VIT[0]); for(let x = 24; x < 35; x += 3) P.rect(x, 17, 1, 7, RA.tra[2]);
  P.rect(48, 48, 10, 4, RF.betong[1]);
  P.kontur();
  const c = B.canvas(); c.getContext('2d').drawImage(P.canvas(), 0, 0);
  return c;
}
