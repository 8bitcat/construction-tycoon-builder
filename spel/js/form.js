// Ritverktygen till omritningen (Opus 5.6, 22 dec 2026): former med ljus uppifrån vänster, material och ytterkontur.
// Allt bygger på kit.js (window.ARK). En ramp är [ljus, bas, skugga, mörk]. Inga gradienter, inget brus, ingen svart kontur.
const A = window.ARK, PAL = A.PAL;
export const GUL = PAL.gul, ROD = PAL.rod, TRA = PAL.tra, STEN = PAL.sten, GRAS = PAL.gras, VIT = PAL.vitt, JORD = PAL.jord, SAND = PAL.sand, VATTEN = PAL.vatten;
export const RF = {
  natt: 0x2a1c1e, skiffer: [0x7c6a66, 0x584846, 0x403234, 0x2c2224],
  betong: [0xe2dccf, 0xc4bcae, 0xa0968a, 0x786e66], grus: [0xdcc292, 0xcaaa78, 0xb08e5e, 0x8e704a],
  orange: [0xffc078, 0xf6923e, 0xcc682c, 0x8e4220], gron: [0xbce486, 0x82c25a, 0x569840, 0x386c2e],
  bla: [0xb0d4f4, 0x6ea2d8, 0x4a7ab4, 0x325484], glas: [0xe4f8fc, 0xa4def0, 0x64b8dc, 0x3c84b4],
  tegel: [0xe89a6c, 0xcc6e46, 0xa65034, 0x743826], falu: [0xe0685a, 0xbc443a, 0x90302e, 0x642224],
  plywood: [0xf8dca8, 0xecc486, 0xd2a262, 0xaa7a46, 0x7e5832], blueprint: [0xfff6e2, 0xf3e8cc, 0xdeccA4, 0xb69c76],
  stal: [0xe6e8e6, 0xbcc0c0, 0x8c9296, 0x5c6268], lila: PAL.lila, varm: [0xfff6c0, 0xffdc78, 0xf4ac4c, 0xc87c34],
};
export const H = (x, y, s = 0) => A.hash(x, y, s);
export const css = A.css;

// ---------- cache; kontur: true = runt allt, 'ute' = bara ytterkanten (hålen i ett fackverk förblir genomskinliga) ----------
const CACHE = new Map();
export function bild(nyckel, w, h, fn, kontur = true){
  let c = CACHE.get(nyckel); if(c) return c;
  const P = A.Pix(w, h); fn(P); if(kontur === 'ute') ytterkontur(P); else if(kontur) P.kontur();
  c = P.canvas(); CACHE.set(nyckel, c); return c;
}
export const glom = (prefix) => { for(const k of [...CACHE.keys()]) if(k.startsWith(prefix)) CACHE.delete(k); };
export function ytterkontur(P){
  const { w, h } = P, ute = new Uint8Array(w * h), ko = [], src = P.d.slice();
  const in_ = (x, y) => { if(x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; if(ute[i] || src[i] >= 0) return; ute[i] = 1; ko.push(i); };
  for(let x = 0; x < w; x++){ in_(x, 0); in_(x, h - 1); } for(let y = 0; y < h; y++){ in_(0, y); in_(w - 1, y); }
  while(ko.length){ const i = ko.pop(), x = i % w, y = (i / w) | 0; in_(x + 1, y); in_(x - 1, y); in_(x, y + 1); in_(x, y - 1); }
  for(let i = 0; i < w * h; i++){ if(!ute[i]) continue; const x = i % w, y = (i / w) | 0;
    for(const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0]]){ const a = x + dx, b = y + dy; if(a < 0 || b < 0 || a >= w || b >= h) continue; const s = src[b * w + a]; if(s < 0) continue;
      P.px(x, y, A.mix(A.mul(s, 0.42), PAL.kontur, 0.4)); break; } }
}

// ---------- former ----------
// låda: ljus över- och vänsterkant, skugga under och till höger
export function lada(P, x, y, w, h, r){ P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); P.rect(x, y, 1, h - 1, r[0]); P.rect(x + w - 1, y + 1, 1, h - 1, r[2]); P.rect(x, y + h - 1, w, 1, r[2]); }
// klot/ellips med fyra toner
export function klot(P, cx, cy, rx, ry, r){
  for(let y = -ry; y <= ry; y++) for(let x = -rx; x <= rx; x++){ if((x * x) / (rx * rx + rx * .45 + .2) + (y * y) / (ry * ry + ry * .45 + .2) > 1) continue;
    const l = -(x / (rx + .5)) * 0.62 - (y / (ry + .5)) * 0.78; P.px(cx + x, cy + y, l > 0.52 ? r[0] : l > -0.28 ? r[1] : l > -0.78 ? r[2] : (r[3] ?? r[2])); } }
