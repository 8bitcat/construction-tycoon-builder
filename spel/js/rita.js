// Byggarbetsplatsens grafik i Drömgården-stilen, omritad i kod av Opus 5.6 (22 dec 2026). 1 bildpunkt = 2×2 skärmpixlar.
// Ljus uppifrån vänster, 3–5 toner per material, sel-out-kontur på föremål (aldrig på marken), varma bruna skuggor.
// Formerna och materialen ligger i form.js, ikonerna och menyernas grafik i ikoner.js, folket i gubbar.js.
// Här finns: gården (en bild), stationerna, tornkranen, bygghissen, betongbilen, huset i byggsteg, kassan och effekterna.
import { RF, GUL, ROD, TRA, STEN, GRAS, VIT, JORD, SAND, VATTEN, H, bild, lada, klot, cylinder, lov, planka, MAT, pannor, fonster, hazard, css } from './form.js';
export { RF, glom } from './form.js';
export * from './ikoner.js';
import { ikon } from './ikoner.js';
const A = window.ARK, C = css;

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
export const STH = 43;                                                // stationernas bild är 5 bildpunkter högre än rutan (taket sticker upp)

// =====================================================================================
// marken: himmel, horisont, tomten, gruset med gångar, staket och gatan (en bild, ingen kontur)
// =====================================================================================
function flack(P, cx, cy, rx, ry, c, s){ for(let y = -ry; y <= ry; y++) for(let x = -rx; x <= rx; x++){ const d = (x * x) / (rx * rx) + (y * y) / (ry * ry); if(d < .7 || (d < 1.05 && H(cx + x, cy + y, s) < .5)) P.px(cx + x, cy + y, c); } }
function grus(P, x0, y0, w, h, s){
  const R = A.rng(s * 7919), ri = (n) => R() * n | 0; P.rect(x0, y0, w, h, RF.grus[1]);
  for(let i = 0; i < w * h / 520; i++) flack(P, x0 + ri(w), y0 + 4 + ri(h - 8), 7 + ri(8), 2 + ri(2), i & 1 ? 0xd2b484 : 0xc2a06c, s + i);
  for(let i = 0; i < w * h / 30; i++){ const x = x0 + ri(w), y = y0 + ri(h), k = R(); if(k < .45) P.px(x, y, RF.grus[2]); else if(k < .8) P.px(x, y, RF.grus[0]); else if(k < .95){ P.rect(x, y, 2, 1, RF.grus[0]); P.rect(x, y + 1, 2, 1, RF.grus[3]); } else { P.rect(x, y, 2, 1, STEN[0]); P.px(x + 2, y, STEN[1]); P.rect(x, y + 1, 3, 1, STEN[2]); } }
}
function tuva(P, x, y, s = 0){ P.px(x, y, GRAS[2]); P.px(x + 1, y - 1, GRAS[0]); P.px(x + 1, y, GRAS[1]); P.px(x + 2, y, GRAS[3]); if(s) P.px(x + 1, y - 2, s === 1 ? VIT[0] : s === 2 ? GUL[1] : 0xf49ab0); }
function graskant(P, x0, y0, w, h, s){
  for(let x = x0; x < x0 + w; x++){ const t = H(x >> 1, s, 1) < .5 ? 1 : 0; for(let y = y0 - t; y < y0 + h; y++) P.px(x, y, y <= y0 - t ? GRAS[0] : y >= y0 + h - 1 ? GRAS[3] : H(x, y, s) < .14 ? GRAS[2] : GRAS[1]); }
  for(let x = x0 + 3; x < x0 + w; x += 9 + (H(x, s, 2) * 9 | 0)) P.px(x, y0, [VIT[0], GUL[1], 0xf49ab0][x % 3]);
}
// molnbankar i himlens band i stället för gradienter
function band(P, y0, c, s, topp = 7){ for(let x = 0; x < G.W; x++){ let k = 0; for(let i = -1; i < 9; i++){ const cx = i * 26 + H(i + 1, s, 1) * 16, r = 11 + H(i + 1, s, 2) * 10, d = Math.abs(x - cx); if(d < r) k = Math.max(k, Math.sqrt(1 - (d / r) ** 2) * topp); } P.rect(x, y0 - Math.round(k), 1, G.BAS - y0 + Math.round(k), c); } }
const fjarrTrad = (P, x, y, r, c) => { klot(P, x, y, r, r, c); };
export function mark(niva, stad = 0){
  return bild('mark_' + stad, G.W, G.H, (P) => {
    const okn = stad === 3, him = okn ? [0x8ecbe8, 0xaadcea, 0xcfe8e0, 0xf6e6c4] : [0x86c4ee, 0x9fd3f4, 0xbce2f6, 0xdcf0f4];
    P.rect(0, 0, G.W, G.BAS, him[0]); band(P, 58, him[1], 11, 9); band(P, 92, him[2], 22, 9); band(P, 122, him[3], 33, 8);
    // solen (ljuset kommer uppifrån vänster)
    for(let i = 0; i < 8; i++){ const a = i * Math.PI / 4; P.linje(26 + Math.cos(a) * 12, 48 + Math.sin(a) * 12, 26 + Math.cos(a) * 14, 48 + Math.sin(a) * 14, 0xfff2b8); }
    P.ellips(26, 48, 9, 9, 0xffe48a); P.ellips(25, 47, 8, 8, 0xfff2b0); P.ellips(24, 46, 5, 5, 0xfffbe0);
    const B = G.BAS, kull = okn ? [0xf2dcae, 0xe6c890, 0xd2ae74] : [0xb8dc90, 0x98c874, 0x7cb060];
    // långt bort: hav, fjäll, sanddyner eller blå kullar
    for(let x = 0; x < G.W; x++){
      const h1 = 20 + Math.round(Math.sin(x / 23) * 6 + Math.sin(x / 9 + 1) * 2);
      if(stad === 1){ P.rect(x, B - 15, 1, 12, 0x7cc0e2); P.px(x, B - 15, 0xbfe4f2); }
      else if(stad !== 2){ const c = okn ? [0xfaeac4, 0xeed8aa, 0xe2c692] : [0xc4dcea, 0xaccade, 0x9cbcd4]; P.rect(x, B - h1, 1, h1, c[1]); P.rect(x, B - h1, 1, 2, c[0]); if((x * 7) % 23 < 9) P.rect(x, B - h1 + 6 + (x % 5), 1, 3, c[2]); }
    }
    if(stad === 1){ for(let i = 0; i < 46; i++){ const x = H(i, 1, 9) * G.W | 0, y = B - 13 + (H(i, 2, 9) * 9 | 0); P.rect(x, y, 3 + (i % 3), 1, i & 1 ? 0xa4d8ee : 0x5eaad4); } }
    if(stad === 2) for(const [px, ph] of [[150, 74], [26, 70], [88, 84], [198, 66]]) for(let y = 0; y < ph; y++){ const hw = y / 1.2; for(let x = Math.round(px - hw); x <= px + hw; x++){ const d = x - px, sno = y < 15 + ((x * 5) % 7), kam = d > (y % 9) - 3 - y * .08;
      P.px(x, B - ph + y, sno ? (kam ? 0xd4e2f0 : 0xfcfeff) : kam ? 0x7c98b4 : ((x + y * 2) % 13 < 2 ? 0xb8cadc : 0x9cb4ca)); } }
    // närmare: gröna kullar med dungar
    for(let x = 0; x < G.W; x++){ if(stad === 1 && x > 48 && x < 152) continue; const h2 = 10 + Math.round(Math.sin(x / 17 + 2) * 4 + Math.sin(x / 7) * 1.5); P.rect(x, B - h2, 1, h2, kull[1]); P.px(x, B - h2, kull[0]); P.px(x, B - h2 + 1, kull[0]); P.rect(x, B - 6, 1, 6, kull[2]); }
    if(stad === 1){
      for(let y = 0; y < 27; y++) P.rect(177 - (y >> 4), B - 32 + y, 5 + (y >> 4) * 2, 1, ((y / 5) | 0) & 1 ? 0xe06a58 : 0xfff8ec); for(let y = 0; y < 27; y++) P.px(181 + (y >> 4), B - 32 + y, ((y / 5) | 0) & 1 ? 0xb84c42 : 0xd8d0c4);
      P.rect(176, B - 37, 7, 5, 0x54606e); P.rect(177, B - 36, 5, 3, 0xffeea0); P.rect(175, B - 33, 9, 1, 0x3e4856); P.rect(177, B - 39, 5, 2, 0xc84a3e); P.px(179, B - 40, 0xc84a3e);
      P.rect(95, B - 9, 17, 1, 0xc87a5a); P.rect(96, B - 8, 15, 2, 0x9a5240); P.rect(98, B - 6, 11, 1, 0x743a30); P.rect(103, B - 22, 1, 13, 0x7c5a44); for(let k = 0; k < 10; k++){ P.rect(105, B - 21 + k, 1 + (k * .7 | 0), 1, 0xfffaf0); P.rect(102 - (k * .5 | 0), B - 19 + k * .8, 1 + (k * .5 | 0), 1, 0xe8dcc8); }
    }
    for(const tx of [6, 16, 44, 60, 96, 122, 134, 164, 186]){ if(stad === 1 && tx > 46 && tx < 156) continue; const ty = B - 9 - (tx % 4);
      if(okn){ P.rect(tx, ty - 3, 2, 10, 0x74a45a); P.rect(tx, ty - 3, 1, 10, 0x9ac47c); P.rect(tx - 3, ty - 1, 1, 4, 0x74a45a); P.rect(tx - 3, ty + 2, 3, 1, 0x74a45a); P.rect(tx + 4, ty - 2, 1, 4, 0x5c8a48); P.rect(tx + 2, ty + 1, 3, 1, 0x5c8a48); }
      else if(stad === 2){ for(let k = 0; k < 11; k++){ const hw = 1 + (k % 4) + (k >> 2); P.rect(tx - hw + 1, ty - 7 + k, hw * 2, 1, 0x5c8c5c); P.rect(tx - hw + 1, ty - 7 + k, hw, 1, 0x7caa70); } P.rect(tx, ty + 4, 1, 3, 0x7c5a40); }
      else { P.rect(tx, ty, 1, 6, 0x8a6648); lov(P, tx, ty - 2, 4, 4, [0xb0d880, 0x88ba62, 0x6a9e50, 0x54864a], tx); } }
    // en låg häck och staket mot tomten
    if(okn) for(let x = 0; x < G.W; x += 11){ P.ellips(x + 3, B - 3, 4, 2, 0xc8a062); P.ellips(x + 2, B - 4, 3, 1, 0xe2c27e); }
    else for(let x = -2; x < G.W + 4; x += 7) lov(P, x, B - 3 - (x % 3 === 0 ? 1 : 0), 5, 3, [GRAS[0], 0x78b046, GRAS[2], GRAS[3]], x + 7);
    // tomten: packad jord med hjulspår och några stenar
    P.rect(0, B - 1, G.W, G.L1 - B - 3, JORD[1]);
    for(let i = 0; i < 12; i++) flack(P, H(i, 3, 41) * G.W | 0, B + 2 + (H(i, 4, 41) * 5 | 0), 12, 2, i & 1 ? 0xc6925c : 0xaa7646, i);
    for(let x = 0; x < G.W; x++){ P.px(x, B - 1, JORD[0]); if(x % 4 < 2){ P.px(x, B + 5, JORD[2]); P.px(x + 1, B + 8, JORD[2]); } if(H(x, 9, 7) < .16){ const y = B + (H(x, 5, 7) * 8 | 0); P.rect(x, y, 2, 1, JORD[0]); P.rect(x, y + 1, 2, 1, JORD[3]); } }
    for(const x of [7, 21, 128, 141]) tuva(P, x, B + 2 + x % 5, x % 4);
    // gården
    grus(P, 0, G.L1 - 3, G.W, G.GATA - G.L1 + 2, 11);
    // avspärrningen: gul-svart ribba på stolpar
    for(let x = 5; x < G.W; x += 17){ P.rect(x, G.L1 - 10, 2, 7, STEN[1]); P.rect(x + 1, G.L1 - 10, 1, 7, STEN[3]); P.rect(x, G.L1 - 11, 2, 1, RF.orange[1]); }
    hazard(P, 0, G.L1 - 8, G.W, 3); P.rect(0, G.L1 - 5, G.W, 1, 0x84603a);
    // gångarna: plankor med skarvar, spik och en skugga mot gruset
    const plan = [TRA[1], 0xd49a5e, 0xbe8248, TRA[1], 0xc88a50];
    const vagr = (y0) => { for(let x = 0; x < G.W; x += 8){ const c = plan[(H(x, y0, 3) * 5) | 0]; P.rect(x, y0, 8, 5, c); P.rect(x, y0, 8, 1, TRA[0]); P.rect(x + 7, y0, 1, 5, TRA[3]); P.px(x + 1, y0 + 1, TRA[2]); P.px(x + 1, y0 + 3, TRA[2]); if(H(x, y0, 4) < .5) P.rect(x + 3, y0 + 2, 3, 1, TRA[2]); } P.rect(0, y0 + 4, G.W, 1, TRA[2]); P.rect(0, y0 + 5, G.W, 1, RF.grus[3]); };
    const lodr = (x0) => { for(let y = G.L1 + 3; y < G.L3 - 2; y += 6){ if(y > G.L2 - 7 && y < G.L2 + 3) { y = G.L2 - 3; continue; } const hh = Math.min(6, y < G.L2 ? G.L2 - 2 - y : G.L3 - 2 - y), c = plan[(H(x0, y, 3) * 5) | 0]; P.rect(x0, y, 5, hh, c); P.rect(x0, y, 1, hh, TRA[0]); P.rect(x0, y, 5, 1, TRA[0]); P.rect(x0, y + hh - 1, 5, 1, TRA[3]); P.px(x0 + 1, y + 2, TRA[2]); P.px(x0 + 3, y + 2, TRA[2]); P.rect(x0 + 5, y, 1, hh, RF.grus[3]); } };
    lodr(G.X1 - 2); lodr(G.X2 - 2); vagr(G.L1 - 2); vagr(G.L2 - 2); vagr(G.L3 - 2);
    // småsaker på gruset vid gatan: bajamaja, rörstapel, planka med koner och en rabatt
    const sak = (w, h, x, y, fn) => { const Q = A.Pix(w, h); fn(Q); Q.kontur(); for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const c = Q.get(i, j); if(c >= 0) P.px(x + i, y + j, c); } };
    const gsk = (x, y, w) => P.rect(x, y, w, 2, RF.grus[3]);
    gsk(28, 296, 17); sak(16, 25, 28, 272, (Q) => { lada(Q, 2, 4, 12, 20, RF.bla); Q.rect(1, 2, 14, 3, VIT[0]); Q.rect(1, 4, 14, 1, VIT[2]); Q.rect(4, 7, 8, 16, RF.bla[2]); Q.rect(4, 7, 7, 15, 0x86b4e2); Q.rect(6, 9, 4, 2, VIT[0]); Q.px(9, 15, GUL[1]); });
    gsk(76, 296, 25); sak(26, 17, 75, 280, (Q) => { const ror = (x, y) => { klot(Q, x, y, 3, 3, RF.orange); Q.ellips(x, y, 1, 1, RF.orange[3]); }; for(const x of [5, 12, 19]) ror(x, 12); ror(8, 6); ror(15, 6); Q.rect(1, 15, 23, 1, TRA[2]); });
    gsk(109, 296, 11); sak(10, 12, 109, 285, (Q) => { for(let j = 0; j < 8; j++) Q.rect(4 - (j >> 1) + (j > 6 ? 0 : 0), 1 + j, 2 + (j >> 1) * 2 - (j & 0), 1, j === 3 || j === 4 ? VIT[0] : j < 3 ? RF.orange[0] : RF.orange[1]); Q.rect(1, 9, 8, 2, RF.orange[2]); });
    for(const [x, y, k] of [[4, 276, 1], [9, 284, 0], [14, 273, 2], [52, 275, 3], [57, 290, 0], [100, 275, 0], [125, 279, 1], [130, 293, 2], [188, 203, 0], [2, 212 - 6, 1], [186, 258, 2], [1, 255, 0]]) tuva(P, x, y, k);
    // trottoaren och gatan
    for(let x = 0; x < G.W; x++){ P.px(x, G.GATA - 3, STEN[0]); P.px(x, G.GATA - 2, x % 12 === 0 ? STEN[2] : STEN[1]); P.px(x, G.GATA - 1, STEN[3]); }
    P.rect(0, G.GATA, G.W, G.H - G.GATA, 0x716a68); P.rect(0, G.GATA, G.W, 1, 0x57504e);
    for(let i = 0; i < 130; i++) P.px(H(i, 1, 51) * G.W | 0, G.GATA + 1 + (H(i, 2, 51) * 11 | 0), i & 1 ? 0x827a76 : 0x645c5a);
    for(let x = 4; x < G.W; x += 16){ P.rect(x, G.GATA + 6, 9, 1, VIT[1]); P.rect(x, G.GATA + 7, 9, 1, 0x57504e); }
    P.ellips(60, G.GATA + 3, 4, 1, 0x4e4644); P.rect(57, G.GATA + 3, 6, 1, 0x8c8480);
  }, false);
}
// staden vid horisonten: varje hus man har byggt står där (blekt, långt bort), ritas ovanpå kullarna
// var hus nummer i står i stadssiluetten (bildpunkter); samma läge för ritningen och tryckytorna (rapporten s5)
export function stadHus(i){ return { x: (i * 37 + (i >> 2) * 11) % (G.W - 10), h: 8 + (H(i, 3, 1) * (6 + Math.min(i, 30) * 1.4)) | 0, w: 6 + (H(i, 4, 1) * 7 | 0), botten: G.BAS - 4 }; }
const FJARR = [[0xd4e6f0, 0xb4cedf, 0x94b2c8], [0xf4e4d4, 0xe0c8b8, 0xc0a49c], [0xdcead8, 0xbcd4c4, 0x9cb8ae], [0xe8e2f0, 0xcac6de, 0xa8a6c4]];
export function stad(antal, niva, kvall = false, vinter = false){
  return bild('stad' + Math.min(antal, 40) + (kvall ? 'k' : '') + (vinter ? 'v' : ''), G.W, G.BAS, (P) => {
    const n = Math.min(40, antal), botten = G.BAS - 4;
    // de höga först, så att småhusen står framför
    for(const i of [...Array(n).keys()].sort((a, b) => stadHus(b).h - stadHus(a).h)){
      const { x, h, w } = stadHus(i), r = FJARR[i % 4], y = botten - h, liten = h < 14, sno = 0xfbfdff, tak = [0xd89a88, 0x9eb0c4, 0xc8a084][i % 3], takL = [0xeab8a4, 0xbccad8, 0xdebea4][i % 3];
      P.rect(x, y, w, h, r[1]); P.rect(x, y, 1, h, r[0]); P.rect(x + w - 2, y, 2, h, r[2]);
      if(liten){ const n2 = (w >> 1) + 1; for(let k = 0; k < n2; k++){ P.rect(x - 1 + k, y - 1 - k, w + 2 - 2 * k, 1, vinter && k > n2 - 4 ? sno : tak); if(!vinter) P.px(x - 1 + k, y - 1 - k, takL); } }
      else { P.rect(x - 1, y - 1, w + 2, 1, vinter ? sno : r[0]); if(vinter) P.rect(x, y - 2, w, 1, sno);
        if(i % 5 === 0){ P.rect(x + (w >> 1), y - 7, 1, 6, r[2]); P.px(x + (w >> 1), y - 8, 0xe08a78); } else if(i % 5 === 2 && w > 7){ P.rect(x + 2, y - 4, 4, 2, r[0]); P.rect(x + 2, y - 2, 1, 1, r[2]); P.rect(x + 5, y - 2, 1, 1, r[2]); } else if(i % 5 === 3 && w > 8){ P.rect(x + 2, y - 4, w - 5, 3, r[1]); P.rect(x + 2, y - 4, w - 5, 1, r[0]); } }
      // på kvällen lyser fönstren i husen spelaren har byggt (rapporten s6)
      for(let yy = y + 2; yy < botten - 2; yy += 3) for(let xx = x + 2; xx < x + w - 2; xx += 2) P.rect(xx, yy, 1, 2, kvall ? (H(xx, yy, 7) < .55 ? 0xffe088 : 0x7484a4) : 0xf0f8fa);
    }
  }, false);
}
// veckans jättebygge vid horisonten (rapporten s2/m10): växer en etapp i taget (0–5), blekt som staden men lite
// mörkare, med en liten kran medan det byggs. 60×48 bildpunkter, nederkanten på horisonten.
export const JATTE = { w: 60, h: 48 };
export function jatte(id, n){
  return bild(`jatte_${id}_${n}`, JATTE.w, JATTE.h, (P) => {
    const B = JATTE.h - 1, l = 0xe2eef4, m = 0xb0c8d8, d = 0x8ca8be, s = 0x6e8aa2, v = 0x84c4e2, r0 = 0xeeb09c, r1 = 0xd88a78, r2 = 0xb46a62;
    if(id === 'bron'){
      P.rect(0, B - 4, 60, 4, v); for(let x = 1; x < 60; x += 7) P.rect(x, B - 4 + (x % 3), 4, 1, 0xc0e6f4);
      if(n >= 1) for(const x of [11, 41]){ P.rect(x, B - 7, 8, 5, m); P.rect(x, B - 7, 8, 1, l); P.rect(x + 6, B - 6, 2, 4, d); }
      if(n >= 2){ const t = n >= 3 ? B - 42 : B - 23; for(const x of [13, 43]){ P.rect(x, t, 1, B - 7 - t, r0); P.rect(x + 3, t, 1, B - 7 - t, r2); for(let y = t; y < B - 8; y += 7) P.rect(x, y, 4, 2, r1); } }
      if(n >= 4){ P.rect(0, B - 17, 60, 1, r0); P.rect(0, B - 16, 60, 2, r1); P.rect(0, B - 14, 60, 1, r2); }
      if(n >= 5) for(let x = 0; x < 60; x++){ const k = (x % 30) - 15, y = B - 41 + Math.round(k * k / 9.6); if(Math.abs(k) > 2){ P.px(x, y, s); if(x % 3 === 0) P.rect(x, y + 1, 1, Math.max(0, B - 18 - y), 0xa8c0d0); } }
    } else if(id === 'arenan'){
      for(let k = 0; k < Math.min(n, 5); k++){ const y = B - 1 - k * 6, q = [2, 1, 1, 2, 5][k]; P.rect(1 + q, y - 5, 58 - q * 2, 6, k & 1 ? m : 0xc4d8e4); P.rect(1 + q, y - 5, 58 - q * 2, 1, l); P.rect(52 - q, y - 4, 7, 5, d);
        for(let x = 5 + q; x < 55 - q; x += 5){ P.rect(x, y - 3, 3, 3, k === 0 ? s : d); P.px(x, y - 3, k === 0 ? d : l); } }
      if(n >= 5){ for(let j = 0; j < 7; j++){ const in_ = 6 + (6 - j) * 3; P.rect(in_, B - 37 + j, 60 - in_ * 2, 1, j < 2 ? r0 : j > 4 ? r2 : r1); } for(const x of [4, 55]){ P.rect(x, B - 44, 1, 16, s); P.rect(x - 2, B - 46, 5, 3, l); } }
    } else if(id === 'tornet'){
      const top = [B, B - 10, B - 20, B - 30, B - 34, B - 34][n];
      if(n >= 1){ P.rect(18, B - 4, 24, 4, m); P.rect(18, B - 4, 24, 1, l); for(let x = 20; x < 40; x += 3) P.rect(x, B - 2, 2, 1, d); for(let y = top; y < B - 4; y++){ const e = y > B - 12 ? (y - (B - 12)) >> 1 : 0; P.rect(27 - e, y, 6 + e * 2, 1, m); P.rect(27 - e, y, 2, 1, l); P.rect(31 + e, y, 2, 1, d); } }
      if(n >= 4){ P.rect(21, B - 38, 18, 4, r1); P.rect(21, B - 38, 18, 1, r0); P.rect(23, B - 34, 14, 1, d); for(let x = 23; x < 38; x += 3) P.rect(x, B - 37, 2, 2, 0xf4fafc); P.rect(24, B - 40, 12, 2, m); P.rect(24, B - 40, 12, 1, l); }
      if(n >= 5){ P.rect(29, B - 45, 2, 5, d); P.px(29, B - 46, s); P.px(29, B - 47, 0xe87860); }
    } else {
      for(let y = B - 32; y <= B; y++){ const w = Math.round((y - (B - 32)) * 12 / 32) + 1; P.rect(0, y, w, 1, 0xa2b8a0); P.px(w - 1, y, 0x84a08a); P.rect(60 - w, y, w, 1, 0x94ac96); P.px(60 - w, y, 0xb8ccb0); }
      const h = [0, 6, 12, 18, 24, 28][n]; if(n >= 5){ P.rect(6, B - 31, 48, 4, v); P.rect(10, B - 30, 9, 1, 0xc0e6f4); P.rect(33, B - 29, 12, 1, 0xc0e6f4); }
      if(h){ for(let y = B - h; y < B; y++){ const q = Math.round((y - (B - 32)) * 12 / 32); P.rect(q, y, 60 - q * 2, 1, y % 6 === 0 ? d : m); for(let x = q + ((y / 6 | 0) & 1 ? 4 : 0); x < 60 - q; x += 9) P.px(x, y, d); } P.rect(5, B - h, 50, 1, l); if(n >= 4) for(const x of [20, 29, 38]){ P.rect(x, B - h + 4, 3, 3, s); P.rect(x, B - h + 7, 3, h - 8, 0xd8eef6); } }
    }
    // en liten byggkran tills bygget är klart
    if(n < 5){ const kx = id === 'tornet' ? 46 : 54, kt = B - 46; P.rect(kx, kt, 2, B - kt, 0xe4b85c); P.rect(kx + 1, kt, 1, B - kt, 0xbc9048); P.rect(kx - 18, kt + 2, 23, 1, 0xf0cc78); P.linje(kx, kt, kx - 14, kt + 2, 0xbc9048); P.rect(kx - 13, kt + 3, 1, 8, 0x8a7a68); P.rect(kx - 15, kt + 11, 5, 3, r1); P.rect(kx + 2, kt + 3, 3, 2, d); }
  }, false);
}
export const moln = (i) => bild('moln' + i, 36, 15, (P) => { const k = (cx, cy, rx, ry) => { P.ellips(cx, cy + 1, rx, ry, 0xd6e8f2); P.ellips(cx, cy, rx, ry, 0xf2f8fa); P.ellips(cx - 1, cy - 1, Math.max(1, rx - 2), Math.max(1, ry - 1), 0xffffff); };
  if(i){ k(7, 9, 5, 3); k(24, 9, 6, 3); k(15, 7, 7, 5); P.rect(4, 11, 26, 1, 0xf2f8fa); P.rect(5, 12, 24, 1, 0xd6e8f2); }
  else { k(8, 9, 6, 3); k(28, 9, 6, 3); k(21, 7, 6, 4); k(14, 6, 7, 5); P.rect(5, 11, 27, 1, 0xf2f8fa); P.rect(6, 12, 25, 1, 0xd6e8f2); } }, false);

