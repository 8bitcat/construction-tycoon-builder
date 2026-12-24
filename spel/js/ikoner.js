// Sakerna som bärs, ikonerna (16×16), menyernas grafik och appikonen. Omritade i kod av Opus 5.6 (22 dec 2026).
import { RF, GUL, ROD, TRA, STEN, GRAS, VIT, JORD, SAND, H, bild, lada, klot, cylinder, lov, planka, MAT, pannor, fonster, hazard, css, ytterkontur } from './form.js';
const A = window.ARK, PAL = A.PAL, C = css;

// =====================================================================================
// sakerna som bärs och ligger i högar (12×10 eller mindre)
// =====================================================================================
const SAK = {
  plank(P){ planka(P, 1, 4, 10, 3, [0xf6d49c, 0xe0ac70, TRA[2], TRA[3]]); planka(P, 2, 2, 9, 2); P.px(10, 5, TRA[2]); },
  sten(P){ lada(P, 1, 4, 5, 4, STEN); lada(P, 6, 5, 4, 3, STEN); lada(P, 3, 1, 5, 4, STEN); },
  burk(P){ P.rect(2, 3, 7, 6, RF.bla[1]); P.rect(2, 3, 2, 6, RF.bla[0]); P.rect(7, 3, 2, 6, RF.bla[2]); P.rect(2, 2, 7, 1, RF.stal[0]); P.rect(2, 5, 7, 2, VIT[0]); P.rect(7, 5, 2, 2, VIT[2]); P.rect(4, 1, 3, 1, RF.stal[2]); },
  kabel(P){ klot(P, 5, 5, 4, 4, RF.orange); P.ellips(5, 5, 2, 2, RF.orange[2]); P.ellips(5, 5, 1, 1, TRA[3]); P.rect(9, 7, 2, 1, RF.orange[1]); },
  glas(P){ P.rect(2, 1, 7, 8, RF.glas[1]); P.rect(2, 1, 7, 1, RF.glas[0]); P.rect(2, 1, 1, 8, RF.glas[0]); P.rect(8, 2, 1, 7, RF.glas[3]); P.linje(3, 6, 6, 3, 0xffffff); },
  vagg(P){ MAT.panel(P, 0, 1, 12, 8, [0xf6dca8, 0xe6c48c, 0xc8a068]); P.rect(0, 1, 12, 1, 0xfbe8c0); P.rect(0, 8, 12, 1, 0x9c7848); fonster(P, 3, 2, 6, 5, { glas: 1, brada: false }); },
  vaggU(P){ SAK.vagg(P); },
  tak(P){ pannor(P, 2, 6, [0xf08a72, 0xd45a48, 0xa83e38], (j) => [3 - j * .5, 9 + j * .5]); P.rect(3, 1, 6, 1, 0xf08a72); P.rect(0, 8, 12, 1, VIT[1]); },
  grund(P){ lada(P, 1, 4, 10, 4, RF.betong); P.rect(3, 2, 1, 2, RF.stal[3]); P.rect(6, 2, 1, 2, RF.stal[3]); P.rect(9, 2, 1, 2, RF.stal[3]); },
  farg(P){ P.rect(2, 3, 7, 6, ROD[1]); P.rect(2, 3, 2, 6, ROD[0]); P.rect(7, 3, 2, 6, ROD[2]); P.rect(2, 2, 7, 1, RF.stal[0]); P.rect(3, 3, 3, 3, GUL[1]); P.px(4, 6, GUL[1]); P.rect(4, 1, 3, 1, RF.stal[2]); },
  el(P){ klot(P, 5, 5, 4, 4, GUL); P.ellips(5, 5, 1, 1, GUL[3]); P.rect(8, 7, 3, 1, RF.skiffer[1]); P.px(10, 6, RF.stal[0]); },
  fonster(P){ fonster(P, 1, 1, 9, 8, { glas: 1, sprojs: 1, brada: false }); },
};
export const sak = (typ) => bild('sak_' + typ, 12, 10, SAK[typ] || SAK.plank);

