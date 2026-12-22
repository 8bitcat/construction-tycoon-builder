// Arbetslaget, kunderna och farbror Tore, ritade i kod med kit.js. Småfigurerna är 11×16 bildpunkter
// (hjälm, ansikte, orange väst, blå byxor, kängor) med fyra riktningar: 0 mot oss, 1 bort, 2 vänster, 3 höger.
// Poserna: 'sta' (andas), 'gar' (fyra steg), 'bar' (armarna uppe med en sak), 'jobb' (hammaren upp och ner), 'jubel', 'kors' (väntar).
import { HJALMFARG, RF } from './rita.js';
const A = window.ARK, PAL = A.PAL, VIT = PAL.vitt, GUL = PAL.gul, ROD = PAL.rod, TRA = PAL.tra, STEN = PAL.sten;
const CACHE = new Map();
function bild(k, w, h, fn){ let c = CACHE.get(k); if(c) return c; const P = A.Pix(w, h); fn(P); P.kontur(); c = P.canvas(); CACHE.set(k, c); return c; }

const BYXOR = [0x5a7cb0, 0x456496, 0x324a74];
const KANGA = [0x6a4a34, 0x4a3224];
// en figur: o = { hud: 0–4, hjalm: 'gul'…, vast: ramp, har: hårfärg (kunder), skjorta: ramp }
function figur(P, o, dir, pose, f){
  const hud = PAL.hud[o.hud % 5], bak = dir === 1, sida = dir >= 2, spegel = dir === 3;
  const X = (x) => spegel ? 10 - x : x;
  const R = (x, y, w, h, c) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) P.px(X(x + i), y + j, c); };
  const bob = pose === 'sta' ? ((f >> 1) & 1) : pose === 'gar' ? (f & 1) : 0, hopp = pose === 'jubel' ? ((f & 2) ? 2 : 0) : 0;
  const y0 = 1 - bob * 0 - hopp + (pose === 'gar' && (f & 1) ? 1 : 0);
  // ben
  const steg = pose === 'gar' ? [0, 1, 0, -1][f & 3] : 0;
  if(sida){ R(4 + steg, y0 + 11, 2, 3, BYXOR[1]); R(5 - steg, y0 + 11, 2, 3, BYXOR[0]); R(4 + steg, y0 + 14, 3, 1, KANGA[0]); R(5 - steg, y0 + 14, 3, 1, KANGA[1]); }
  else { const a = steg > 0 ? 1 : 0, b = steg < 0 ? 1 : 0; R(3, y0 + 11, 2, 3 - a, BYXOR[1]); R(6, y0 + 11, 2, 3 - b, BYXOR[0]); R(3, y0 + 14 - a, 2, 1, KANGA[0]); R(6, y0 + 14 - b, 2, 1, KANGA[0]); }
  // kropp: väst eller skjorta
  const v = o.vast || [RF.orange[0], RF.orange[1], RF.orange[2]];
  R(2, y0 + 6, 7, 5, v[1]); R(2, y0 + 6, 7, 1, v[0]); R(8, y0 + 7, 1, 4, v[2]);
  if(o.reflex !== false && !bak){ R(2, y0 + 9, 7, 1, GUL[0]); if(!sida) R(5, y0 + 6, 1, 5, v[2]); }
  if(o.reflex !== false && bak) R(2, y0 + 8, 7, 1, GUL[0]);
  // armar
  const arm = o.arm || hud[1];
  if(pose === 'bar' || pose === 'jubel'){ R(1, y0 + 3, 1, 4, arm); R(9, y0 + 3, 1, 4, arm); P.px(X(1), y0 + 2, hud[0]); P.px(X(9), y0 + 2, hud[0]); }
  else if(pose === 'kors'){ R(1, y0 + 6, 1, 2, arm); R(9, y0 + 6, 1, 2, arm); R(2, y0 + 7, 7, 1, arm); R(2, y0 + 8, 7, 1, hud[2]); }   // armarna i kors: kunden väntar
  else if(pose === 'jobb'){ const upp = (f & 2) ? 1 : 0; R(1, y0 + 7, 1, 3, arm); if(upp){ R(9, y0 + 3, 1, 4, arm); R(8, y0 + 1, 3, 2, STEN[2]); R(9, y0 + 3, 1, 1, TRA[2]); } else { R(9, y0 + 7, 1, 3, arm); R(9, y0 + 10, 2, 1, STEN[2]); } }
  else { const sv = pose === 'gar' ? [0, 1, 0, -1][f & 3] : 0; R(1, y0 + 7 + Math.max(0, sv), 1, 3, arm); R(9, y0 + 7 + Math.max(0, -sv), 1, 3, arm); }
  // huvud
  R(3, y0 + 2, 5, 4, hud[1]); R(3, y0 + 5, 5, 1, hud[2]);
  if(!bak){
    if(sida){ P.px(X(6), y0 + 3, RF.natt); P.px(X(7), y0 + 4, hud[2]); }
    else { const blink = pose === 'sta' && (f & 7) === 7; P.px(X(4), y0 + 3, blink ? hud[2] : RF.natt); P.px(X(6), y0 + 3, blink ? hud[2] : RF.natt); if(pose === 'jubel') R(4, y0 + 5, 3, 1, ROD[2]); }
  }
  // hjälm eller hår
  if(o.hjalm){ const h = HJALMFARG[o.hjalm] || HJALMFARG.gul; R(3, y0, 5, 2, h[1]); R(4, y0 - 1, 3, 1, h[0]); R(2, y0 + 2, 7, 1, h[2]); P.px(X(4), y0, h[0]); if(o.hjalm === 'diamant' && (f & 2)) P.px(X(5), y0 - 1, VIT[0]); }
  else if(o.har != null){ R(3, y0, 5, 2, o.har); R(3, y0 + 2, 1, 2, o.har); if(bak) R(3, y0 + 2, 5, 3, o.har); if(o.lang) R(7, y0 + 2, 1, 3, o.har); }
}
// arbetaren
export function arbetare(o, dir, pose, f){
  const k = `ar_${o.hud}_${o.hjalm}_${o.typ || ''}_${dir}_${pose}_${f & 7}`;
  return bild(k, 11, 17, (P) => { figur(P, { ...o, vast: VASTAR[o.typ] || VASTAR.arbetare }, dir, pose, f & 7); });
}
const VASTAR = { arbetare: [RF.orange[0], RF.orange[1], RF.orange[2]], snickare: [RF.orange[0], RF.orange[1], RF.orange[2]],
  malare: [VIT[0], VIT[1], VIT[2]], elektriker: [RF.bla[0], RF.bla[1], RF.bla[2]], betongare: [0x9ad06a, 0x6aa84a, 0x4c8a36],
  kranforare: [GUL[0], GUL[1], GUL[2]], glasmastare: [0xb8e8f4, 0x7cc4e0, 0x4e9cc0], chef: [RF.bla[0], RF.bla[2], RF.bla[3]] };