// =====================================================================================
// stationerna (56×43, marken på rad 38): bodar med tegeltak och öppna luckor där man ser arbetet
// =====================================================================================
const MARK = 38;
// boden: sockel, vägg, tak med pannor, vit takfot och en öppen lucka med hylla
function bod(P, tak, vagg, mat){
  P.skugga(29, 40, 26, 2, .3);
  MAT[mat](P, 4, 15, 48, 21, vagg); P.rect(4, 15, 48, 2, A.mix(vagg[2], RF.natt, .25));
  P.rect(4, 17, 2, 19, VIT[1]); P.rect(4, 17, 1, 19, VIT[0]); P.rect(50, 17, 2, 19, VIT[2]);
  for(let x = 3; x < 53; x += 7){ P.rect(x, 36, Math.min(7, 53 - x), 3, STEN[1]); P.rect(x, 36, Math.min(6, 53 - x), 1, STEN[0]); P.rect(x, 38, Math.min(7, 53 - x), 1, STEN[3]); P.px(Math.min(52, x + 6), 37, STEN[3]); }
  pannor(P, 4, 10, tak, (j) => [4 - j * .32, 52 + j * .32]); P.rect(4, 3, 48, 1, tak[0]); P.rect(4, 2, 48, 1, tak[1]);
  P.rect(1, 14, 54, 1, VIT[0]); P.rect(1, 15, 54, 1, VIT[2]);
}
function lucka(P, x = 9, y = 20, w = 38, h = 16){ P.rect(x - 1, y - 1, w + 2, h + 1, TRA[2]); P.rect(x - 1, y - 1, w + 2, 1, TRA[1]); P.rect(x, y, w, h, 0x54392c); P.rect(x, y, w, 3, 0x38261f); for(let i = 6; i < w; i += 7) P.rect(x + i, y + 3, 1, h - 6, 0x46302a); P.rect(x, y + h - 3, w, 3, 0x7c5a40); P.rect(x, y + h - 3, w, 1, 0x946e50); }
function skylt(P, fn){ lada(P, 18, 4, 20, 10, RF.plywood); P.px(19, 5, RF.plywood[3]); P.px(36, 5, RF.plywood[3]); P.ram(17, 3, 22, 12, TRA[3]); fn(P, 21, 5); }
const liten = (P, x, y, r) => { P.rect(x, y, 4, 5, r[1]); P.rect(x, y, 1, 5, r[0]); P.rect(x + 3, y, 1, 5, r[2]); P.rect(x, y, 4, 1, STEN[0]); P.rect(x, y + 1, 4, 1, VIT[0]); };
// fackverk: två stolpar med kryss, ljus till vänster
function mast(P, x, y0, y1, w, r, steg = 7){ for(let y = y0; y < y1 - 1; y += steg){ const e = Math.min(steg, y1 - y); P.linje(x + 1, y + 1, x + w - 2, y + e - 1, r[2]); P.linje(x + w - 2, y + 1, x + 1, y + e - 1, r[1]); P.rect(x, y, w, 1, r[0]); } P.rect(x, y0, 2, y1 - y0, r[1]); P.rect(x, y0, 1, y1 - y0, r[0]); P.rect(x + w - 2, y0, 2, y1 - y0, r[2]); P.rect(x + w - 1, y0, 1, y1 - y0, r[3]); }
const kranR = (guld) => guld ? [0xfffbd0, 0xffe060, 0xf0b428, 0xb47a18] : [0xffe28a, 0xf8be3c, 0xdc9226, 0xa4641c];
const BYGGD = {
  // tornkranen i sin ruta (rapporten u4)
  kran(P, fi, guld){
    const r = kranR(guld), sv = [0, 1, 1, 0][(fi >> 1) & 3];
    P.skugga(38, 40, 14, 2, .3); lada(P, 27, 33, 20, 6, RF.betong); P.rect(30, 35, 3, 2, RF.betong[2]); P.rect(41, 35, 3, 2, RF.betong[2]);
    mast(P, 32, 12, 33, 9, r, 7);
    P.linje(36, 2, 6, 7, STEN[3]); P.linje(36, 2, 51, 7, STEN[3]); lada(P, 35, 1, 3, 6, r);
    P.rect(3, 7, 50, 1, r[0]); P.rect(3, 11, 50, 1, r[2]); for(let x = 3; x < 51; x += 4){ P.linje(x, 10, x + 2, 8, r[1]); P.linje(x + 2, 8, x + 4, 10, r[2]); }
    lada(P, 45, 9, 8, 6, RF.betong); lada(P, 29, 10, 11, 8, r); P.rect(30, 12, 6, 4, RF.glas[1]); P.rect(30, 12, 6, 1, RF.glas[0]); P.rect(33, 12, 1, 4, r[2]);
    P.rect(9, 11, 7, 2, RF.skiffer[1]); P.rect(12, 13, 1, 8 + sv, RF.skiffer[1]); lada(P, 10, 20 + sv, 5, 2, r);
    MAT.panel(P, 4, 24 + sv, 17, 11, [TRA[0], TRA[1], TRA[2]]); P.rect(4, 24 + sv, 17, 1, TRA[0]); P.rect(4, 34 + sv, 17, 1, TRA[3]); fonster(P, 9, 26 + sv, 7, 6, { glas: 1, sprojs: 0 }); P.linje(12, 22 + sv, 6, 24 + sv, STEN[3]); P.linje(12, 22 + sv, 18, 24 + sv, STEN[3]);
  },
  // bygghissen i sin ruta: mast, orange korg och våningsplattor
  hiss(P, fi){
    const ky = 7 + [0, 3, 6, 9, 12, 9, 6, 3][fi & 7];
    P.skugga(29, 40, 20, 2, .3); lada(P, 12, 34, 34, 5, RF.betong);
    for(const y of [12, 23]){ lada(P, 6, y, 17, 3, RF.betong); P.rect(8, y - 5, 1, 5, STEN[2]); P.rect(14, y - 5, 1, 5, STEN[2]); P.rect(7, y - 5, 14, 1, STEN[1]); }
    mast(P, 24, 2, 34, 8, RF.stal, 6); lada(P, 21, 1, 14, 3, RF.skiffer);
    planka(P, 35, ky - 4, 13, 2); planka(P, 34, ky - 2, 14, 2);
    lada(P, 32, ky, 18, 12, RF.orange); P.rect(34, ky + 2, 14, 7, 0x6a3c24); for(let x = 36; x < 48; x += 3) P.rect(x, ky + 2, 1, 7, RF.orange[2]); hazard(P, 33, ky + 9, 16, 2);
  },
  lager(P){
    // förrådet: plåttak på stolpar, plankhyllor, stenpall, burkar och kabeltrumma
    P.skugga(29, 40, 26, 2, .3); P.rect(5, 12, 46, 26, 0x6a4a36); for(let x = 8; x < 50; x += 6) P.rect(x, 12, 1, 24, 0x57392b); P.rect(5, 12, 46, 3, 0x3e2a22);
    P.rect(4, 36, 48, 3, 0x8a6446); P.rect(4, 36, 48, 1, 0xa67c58);
    for(let i = 0; i < 4; i++){ planka(P, 7 + (i & 1), 23 - i * 3, 20, 3, i & 1 ? [0xf0c890, 0xdca468, TRA[2], TRA[3]] : TRA); } P.rect(6, 26, 22, 1, TRA[3]); P.rect(6, 26, 22, 1, TRA[2]);
    for(let r = 0; r < 4; r++) for(let c = 0; c < 4 - (r >> 1); c++){ const x = 31 + c * 4 + (r & 1) * 2, y = 31 - r * 3; P.rect(x, y, 4, 3, STEN[1]); P.rect(x, y, 3, 1, STEN[0]); P.rect(x, y + 2, 4, 1, STEN[2]); P.px(x + 3, y + 1, STEN[3]); } planka(P, 30, 34, 19, 2);
    liten(P, 7, 31, RF.bla); liten(P, 12, 31, ROD); liten(P, 17, 31, GUL); klot(P, 25, 32, 3, 3, RF.orange); P.ellips(25, 32, 1, 1, TRA[3]);
    for(const x of [3, 28, 51]){ P.rect(x, 9, 2, 30, TRA[1]); P.rect(x, 9, 1, 30, TRA[0]); P.rect(x + 1, 12, 1, 27, TRA[2]); }
    for(let x = 1; x < 55; x++){ const k = x % 4; P.rect(x, 3, 1, 8, k === 0 ? RF.stal[0] : k === 3 ? RF.stal[2] : RF.stal[1]); } P.rect(1, 2, 54, 1, RF.stal[0]); P.rect(1, 10, 54, 1, RF.stal[2]); P.rect(1, 11, 54, 1, RF.stal[3]);
  },
  snickarbod(P, fi){
    bod(P, [ROD[0], ROD[1], ROD[2]], [TRA[0], TRA[1], TRA[2]], 'panel'); lucka(P);
    const s = [0, 1, 2, 1][fi & 3];
    P.rect(11, 22, 1, 5, STEN[1]); P.rect(10, 22, 3, 1, STEN[0]); P.rect(15, 22, 4, 2, STEN[1]); P.rect(16, 24, 1, 4, TRA[1]); P.rect(39, 22, 6, 1, STEN[1]); P.rect(39, 23, 4, 1, STEN[2]);
    planka(P, 12, 30, 25, 3); P.rect(14, 33, 2, 4, TRA[3]); P.rect(33, 33, 2, 4, TRA[3]); planka(P, 14, 28, 15, 2, [0xf6d49c, 0xe4b074, TRA[2], TRA[3]]);
    P.rect(21 + s, 25, 7, 3, RF.stal[1]); P.rect(21 + s, 25, 7, 1, RF.stal[0]); P.rect(28 + s, 24, 2, 3, ROD[1]); for(let i = 0; i < 4; i++) P.px(18 + i * 5, 35 + (i & 1), 0xf6d49c);
    P.rect(40, 29, 5, 7, TRA[2]); P.rect(40, 29, 5, 1, TRA[0]); P.rect(41, 26, 1, 3, 0xf0c890); P.rect(43, 25, 1, 4, 0xe4b074);
    skylt(P, (Q, x, y) => { Q.rect(x + 1, y + 1, 7, 3, RF.stal[1]); Q.rect(x + 1, y + 1, 7, 1, RF.stal[0]); Q.rect(x + 7, y + 1, 1, 3, RF.stal[3]); Q.rect(x + 4, y + 4, 2, 4, TRA[2]); for(let i = 0; i < 5; i++) Q.px(x + 9 + (i >> 2), y + 6 - i, STEN[3]); });
  },
  blandare(P, fi){
    // betongblandaren på en gjuten platta med sandhög, cementsäckar och stenar; trumman snurrar
    P.skugga(29, 40, 26, 2, .3); lada(P, 3, 34, 50, 5, RF.betong); P.rect(20, 34, 1, 4, RF.betong[2]); P.rect(37, 34, 1, 4, RF.betong[2]);
    for(let j = 0; j < 10; j++){ const w = 3 + j * 1.5; P.rect(11 - w / 2, 24 + j, w, 1, SAND[1]); P.rect(11 - w / 2, 24 + j, w * .45, 1, SAND[0]); P.rect(11 + w / 2 - 2, 24 + j, 2, 1, SAND[2]); }
    for(const [x, y] of [[41, 29], [42, 24], [43, 19]]){ lada(P, x, y, 11, 5, [VIT[0], VIT[1], VIT[2]]); P.rect(x + 3, y + 1, 5, 2, RF.bla[1]); P.px(x + 1, y + 2, VIT[2]); }
    const cx = 27, cy = 18; P.rect(cx - 7, 31, 15, 2, RF.stal[2]); P.rect(cx - 1, 25, 3, 8, RF.stal[3]); P.linje(cx - 6, 31, cx - 9, 20, RF.stal[2]); P.linje(cx + 7, 31, cx + 9, 21, RF.stal[3]);
    klot(P, cx, cy, 10, 9, RF.orange); P.rect(cx - 9, cy + 2, 19, 2, RF.orange[3]); P.rect(cx - 9, cy + 2, 10, 1, RF.orange[2]);
    for(let i = 0; i < 3; i++){ const a = (((fi & 7) / 8 + i / 3) % 1) * 2 - 1, x = cx + Math.round(a * 9), yy = Math.sqrt(1 - a * a) * 7; P.linje(x, cy - yy, x - 2, cy + yy, a < 0 ? RF.orange[0] : RF.orange[2]); }
    P.ellips(cx + 5, cy - 8, 5, 3, RF.orange[2]); P.ellips(cx + 5, cy - 9, 4, 2, 0x4a2e24); P.rect(cx + 2, cy - 8, 5, 1, RF.betong[2]);
    for(const x of [cx - 8, cx + 8]){ klot(P, x, 34, 3, 3, RF.skiffer); P.px(x, 34, RF.stal[1]); }
  },
  betong(P, fi){
    // betongstationen: silo med gul ring, transportband och tratt
    P.skugga(29, 40, 26, 2, .3); lada(P, 3, 34, 50, 5, RF.betong);
    P.rect(36, 28, 2, 7, RF.stal[2]); P.rect(48, 28, 2, 7, RF.stal[3]); P.linje(37, 34, 48, 29, RF.stal[2]);
    cylinder(P, 35, 5, 16, 20, [VIT[0], 0xe6dfd0, 0xc0b6a6, 0x9a9084]); P.rect(37, 2, 12, 3, 0xe6dfd0); P.rect(37, 2, 9, 1, VIT[0]); P.rect(39, 1, 8, 1, 0xc0b6a6); for(let j = 0; j < 5; j++) P.rect(36 + j, 25 + j, 14 - j * 2, 1, j ? 0xc0b6a6 : 0xe6dfd0);
    hazard(P, 35, 13, 16, 3); P.rect(52, 6, 1, 28, RF.stal[3]); for(let y = 7; y < 34; y += 3) P.rect(51, y, 2, 1, RF.stal[1]);
    for(let i = 0; i < 27; i++){ const y = Math.round(28 - i * .82); P.rect(9 + i, y, 1, 1, (i + fi) % 4 < 2 ? SAND[1] : RF.skiffer[0]); P.rect(9 + i, y + 1, 1, 1, RF.skiffer[1]); P.rect(9 + i, y + 2, 1, 1, RF.stal[2]); }
    P.rect(20, 23, 1, 11, RF.stal[2]); P.rect(28, 16, 1, 18, RF.stal[3]); P.linje(20, 33, 28, 24, RF.stal[2]);
    for(let j = 0; j < 9; j++) P.rect(3 + (j >> 2), 25 + j, 15 - (j >> 2) * 2, 1, j === 0 ? RF.orange[0] : j > 6 ? RF.orange[2] : RF.orange[1]); for(let i = 0; i < 6; i++) P.rect(5 + i, 24 - Math.min(i, 2), 10 - i * 1.6, 1, SAND[i > 2 ? 0 : 1]);
  },
  maleri(P, fi){
    bod(P, [RF.bla[0], RF.bla[1], RF.bla[2]], [VIT[0], 0xf4ead6, 0xdccdb2], 'fjall'); lucka(P);
    const f = [ROD, GUL, RF.bla, RF.gron, RF.orange, RF.lila];
    P.rect(10, 27, 36, 1, TRA[1]); P.rect(10, 28, 36, 1, TRA[3]); for(let i = 0; i < 6; i++) liten(P, 11 + i * 6, 22, f[i]);
    planka(P, 12, 32, 15, 2); P.rect(13, 34, 1, 3, TRA[3]); P.rect(25, 34, 1, 3, TRA[3]); P.rect(15, 30, 9, 2, f[(fi >> 1) % 6][1]); P.rect(15, 30, 9, 1, f[(fi >> 1) % 6][0]);
    liten(P, 31, 31, f[(fi >> 1) % 6]); P.rect(33, 27, 1, 4, TRA[1]); liten(P, 38, 31, ROD); P.rect(36, 36, 9, 1, ROD[1]);
    skylt(P, (Q, x, y) => { Q.ellips(x + 6, y + 4, 6, 3, TRA[1]); Q.ellips(x + 6, y + 3, 5, 2, TRA[0]); Q.rect(x + 2, y + 3, 2, 2, ROD[1]); Q.rect(x + 5, y + 1, 2, 2, GUL[1]); Q.rect(x + 8, y + 2, 2, 2, RF.bla[2]); Q.rect(x + 7, y + 5, 2, 1, RF.gron[2]); });
  },
  el(P, fi){
    bod(P, [0x9a8a94, 0x746672, 0x564a58], [GUL[0], GUL[1], GUL[2]], 'panel'); lucka(P);
    for(const [x, r] of [[16, RF.orange], [27, RF.bla]]){ klot(P, x, 31, 5, 5, TRA); P.ellips(x, 31, 3, 3, r[1]); P.px(x - 1, 29, r[0]); P.px(x - 2, 30, r[0]); P.ellips(x, 31, 1, 1, TRA[3]); }
    lada(P, 35, 22, 10, 14, RF.stal); P.rect(37, 24, 6, 4, 0x3a4a4c); P.linje(37, 27, 39, 25 + ((fi >> 1) & 1), RF.gron[0]); P.linje(39, 25 + ((fi >> 1) & 1), 42, 27, RF.gron[0]); P.rect(37, 30, 2, 2, (fi & 2) ? GUL[1] : GUL[3]); P.rect(41, 30, 2, 2, (fi & 2) ? RF.gron[2] : RF.gron[0]); P.rect(37, 33, 6, 1, RF.stal[3]);
    P.rect(22, 20, 1, 3, RF.natt); P.ellips(22, 24, 1, 1, (fi & 4) ? GUL[1] : GUL[0]);
    skylt(P, (Q, x, y) => { for(let i = 0; i < 4; i++) Q.rect(x + 7 - i, y + i, 3, 1, i < 2 ? GUL[1] : GUL[2]); Q.rect(x + 4, y + 4, 6, 1, GUL[2]); for(let i = 0; i < 3; i++) Q.rect(x + 7 - i, y + 5 + i, 2, 1, GUL[3]); });
  },
  glas(P, fi){
    bod(P, [RF.gron[0], RF.gron[1], RF.gron[2]], [VIT[0], 0xf0eadc, 0xd6ccba], 'skiva'); lucka(P);
    const b = (fi >> 1) & 3;
    for(let i = 0; i < 3; i++){ const x = 11 + i * 8; P.rect(x, 22, 7, 12, RF.glas[1]); P.rect(x, 22, 7, 1, RF.glas[0]); P.rect(x, 22, 1, 12, RF.glas[0]); P.rect(x + 6, 23, 1, 11, RF.glas[3]); P.rect(x + 1, 31, 5, 3, RF.glas[2]); if(b === i){ P.linje(x + 1, 28, x + 5, 24, 0xffffff); P.linje(x + 2, 29, x + 5, 26, 0xffffff); } } planka(P, 10, 34, 26, 2);
    fonster(P, 38, 23, 8, 11, { glas: 1, sprojs: 1, brada: false });
    skylt(P, (Q, x, y) => { fonster(Q, x + 2, y, 10, 8, { glas: 1, sprojs: 1, brada: false }); });
  },
};
export const station = (id, niva, fi = 0, guld = false) => bild(`st_${id}_${Math.min(niva, 6)}_${fi & 7}${guld ? 'g' : ''}`, 56, STH, (P) => {
  (BYGGD[id] || BYGGD.lager)(P, fi & 7, guld);
  // nivån syns som guldstjärnor på sockeln (högst 5)
  const n = id === 'kran' || id === 'hiss' ? 0 : Math.min(niva, 6) - 1; for(let i = 0; i < n; i++){ const x = 28 - n * 3 + i * 6; P.rect(x, 37, 6, 5, RF.skiffer[2]); } for(let i = 0; i < n; i++){ const x = 28 - n * 3 + i * 6; P.px(x + 2, 37, GUL[0]); P.rect(x + 1, 38, 3, 1, GUL[1]); P.rect(x, 38, 5, 1, GUL[1]); P.rect(x + 1, 39, 3, 1, GUL[1]); P.px(x + 1, 40, GUL[2]); P.px(x + 3, 40, GUL[2]); }
});
// en tom plats som går att bygga på: jordruta med snöre mellan stakar och en skylt
export const tomPlats = (las) => bild('tom' + (las ? 1 : 0), 56, STH, (P) => {
  const y0 = 13, y1 = 38;
  for(let y = y0; y <= y1; y++) for(let x = 4; x < 52; x++){ const hz = (y === y0 || y === y1) && H(x, y, 3) < .5; if(!hz) P.px(x, y, H(x, y, 12) < .05 ? JORD[2] : H(x, y, 13) < .06 ? 0xd09c62 : 0xc08c54); }
  P.rect(5, y1, 46, 1, JORD[2]);
  for(let x = 8; x < 48; x += 4){ P.rect(x, y0 + 2, 2, 1, VIT[0]); P.rect(x, y1 - 3, 2, 1, VIT[0]); } for(let y = y0 + 4; y < y1 - 3; y += 4){ P.rect(6, y, 1, 2, VIT[0]); P.rect(49, y, 1, 2, VIT[0]); }
  for(const [x, y] of [[5, y0 - 2], [48, y0 - 2], [5, y1 - 7], [48, y1 - 7]]){ P.rect(x, y, 3, 6, TRA[1]); P.rect(x, y, 1, 6, TRA[0]); P.rect(x + 2, y, 1, 6, TRA[2]); P.rect(x, y, 3, 2, RF.orange[1]); }
  P.rect(26, 28, 4, 8, TRA[2]); P.rect(26, 28, 1, 8, TRA[1]); lada(P, 18, 13, 20, 16, las ? STEN : RF.plywood); P.ram(17, 12, 22, 18, las ? STEN[3] : TRA[3]);
  if(las){ P.rect(25, 15, 6, 1, RF.stal[0]); P.rect(24, 16, 2, 4, RF.stal[1]); P.rect(30, 16, 2, 4, RF.stal[2]); lada(P, 22, 20, 12, 8, GUL); P.rect(27, 22, 2, 4, GUL[3]); }
  else { P.rect(26, 16, 4, 10, RF.gron[2]); P.rect(23, 19, 10, 4, RF.gron[2]); P.rect(26, 16, 3, 9, RF.gron[1]); P.rect(23, 19, 9, 3, RF.gron[1]); P.rect(26, 16, 3, 1, RF.gron[0]); }
}, false);