// =====================================================================================
// menyerna: lugn plywood med varningsrand och beslag, ritningspapper, knappar som kraftiga skyltar
// =====================================================================================
// tar bort hörnen (Pix har ingen radering, därför skrivs bufferten direkt)
const nagg = (P, pts) => { for(const [x, y] of pts) P.d[y * P.w + x] = -1; };
const runda = (P, x, y, w, h) => nagg(P, [[x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1]]);
export const kort = (w, h) => bild(`kort${w}x${h}`, w, h, (P) => {
  // breda skivor med svag ådring; texten på dem ska gå att läsa
  P.rect(1, 1, w - 2, h - 2, RF.plywood[1]);
  for(let y = 15, i = 0; y < h - 2; y += 34, i++){ if(i & 1) P.rect(1, y, w - 2, Math.min(34, h - 2 - y), 0xeac082);
    for(let k = 0; k < 5; k++){ const yy = y + 4 + k * 6 + (H(i, k, 5) * 3 | 0); if(yy > h - 5) break; const a = H(i, k, 6) * w * .7 | 0, l = 14 + (H(i, k, 7) * w * .4 | 0); P.rect(2 + a, yy, Math.min(l, w - 4 - a), 1, 0xe2b676); if(k & 1) P.rect(Math.min(w - 9, a + 6), yy + 1, 6, 1, 0xf2ce94); }
    if(i){ P.rect(1, y - 1, w - 2, 1, 0xd0a060); P.rect(1, y, w - 2, 1, 0xf6d8a2); } }
  P.rect(1, 15, 2, h - 17, RF.plywood[0]); P.rect(w - 3, 15, 2, h - 17, RF.plywood[2]); P.rect(1, h - 4, w - 2, 1, RF.plywood[2]); P.rect(1, h - 3, w - 2, 2, RF.plywood[3]);
  P.rect(1, 1, w - 2, 12, RF.skiffer[2]); P.rect(1, 1, w - 2, 1, RF.skiffer[0]); P.rect(1, 2, w - 2, 1, RF.skiffer[1]); P.rect(1, 12, w - 2, 1, RF.skiffer[3]);
  hazard(P, 1, 13, w - 2, 3); P.rect(1, 16, w - 2, 1, RF.plywood[3]);
  // hörnbeslag
  for(const [x, s] of [[1, 1], [w - 2, -1]]){ for(let i = 0; i < 9; i++) for(let j = 0; j < 9 - i; j++) P.px(x + s * i, h - 3 - j, i === 0 || j === 0 ? RF.stal[2] : RF.stal[1]); P.px(x + s * 2, h - 5, RF.stal[3]); P.px(x + s * 2, h - 6, RF.stal[0]); }
  runda(P, 1, 1, w - 2, h - 2);
});
// guidebubblan: ljust papper med varningsrand till vänster
export const bubbla = (w, h) => bild(`bub${w}x${h}`, w, h, (P) => {
  P.rect(1, 1, w - 2, h - 2, RF.blueprint[0]); P.rect(1, 1, w - 2, 1, 0xffffff); P.rect(1, h - 4, w - 2, 1, RF.blueprint[1]); P.rect(1, h - 3, w - 2, 2, RF.blueprint[2]); P.rect(w - 2, 1, 1, h - 3, RF.blueprint[2]);
  hazard(P, 1, 1, 4, h - 2); P.rect(5, 1, 1, h - 2, RF.blueprint[2]); runda(P, 1, 1, w - 2, h - 2);
});
// en rad: ritningspapper med svagt rutnät och en färgad rygg
export const lapp = (w, h, markerad) => bild(`lapp${w}x${h}${markerad ? 1 : 0}`, w, h, (P) => {
  const bas = markerad ? 0xfff0b0 : 0xfffaee, nat = markerad ? 0xfae69a : 0xf3efe6;
  for(let y = 1; y < h - 1; y++) for(let x = 1; x < w - 1; x++) P.px(x, y, (x % 8 === 0 || y % 8 === 0) ? nat : bas);
  P.rect(1, 1, w - 2, 1, 0xffffff); P.rect(1, h - 3, w - 2, 2, markerad ? 0xe8c460 : RF.blueprint[2]); P.rect(w - 2, 2, 1, h - 3, markerad ? 0xf0d478 : RF.blueprint[1]);
  if(markerad) hazard(P, 1, 1, 3, h - 2); else { P.rect(1, 1, 3, h - 2, RF.bla[1]); P.rect(1, 1, 1, h - 2, RF.bla[0]); P.rect(3, 1, 1, h - 2, RF.bla[2]); }
  runda(P, 1, 1, w - 2, h - 2);
});
// pratbubblan över en verkstad, med spetsen nedåt
export const pratbubbla = (w, h) => bild(`prat${w}x${h}`, w, h, (P) => { const m = w >> 1; P.rect(1, 1, w - 2, h - 6, RF.blueprint[0]); P.rect(1, 1, w - 2, 1, 0xffffff); P.rect(1, h - 6, w - 2, 1, RF.blueprint[2]); runda(P, 1, 1, w - 2, h - 6); for(let j = 0; j < 4; j++) P.rect(m - 3 + j, h - 6 + j, 7 - j * 2, 1, RF.blueprint[j ? 0 : 1]); });
// färgprovet i Välj färgen: en målad panel med en roller på
export const fargprov = (w, h, farg, namn, vald) => bild(`prov${w}x${h}${namn}${vald ? 1 : 0}`, w, h, (P) => { const c = parseInt(farg.slice(1), 16), r = [A.mix(c, 0xffffff, .35), c, A.mix(c, RF.natt, .22), A.mix(c, RF.natt, .45)];
  lada(P, 1, 1, w - 2, h - 2, vald ? [0xfff2a8, 0xfad458, 0xe4ac36] : [0xffffff, 0xfffaee, RF.blueprint[2]]); P.ram(4, 4, w - 8, 24, r[3]); (namn === 'tegel' ? MAT.tegel : MAT.panel)(P, 5, 5, w - 10, 22, r);
  P.rect(w - 19, 8, 11, 5, r[0]); P.rect(w - 19, 12, 11, 1, r[2]); P.ram(w - 20, 7, 13, 7, r[3]); P.rect(w - 7, 10, 1, 1, RF.stal[2]); P.rect(w - 14, 14, 1, 3, RF.stal[3]); P.rect(w - 15, 17, 3, 7, TRA[1]); P.rect(w - 15, 17, 1, 7, TRA[0]); });
const PLATTA = { gul: [0xfff2a8, 0xfad458, 0xe4ac36, 0xb07a22], gron: [0xb8e480, 0x72b84c, 0x529238, 0x366826], bla: [0xb4d8f8, 0x609cd8, 0x447cb8, 0x2e5688], orange: [0xffc680, 0xf28c38, 0xd06a2a, 0x94461e],
  gra: [STEN[0], STEN[1], STEN[2], STEN[3]], natt: [0x86746e, 0x5a4a48, 0x443638, 0x2e2426], rod: [ROD[0], ROD[1], ROD[2], ROD[3]] };
