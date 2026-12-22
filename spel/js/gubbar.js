// Arbetslaget, kunderna och farbror Tore, omritade i kod av Opus 5.6 (22 dec 2026) med kit.js. Figurerna är 15×22 bildpunkter
// (fötterna på rad 20, mitten på x = 7): stort huvud, ögon med glimt, hjälm utanför huvudet. Riktning: 0 mot oss, 1 bort, 2 vänster, 3 höger.
// Poserna: 'sta' (andas), 'gar' (fyra steg), 'bar' (armarna uppe med en sak), 'jobb' (hammaren upp och ner), 'jubel', 'kors' (väntar).
import { HJALMFARG, RF } from './rita.js';
const A = window.ARK, PAL = A.PAL, VIT = PAL.vitt, GUL = PAL.gul, ROD = PAL.rod, TRA = PAL.tra, STEN = PAL.sten;
const CACHE = new Map();
function bild(k, w, h, fn){ let c = CACHE.get(k); if(c) return c; const P = A.Pix(w, h); fn(P); P.kontur(); c = P.canvas(); CACHE.set(k, c); return c; }
export const FOT = { x: 7, y: 21, h: 22 };   // var fötterna är i bilden

const BYXOR = [0x7ca0d0, 0x5478b0, 0x3c5a8c];
const KANGA = [0x9a6a44, 0x6a4630, 0x4a3024];
// en figur: o = { hud: 0–4, hjalm: 'gul'…, vast: ramp, har: hårramp (kunder), lang, reflex }. Ritas vänd åt vänster i sidled och speglas för höger.
function figur(P, o, dir, pose, f){
  const hud = PAL.hud[o.hud % 5], bak = dir === 1, sida = dir >= 2, X = (x) => dir === 3 ? 14 - x : x;
  const R = (x, y, w, h, c) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) P.px(X(x + i), y + j, c); };
  const gar = pose === 'gar', bob = gar && (f & 1) ? -1 : pose === 'sta' && ((f >> 2) & 1) ? 1 : 0, hopp = pose === 'jubel' ? ((f & 2) ? -2 : 0) : 0;
  const y = hopp + 1, k = y + bob, st = gar ? [0, 1, 0, -1][f & 3] : 0;
  // ben och kängor
  if(sida){ const d = gar ? [2, 0, -2, 0][f & 3] : 0, l1 = gar && (f & 3) === 1 ? 1 : 0, l2 = gar && (f & 3) === 3 ? 1 : 0;
    R(6 - d + (d ? 0 : 1), y + 14, 3, 4 - l2, BYXOR[2]); R(5 - d + (d ? 0 : 1), y + 17 - l2, 4, 2, KANGA[2]); R(5 + d + (d ? 1 : 0), y + 14, 3, 4 - l1, BYXOR[1]); R(5 + d + (d ? 1 : 0), y + 14, 1, 3 - l1, BYXOR[0]); R(4 + d + (d ? 1 : 0), y + 17 - l1, 4, 2, KANGA[1]); R(4 + d + (d ? 1 : 0), y + 17 - l1, 2, 1, KANGA[0]); }
  else { const a = st > 0 ? 1 : 0, b = st < 0 ? 1 : 0; R(4, y + 14, 3, 4 - a, BYXOR[1]); R(4, y + 14, 1, 4 - a, BYXOR[0]); R(8, y + 14, 3, 4 - b, BYXOR[1]); R(10, y + 14, 1, 4 - b, BYXOR[2]); R(7, y + 14, 1, 1, BYXOR[2]); R(4, y + 17 - a, 3, 2, KANGA[1]); R(4, y + 17 - a, 2, 1, KANGA[0]); R(8, y + 17 - b, 3, 2, KANGA[1]); R(10, y + 17 - b, 1, 2, KANGA[2]); }
  // kroppen
  const v = o.vast, tr = o.troja || v; const kx = sida ? 4 : 3, kw = sida ? 6 : 9;
  R(kx, k + 9, kw, 6, v[1]); R(kx, k + 9, 1, 5, v[0]); R(kx, k + 9, kw, 1, v[0]); R(kx + kw - 1, k + 10, 1, 5, v[2]); R(kx, k + 14, kw, 1, v[2]);
  if(o.reflex !== false){ R(kx, k + 12, kw, 1, GUL[0]); if(!sida){ R(kx + 2, k + 9, 1, 3, GUL[0]); R(kx + kw - 3, k + 9, 1, 3, GUL[0]); if(!bak) R(7, k + 9, 1, 6, v[2]); } else R(kx + 2, k + 9, 1, 3, GUL[0]); }
  else if(!bak && !sida){ R(6, k + 9, 3, 1, hud[1]); R(7, k + 10, 1, 1, hud[2]); }
  // armarna: ärm i tröjans färg och en hand
  const arm = (x, y0, h, up) => { R(x, y0, 2, h, tr[1]); R(x, y0, 1, h, tr[0]); R(x, up ? y0 - 2 : y0 + h, 2, 2, hud[1]); R(x, up ? y0 - 2 : y0 + h, 1, 1, hud[0]); };
  const vA = sida ? 6 : 1, hA = 12;
  if(pose === 'bar' || pose === 'jubel'){ if(sida){ arm(4, k + 4, 6, 1); arm(9, k + 4, 5, 1); } else { arm(1, k + 4, 6, 1); arm(12, k + 4, 6, 1); } }
  else if(pose === 'kors'){ R(1, k + 9, 2, 3, tr[1]); R(12, k + 9, 2, 3, tr[2]); R(2, k + 11, 11, 2, tr[2]); R(2, k + 11, 11, 1, tr[0]); R(5, k + 11, 2, 2, hud[1]); R(9, k + 11, 2, 2, hud[1]); }
  else if(pose === 'jobb'){ if(!sida) arm(1, k + 9, 3); const upp = f & 2; if(upp){ arm(sida ? 5 : 12, k + 4, 6, 1); R(sida ? 2 : 11, k, 5, 2, RF.stal[1]); R(sida ? 2 : 11, k, 5, 1, RF.stal[0]); } else { arm(sida ? 4 : 12, k + 9, 3); R(sida ? 1 : 11, k + 14, 4, 2, RF.stal[1]); } }
  else if(sida){ const sv = gar ? [-2, 0, 2, 0][f & 3] : 0; R(6, k + 9, 2, 3, tr[2]); R(6 + (sv >> 1), k + 11, 2, 2, tr[1]); R(6 + sv, k + 13, 2, 2, hud[1]); }
  else { arm(vA, k + 9 + Math.max(0, -st), 3); arm(hA, k + 9 + Math.max(0, st), 3); }
  // huvudet
  const hx = sida ? 3 : 3, hw = sida ? 8 : 9; R(hx, k + 3, hw, 6, hud[1]); R(hx, k + 3, 1, 5, hud[0]); R(hx + 1, k + 8, hw - 2, 1, hud[2]); R(hx + hw - 1, k + 4, 1, 4, hud[2]);
  if(!bak){ const blink = pose === 'sta' && (f & 7) === 7;
    if(sida){ R(2, k + 6, 1, 1, hud[1]); if(blink) R(4, k + 6, 1, 1, hud[2]); else { R(4, k + 5, 1, 2, RF.natt); } R(5, k + 7, 2, 1, 0xf49a8a); R(8, k + 5, 1, 2, hud[2]); }
    else { for(const x of [5, 9]) if(blink) R(x, k + 6, 1, 1, hud[2]); else R(x, k + 5, 1, 2, RF.natt); R(4, k + 7, 1, 1, 0xf49a8a); R(10, k + 7, 1, 1, 0xf49a8a); if(pose === 'jubel'){ R(6, k + 7, 3, 1, ROD[3]); } else if(pose === 'kors') R(6, k + 7, 3, 1, hud[2]); else R(7, k + 7, 1, 1, hud[2]); } }
  // hjälmen eller håret
  if(o.hjalm){ const h = HJALMFARG[o.hjalm] || HJALMFARG.gul; R(hx, k + 1, hw, 2, h[1]); R(hx + 1, k, hw - 2, 1, h[1]); R(hx, k + 1, 2, 2, h[0]); R(hx + 2, k, 2, 1, h[0]); R(hx + hw - 1, k + 1, 1, 2, h[2]); if(!sida) R(6, k - 1, 3, 3, h[0]); else R(hx + 2, k - 1, 4, 1, h[0]);
    if(sida) R(1, k + 3, 10, 1, h[2]); else if(bak){ R(hx - 1, k + 3, hw + 2, 1, h[2]); R(hx, k + 4, hw, 3, o.nacke || 0x6a4630); } else R(hx - 1, k + 3, hw + 2, 1, h[2]);
    if((o.hjalm === 'diamant' || o.hjalm === 'guld') && (f & 4)) R(hx + 1, k + 1, 1, 1, 0xffffff); }
  else { const h = o.har; R(hx, k + 1, hw, 2, h[1]); R(hx + 1, k, hw - 2, 1, h[0]); R(hx, k + 1, 3, 1, h[0]);
    if(bak) R(hx, k + 3, hw, o.lang ? 7 : 4, h[1]), R(hx + hw - 1, k + 3, 1, o.lang ? 7 : 4, h[2]); else if(sida){ R(7, k + 3, 4, o.lang ? 7 : 3, h[1]); R(10, k + 3, 1, o.lang ? 7 : 3, h[2]); R(3, k + 3, 2, 1, h[1]); }
    else { R(hx, k + 3, 1, o.lang ? 7 : 2, h[1]); R(hx + hw - 1, k + 3, 1, o.lang ? 7 : 2, h[2]); R(hx + 1, k + 3, o.lang ? 2 : 4, 1, h[1]); } }
}
// arbetaren
export function arbetare(o, dir, pose, f){
  const k = `ar_${o.hud}_${o.hjalm}_${o.typ || ''}_${dir}_${pose}_${f & 7}`;
  return bild(k, 15, 22, (P) => { figur(P, { ...o, vast: VASTAR[o.typ] || VASTAR.arbetare, troja: RF.bla }, dir, pose, f & 7); });
}
const VASTAR = { arbetare: RF.orange, snickare: RF.orange, malare: VIT, elektriker: RF.bla, betongare: RF.gron, kranforare: GUL, glasmastare: RF.glas, chef: RF.bla };
// kunden
const HAR = [[0x6a4a3c, 0x4a322a, 0x32221e], [0xb87c48, 0x8c5a2c, 0x64401e], [0xffe4a0, 0xe8c070, 0xb88c40], [0x54403e, 0x342628, 0x20181a], [0xd86c44, 0xb04a2a, 0x7c301c], [0xb0aca4, 0x8a8680, 0x64605c]];
const SKJORTOR = [RF.gron, RF.lila, RF.bla, ROD, [0xffffff, 0xf0e4cc, 0xc8b898, 0x9a8c70]];
export function kund(i, dir, pose, f){
  return bild(`ku_${i % 30}_${dir}_${pose}_${f & 7}`, 15, 22, (P) => figur(P, { hud: (i * 3) % 5, har: HAR[i % HAR.length], lang: i % 2 === 0, vast: SKJORTOR[i % SKJORTOR.length], reflex: false }, dir, pose, f & 7));
}
// skottkärran framför en arbetare (riktning 2/3) eller under (0/1)
export const skottkarra = (dir, last) => bild(`sk_${dir}_${last || ''}`, 16, 12, (P) => {
  const v = dir === 3 ? (x) => 15 - x : (x) => x, R = (x, y, w, h, c) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) P.px(v(x + i), y + j, c); };
  R(9, 5, 6, 1, TRA[2]); R(10, 7, 1, 3, STEN[2]);
  if(last === 'sten'){ R(3, 2, 3, 2, STEN[1]); R(3, 2, 2, 1, STEN[0]); R(7, 2, 3, 2, STEN[2]); R(5, 1, 3, 2, STEN[1]); R(5, 1, 2, 1, STEN[0]); }
  if(last === 'grund'){ R(3, 3, 7, 1, RF.betong[1]); R(4, 2, 5, 1, RF.betong[0]); }
  for(let j = 0; j < 4; j++) R(2 + (j >> 1), 4 + j, 9 - j, 1, j ? RF.gron[j > 2 ? 3 : 2] : RF.gron[0]); R(4, 5, 5, 1, RF.gron[1]);
  P.ellips(v(4), 9, 1, 1, RF.skiffer[1]); P.px(v(4), 9, STEN[0]);
});
// farbror Tore: förman med vit hjälm, grått skägg och rutig skjorta (26×36), för guiden och menyerna
export function tore(pose, f){
  return bild(`tore_${pose}_${f & 7}`, 26, 36, (P) => {
    const hud = PAL.hud[0], y = pose === 'jubel' && (f & 2) ? 0 : 2, an = pose === 'idle' && ((f >> 2) & 1) ? 1 : 0, k = y + an, sk = [0xffffff, 0xe8e2d8, 0xc4bcb0, 0x9a9288];
    // byxor och kängor
    P.rect(7, y + 25, 5, 6, BYXOR[1]); P.rect(7, y + 25, 1, 6, BYXOR[0]); P.rect(14, y + 25, 5, 6, BYXOR[1]); P.rect(18, y + 25, 1, 6, BYXOR[2]); P.rect(12, y + 25, 2, 2, BYXOR[2]); P.rect(6, y + 30, 6, 3, KANGA[1]); P.rect(6, y + 30, 4, 1, KANGA[0]); P.rect(14, y + 30, 6, 3, KANGA[1]); P.rect(19, y + 30, 1, 3, KANGA[2]);
    // rutig skjorta över en rejäl mage
    const rut = (x0, y0, w, h) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const a = (x0 + i) % 4 < 2, b = (y0 + j) % 4 < 2; P.px(x0 + i, y0 + j, a && b ? ROD[3] : a || b ? ROD[2] : ROD[1]); } };
    rut(5, k + 14, 16, 11); P.rect(5, k + 14, 1, 10, ROD[0]); P.rect(5, k + 24, 16, 2, TRA[3]); P.rect(11, k + 24, 4, 2, GUL[1]); P.px(12, k + 25, GUL[3]);
    for(const x of [8, 17]){ P.rect(x, k + 14, 2, 10, RF.bla[2]); P.rect(x, k + 14, 1, 10, RF.bla[1]); }
    // armar
    const arm = (x, y0, h, up) => { rut(x, y0, 3, h); P.rect(x, up ? y0 - 3 : y0 + h, 3, 3, hud[1]); P.rect(x, up ? y0 - 3 : y0 + h, 1, 2, hud[0]); };
    if(pose === 'wave'){ arm(2, k + 14, 7); const u = (f & 2) ? 1 : 0; arm(21 + u, k + 7, 9, 1); P.px(24, k + 3, hud[1]); }
    else if(pose === 'jubel'){ arm(2, k + 6, 10, 1); arm(21, k + 6, 10, 1); }
    else { arm(2, k + 14, 7); arm(21, k + 14, 7); }
    // huvud, näsa, mustasch och skägg
    P.rect(7, k + 5, 12, 8, hud[1]); P.rect(7, k + 5, 1, 6, hud[0]); P.rect(18, k + 6, 1, 5, hud[2]); P.rect(6, k + 7, 1, 2, hud[1]); P.rect(19, k + 7, 1, 2, hud[2]);
    P.rect(7, k + 10, 12, 4, sk[1]); P.rect(8, k + 14, 10, 1, sk[1]); P.rect(9, k + 15, 8, 1, sk[2]); P.rect(7, k + 10, 1, 4, sk[0]); P.rect(17, k + 11, 2, 3, sk[2]); for(const x of [10, 13, 15]) P.px(x, k + 13, sk[2]);
    const blink = pose === 'idle' && (f & 7) === 7; for(const x of [9, 15]){ if(blink) P.rect(x, k + 8, 2, 1, hud[2]); else { P.rect(x, k + 7, 2, 2, RF.natt); P.px(x, k + 7, 0xffffff); } P.rect(x, k + 5, 2, 1, sk[2]); }
    P.rect(12, k + 8, 2, 2, 0xf4a888); P.rect(8, k + 9, 2, 1, 0xf8b0a0); P.rect(16, k + 9, 2, 1, 0xf8b0a0); P.rect(9, k + 10, 8, 1, sk[0]); if(pose !== 'idle') P.rect(11, k + 11, 4, 2, ROD[3]), P.rect(12, k + 12, 2, 1, ROD[1]); else P.rect(12, k + 11, 2, 1, sk[3]);
    // vit förmanshjälm
    const h = HJALMFARG.vit; P.rect(7, k + 1, 12, 3, h[1]); P.rect(9, k, 8, 1, h[1]); P.rect(7, k + 1, 3, 3, h[0]); P.rect(17, k + 1, 2, 3, h[2]); P.rect(11, k - 1, 4, 4, h[0]); P.rect(14, k, 1, 3, h[2]); P.rect(5, k + 4, 16, 1, h[2]); P.rect(5, k + 4, 6, 1, h[0]); P.rect(12, k + 2, 2, 1, RF.orange[1]);
  });
}
// slumpar utseendet på en ny arbetare
export const nyArbetare = (i) => ({ hud: (i * 2 + 1) % 5 });