// =====================================================================================
// kassan: byggkontoret (en bod på gården) med en myntkista som fylls
// =====================================================================================
export const kassa = (fyll, fi) => bild(`kassa${fyll}_${fi & 1}`, 50, 32, (P) => {
  P.skugga(26, 29, 23, 2, .28); P.rect(5, 26, 28, 2, STEN[3]);
  for(let x = 2; x < 34; x++){ const k = (x - 2) % 3; P.rect(x, 9, 1, 17, k === 0 ? RF.bla[0] : k === 2 ? RF.bla[2] : RF.bla[1]); } P.rect(2, 25, 32, 1, RF.bla[3]); P.rect(33, 9, 1, 17, RF.bla[3]);
  P.rect(1, 6, 34, 3, VIT[1]); P.rect(1, 6, 34, 1, VIT[0]); P.rect(1, 8, 34, 1, VIT[2]);
  fonster(P, 5, 12, 11, 8, { glas: 1, ljus: 1, sprojs: 1 }); P.rect(4, 21, 13, 2, TRA[2]); for(let i = 0; i < 5; i++) P.px(5 + i * 2, 20, [ROD[1], GRAS[0], GUL[1], GRAS[1], 0xf49ab0][i]);
  lada(P, 21, 11, 9, 15, [0xffb09a, ROD[1], ROD[2]]); P.rect(23, 13, 5, 4, RF.glas[1]); P.rect(23, 13, 5, 1, RF.glas[0]); P.px(28, 19, GUL[1]);
  lada(P, 9, 1, 18, 6, RF.plywood); P.ellips(14, 4, 1, 1, GUL[2]); P.rect(17, 3, 7, 1, TRA[3]); P.rect(17, 5, 5, 1, TRA[2]);
  // myntkistan framför
  const n = Math.min(6, fyll);
  if(n){ P.rect(37, 9, 11, 7, TRA[3]); P.rect(37, 9, 11, 1, TRA[2]); P.rect(38, 16, 10, 2, GUL[2]); for(let i = 0; i < n; i++){ const x = 39 + (i % 3) * 3 + (i > 2 ? 1 : 0), y = 16 - (i > 2 ? 2 : 0) - (i === 5 ? 1 : 0); P.rect(x, y, 3, 2, GUL[1]); P.px(x, y, GUL[0]); P.px(x + 2, y + 1, GUL[3]); } }
  else { P.rect(37, 13, 12, 5, TRA[1]); P.rect(37, 13, 12, 1, TRA[0]); }
  lada(P, 36, 18, 13, 10, TRA); P.rect(36, 21, 13, 1, TRA[3]); for(const x of [38, 46]){ P.rect(x, 18, 1, 10, GUL[2]); } P.rect(41, 20, 3, 4, GUL[1]); P.px(42, 22, GUL[3]);
  if(fyll > 0 && (fi & 1)){ P.px(45, 11, 0xffffff); P.px(44, 12, VIT[0]); P.px(46, 12, VIT[0]); P.px(45, 13, VIT[0]); P.px(45, 12, 0xffffff); }
});