// knappen: ljus överkant, inre kant och en tjock läpp som trycks ner
export const platta = (w, h, farg = 'gron', nere = false) => bild(`pl${w}x${h}${farg}${nere ? 1 : 0}`, w, h, (P) => {
  const r = PLATTA[farg] || PLATTA.gron, top = nere ? 3 : 0, hh = h - 3;
  if(!nere){ P.rect(1, hh, w - 2, 2, r[3]); nagg(P, [[1, hh + 1], [w - 2, hh + 1]]); }
  P.rect(1, top + 1, w - 2, hh - 1, r[1]); P.rect(1, top + 1, w - 2, 1, r[0]); P.rect(1, top + 2, 1, hh - 3, r[0]); P.rect(w - 2, top + 2, 1, hh - 2, r[2]); P.rect(1, top + hh - 2, w - 2, 2, r[2]);
  const mj = A.mix(r[1], r[0], .38); P.rect(3, top + 3, w - 6, 1, mj); if(hh > 16) P.rect(3, top + 4, w - 6, Math.round(hh * .22), A.mix(r[1], r[0], .16));
  if(w > 20){ for(const x of [3, w - 4]){ P.px(x, top + 3, r[3]); P.px(x, top + hh - 4, r[3]); } }
  runda(P, 1, top + 1, w - 2, nere ? hh - 1 : hh + 9);
});
// HUD-brickan: mörk plåt med ljus kant och nitar
export const bricka = (w, h) => bild(`br${w}x${h}`, w, h, (P) => {
  P.rect(1, 1, w - 2, h - 2, RF.skiffer[2]); P.rect(1, 1, w - 2, 1, RF.skiffer[0]); P.rect(1, 2, 1, h - 4, RF.skiffer[1]); P.rect(w - 2, 2, 1, h - 3, RF.skiffer[3]); P.rect(1, h - 3, w - 2, 2, RF.skiffer[3]);
  P.rect(2, 2, w - 4, 1, 0x4a3c3c);
  if(h > 16) for(const [x, y] of [[3, 3], [w - 4, 3], [3, h - 5], [w - 4, h - 5]]){ P.px(x, y, RF.stal[2]); }
  runda(P, 1, 1, w - 2, h - 2);
});
// mätaren: fylld med ljus överkant och skugga nertill
export function matare(g, x, y, w, h, andel, farg = 'gron'){
  const r = PLATTA[farg] || PLATTA.gron, R = (c, a, b, d, e) => { g.fillStyle = C(c); g.fillRect(x + a * 2, y + b * 2, d * 2, e * 2); };
  R(RF.natt, 0, 0, w, h); R(RF.skiffer[1], 1, 1, w - 2, h - 2); if(h > 3) R(RF.skiffer[3], 1, 1, w - 2, 1);
  const f = Math.round((w - 2) * Math.max(0, Math.min(1, andel)));
  if(f > 0){ R(r[1], 1, 1, f, h - 2); R(r[0], 1, 1, f, 1); if(h > 4) R(r[2], 1, h - 2, f, 1); }
}
// en liten stjärna (7×7) till brickan med dagar i rad på Gåva (rapporten u1)
export const smaStjarna = () => bild('smastj', 7, 7, (P) => { P.rect(3, 0, 1, 2, GUL[0]); P.rect(0, 2, 7, 1, GUL[1]); P.rect(1, 3, 5, 1, GUL[1]); P.rect(2, 4, 3, 1, GUL[1]); P.px(1, 5, GUL[2]); P.px(2, 5, GUL[1]); P.px(4, 5, GUL[1]); P.px(5, 5, GUL[2]); P.px(0, 6, GUL[2]); P.px(6, 6, GUL[2]); P.rect(2, 2, 2, 2, GUL[0]); }, false);
export const prick = () => bild('prick', 9, 9, (P) => { klot(P, 4, 4, 3, 3, ROD); P.rect(4, 2, 1, 3, 0xffffff); P.px(4, 6, 0xffffff); });

// =====================================================================================
// ikoner 16×16
// =====================================================================================
const HJ = { gul: [0xfff2a8, 0xf8cc48, 0xd8982c, 0xa06a1c], vit: [0xffffff, 0xf4ead8, 0xd0c2aa, 0xa09280], rod: ROD, bla: RF.bla,
  guld: [0xfffce0, 0xffdc50, 0xe8a420, 0xa86e10], svart: [0x8a7a78, 0x4e4042, 0x342a2e, 0x201a1e], rosa: [0xffe0ee, 0xf8a0c4, 0xd06896, 0x9a4470], diamant: [0xffffff, 0xaaf0fa, 0x62c0dc, 0x3a88b0], vinter: [0xffffff, 0xe2ecf4, 0xc8484e, 0x8c2e38] };