// kunden
const HAR = [0x3a2a22, 0x8c5a2c, 0xe8c070, 0x2a1c1e, 0xb04a2a, 0x6a6a6a];
const SKJORTOR = [[RF.gron[0], RF.gron[1], RF.gron[2]], [0xe0b8f0, 0xa874d0, 0x7a4ca8], [RF.bla[0], RF.bla[1], RF.bla[2]], [0xff9a84, 0xe8604c, 0xc23e3a], [VIT[0], VIT[1], VIT[2]]];
export function kund(i, dir, pose, f){
  return bild(`ku_${i % 30}_${dir}_${pose}_${f & 7}`, 11, 17, (P) => figur(P, { hud: (i * 3) % 5, har: HAR[i % HAR.length], lang: i & 1, vast: SKJORTOR[i % SKJORTOR.length], reflex: false }, dir, pose, f & 7));
}
// skottkärran framför en arbetare (riktning 2/3) eller under (0/1)
export const skottkarra = (dir, last) => bild(`sk_${dir}_${last || ''}`, 12, 8, (P) => {
  const v = dir === 3 ? (x) => 11 - x : (x) => x;
  const R = (x, y, w, h, c) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) P.px(v(x + i), y + j, c); };
  R(1, 2, 8, 3, RF.gron[2]); R(1, 2, 8, 1, RF.gron[1]); R(0, 1, 1, 2, RF.gron[3]);
  if(last === 'sten') { R(2, 0, 2, 2, STEN[1]); R(4, 1, 2, 1, STEN[2]); R(6, 0, 2, 2, STEN[1]); }
  if(last === 'grund') { R(2, 1, 6, 1, RF.betong[1]); R(3, 0, 4, 1, RF.betong[0]); }
  P.ellips(v(2), 6, 1, 1, RF.natt); R(8, 5, 3, 1, TRA[3]);
});
// farbror Tore: förman med vit hjälm, grått skägg och rutig skjorta (24×32), för guiden och menyerna
export function tore(pose, f){
  return bild(`tore_${pose}_${f & 7}`, 24, 32, (P) => {
    const hud = PAL.hud[1], y0 = pose === 'jubel' && (f & 2) ? 0 : 1;
    // byxor och kängor
    P.rect(7, y0 + 24, 4, 6, 0x5a6478); P.rect(13, y0 + 24, 4, 6, 0x4a5468); P.rect(6, y0 + 29, 5, 2, KANGA[1]); P.rect(13, y0 + 29, 5, 2, KANGA[1]);
    // rutig skjorta
    for(let y = 13; y < 25; y++) for(let x = 5; x < 19; x++) P.px(x, y0 + y, ((x >> 1) + (y >> 1)) & 1 ? ROD[1] : ROD[2]);
    P.rect(5, y0 + 13, 14, 1, ROD[0]);
    // hängslen och en penna i fickan
    P.rect(8, y0 + 13, 1, 11, 0x3a3048); P.rect(15, y0 + 13, 1, 11, 0x3a3048); P.rect(16, y0 + 15, 1, 3, GUL[1]);
    // armar
    if(pose === 'wave'){ const upp = (f & 2) ? 0 : 1; P.rect(19, y0 + 6 + upp, 2, 8, ROD[1]); P.rect(19, y0 + 4 + upp, 3, 3, hud[1]); P.rect(3, y0 + 14, 2, 8, ROD[2]); P.rect(3, y0 + 22, 2, 2, hud[1]); }
    else if(pose === 'jubel'){ P.rect(2, y0 + 5, 2, 9, ROD[1]); P.rect(20, y0 + 5, 2, 9, ROD[1]); P.rect(1, y0 + 3, 3, 3, hud[1]); P.rect(20, y0 + 3, 3, 3, hud[1]); }
    else { P.rect(3, y0 + 14, 2, 8, ROD[2]); P.rect(19, y0 + 14, 2, 8, ROD[2]); P.rect(3, y0 + 22, 2, 2, hud[1]); P.rect(19, y0 + 22, 2, 2, hud[1]); }
    // huvud, skägg och mustasch
    P.rect(7, y0 + 4, 10, 8, hud[1]); P.rect(7, y0 + 4, 1, 8, hud[0]); P.rect(16, y0 + 5, 1, 6, hud[2]);
    const blink = pose === 'idle' && (f & 7) === 7;
    P.rect(9, y0 + 6, 2, blink ? 1 : 2, RF.natt); P.rect(13, y0 + 6, 2, blink ? 1 : 2, RF.natt);
    P.rect(8, y0 + 9, 8, 5, 0xd8d0c4); P.rect(8, y0 + 9, 8, 1, 0xeee6da); P.rect(10, y0 + 9, 4, 1, 0xb8b0a4);
    if(pose === 'jubel' || pose === 'wave') P.rect(11, y0 + 11, 2, 1, ROD[3]);
    // vit förmanshjälm
    const h = HJALMFARG.vit; P.rect(7, y0 + 1, 10, 3, h[1]); P.rect(9, y0, 6, 1, h[0]); P.rect(5, y0 + 4, 14, 1, h[2]); P.rect(11, y0, 2, 4, h[0]);
  });
}
// slumpar utseendet på en ny arbetare
export const nyArbetare = (i) => ({ hud: (i * 2 + 1) % 5 });