// =====================================================================================
// tornkranen: tornet, bommen, motvikten, hytten; vagnen och kroken ritas för sig
// =====================================================================================
export const kranTorn = (guld) => bild('krantorn' + (guld ? 1 : 0), 22, G.BAS - G.KRANTOPP + 6, (P) => {
  const h = G.BAS - G.KRANTOPP + 6, r = kranR(guld);
  mast(P, 6, 10, h - 6, 10, r, 9);
  // stegen i tornet
  for(let y = 22; y < h - 8; y += 3) P.rect(10, y, 2, 1, STEN[2]);
  lada(P, 3, 0, 16, 12, r); P.rect(4, 3, 8, 6, RF.glas[1]); P.rect(4, 3, 8, 1, RF.glas[0]); P.linje(5, 7, 8, 4, 0xffffff); P.rect(8, 3, 1, 6, r[2]); P.rect(4, 7, 8, 2, RF.glas[2]); P.rect(14, 3, 3, 1, r[3]); P.rect(14, 5, 3, 1, r[3]);
  lada(P, 2, h - 6, 18, 6, RF.betong); hazard(P, 2, h - 6, 18, 2);
}, 'ute');
export const kranBom = (guld) => bild('kranbom' + (guld ? 1 : 0), G.W, 14, (P) => {
  const r = kranR(guld), x0 = 8, x1 = G.W - 1, T = G.KRANX;
  P.linje(T, 0, x0 + 24, 4, STEN[3]); P.linje(T, 0, x1 - 6, 4, STEN[3]);
  for(let x = x0; x < x1 - 5; x += 6){ P.linje(x, 7, x + 3, 5, r[1]); P.linje(x + 3, 5, x + 6, 7, r[2]); }
  P.rect(x0, 4, x1 - x0, 1, r[0]); P.rect(x0, 8, x1 - x0, 1, r[1]); P.rect(x0, 9, x1 - x0, 1, r[3]);
  for(let x = x0; x < x0 + 12; x++) P.rect(x, 8, 1, 2, ((x - x0) >> 1) & 1 ? VIT[0] : ROD[1]); P.rect(x0 - 1, 3, 2, 7, r[1]);
  lada(P, T - 2, 0, 5, 5, r); lada(P, x1 - 13, 7, 6, 6, RF.betong); lada(P, x1 - 7, 7, 6, 6, RF.betong);
}, 'ute');
export const kranVagn = () => bild('kranvagn', 10, 6, (P) => { lada(P, 1, 1, 8, 3, RF.skiffer); P.px(2, 4, RF.stal[1]); P.px(7, 4, RF.stal[1]); });
export const krok = () => bild('krok', 8, 9, (P) => { lada(P, 1, 1, 6, 3, [GUL[0], GUL[1], GUL[2]]); P.rect(3, 4, 2, 1, RF.stal[1]); P.rect(4, 5, 2, 1, RF.stal[1]); P.rect(5, 6, 1, 1, RF.stal[2]); P.rect(3, 7, 2, 1, RF.stal[2]); P.px(2, 6, RF.stal[1]); });
export const kranLina = (g, sx, sy0, sy1) => { g.fillStyle = C(RF.skiffer[2]); g.fillRect(sx, sy0, 2, Math.max(0, sy1 - sy0)); };