// stående cylinder: ljus rand till vänster, skugga till höger
export function cylinder(P, x, y, w, h, r){ P.rect(x, y, w, h, r[1]); P.rect(x + 1, y, Math.max(1, w >> 2), h, r[0]); P.rect(x + w - Math.max(1, w >> 2), y, Math.max(1, w >> 2), h, r[2]); if(w > 7) P.rect(x + w - 1, y, 1, h, r[3] ?? r[2]); }
// lövklump (träd, buske)
export function lov(P, cx, cy, rx, ry, r, s = 1){ klot(P, cx, cy, rx, ry, r); for(let i = 0; i < rx * ry / 2; i++){ const x = Math.round((H(i, s, 3) - .5) * 2 * rx * .8), y = Math.round((H(i, s, 4) - .5) * 2 * ry * .8); if((x * x) / (rx * rx) + (y * y) / (ry * ry) < .8){ P.px(cx + x, cy + y, y < 0 ? r[0] : r[1]); P.px(cx + x + 1, cy + y + 1, y < 0 ? r[1] : r[2]); } } }
// textlös skylt/planka med spik
export function planka(P, x, y, w, h, r = TRA){ P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); P.rect(x, y + h - 1, w, 1, r[2]); if(w > 9){ P.px(x + 1, y + (h >> 1), r[3]); P.px(x + w - 2, y + (h >> 1), r[3]); } }

// ---------- väggmaterial ----------
export const MAT = {
  // stående panel med lockläkt
  panel(P, x, y, w, h, r, x0 = x){ P.rect(x, y, w, h, r[1]); for(let i = 0; i < w; i++) if((x + i - x0) % 4 === 3){ P.rect(x + i, y, 1, h, r[2]); if(i + 1 < w) P.rect(x + i + 1, y, 1, h, r[0]); } },
  // liggande panel
  fjall(P, x, y, w, h, r){ for(let j = 0; j < h; j++) P.rect(x, y + j, w, 1, j % 3 === 0 ? r[0] : j % 3 === 2 ? r[2] : r[1]); },
  // tegel i förband, ljus fog
  tegel(P, x, y, w, h, r){ const fog = A.mix(r[1], r[0], .55); P.rect(x, y, w, h, r[1]); for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const Y = y + j, X = x + i, rad = Math.floor(j / 3); if(j % 3 === 2 || (X + (rad & 1) * 3) % 6 === 0) P.px(X, Y, j % 3 === 2 ? r[2] : fog); else if(H(Math.floor((X + (rad & 1) * 3) / 6), rad, 5) < .16) P.px(X, Y, r[0]); } },
  // slätputs med några ljusa fläckar
  puts(P, x, y, w, h, r){ P.rect(x, y, w, h, r[1]); for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) if(H(x + i, y + j, 8) < .035) P.rect(x + i, y + j, Math.min(2, w - i), 1, r[0]); },
  // fasadskivor med fogar
  skiva(P, x, y, w, h, r){ P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); P.rect(x, y + h - 1, w, 1, r[2]); for(let i = 9; i < w; i += 10) P.rect(x + i, y, 1, h, r[2]); },
  // gjuten betong med formhål
  betong(P, x, y, w, h, r){ P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); P.rect(x, y + h - 1, w, 1, r[2]); for(let i = 5; i < w - 2; i += 9){ P.px(x + i, y + 2, r[2]); P.px(x + i, y + h - 3, r[2]); } for(let i = 0; i < w; i++) if(H(x + i, y, 31) < .1) P.rect(x + i, y + 3 + ((H(x + i, y, 32) * (h - 6)) | 0), 2, 1, r[0]); },
};
// takpannor i rader med ljus överkant och förskjutna skarvar; fn(j) ger [x0, x1] för varje rad
export function pannor(P, y0, n, r, fn){ for(let j = 0; j < n; j++){ const [a, b] = fn(j), rad = (j / 3) | 0; for(let x = Math.round(a); x < Math.round(b); x++){ const k = j % 3; P.px(x, y0 + j, k === 2 ? r[2] : (x + (rad & 1) * 3) % 6 === 0 ? r[2] : k === 0 && x < a + (b - a) * .72 ? r[0] : r[1]); } } }
// fönster: ram, himmelsreflex eller varmt ljus, spröjs och en bräda under
export function fonster(P, x, y, w, h, o = {}){
  const k = o.karm ?? VIT[0], ks = o.karmS ?? VIT[2]; P.rect(x, y, w, h, k); P.rect(x + w - 1, y + 1, 1, h - 1, ks);
  const gx = x + 1, gy = y + 1, gw = w - 2, gh = h - 2;
  if(!o.glas){ P.rect(gx, gy, gw, gh, 0x4a342c); P.rect(gx, gy, gw, 1, RF.natt); P.rect(gx, gy, 1, gh, 0x38261f); }
  else { const r = o.ljus ? RF.varm : RF.glas; P.rect(gx, gy, gw, gh, r[1]); P.rect(gx, gy + gh - Math.max(1, gh >> 1) + (gh > 4 ? 1 : 0), gw, Math.max(1, gh >> 1) - (gh > 4 ? 1 : 0), r[2]); P.rect(gx, gy, 1, 2, r[0]); P.px(gx + 1, gy, r[0]);
    if(o.gardin){ P.rect(gx, gy, 1, gh - 1, VIT[1]); P.rect(gx + gw - 1, gy, 1, gh - 1, VIT[1]); } }
  if(o.sprojs && gw >= 5){ P.rect(gx + (gw >> 1), gy, 1, gh, k); if(gh >= 6) P.rect(gx, gy + (gh >> 1), gw, 1, k); }
  if(o.brada !== false){ P.rect(x - 1, y + h, w + 2, 1, o.bradaF ?? VIT[2]); }
}
export function hazard(P, x0, y0, w, h, fas = 0){ for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++) P.px(x, y, (((x + y + fas) >> 2) & 1) ? RF.skiffer[3] : (y === y0 ? GUL[0] : GUL[1])); }