export const HJALMFARG = HJ;
function stjarnaForm(P, r){
  const pts = [[8, .6], [10.2, 5.4], [15.4, 6], [11.5, 9.4], [12.7, 14.6], [8, 12], [3.3, 14.6], [4.5, 9.4], [.6, 6], [5.8, 5.4]];
  for(let y = 0; y < 16; y++) for(let x = 0; x < 16; x++){ let inne = false; const X = x + .01, Y = y + .01; for(let i = 0, j = 9; i < 10; j = i++){ const [xi, yi] = pts[i], [xj, yj] = pts[j]; if(((yi > Y) !== (yj > Y)) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inne = !inne; } if(inne) P.px(x, y, x + y * 1.3 < 14 ? r[0] : x + y * .8 > 19 ? r[2] : r[1]); }
}
// bygghjälmen: kupol med kam och ett brett brätte
function hjalmForm(P, c, y0 = 3){
  for(let y = 0; y <= 6; y++) for(let x = -6; x <= 6; x++) if(x * x / 38 + (6 - y) * (6 - y) / 38 <= 1) P.px(8 + x, y0 + y, x < -2 && y < 5 ? c[0] : x > 3 ? c[2] : c[1]);
  P.rect(7, y0 - 1, 3, 7, c[1]); P.rect(7, y0 - 1, 1, 7, c[0]); P.rect(9, y0, 1, 6, c[2]);
  P.rect(1, y0 + 7, 14, 1, c[0]); P.rect(1, y0 + 8, 14, 1, c[2]); P.rect(3, y0 + 9, 10, 1, c[3]);
}
const kranIk = (P, r) => { P.rect(10, 4, 1, 9, r[0]); P.rect(13, 4, 1, 9, r[2]); for(let y = 4; y < 13; y += 3){ P.linje(11, y, 12, y + 1, r[1]); P.px(11, y + 2, r[2]); } P.rect(1, 3, 14, 1, r[0]); P.rect(1, 4, 14, 1, r[2]); P.rect(11, 1, 2, 2, r[1]); P.linje(10, 1, 4, 2, r[2]); lada(P, 13, 5, 2, 3, STEN); P.rect(3, 5, 1, 3, STEN[3]); lada(P, 1, 8, 6, 5, [0xf6dca8, 0xe6c48c, 0xc8a068]); P.rect(3, 9, 2, 2, RF.glas[1]); lada(P, 8, 13, 7, 2, RF.betong); };
const mynt = (P, cx, cy, r) => { klot(P, cx, cy, r, r, GUL); P.ellips(cx, cy, r - 2, r - 2, GUL[2]); P.ellips(cx, cy, r - 3 > 0 ? r - 3 : 1, r - 3 > 0 ? r - 3 : 1, GUL[1]); };
const gubbe = (P, hj, vast, hud) => { P.rect(5, 6, 6, 4, hud[1]); P.rect(5, 6, 1, 4, hud[0]); P.rect(10, 6, 1, 4, hud[2]); P.px(6, 7, RF.natt); P.px(9, 7, RF.natt); P.rect(7, 9, 2, 1, hud[2]); P.rect(5, 2, 6, 3, hj[1]); P.rect(5, 2, 2, 3, hj[0]); P.rect(7, 1, 2, 3, hj[0]); P.rect(3, 5, 10, 1, hj[2]); lada(P, 3, 11, 10, 4, vast); P.rect(7, 11, 2, 2, hud[2]); };
const linor = (P, x, y, w) => { P.rect(x, y, w, 2, RF.blueprint[0]); P.rect(x, y + 1, w, 1, RF.blueprint[2]); };
const IK = {
  hand(P){ const l = 0xffe0c0, m = 0xf4c098, d = 0xd8986e; P.rect(6, 1, 3, 9, l); P.rect(8, 2, 1, 8, m); P.rect(9, 6, 4, 6, l); P.px(10, 6, m); P.rect(11, 6, 1, 3, m); P.rect(12, 7, 1, 5, m); P.rect(4, 8, 9, 5, l); P.rect(2, 7, 2, 4, l); P.rect(3, 10, 2, 2, m); P.rect(12, 8, 1, 5, m); P.rect(5, 13, 7, 1, d); P.rect(5, 14, 7, 1, RF.orange[1]); P.rect(9, 7, 1, 2, m); },
  mynt(P){ klot(P, 8, 8, 6, 6, GUL); P.ellips(8, 8, 4, 4, GUL[2]); P.ellips(8, 8, 3, 4, GUL[1]); P.ellips(8, 8, 4, 3, GUL[1]); P.rect(7, 5, 3, 7, GUL[3]); P.rect(7, 5, 2, 6, GUL[0]); P.rect(4, 4, 2, 1, 0xffffff); P.px(4, 5, 0xffffff); },
  bult(P){ P.rect(4, 2, 8, 4, GUL[1]); P.rect(5, 1, 6, 1, GUL[0]); P.rect(4, 2, 2, 4, GUL[0]); P.rect(10, 2, 2, 4, GUL[2]); P.rect(4, 5, 8, 1, GUL[3]); P.rect(6, 6, 4, 8, GUL[1]); P.rect(6, 6, 1, 8, GUL[0]); P.rect(9, 6, 1, 8, GUL[2]); for(let y = 7; y < 14; y += 2){ P.rect(6, y, 4, 1, GUL[3]); P.px(6, y, GUL[2]); } P.rect(7, 14, 2, 1, GUL[2]); P.px(5, 3, 0xffffff); },
  stjarna(P){ stjarnaForm(P, [0xfff8c0, 0xfcd050, 0xe09c2c]); },
  stjarnaTom(P){ stjarnaForm(P, [STEN[0], STEN[1], STEN[2]]); },
  hammare(P){ for(let i = 0; i < 9; i++){ P.rect(3 + i, 13 - i, 2, 2, TRA[1]); P.px(3 + i, 13 - i, TRA[0]); P.px(4 + i, 14 - i, TRA[2]); } for(let i = 0; i < 7; i++){ P.rect(6 + i, 1 + i, 3, 3, RF.stal[1]); } for(let i = 0; i < 7; i++){ P.px(7 + i, 1 + i, RF.stal[0]); P.px(6 + i, 3 + i, RF.stal[2]); P.px(6 + i, 4 + i > 9 ? 9 : 3 + i, RF.stal[2]); } P.rect(5, 1, 3, 3, RF.stal[0]); P.px(5, 3, RF.stal[2]); P.rect(12, 7, 3, 3, RF.stal[2]); P.rect(12, 7, 2, 1, RF.stal[1]); },
  plank(P){ planka(P, 1, 10, 14, 4); planka(P, 1, 6, 14, 4, [0xf6d49c, 0xe0ac70, TRA[2], TRA[3]]); planka(P, 2, 2, 12, 4); P.rect(5, 4, 4, 1, TRA[2]); P.rect(7, 8, 5, 1, 0xc89458); },
  sten(P){ lada(P, 1, 10, 6, 4, STEN); lada(P, 8, 10, 7, 4, STEN); lada(P, 3, 6, 7, 4, STEN); lada(P, 11, 6, 3, 4, STEN); lada(P, 5, 2, 6, 4, STEN); },
  blandare(P){ P.rect(3, 13, 11, 1, RF.stal[2]); P.linje(4, 13, 6, 9, RF.stal[1]); P.linje(12, 13, 10, 9, RF.stal[3]); klot(P, 8, 7, 5, 5, RF.orange); P.linje(4, 10, 11, 9, RF.orange[3]); P.linje(5, 4, 5, 9, RF.orange[0]); P.ellips(11, 3, 3, 2, RF.orange[2]); P.ellips(11, 3, 2, 1, 0x4a2e24); klot(P, 4, 14, 1, 1, RF.skiffer); klot(P, 12, 14, 1, 1, RF.skiffer); },
  pensel(P){ for(let i = 0; i < 6; i++){ P.rect(9 + i, 5 - i + 1, 2, 2, TRA[1]); P.px(9 + i, 6 - i, TRA[0]); } for(let i = 0; i < 4; i++){ P.linje(6 + i, 6 + i, 9 + i - 2, 5 + i, RF.stal[1]); } P.rect(6, 7, 4, 3, RF.stal[1]); P.rect(6, 7, 2, 1, RF.stal[0]); P.rect(9, 9, 1, 1, RF.stal[3]); P.rect(3, 9, 5, 4, ROD[1]); P.rect(3, 9, 3, 1, ROD[0]); P.rect(1, 12, 5, 2, ROD[1]); P.rect(6, 12, 2, 1, ROD[2]); P.rect(1, 14, 3, 1, ROD[2]); },
  kran(P){ kranIk(P, [0xffe28a, 0xf8be3c, 0xdc9226]); },
  guldkran(P){ kranIk(P, [0xfffbc0, 0xffe04c, 0xf0ac20]); lada(P, 1, 8, 6, 5, [0xfffbc0, 0xffe04c, 0xf0ac20]); P.rect(5, 1, 1, 3, 0xffffff); P.rect(4, 2, 3, 1, 0xffffff); },
  blixt(P){ for(let i = 0; i < 7; i++) P.rect(9 - i * .7, 1 + i, 4, 1, i < 3 ? GUL[0] : GUL[1]); P.rect(3, 7, 9, 2, GUL[1]); P.rect(3, 7, 6, 1, GUL[0]); for(let i = 0; i < 6; i++) P.rect(9 - i, 9 + i, Math.max(1, 3 - (i >> 1)), 1, GUL[2]); },
  maskin(P){ lada(P, 1, 7, 8, 5, GUL); lada(P, 6, 2, 6, 8, GUL); P.rect(7, 4, 4, 4, RF.glas[1]); P.rect(7, 4, 4, 1, RF.glas[0]); P.px(8, 6, 0xffffff); P.rect(13, 1, 2, 12, RF.stal[1]); P.rect(13, 1, 1, 12, RF.stal[0]); P.rect(13, 12, 3, 1, RF.stal[2]); P.rect(1, 11, 11, 1, GUL[3]); P.rect(2, 9, 3, 1, RF.skiffer[1]); for(const x of [3, 9]){ klot(P, x, 13, 2, 2, RF.skiffer); P.px(x, 13, RF.stal[0]); } },
  betongbil(P){ for(let i = 0; i < 9; i++) P.rect(1 + i, 4 + (i > 6 ? 1 : 0) + (i ? 0 : 1), 1, 7 - (i > 6 ? 2 : 0) - (i ? 0 : 2), (i % 4) < 2 ? RF.orange[1] : VIT[0]); P.rect(2, 4, 6, 1, RF.orange[0]); P.rect(2, 10, 6, 1, RF.orange[3]); lada(P, 10, 4, 5, 8, ROD); P.rect(11, 5, 4, 3, RF.glas[1]); P.rect(11, 5, 4, 1, RF.glas[0]); P.rect(1, 11, 14, 1, RF.skiffer[1]); for(const x of [4, 12]){ klot(P, x, 13, 2, 2, RF.skiffer); P.px(x, 13, RF.stal[0]); } },
  fonster(P){ fonster(P, 2, 1, 12, 13, { glas: 1, brada: false }); P.rect(7, 2, 2, 11, VIT[0]); P.rect(3, 7, 10, 1, VIT[0]); P.linje(4, 5, 6, 3, 0xffffff); P.linje(10, 5, 12, 3, 0xffffff); P.rect(1, 14, 14, 1, TRA[1]); },
  hiss(P){ for(const x of [2, 13]){ P.rect(x, 1, 1, 14, x < 5 ? RF.stal[1] : RF.stal[3]); } P.rect(2, 1, 12, 1, RF.stal[0]); P.rect(7, 2, 2, 3, STEN[3]); planka(P, 5, 5, 6, 2); lada(P, 4, 7, 8, 6, RF.orange); P.rect(6, 9, 4, 2, 0x6a3c24); P.rect(4, 7, 8, 1, GUL[1]); },
  arbetare(P){ gubbe(P, HJ.gul, RF.orange, PAL.hud[0]); P.rect(3, 13, 10, 1, GUL[0]); },
  hjalm(P){ hjalmForm(P, HJ.gul); },
  gava(P){ lada(P, 2, 7, 12, 8, ROD); lada(P, 1, 5, 14, 3, [0xffb09a, ROD[1], ROD[2]]); P.rect(7, 5, 3, 10, GUL[1]); P.rect(7, 5, 1, 10, GUL[0]); P.rect(9, 8, 1, 7, GUL[2]); P.rect(2, 8, 12, 1, ROD[3]); P.rect(7, 8, 3, 1, GUL[3]); for(const [x, s] of [[7, -1], [9, 1]]){ P.rect(s < 0 ? 3 : 10, 2, 4, 3, GUL[1]); P.rect(s < 0 ? 3 : 10, 2, 4, 1, GUL[0]); P.px(s < 0 ? 5 : 11, 3, GUL[3]); } P.rect(7, 3, 3, 2, GUL[2]); },
  meny(P){ for(let i = 0; i < 3; i++) linor(P, 2, 3 + i * 4, 12); },
  stang(P){ for(let i = 0; i < 10; i++){ P.rect(3 + i, 3 + i, 2, 2, RF.blueprint[0]); P.rect(11 - i + 1, 3 + i, 2, 2, RF.blueprint[0]); } for(let i = 0; i < 10; i++){ P.px(3 + i, 4 + i, RF.blueprint[2]); } },
  bock(P){ for(let i = 0; i < 4; i++) P.rect(2 + i, 7 + i, 3, 3, RF.gron[1]); for(let i = 0; i < 8; i++) P.rect(5 + i, 11 - i, 3, 3, RF.gron[1]); for(let i = 0; i < 8; i++){ P.px(5 + i, 11 - i, RF.gron[0]); P.px(7 + i, 13 - i, RF.gron[2]); } P.rect(2, 7, 2, 1, RF.gron[0]); P.rect(5, 13, 3, 1, RF.gron[2]); },
  las(P){ P.rect(5, 1, 6, 2, RF.stal[1]); P.rect(5, 1, 6, 1, RF.stal[0]); P.rect(4, 2, 2, 5, RF.stal[1]); P.rect(10, 2, 2, 5, RF.stal[2]); lada(P, 2, 7, 12, 8, [GUL[0], GUL[1], GUL[2]]); P.rect(3, 13, 10, 1, GUL[2]); P.ellips(8, 10, 1, 1, GUL[3]); P.rect(8, 11, 1, 2, RF.natt); },
  pil(P){ P.rect(5, 1, 6, 7, VIT[0]); for(let i = 0; i < 7; i++) P.rect(1 + i, 8 + i, 14 - i * 2, 1, i ? VIT[0] : 0xffffff); P.rect(10, 1, 1, 7, VIT[2]); for(let i = 0; i < 7; i++) P.px(14 - i, 8 + i, VIT[2]); P.rect(5, 1, 5, 1, GUL[1]); P.rect(5, 2, 5, 1, GUL[1]); },
  info(P){ klot(P, 8, 8, 6, 6, RF.bla); P.rect(7, 7, 2, 5, 0xffffff); P.rect(7, 4, 2, 2, 0xffffff); },
  butik(P){ P.rect(2, 7, 12, 8, VIT[1]); P.rect(2, 7, 1, 8, VIT[0]); P.rect(13, 7, 1, 8, VIT[2]); for(let x = 0; x < 14; x++){ const v = (x >> 1) & 1; P.rect(1 + x, 2, 1, 5, v ? VIT[0] : ROD[1]); P.px(1 + x, 2, v ? 0xffffff : ROD[0]); P.px(1 + x, 6, v ? VIT[2] : ROD[2]); } P.rect(3, 9, 6, 4, RF.glas[1]); P.rect(3, 9, 6, 1, RF.glas[0]); P.linje(4, 12, 6, 10, 0xffffff); lada(P, 10, 9, 3, 6, RF.bla); P.rect(2, 14, 8, 1, TRA[2]); },
  uppdrag(P){ lada(P, 2, 2, 12, 13, TRA); P.rect(3, 4, 10, 10, 0xfffaee); P.rect(3, 13, 10, 1, RF.blueprint[2]); P.rect(5, 1, 6, 3, RF.stal[1]); P.rect(5, 1, 6, 1, RF.stal[0]); P.rect(5, 3, 6, 1, RF.stal[3]); for(let i = 0; i < 3; i++){ const y = 5 + i * 3; P.rect(4, y, 2, 2, i < 2 ? RF.gron[2] : STEN[0]); P.rect(7, y, 5, 1, STEN[2]); P.rect(7, y + 1, 3, 1, STEN[0]); } },
  klocka(P){ klot(P, 8, 8, 6, 6, RF.bla); P.ellips(8, 8, 4, 4, 0xfffaee); P.rect(8, 5, 1, 4, RF.natt); P.rect(8, 8, 3, 1, ROD[2]); P.px(8, 3, RF.bla[3]); P.px(4, 8, STEN[2]); P.px(12, 8, STEN[2]); P.px(8, 12, STEN[2]); },
  rusning(P){ klot(P, 9, 9, 5, 5, [0xffffff, 0xf4ead8, 0xd0c2aa]); P.ram(4, 4, 11, 11, -1); P.rect(8, 1, 3, 2, ROD[1]); P.rect(9, 3, 1, 1, ROD[2]); for(let i = 0; i < 3; i++) P.rect(9 - i, 5 + i, 2, 1, GUL[2]); P.rect(7, 8, 5, 1, GUL[2]); for(let i = 0; i < 3; i++) P.rect(10 - i, 9 + i, 1, 1, GUL[3]); P.rect(0, 6, 3, 1, VIT[0]); P.rect(1, 9, 2, 1, VIT[0]); P.rect(0, 12, 3, 1, VIT[0]); },
  kassa(P){ for(let i = 0; i < 3; i++){ P.rect(3 + i * 4, 3 - (i & 1), 3, 4, GUL[1]); P.rect(3 + i * 4, 3 - (i & 1), 3, 1, GUL[0]); P.rect(5 + i * 4, 4, 1, 2, GUL[2]); } lada(P, 1, 6, 14, 9, TRA); P.rect(1, 9, 14, 1, TRA[3]); for(const x of [3, 12]){ P.rect(x, 6, 1, 9, GUL[2]); } P.rect(6, 7, 4, 5, GUL[1]); P.rect(6, 7, 4, 1, GUL[0]); P.rect(7, 9, 2, 2, GUL[3]); },
  notis(P){ P.rect(7, 1, 2, 2, GUL[2]); klot(P, 8, 7, 5, 5, GUL); P.rect(3, 8, 11, 3, GUL[1]); P.rect(3, 8, 3, 3, GUL[0]); P.rect(12, 8, 2, 3, GUL[2]); P.rect(1, 11, 14, 2, GUL[2]); P.rect(1, 11, 14, 1, GUL[0]); P.rect(6, 13, 4, 2, GUL[3]); },
  musik(P){ P.rect(5, 2, 9, 3, RF.lila[1]); P.rect(5, 2, 9, 1, RF.lila[0]); P.rect(5, 4, 2, 8, RF.lila[1]); P.rect(12, 4, 2, 7, RF.lila[2]); klot(P, 4, 12, 2, 2, RF.lila); klot(P, 11, 11, 2, 2, RF.lila); },
  ljud(P){ lada(P, 1, 5, 4, 6, RF.stal); for(let i = 0; i < 4; i++) P.rect(5 + i, 4 - i, 1, 8 + i * 2, i === 3 ? RF.stal[2] : RF.stal[1]); P.rect(5, 4, 1, 3, RF.stal[0]); P.rect(11, 6, 1, 4, RF.bla[1]); P.rect(13, 4, 1, 8, RF.bla[1]); P.px(10, 5, RF.bla[1]); P.px(10, 10, RF.bla[1]); P.px(12, 3, RF.bla[1]); P.px(12, 12, RF.bla[1]); },
  sprak(P){ klot(P, 8, 8, 6, 6, RF.bla); P.ellips(5, 6, 2, 2, RF.gron[1]); P.rect(4, 4, 4, 2, RF.gron[1]); P.rect(5, 8, 2, 3, RF.gron[2]); P.rect(10, 5, 3, 3, RF.gron[1]); P.rect(9, 9, 3, 3, RF.gron[2]); P.px(4, 4, RF.gron[0]); P.px(10, 5, RF.gron[0]); },
  kompis(P){ const g = (x, hj, v, hud) => { P.rect(x, 5, 5, 4, hud[1]); P.rect(x, 5, 1, 4, hud[0]); P.px(x + 1, 6, RF.natt); P.px(x + 3, 6, RF.natt); P.rect(x, 2, 5, 2, hj[1]); P.rect(x + 1, 1, 2, 2, hj[0]); P.rect(x - 1, 4, 7, 1, hj[2]); lada(P, x - 1, 10, 7, 5, v); }; g(9, HJ.vit, RF.bla, PAL.hud[3]); g(2, HJ.gul, RF.orange, PAL.hud[0]); P.rect(1, 12, 7, 1, GUL[0]); },
  spel(P){ lada(P, 1, 5, 14, 8, RF.lila); P.rect(2, 13, 4, 1, RF.lila[2]); P.rect(10, 13, 4, 1, RF.lila[2]); P.rect(3, 8, 5, 1, 0xffffff); P.rect(5, 6, 1, 5, 0xffffff); P.rect(10, 9, 2, 2, GUL[1]); P.rect(12, 7, 2, 2, ROD[1]); P.rect(7, 3, 2, 2, RF.lila[2]); },
  dela(P){ for(const y of [4, 12]){ P.linje(4, 8, 12, y, RF.gron[2]); P.linje(4, 9, 12, y + 1, RF.gron[3]); } klot(P, 4, 8, 2, 2, RF.gron); klot(P, 12, 4, 2, 2, RF.gron); klot(P, 12, 12, 2, 2, RF.gron); },
  betyg(P){ stjarnaForm(P, [0xfff8c0, 0xfcd050, 0xe09c2c]); P.rect(5, 6, 3, 3, ROD[1]); P.rect(8, 6, 3, 3, ROD[1]); P.rect(6, 9, 4, 1, ROD[2]); P.rect(7, 10, 2, 1, ROD[2]); P.px(6, 6, ROD[0]); P.px(8, 6, ROD[2]); },
  aterstall(P){ for(let a = 0; a < 44; a++){ const t = -.2 + a / 44 * 5; for(const q of [4, 5]) P.px(Math.round(8 + Math.cos(t) * q), Math.round(8 + Math.sin(t) * q), q === 5 && t > 2.5 ? RF.gron[0] : t < 1.6 ? RF.gron[2] : RF.gron[1]); } P.rect(9, 1, 2, 6, RF.gron[1]); P.rect(11, 2, 1, 4, RF.gron[1]); P.rect(12, 3, 1, 2, RF.gron[2]); },
  hus(P){ P.rect(3, 8, 10, 6, 0xfff2ba); P.rect(3, 8, 1, 6, 0xffffff); P.rect(12, 8, 1, 6, 0xe0b85a); P.rect(11, 2, 2, 4, RF.tegel[1]); for(let j = 0; j < 7; j++){ P.rect(7 - j, 1 + j, j * 2 + 2, 1, j % 2 ? ROD[1] : ROD[2]); P.px(7 - j, 1 + j, ROD[0]); } P.rect(1, 8, 14, 1, VIT[0]); P.rect(6, 10, 3, 4, TRA[2]); P.px(8, 12, GUL[1]); P.rect(10, 10, 2, 2, RF.glas[1]); P.rect(4, 10, 1, 2, RF.glas[1]); P.rect(2, 14, 12, 1, STEN[1]); },
  platschef(P){ gubbe(P, HJ.vit, RF.bla, PAL.hud[0]); P.rect(5, 9, 6, 1, TRA[3]); P.rect(9, 11, 5, 4, 0xfffaee); P.rect(9, 11, 5, 1, TRA[2]); P.rect(10, 13, 3, 1, STEN[2]); },
  lada(P){ lada(P, 1, 7, 14, 8, TRA); P.rect(1, 9, 14, 1, TRA[3]); P.rect(6, 7, 4, 8, GUL[1]); P.rect(6, 7, 1, 8, GUL[0]); P.rect(9, 8, 1, 7, GUL[2]); hjalmForm(P, HJ.guld, 0); P.rect(3, 9, 10, 1, TRA[3]); },
  hog(P){ for(const [x, y] of [[4, 12], [11, 12], [8, 11], [5, 8], [10, 8], [8, 5]]){ P.ellips(x, y, 3, 2, GUL[3]); P.ellips(x, y - 1, 3, 2, GUL[1]); P.rect(x - 2, y - 2, 3, 1, GUL[0]); P.px(x, y - 1, GUL[2]); } P.px(8, 2, 0xffffff); P.px(12, 5, 0xffffff); },
  krona(P){ P.rect(2, 8, 12, 5, GUL[1]); for(const [x, h] of [[2, 4], [7, 6], [12, 4]]){ P.rect(x, 8 - h + 1, 2, h, GUL[1]); P.px(x, 8 - h + 1, GUL[0]); P.rect(x, 8 - h, 2, 1, ROD[1]); } P.rect(4, 6, 1, 2, GUL[1]); P.rect(6, 5, 1, 3, GUL[1]); P.rect(9, 5, 1, 3, GUL[2]); P.rect(11, 6, 1, 2, GUL[2]); P.rect(2, 8, 1, 5, GUL[0]); P.rect(13, 8, 1, 5, GUL[2]); P.rect(2, 12, 12, 2, GUL[3]); P.rect(7, 9, 2, 2, ROD[1]); P.rect(4, 9, 2, 2, RF.bla[1]); P.rect(10, 9, 2, 2, RF.gron[1]); },
  vecka(P){ for(let x = 1; x < 15; x++){ const q = (x - 7.5) / 7, y = Math.round(9 - (1 - q * q) * 7); P.rect(x, y, 1, 2, ROD[1]); P.px(x, y, ROD[0]); if(x % 3 === 0) P.rect(x, y + 2, 1, 9 - y, ROD[2]); } P.rect(1, 10, 14, 2, ROD[1]); P.rect(1, 10, 14, 1, ROD[0]); for(const x of [3, 11]) lada(P, x, 12, 3, 3, STEN); P.rect(6, 14, 4, 1, PAL.vatten[1]); },
  plus(P){ P.rect(6, 2, 4, 12, RF.gron[1]); P.rect(2, 6, 12, 4, RF.gron[1]); P.rect(6, 2, 4, 1, RF.gron[0]); P.rect(2, 6, 4, 1, RF.gron[0]); P.rect(6, 13, 4, 1, RF.gron[2]); P.rect(10, 9, 4, 1, RF.gron[2]); },
  kund(P){ gubbe(P, [0x9a6438, 0x7c4c2c, 0x7c4c2c], RF.gron, PAL.hud[0]); P.rect(3, 5, 10, 1, -1); P.rect(5, 5, 6, 1, PAL.hud[0][1]); P.rect(5, 5, 1, 2, 0x7c4c2c); P.rect(11, 12, 4, 2, GUL[1]); P.px(12, 13, GUL[3]); },
  stad(P){ const t = (x, y, w, r) => { lada(P, x, y, w, 15 - y, r); for(let yy = y + 2; yy < 13; yy += 3) for(let xx = x + 1; xx < x + w - 1; xx += 2) P.rect(xx, yy, 1, 2, RF.varm[1]); }; t(1, 6, 5, RF.tegel); t(10, 7, 5, RF.gron); t(5, 2, 6, RF.bla); },
  ledsen(P){ klot(P, 8, 8, 6, 6, GUL); P.rect(5, 6, 1, 2, RF.natt); P.rect(10, 6, 1, 2, RF.natt); P.rect(6, 10, 4, 1, RF.natt); P.px(5, 11, RF.natt); P.px(10, 11, RF.natt); P.rect(11, 8, 1, 2, RF.glas[1]); },
  pause(P){ for(const x of [4, 9]){ P.rect(x, 3, 3, 10, RF.blueprint[0]); P.rect(x + 2, 3, 1, 10, RF.blueprint[2]); P.rect(x, 12, 3, 1, RF.blueprint[2]); } },
};
// råvarorna som ikon: saken i dubbel storlek får inte blandas med de andra, så den ritas i mitten av rutan
for(const t of ['burk', 'kabel', 'glas']) IK[t] = (P) => { const s = A.Pix(12, 10); SAK[t](s); for(let y = 0; y < 10; y++) for(let x = 0; x < 12; x++){ const c = s.get(x, y); if(c >= 0) P.px(x + 2, y + 3, c); } };
export const ikon = (namn) => bild('ik_' + namn, 16, 16, IK[namn] || IK.info);
export const ikonNamn = () => Object.keys(IK);
export const hjalmIkon = (farg) => bild('hik_' + farg, 16, 16, (P) => { hjalmForm(P, HJ[farg] || HJ.gul); if(farg === 'vinter'){ klot(P, 8, 2, 2, 2, HJ.vit); } if(farg === 'diamant' || farg === 'guld'){ P.rect(4, 3, 1, 3, 0xffffff); P.rect(3, 4, 3, 1, 0xffffff); } });

// =====================================================================================
// appikonen (64×64, förstoras ×16 av tools/ikon.cjs): den gula tornkranen sänker taket på ett hus
// =====================================================================================
export function appikon(){
  const B = A.Pix(64, 64), P = A.Pix(64, 64);
  const g = [0xffe88c, 0xfcc640, 0xe09828, 0xa4641c];
  B.rect(0, 0, 64, 64, 0x7cc2f0); B.rect(0, 26, 64, 38, 0x9cd4f6);
  for(let x = 0; x < 64; x++){ B.rect(x, 26 - Math.round(Math.abs(Math.sin(x / 7)) * 4), 1, 6, 0x9cd4f6); B.rect(x, 40 - Math.round(Math.abs(Math.sin(x / 8 + 1)) * 5), 1, 24, 0xc4e8fa); }
  B.ellips(8, 17, 6, 6, 0xffe48a); B.ellips(7, 16, 5, 5, 0xfff6c0);
  for(let x = 0; x < 64; x++){ const h = 13 + Math.round(Math.sin(x / 8) * 2); B.rect(x, 64 - h - 2, 1, h + 2, GRAS[1]); B.rect(x, 64 - h - 2, 1, 2, GRAS[0]); }
  B.rect(0, 57, 64, 7, JORD[1]); B.rect(0, 57, 64, 1, JORD[0]); B.rect(0, 62, 64, 2, JORD[2]); for(let i = 0; i < 9; i++){ B.rect(i * 7 + 2, 59 + (i % 3), 3, 1, JORD[2]); B.rect(i * 7 + 4, 61, 2, 1, JORD[0]); }
  // kranens torn och bom
  for(let y = 10; y < 54; y += 7){ P.linje(51, y, 57, y + 6, g[2]); P.linje(57, y, 51, y + 6, g[1]); P.rect(50, y, 9, 1, g[0]); }
  P.rect(49, 9, 2, 47, g[1]); P.rect(49, 9, 1, 47, g[0]); P.rect(57, 9, 2, 47, g[2]); P.rect(58, 9, 1, 47, g[3]);
  P.rect(2, 4, 61, 2, g[1]); P.rect(2, 4, 61, 1, g[0]); P.rect(2, 9, 61, 2, g[2]); P.rect(2, 10, 61, 1, g[3]); for(let x = 2; x < 62; x += 6){ P.linje(x, 8, x + 3, 6, g[1]); P.linje(x + 3, 6, x + 6, 8, g[2]); }
  lada(P, 46, 11, 14, 9, g); P.rect(47, 13, 7, 5, RF.glas[1]); P.rect(47, 13, 7, 1, RF.glas[0]); P.linje(48, 17, 51, 14, 0xffffff); lada(P, 46, 55, 15, 4, RF.betong);
  // huset
  P.rect(5, 54, 36, 4, RF.betong[1]); P.rect(5, 54, 36, 1, RF.betong[0]); P.rect(5, 57, 36, 1, RF.betong[3]);
  MAT.panel(P, 7, 38, 32, 16, [0xf08070, 0xd4503e, 0xa83a34]); P.rect(7, 38, 2, 16, 0xffffff); P.rect(37, 38, 2, 16, VIT[2]);
  for(const x of [10, 28]){ fonster(P, x, 42, 8, 8, { glas: 1, ljus: 1, sprojs: 1 }); P.rect(x - 1, 51, 10, 1, TRA[2]); P.rect(x, 50, 8, 1, GRAS[0]); P.px(x + 1, 50, ROD[1]); P.px(x + 5, 50, GUL[1]); }
  P.rect(19, 42, 8, 12, VIT[0]); P.rect(20, 43, 6, 11, TRA[2]); P.rect(20, 43, 1, 11, TRA[1]); P.rect(21, 44, 4, 3, RF.varm[1]); P.px(24, 49, GUL[1]);
  // taket i kroken
  P.rect(22, 11, 2, 3, RF.skiffer[1]); lada(P, 19, 13, 8, 4, g); P.linje(20, 17, 17, 19, STEN[3]); P.linje(25, 17, 28, 19, STEN[3]);
  pannor(P, 20, 11, [0x9cb4c8, 0x6c88a0, 0x4c6480], (j) => [13 - j * .85, 33 + j * .85]); P.rect(13, 19, 20, 1, 0xb8ccdc); P.rect(3, 31, 40, 1, 0xffffff); P.rect(3, 32, 40, 1, VIT[2]);
  ytterkontur(P);
  // lite luft mellan taket och väggen syns som himmel; konturerna får inte växa ihop
  const c = B.canvas(); c.getContext('2d').drawImage(P.canvas(), 0, 0);
  return c;
}