// bygghissen: ett smalt torn vid husets sida med en korg
export const hissTorn = (h) => bild('hisstorn' + h, 10, h, (P) => { mast(P, 1, 1, h, 8, RF.stal, 6); lada(P, 1, 1, 8, 2, RF.orange); }, 'ute');
export const hissKorg = (last) => bild('hisskorg' + (last ? 1 : 0), 14, 13, (P) => {
  if(last){ planka(P, 3, 1, 8, 2); planka(P, 2, 3, 10, 2); }
  lada(P, 1, 5, 12, 7, RF.orange); P.rect(3, 7, 8, 3, 0x6a3c24); for(let x = 5; x < 11; x += 3) P.rect(x, 7, 1, 3, RF.orange[2]); P.rect(1, 5, 12, 1, GUL[1]);
});

// =====================================================================================
// betongbilen (röd med snurrande trumma), 40×23, vänd med dir 2 (vänster) eller 3 (höger)
// =====================================================================================
// maskinparken: maskinerna längs gatan (26 bildpunkter breda, fötterna på nederkanten) och drönaren över tomten
const GATM = G.GATA + 10;
export const MASKINPLATS = {
  truck: { x: 2, y: GATM }, gravare: { x: 29, y: GATM }, valt: { x: 56, y: GATM }, skap: { x: 83, y: GATM }, lastare: { x: 110, y: GATM }, lift: { x: 137, y: GATM }, dumper: { x: 164, y: GATM },
  husvagn: { x: 1, y: 291 }, elverk: { x: 46, y: 283 }, kompressor: { x: 108, y: 287 }, dronare: { x: 64, y: 58 },
};
const hjul = (P, x, y, r) => { klot(P, x, y, r, r, RF.skiffer); P.ellips(x, y, Math.max(0, r - 2), Math.max(0, r - 2), RF.stal[2]); P.px(x - (r > 2 ? 1 : 0), y - (r > 2 ? 1 : 0), RF.stal[0]); };
const ruta_ = (P, x, y, w, h) => { P.rect(x, y, w, h, RF.glas[1]); P.rect(x, y, w, 1, RF.glas[0]); P.rect(x, y + h - 1, w, 1, RF.glas[2]); P.px(x + 1, y + 1, 0xffffff); };
const MASK = {
  truck: [27, 23, (P) => {   // gaffeltruck med en pall tegel på gafflarna
    P.skugga(13, 21, 12, 1, .3); P.rect(7, 2, 10, 1, RF.skiffer[0]); P.rect(7, 3, 1, 8, RF.skiffer[1]); P.rect(15, 3, 1, 8, RF.skiffer[1]); P.rect(9, 9, 4, 4, RF.skiffer[2]); P.rect(9, 7, 1, 4, RF.skiffer[1]);
    lada(P, 2, 11, 15, 7, GUL); lada(P, 2, 9, 5, 5, GUL); P.rect(3, 15, 13, 1, GUL[3]); P.rect(3, 12, 3, 1, RF.skiffer[1]);
    P.rect(18, 2, 2, 17, RF.stal[1]); P.rect(18, 2, 1, 17, RF.stal[0]); P.rect(20, 18, 6, 1, RF.stal[2]); lada(P, 20, 16, 6, 2, TRA); MAT.tegel(P, 20, 11, 6, 5, RF.tegel); P.rect(20, 11, 6, 1, RF.tegel[0]);
    hjul(P, 5, 18, 2); hjul(P, 14, 18, 2); }],
  gravare: [27, 24, (P) => {   // minigrävare på band
    P.skugga(12, 22, 11, 1, .3); lada(P, 1, 17, 16, 5, RF.skiffer); for(let x = 3; x < 16; x += 3){ P.px(x, 18, RF.stal[1]); P.px(x, 20, RF.skiffer[3]); } P.rect(5, 15, 8, 2, RF.skiffer[2]);
    lada(P, 1, 10, 9, 6, RF.orange); P.rect(2, 12, 4, 1, RF.orange[3]); lada(P, 7, 5, 7, 11, RF.orange); ruta_(P, 8, 7, 5, 5);
    for(let i = 0; i < 2; i++){ P.linje(13, 13 + i, 19, 4 + i, RF.orange[i ? 2 : 0]); P.linje(19, 4 + i, 23, 12 + i, RF.orange[i ? 2 : 1]); } P.linje(14, 10, 18, 7, RF.stal[0]);
    P.rect(20, 14, 5, 4, RF.stal[1]); P.rect(20, 14, 5, 1, RF.stal[0]); P.px(20, 18, RF.stal[2]); P.px(22, 18, RF.stal[2]); P.px(24, 18, RF.stal[2]); }],
  valt: [27, 22, (P) => {   // vält med två trummor
    P.skugga(13, 20, 12, 1, .3); P.rect(6, 2, 11, 1, RF.gron[0]); P.rect(6, 3, 11, 1, RF.gron[2]); P.rect(7, 4, 1, 7, RF.skiffer[1]); P.rect(15, 4, 1, 7, RF.skiffer[1]); P.rect(10, 8, 4, 3, RF.skiffer[2]); P.rect(9, 6, 1, 4, RF.skiffer[2]);
    lada(P, 4, 10, 18, 6, RF.gron); P.rect(5, 14, 16, 1, RF.gron[3]); P.rect(18, 11, 3, 2, 0xfff2a8);
    for(const x of [5, 20]){ klot(P, x, 16, 4, 4, RF.stal); P.ellips(x, 16, 1, 1, RF.stal[3]); } }],
  skap: [27, 22, (P) => {   // servicebil med stege på taket
    P.skugga(13, 20, 12, 1, .3); P.rect(2, 2, 15, 1, TRA[0]); P.rect(2, 4, 15, 1, TRA[2]); for(let x = 3; x < 17; x += 3) P.rect(x, 3, 1, 1, TRA[1]);
    lada(P, 1, 5, 18, 12, RF.bla); lada(P, 18, 9, 7, 8, RF.bla); P.linje(18, 8, 22, 9, RF.bla[0]); ruta_(P, 19, 10, 4, 3); P.rect(1, 13, 24, 1, VIT[0]); P.rect(5, 7, 7, 4, VIT[0]); P.rect(6, 8, 2, 2, RF.orange[1]); P.rect(9, 9, 2, 1, RF.skiffer[1]); P.rect(15, 6, 1, 9, RF.bla[2]); P.px(24, 14, 0xfff2a8);
    hjul(P, 6, 17, 3); hjul(P, 19, 17, 3); }],
  lastare: [27, 23, (P) => {   // hjullastare med full skopa
    P.skugga(13, 21, 12, 1, .3); lada(P, 1, 9, 10, 7, GUL); P.rect(2, 11, 4, 1, GUL[3]); P.rect(2, 13, 4, 1, GUL[3]); lada(P, 8, 3, 8, 12, GUL); ruta_(P, 9, 5, 6, 5); P.rect(3, 6, 1, 3, RF.skiffer[1]);
    for(let i = 0; i < 2; i++) P.linje(14, 13 + i, 20, 15 + i, GUL[i + 1]); klot(P, 22, 13, 3, 2, SAND); P.rect(19, 14, 7, 4, RF.stal[1]); P.rect(19, 14, 7, 1, RF.stal[0]); P.rect(20, 18, 6, 1, RF.stal[2]);
    hjul(P, 5, 17, 3); hjul(P, 15, 17, 3); }],
  lift: [25, 29, (P) => {   // saxlift, halvt uppfälld
    P.skugga(12, 27, 10, 1, .3); P.ram(3, 2, 18, 7, GUL[1]); P.rect(3, 2, 18, 1, GUL[0]); P.rect(9, 3, 1, 6, GUL[2]); P.rect(15, 3, 1, 6, GUL[2]); lada(P, 2, 8, 20, 3, RF.stal);
    for(let k = 0; k < 2; k++){ const y = 11 + k * 5; for(let i = 0; i < 2; i++){ P.linje(4 + i, y, 18 + i, y + 5, ROD[i + 1]); P.linje(18 + i, y, 4 + i, y + 5, ROD[i + 1]); } P.px(11, y + 2, RF.stal[0]); P.px(12, y + 2, RF.stal[0]); }
    lada(P, 2, 21, 20, 4, ROD); hazard(P, 3, 23, 18, 1); hjul(P, 5, 25, 2); hjul(P, 18, 25, 2); }],
  dumper: [27, 23, (P) => {   // dumper med ett lass sten
    P.skugga(13, 21, 12, 1, .3); for(const [x, y, r] of [[5, 7, 2], [9, 5, 3], [14, 7, 2]]) klot(P, x, y, r, r, STEN);
    for(let j = 0; j < 8; j++) P.rect(1 + (j >> 1), 8 + j, 17 - (j >> 1), 1, j === 0 ? RF.orange[0] : j > 5 ? RF.orange[2] : RF.orange[1]); for(let x = 5; x < 17; x += 4) P.rect(x, 9, 1, 6, RF.orange[2]);
    lada(P, 18, 5, 7, 12, RF.orange); ruta_(P, 20, 7, 4, 4); P.rect(4, 16, 20, 1, RF.skiffer[2]); P.px(24, 14, 0xfff2a8); hjul(P, 6, 17, 3); hjul(P, 20, 17, 3); }],
  husvagn: [27, 22, (P) => {   // manskapsvagn på hjul
    P.skugga(13, 20, 11, 1, .3); P.rect(2, 2, 22, 2, VIT[0]); P.rect(2, 4, 22, 1, VIT[2]); MAT.panel(P, 2, 5, 22, 11, RF.falu); P.rect(2, 5, 1, 11, RF.falu[0]); P.rect(2, 15, 22, 1, RF.falu[2]);
    fonster(P, 5, 7, 6, 5, { glas: 1, ljus: 1 }); P.rect(15, 6, 6, 10, VIT[0]); P.rect(16, 7, 4, 9, RF.gron[2]); P.px(19, 11, GUL[1]); P.rect(0, 16, 3, 1, RF.skiffer[1]); hjul(P, 8, 17, 2); }],
  elverk: [19, 14, (P) => {   // elverk med kabel
    P.skugga(8, 12, 7, 1, .3); lada(P, 1, 3, 15, 8, RF.gron); P.rect(3, 5, 5, 4, RF.skiffer[2]); for(let y = 5; y < 9; y += 2) P.rect(3, y, 5, 1, RF.skiffer[0]); P.rect(10, 5, 4, 3, GUL[1]); P.px(11, 5, RF.skiffer[3]); P.px(12, 6, RF.skiffer[3]); P.px(11, 7, RF.skiffer[3]); P.rect(13, 1, 2, 2, RF.stal[2]); P.rect(2, 11, 3, 1, RF.skiffer[1]); P.rect(12, 11, 3, 1, RF.skiffer[1]); P.linje(16, 9, 17, 11, RF.orange[1]); }],
  kompressor: [21, 16, (P) => {   // kompressor med slang
    P.skugga(10, 14, 8, 1, .3); klot(P, 9, 8, 7, 4, RF.bla); P.rect(4, 5, 9, 1, RF.bla[0]); lada(P, 5, 1, 7, 4, RF.stal); P.px(14, 3, RF.stal[0]); P.ellips(14, 4, 1, 1, VIT[0]); P.linje(15, 9, 18, 12, RF.orange[2]); hjul(P, 5, 12, 2); P.rect(13, 11, 1, 3, RF.skiffer[1]); }],
  dronare: [21, 12, (P, fi) => {   // kameradrönare, propellrarna snurrar
    const v = fi & 1; P.linje(3, 4, 9, 6, RF.stal[2]); P.linje(17, 4, 11, 6, RF.stal[2]); lada(P, 6, 4, 9, 4, VIT); P.rect(8, 5, 5, 1, RF.orange[1]); P.rect(9, 8, 3, 2, RF.skiffer[1]); P.px(10, 9, RF.glas[0]); P.rect(2, 4, 2, 2, RF.skiffer[1]); P.rect(17, 4, 2, 2, RF.skiffer[1]);
    for(const x of [3, 17]) P.rect(x - (v ? 2 : 1), 2, v ? 5 : 3, 1, v ? RF.stal[0] : RF.stal[2]); }],
};
export const maskin = (id, fi = 0) => { const [w, h, fn] = MASK[id], f = id === 'dronare' ? fi & 1 : 0; return bild(`mask_${id}_${f}`, w, h, (P) => fn(P, f)); };
export const betongbil = (dir, fi) => bild(`bbil${dir}_${fi & 7}`, 40, 24, (P) => {
  const Q = A.Pix(40, 24);
  P.skugga(20, 21, 18, 1, .3);
  Q.rect(3, 15, 34, 3, RF.skiffer[1]); Q.rect(3, 15, 34, 1, RF.skiffer[0]); Q.rect(3, 13, 2, 3, RF.stal[2]);
  // trumman, bred bak och smal fram, med ränder som snurrar
  for(let i = 0; i < 23; i++){ const a = 3 + i, half = i < 5 ? 3 + i * .7 : i < 15 ? 6.4 : 6.4 - (i - 14) * .42, cy = 8; for(let j = -Math.round(half); j <= half; j++){ const k = j / half, rand = ((i + Math.round(j * 1.1) + (fi & 7) * 1.25) % 10 + 10) % 10 < 3; Q.px(a, cy + j, rand ? (k < -.3 ? 0xffffff : k > .5 ? VIT[2] : VIT[0]) : k < -.45 ? RF.orange[0] : k > .82 ? RF.orange[3] : k > .4 ? RF.orange[2] : RF.orange[1]); } }
  Q.rect(1, 5, 4, 2, RF.stal[1]); Q.rect(1, 7, 2, 5, RF.stal[2]);
  // hytten
  lada(Q, 27, 5, 11, 12, [0xffa08a, ROD[1], ROD[2]]); Q.rect(29, 7, 8, 5, RF.glas[1]); Q.rect(29, 7, 8, 1, RF.glas[0]); Q.rect(29, 10, 8, 2, RF.glas[2]); Q.rect(32, 7, 1, 5, ROD[2]); Q.linje(34, 10, 36, 8, 0xffffff); Q.rect(37, 13, 1, 2, GUL[0]); Q.rect(27, 15, 11, 2, ROD[3]); Q.rect(30, 3, 4, 2, GUL[1]); Q.rect(30, 3, 4, 1, GUL[0]);
  for(const x of [8, 16, 31]){ klot(Q, x, 18, 3, 3, RF.skiffer); Q.ellips(x, 18, 1, 1, RF.stal[1]); }
  for(let y = 0; y < 24; y++) for(let x = 0; x < 40; x++){ const c = Q.get(x, y); if(c >= 0) P.px(dir === 2 ? 39 - x : x, y, c); }
});

// =====================================================================================
// huset i byggsteg. tillstand: { grund, vagg[] per våning, tak, el, fonster, farg } (antal klara delar)
// =====================================================================================
const KROPP = { tra: [TRA[0], TRA[1], TRA[2], TRA[3]], rod: [0xe07060, 0xc64a3e, 0x9c3632, 0x702628], gul: [0xfff2ba, 0xfadc84, 0xe0b85a, 0xb08a3a], tegel: RF.tegel,
  vit: [0xffffff, 0xf8f1e2, 0xdcd2be, 0xb0a48e], bla: [0xb4d6f2, 0x7cacdc, 0x5484bc, 0x3a5e92], glas: [0xc4dcec, 0x8cb0cc, 0x6488a8, 0x446484] };
export const kroppFarg = (id) => css((KROPP[id] || KROPP.tra)[1]);
const TAKF = { rod: [0xf08a72, 0xd45a48, 0xa83e38, 0x7a2c2c], gra: [0x8c9cac, 0x687888, 0x4c5a6a, 0x364250], platt: RF.betong, spira: RF.stal };
const RATRA = [0xf6dca8, 0xe6c48c, 0xc8a068, 0x9c7848];
const FASAD = { stuga: 'panel', villa: 'fjall', radhus: 'tegel', skola: 'tegel', block: 'puts', sjukhus: 'puts', kontor: 'skiva', skyskrapa: 'skiva' };
export function husHojd(b){ return b.typ === 'bro' ? 34 : b.van * VAN_H + (b.typ === 'stuga' || b.typ === 'villa' || b.typ === 'radhus' ? 14 : b.tak === 'spira' ? 16 : 4) + 4; }
export function hus(b, s, fi = 0){
  const nyckel = `hus_${b.id}_${s.fargVal || ''}_${s.grund}_${s.vagg.join('.')}_${s.tak}_${s.el}_${s.fonster}_${s.farg}_${s.klar ? 1 : 0}${b.typ === 'bro' ? '_' + (fi & 1) : ''}`;
  const W = b.w + 24, Hh = husHojd(b) + 14;
  return bild(nyckel, W, Hh, (P) => (b.typ === 'bro' ? bro : husKropp)(P, b, s, W, Hh, fi), b.typ === 'bro' ? 'ute' : true);
}
function port(P, x, y, h, f, ram){ P.rect(x, y, 8, h, ram); P.rect(x + 1, y + 1, 6, h - 1, f[1]); P.rect(x + 1, y + 1, 1, h - 1, f[0]); P.rect(x + 6, y + 1, 1, h - 1, f[2]); P.rect(x + 2, y + 2, 4, 3, RF.varm[1]); P.rect(x + 2, y + 2, 4, 1, RF.varm[0]); P.px(x + 5, y + 7, GUL[1]); }
function entre(P, cx, y, h, r, malad){ if(!malad){ P.rect(cx - 7, y, 14, h, 0x4a342c); P.rect(cx - 7, y, 14, 1, RF.natt); return; }
  P.rect(cx - 7, y, 14, h, RF.stal[3]); for(const x of [cx - 6, cx + 1]){ P.rect(x, y + 1, 5, h - 1, RF.varm[1]); P.rect(x, y + 1, 5, 2, RF.varm[0]); P.rect(x, y + h - 3, 5, 3, RF.varm[2]); } P.rect(cx - 1, y + 5, 1, 3, RF.stal[0]); P.rect(cx + 1, y + 5, 1, 3, RF.stal[0]);
  P.rect(cx - 10, y - 2, 20, 1, r[0]); P.rect(cx - 10, y - 1, 20, 2, r[1]); P.rect(cx - 10, y + 1, 20, 1, r[2]); }
function husKropp(P, b, s, W, Hh, fi){
  const x0 = 12, w = b.w, x1 = x0 + w, bas = Hh - 3, tra = b.typ === 'stuga' || b.typ === 'villa', smahus = tra || b.typ === 'radhus', hogt = b.typ === 'kontor' || b.typ === 'skyskrapa';
  const kr = KROPP[s.fargVal || b.kropp] || KROPP.tra, allaVagg = s.vagg.every((v) => v >= b.vpv), klar = s.klar, mitt = x0 + (w >> 1), top = bas - 2 - b.van * VAN_H;
  const fargVan = b.farg ? Math.floor(s.farg / b.farg * b.van + 0.001) : (allaVagg && s.tak ? b.van : 0), segW = w / b.vpv;
  // grunden: gjuten platta, natursten när huset är klart
  const gw = b.grund ? Math.round(w * s.grund / b.grund) : w;
  if(s.grund > 0){ P.rect(x0 - 1, bas - 2, gw + 2, 4, RF.betong[1]); P.rect(x0 - 1, bas - 2, gw + 2, 1, RF.betong[0]); P.rect(x0 - 1, bas + 1, gw + 2, 1, RF.betong[3]); for(let x = x0 + 6; x < x0 + gw; x += 8) P.rect(x, bas - 1, 1, 2, RF.betong[2]); }
  // våningarna, vägg för vägg
  for(let v = 0; v < b.van; v++){
    const n = s.vagg[v] || 0; if(!n) continue;
    const y = bas - 2 - (v + 1) * VAN_H, malad = v < fargVan, r = malad ? kr : tra ? RATRA : RF.betong, mat = malad ? FASAD[b.typ] : tra ? 'panel' : 'betong', slut = Math.round(x0 + n * segW);
    for(let k = 0; k < n; k++){ const sx = Math.round(x0 + k * segW), ex = Math.round(x0 + (k + 1) * segW); MAT[mat](P, sx, y, ex - sx, VAN_H, r, x0); if(!malad && k) P.rect(sx, y + 1, 1, VAN_H - 2, r[2]); }
    // hörn och band
    if(malad && smahus){ P.rect(x0, y, 2, VAN_H, VIT[0]); if(n >= b.vpv) P.rect(x1 - 2, y, 2, VAN_H, VIT[2]); if(v) { P.rect(x0, y + VAN_H - 1, slut - x0, 1, VIT[0]); P.rect(x0, y + VAN_H, slut - x0, 1, r[2]); } }
    else { P.rect(x0, y, 1, VAN_H, r[0]); if(n >= b.vpv) P.rect(x1 - 2, y, 2, VAN_H, r[2]); if(malad && !hogt){ P.rect(x0, y + VAN_H - 1, slut - x0, 1, b.typ === 'skola' ? VIT[1] : r[2]); if(b.typ === 'sjukhus') P.rect(x0, y, slut - x0, 1, v === b.van - 1 ? 0x86cbd8 : r[0]); } }
    for(let k = 0; k < n; k++){
      const sx = Math.round(x0 + k * segW), sw = Math.round(x0 + (k + 1) * segW) - sx;
      const glas = b.fonster ? s.fonster / b.fonster > (v + 0.5) / b.van - 0.001 : malad || allaVagg && s.tak, el = b.el && s.el / b.el > (v + 0.5) / b.van - 0.001, lj = (i) => el && H(k * 3 + i, v, 77) < .5;
      const karm = malad ? {} : { karm: r[0], karmS: r[2], bradaF: r[2] };
      if(hogt){ if(v === 0 && k === 1) continue;   // fönsterband i kontor och skyskrapa
        const fw = sw - 4, fx = sx + 2; P.rect(fx, y + 2, fw, 9, malad ? RF.stal[3] : r[2]); const nr = Math.round(fw / 6), cw = fw / nr;
        for(let i = 0; i < nr; i++){ const a = Math.round(fx + i * cw) + (i ? 1 : 0), e = Math.round(fx + (i + 1) * cw), W2 = e - a; if(!glas){ P.rect(a, y + 3, W2, 7, 0x4a342c); P.rect(a, y + 3, W2, 1, RF.natt); continue; } const g2 = lj(i) ? RF.varm : RF.glas; P.rect(a, y + 3, W2, 7, g2[1]); P.rect(a, y + 3, W2, 1, g2[0]); P.rect(a, y + 8, W2, 2, g2[2]); if(!lj(i)) P.linje(a + 1, y + 7, a + Math.min(3, W2 - 1), y + 5, 0xf4fdff); }
        P.rect(fx - 1, y + 11, fw + 2, 1, malad ? r[0] : r[2]); continue; }
      const dorr = v === 0 && !(!smahus && k !== 1) && (b.typ === 'radhus' || k === (b.vpv >> 1)); let plats = [];
      if(dorr && !smahus) continue;
      if(dorr){ if(sw >= 22){ plats = [sx + sw - 10]; } const dx = sw >= 22 ? sx + 4 : sx + ((sw - 8) >> 1); if(malad) port(P, dx, y + 2, 12, b.typ === 'radhus' ? [RF.bla, RF.gron, ROD][k] : b.id === 'stuga' ? RF.gron : [TRA[0], TRA[2], TRA[3]], VIT[0]); else { P.rect(dx, y + 2, 8, 12, r[0]); P.rect(dx + 1, y + 3, 6, 11, 0x4a342c); P.rect(dx + 1, y + 3, 6, 1, RF.natt); } P.rect(dx - 1, bas - 2, 10, 2, STEN[1]); P.rect(dx - 1, bas - 2, 10, 1, STEN[0]); }
      else { const m = Math.max(1, Math.floor((sw - 2) / 10)), lu = (sw - m * 7) / (m + 1); for(let i = 0; i < m; i++) plats.push(Math.round(sx + lu + i * (7 + lu))); }
      plats.forEach((fx, i) => { const lada2 = malad && smahus && v === 0; fonster(P, fx, y + 3, 7, 8, { glas, ljus: lj(i), sprojs: smahus || b.typ === 'skola', gardin: malad && (i + k + v) % 3 === 0 && !smahus, ...karm });
        if(lada2 && glas){ P.rect(fx, y + 11, 7, 1, GRAS[1]); P.px(fx + 1, y + 11, ROD[0]); P.px(fx + 4, y + 11, GUL[1]); P.rect(fx - 1, y + 12, 9, 1, TRA[2]); }
        // balkonger på flerfamiljshuset
        if(b.typ === 'block' && malad && v > 0 && i === (k & 1)){ P.rect(fx - 2, y + 8, 11, 5, RF.stal[1]); for(let q = 0; q < 11; q += 2) P.rect(fx - 2 + q, y + 9, 1, 3, RF.stal[2]); P.rect(fx - 2, y + 8, 11, 1, VIT[0]); P.rect(fx - 2, y + 12, 11, 1, RF.stal[3]); P.px(fx, y + 7, GRAS[1]); P.px(fx + 1, y + 7, ROD[1]); P.px(fx + 6, y + 7, GRAS[0]); } });
    }
    if(v === 0 && !smahus && n > 1) entre(P, mitt, y + 3, 11, b.typ === 'sjukhus' ? ROD : b.typ === 'skola' ? RF.gron : b.typ === 'block' ? RF.orange : RF.bla, malad);
    if(b.typ === 'radhus' && malad) for(let k = 1; k < n; k++){ const sx = Math.round(x0 + k * segW); P.rect(sx - 1, y, 1, VAN_H, VIT[1]); P.rect(sx, y, 1, VAN_H, r[3]); }
    if(b.typ === 'skyskrapa' && malad){ for(let k = 0; k <= b.vpv; k++){ const sx = Math.min(x1 - 2, Math.round(x0 + k * segW) - (k ? 1 : 0)); P.rect(sx, y, 1, VAN_H, RF.stal[0]); P.rect(sx + 1, y, 1, VAN_H, RF.stal[2]); } }
  }
  // taket
  if(s.tak && allaVagg){
    const t = TAKF[b.tak] || TAKF.rod;
    if(smahus){
      const th = 13, utst = 4, in_ = b.typ === 'radhus' ? .3 : .85;
      if(b.typ !== 'radhus'){ const sx = x1 - 13; MAT.tegel(P, sx, top - 17, 6, 10, RF.tegel); P.rect(sx - 1, top - 18, 8, 2, STEN[1]); P.rect(sx - 1, top - 18, 8, 1, STEN[0]); }
      pannor(P, top - th, th, t, (j) => [x0 - utst + (th - 1 - j) * in_, x1 + utst - (th - 1 - j) * in_]); const rx = x0 - utst + th * in_; P.rect(rx, top - th - 1, x1 + utst - th * in_ - rx, 1, t[0]);
      P.rect(x0 - utst - 1, top, w + utst * 2 + 2, 1, VIT[0]); P.rect(x0 - utst - 1, top + 1, w + utst * 2 + 2, 1, VIT[2]);
      // gavlar: en mitt på villan, en per radhus
      const gavel = (cx, hw, r) => { for(let j = 0; j <= hw; j++){ P.rect(cx - j, top - hw - 1 + j, j * 2 + 1, 1, r[1]); P.px(cx - j - 1, top - hw - 1 + j, t[0]); P.px(cx - j - 2, top - hw - 1 + j, t[1]); P.px(cx + j + 1, top - hw - 1 + j, t[2]); P.px(cx + j + 2, top - hw - 1 + j, t[3]); if(j) P.px(cx - j, top - hw - 1 + j, VIT[0]); if(j) P.px(cx + j, top - hw - 1 + j, VIT[1]); } P.rect(cx - 1, top - hw - 3, 3, 1, t[0]); P.rect(cx - hw, top, hw * 2 + 1, 2, VIT[0]); fonster(P, cx - 2, top - 6, 5, 5, { glas: 1, ljus: s.el > 0, brada: false }); };
      if(b.typ === 'villa') gavel(mitt, 10, fargVan >= b.van ? kr : RATRA); if(b.typ === 'radhus') for(let k = 0; k < 3; k++) gavel(Math.round(x0 + (k + .5) * segW), 8, fargVan >= b.van ? kr : RF.betong);
      if(b.id === 'stuga'){ const dx = x0 + 9; P.rect(dx, top - 9, 9, 8, VIT[1]); P.rect(dx, top - 9, 1, 8, VIT[0]); fonster(P, dx + 1, top - 8, 7, 6, { glas: 1, sprojs: 1, brada: false }); P.rect(dx - 1, top - 11, 11, 2, t[1]); P.rect(dx - 1, top - 11, 11, 1, t[0]); }
    } else {
      P.rect(x0 - 2, top - 4, w + 4, 4, malad(fargVan, b) ? VIT[1] : t[1]); P.rect(x0 - 2, top - 4, w + 4, 1, VIT[0]); P.rect(x0 - 2, top - 1, w + 4, 1, VIT[2]); P.rect(x0, top, w, 1, A.mix(kr[2], RF.natt, .3));
      if(b.typ === 'skola'){ const y = top - 20; MAT.tegel(P, mitt - 7, y + 7, 14, 10, kr); P.rect(mitt - 7, y + 7, 1, 10, VIT[0]); P.rect(mitt + 6, y + 7, 1, 10, VIT[2]); P.ellips(mitt - 1, y + 11, 4, 4, VIT[0]); P.rect(mitt - 1, y + 8, 1, 4, RF.natt); P.rect(mitt - 1, y + 11, 3, 1, RF.natt); for(let j = 0; j < 7; j++){ const q = 2 + j; P.rect(mitt - q, y + j, q * 2, 1, TAKF.gra[1]); P.rect(mitt - q, y + j, q, 1, TAKF.gra[0]); } P.rect(mitt - 9, y + 6, 18, 1, VIT[0]); for(const x of [x0 + 6, x1 - 16]){ lada(P, x, top - 7, 10, 3, RF.stal); } }
      if(b.typ === 'sjukhus'){ lada(P, mitt - 9, top - 17, 18, 13, [0xffffff, 0xfbf4e8, 0xd8ccb8]); P.rect(mitt - 2, top - 15, 4, 9, ROD[1]); P.rect(mitt - 5, top - 12, 10, 3, ROD[1]); P.rect(mitt - 2, top - 15, 4, 1, ROD[0]); lada(P, x0 + 4, top - 8, 9, 4, RF.stal); P.rect(x1 - 17, top - 6, 14, 2, RF.stal[2]); P.rect(x1 - 17, top - 6, 14, 1, 0x86cbd8); P.rect(x1 - 4, top - 12, 1, 7, RF.stal[3]); P.rect(x1 - 8, top - 12, 4, 2, RF.orange[1]); }
      if(b.typ === 'kontor'){ lada(P, x0 + 5, top - 10, 13, 6, RF.stal); for(let i = 0; i < 4; i++) P.rect(x0 + 7 + i * 3, top - 8, 1, 3, RF.stal[3]); lada(P, x0 + 22, top - 8, 9, 4, RF.betong); P.rect(x1 - 11, top - 15, 1, 11, RF.stal[2]); P.rect(x1 - 13, top - 12, 5, 1, RF.stal[1]); P.rect(x1 - 12, top - 9, 3, 1, RF.stal[1]); P.px(x1 - 11, top - 16, ROD[1]); }
      if(b.typ === 'block'){ lada(P, x0 + 5, top - 11, 13, 7, [kr[0], kr[1], kr[2]]); P.rect(x0 + 4, top - 12, 15, 1, VIT[0]); P.rect(x0 + 9, top - 9, 4, 5, TRA[2]); for(const x of [x1 - 22, x1 - 13]){ lada(P, x, top - 6, 7, 2, TRA); lov(P, x + 3, top - 8, 3, 2, GRAS, x); } }
      if(b.tak === 'spira'){ let y = top - 4; for(const [hw, hh] of [[17, 3], [11, 3], [6, 3]]){ y -= hh; P.rect(mitt - hw, y, hw * 2, hh, kr[1]); P.rect(mitt - hw, y, hw, 1, 0xffffff); P.rect(mitt - hw, y, 1, hh, kr[0]); P.rect(mitt + hw - 2, y, 2, hh, kr[2]); P.rect(mitt - hw, y, hw * 2, 1, RF.stal[0]); for(let x = mitt - hw + 3; x < mitt + hw - 3; x += 4) P.rect(x, y + 2, 2, hh - 2, RF.varm[1]); } P.rect(mitt - 1, y - 4, 2, 4, RF.stal[1]); P.rect(mitt, y - 4, 1, 4, RF.stal[3]); P.rect(mitt - 1, y - 5, 2, 1, ROD[1]); }
    }
  }
  // ställning medan det byggs, trädgård när det är klart
  if(!klar){
    const vMax = s.vagg.reduce((a, v, i) => v > 0 ? i + 1 : a, 0);
    if(vMax > 0){ const t = bas - 2 - vMax * VAN_H - 3;
      for(const sx of [x0 - 9, x1 + 4]){ for(let y = bas - 2 - VAN_H; y > t; y -= VAN_H){ P.linje(sx + 1, y + VAN_H - 1, sx + 4, y + 2, STEN[2]); } P.rect(sx, t, 1, bas + 2 - t, STEN[1]); P.rect(sx + 4, t, 1, bas + 2 - t, STEN[2]); for(let v = 1; v <= vMax; v++){ const y = bas - 2 - v * VAN_H; P.rect(sx - 1, y, 7, 2, TRA[1]); P.rect(sx - 1, y, 7, 1, TRA[0]); P.rect(sx, y - 5, 5, 1, RF.orange[1]); } } }
  } else {
    const bus = (x, rx, s2, blom) => { lov(P, x, bas - 2, rx, 3, [GRAS[0], GRAS[1], GRAS[3], GRAS[4]], s2); if(blom >= 0){ P.px(x - 2, bas - 3, blom); P.px(x + 1, bas - 4, blom); P.px(x + 2, bas - 1, blom); } };
    bus(x0 - 4, 4, 3, ROD[0]); bus(x1 + 4, 4, 5, GUL[1]); if(b.w > 46){ bus(x0 + 4, 3, 7, VIT[0]); bus(x1 - 5, 3, 9, 0xf49ab0); }
  }
}
const malad = (n, b) => n >= b.van;
function bro(P, b, s, W, Hh, fi){
  const x0 = 12, w = b.w, bas = Hh - 3, ok = b.farg ? s.farg >= b.farg : true, r = ok ? [0xf08070, 0xd4503e, 0xa03832, 0x702628] : RF.betong, delW = w / b.vpv, yv = bas - 26;
  // kanalen med vågor och stenkant
  P.rect(x0 - 8, bas - 9, w + 16, 10, VATTEN[2]); P.rect(x0 - 8, bas - 9, w + 16, 1, VATTEN[0]); P.rect(x0 - 8, bas - 1, w + 16, 2, VATTEN[3]);
  for(let i = 0; i < 26; i++){ const x = x0 - 6 + (H(i, 1, 61) * (w + 6) | 0) + (fi & 1), y = bas - 7 + (H(i, 2, 61) * 6 | 0); P.rect(x, y, 4, 1, i & 1 ? VATTEN[1] : VATTEN[3]); if(i % 5 === 0) P.px(x + 1, y, 0xffffff); }
  for(const [x, d] of [[x0 - 10, 0], [x0 + w + 3, 1]]){ lada(P, x, bas - 13, 7, 14, STEN); P.rect(x, bas - 9, 7, 1, STEN[2]); P.rect(x, bas - 5, 7, 1, STEN[2]); P.px(x + 3, bas - 11, STEN[3]); P.rect(x, bas - 14, 7, 1, GRAS[1]); P.rect(x + 1, bas - 15, 5, 1, GRAS[0]); }
  for(let i = 0; i < s.grund; i++){ const px = Math.round(x0 + (i + 0.5) * w / b.grund) - 4; for(let y = yv + 5; y < bas - 2; y++){ P.rect(px, y, 8, 1, STEN[1]); P.rect(px, y, 2, 1, STEN[0]); P.rect(px + 6, y, 2, 1, STEN[2]); if((y - yv) % 4 === 0) P.rect(px, y, 8, 1, STEN[2]); } P.rect(px - 2, yv + 5, 12, 2, STEN[0]); P.rect(px - 2, bas - 6, 12, 5, STEN[1]); P.rect(px - 2, bas - 6, 12, 1, STEN[0]); P.rect(px - 2, bas - 2, 12, 1, STEN[3]); }
  const n = s.vagg[0] || 0;
  for(let k = 0; k < n; k++){ const a = Math.round(x0 + k * delW), e = Math.round(x0 + (k + 1) * delW); P.rect(a, yv, e - a, 5, r[1]); P.rect(a, yv, e - a, 1, r[0]); P.rect(a, yv + 4, e - a, 1, r[3]); for(let x = a + 2; x < e - 1; x += 4) P.px(x, yv + 2, r[2]); P.rect(a, yv, 1, 5, r[2]); }
  if(s.tak && n >= b.vpv){ // bågen med hängstag
    for(let x = 0; x < w; x++){ const q = (x - w / 2) / (w / 2), y = Math.round(yv - 1 - (1 - q * q) * 18); if(x % 7 === 3) P.rect(x0 + x, y, 1, yv - y, r[2]); P.rect(x0 + x, y - 1, 1, 1, r[0]); P.rect(x0 + x, y, 1, 2, r[1]); P.rect(x0 + x, y + 2, 1, 1, r[3]); }
    P.rect(x0, yv - 4, w, 1, r[1]); }
  if(b.el) for(let i = 0; i < s.el * 3; i++){ const lx = Math.round(x0 + 8 + i * (w - 16) / (b.el * 3 - 1)); P.rect(lx, yv - 9, 1, 9, RF.skiffer[1]); P.rect(lx - 1, yv - 11, 3, 2, GUL[(fi & 1) ? 0 : 1]); P.px(lx, yv - 12, RF.skiffer[1]); }
}

// =====================================================================================
// effekter: damm när en del sätts på plats, gnistor, konfetti, nyckeln
// =====================================================================================
export const damm = (i) => bild('damm' + i, 14, 10, (P) => { const r = 1 + i; const b = (x, y, q) => { P.ellips(x, y + 1, q, q, 0xd8c09a, .8); P.ellips(x, y, q, q, 0xf0e2c8, .9); P.px(x - 1, y - 1, VIT[0]); }; b(6 - r, 6, Math.min(3, r)); b(7 + r, 6, Math.min(2, r)); b(7, 4, Math.min(3, r + 1)); }, false);
export const gnista = (i) => bild('gn' + (i & 3), 7, 7, (P) => { const c = [GUL[0], VIT[0], GUL[1], RF.orange[0]][i & 3], l = i & 1 ? 2 : 3; P.rect(3 - l, 3, l * 2 + 1, 1, c); P.rect(3, 3 - l, 1, l * 2 + 1, c); P.rect(2, 2, 3, 3, c); P.px(3, 3, 0xffffff); }, false);
export const konfetti = (i) => bild('konf' + (i % 12), 5, 4, (P) => { const r = [ROD, GUL, RF.bla, RF.gron, RF.lila, RF.orange][i % 6]; if(i % 12 < 6){ P.rect(0, 0, 4, 2, r[1]); P.rect(0, 0, 4, 1, r[0]); } else { P.rect(0, 0, 2, 2, r[1]); P.rect(1, 1, 2, 2, r[2]); P.px(0, 0, r[0]); } }, false);
export const nyckel = () => bild('nyckel', 13, 9, (P) => { P.ellips(4, 4, 3, 3, GUL[1]); P.px(3, 2, GUL[0]); P.px(2, 3, GUL[0]); P.rect(3, 4, 2, 1, GUL[3]); P.rect(7, 4, 5, 1, GUL[1]); P.rect(7, 5, 5, 1, GUL[2]); P.px(9, 6, GUL[2]); P.px(11, 6, GUL[2]); });

// erbjudandets bild: en liten scen med himmel, stad och mark och det man köper mitt i, i samma pixelstorlek som allt annat
export const scen = (w, h, namn) => bild(`scen${w}x${h}${namn}`, w, h, (P) => {
  P.rect(1, 1, w - 2, h - 2, 0x9fd3f4); for(let x = 1; x < w - 1; x++){ const k = Math.round(Math.abs(Math.sin(x / 9)) * 5); P.rect(x, h - 26 - k, 1, 20, 0xbce2f6); }
  for(let i = 0; i < w / 11; i++){ const x = 2 + i * 11, hh = 7 + (H(i, 3, 9) * 14 | 0), r = FJARR[i % 4]; for(let y = h - 10 - hh; y < h - 9; y++) for(let q = 0; q < 8; q++) if(x + q < w - 1) P.px(x + q, y, q === 0 ? r[0] : q > 5 ? r[2] : (q % 2 && (y - h) % 3) ? 0xf0f8fa : r[1]); }
  P.rect(1, h - 10, w - 2, 9, GRAS[1]); P.rect(1, h - 10, w - 2, 1, GRAS[0]); P.rect(1, h - 7, w - 2, 6, RF.grus[1]); P.rect(1, h - 7, w - 2, 1, RF.grus[0]); for(let i = 0; i < 14; i++) P.rect(3 + (H(i, 5, 9) * (w - 8) | 0), h - 5 + (i % 3), 2, 1, RF.grus[i & 1 ? 2 : 0]);
  const m = w >> 1, lagg = (b, x, y) => { const d = b.getContext('2d').getImageData(0, 0, b.width, b.height).data; for(let j = 0; j < b.height; j++) for(let i = 0; i < b.width; i++){ const o = (j * b.width + i) * 4; if(d[o + 3]) P.px(x + i, y + j, (d[o] << 16) | (d[o + 1] << 8) | d[o + 2], d[o + 3] / 255); } };
  if(namn === 'guldkran') lagg(station('kran', 1, 2, true), m - 28, h - 45);
  else if(namn === 'platschef'){ lagg(kassa(6, 1), m - 34, h - 35); lagg(ikon('platschef'), m + 18, h - 24); }
  else if(namn === 'krona'){ lagg(station('kran', 1, 2, true), m - 52, h - 45); lagg(kassa(6, 1), m + 4, h - 35); lagg(ikon('krona'), m - 6, 3); }
  else { P.ellips(m, h - 24, 17, 17, 0xfff2b0); P.ellips(m, h - 24, 13, 13, 0xfffbe0); lagg(ikon(namn), m - 8, h - 31); }
  P.ram(1, 1, w - 2, h - 2, TRA[2]); P.rect(1, 1, w - 2, 1, TRA[0]);
});
