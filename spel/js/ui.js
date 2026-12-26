// Skärmen: byggarbetsplatsen, HUD:en, menyerna (plywood med varningsrand), rutkön, guiden med farbror Tore och tryck.
// Allt ritas på en canvas; gården i bildpunkter ×2. Simuleringen finns i sim.js, grafiken i rita.js och gubbar.js.
import { T as tr, SPRAK, SPRAKEN, sprakNamn, bytSprak } from './i18n.js';
import * as D from './data.js';
import * as R from './rita.js';
import * as W from './sim.js';
import { arbetare, kund as kundBild, skottkarra, tore } from './gubbar.js';
import * as shop from './shop.js';
import * as rate from './rate.js';
import * as notis from './notify.js';
import { startaUppdatering } from './appupdate.js';
import { vakna, spela, spelaMusik, ljudVal, sattLjud } from './ljud.js';
import { VERSION, APPNAMN, STATS_APP } from './config.js';
import { VERKTYG, MASKIN_VID } from './balans.js';

const cv = document.getElementById('spel'), g = cv.getContext('2d');
const Gm = R.G, Q = new URLSearchParams(location.search);
const NU = W.NU, S = () => W.S, V = W.V, fmt = W.fmt;
const st8 = () => window.stats8 || null;
const h = (n, f) => { try { st8()?.h(n, f); } catch { /* ingen statistik */ } };
const INK = '#2a1c1e', INK2 = '#5c4030', ROD = '#c23e3a', GRON = '#4c8a36', KRAM = '#fff6e2';
const firma = () => tr(['Tore & Co Builders', 'Tores Bygg & Co']);
const husNamn = (n = S().order?.niva || S().niva) => tr(D.BYGGEN[n].namn);

// ================= mått och säker yta =================
let Wd = 390, Hd = 844, DPR = 2, ST = 47, SB = 34, OX = 0, Y0 = 120, TOPP = 110, BOTT = 700, NAVY = 760, MALY = 716;
const T = { t: 0, fi: 0, cam: 0, maxCam: 0, modal: null, mdata: null, mT: 0, ut: null, ko: [], scroll: 0, smax: 0, flik: 'kop', toast: null,
  konf: [], flyg: [], studs: {}, vis: { mynt: 0, bultar: 0, kassa: 0 }, hall: {}, skak: {}, nytt: {}, tryck: null, guideMal: null,
  paus: false, sessionStart: NU(), erbjPass: null, avtack: 0, moln: [[10, 12], [112, 47], [58, 77]] };
const saDiv = document.createElement('div');
saDiv.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);pointer-events:none;visibility:hidden';
document.body.appendChild(saDiv);
const jamn = (v) => Math.round(v / 2) * 2;
function storlek(){
  Wd = window.innerWidth; Hd = window.innerHeight; DPR = Math.max(1, Math.min(3, Math.round(window.devicePixelRatio || 1)));
  cv.width = Math.round(Wd * DPR); cv.height = Math.round(Hd * DPR); cv.style.width = Wd + 'px'; cv.style.height = Hd + 'px';
  const cs = getComputedStyle(saDiv);
  ST = Math.max(parseFloat(cs.paddingTop) || 0, Q.has('notch') ? 47 : 0) | 0; SB = Math.max(parseFloat(cs.paddingBottom) || 0, Q.has('notch') ? 34 : 0) | 0;
  OX = Math.max(0, Math.floor((Math.ceil(Wd / 2) - Gm.W) / 2));
  TOPP = jamn(ST + 8 + 52 + 6); NAVY = jamn(Hd - SB - 8 - 56); MALY = NAVY - 44; BOTT = MALY - 6;
  const synligt = (BOTT - TOPP) / 2;
  T.maxCam = Math.max(0, Math.ceil(Gm.H - synligt));
  Y0 = T.maxCam > 0 ? TOPP : jamn(BOTT - Gm.H * 2);
  T.cam = Math.min(T.cam, T.maxCam);
}
const sx = (xb) => (OX + xb) * 2, sy = (yb) => Y0 + Math.round(yb - T.cam) * 2;
function rit(c, x, y, a = 1){ if(!c) return; if(a < 1) g.globalAlpha = Math.max(0, a); g.drawImage(c, jamn(x), jamn(y), c.width * 2, c.height * 2); if(a < 1) g.globalAlpha = 1; }
const ritG = (c, xb, yb, a) => rit(c, sx(xb), sy(yb), a);
const FONT = '"Pix", ui-rounded, system-ui, sans-serif';
function txt(s, x, y, o = {}){
  const size = o.size || 14; g.font = `${o.bold ? 700 : 400} ${size}px ${FONT}`; g.textAlign = o.align || 'left'; g.textBaseline = 'middle';
  s = String(s).replace(/f(?=[lfi])/g, 'f\u200c');
  if(o.max){ while(s.length > 2 && g.measureText(s).width > o.max) s = s.slice(0, -2) + '…'; }
  if(o.kant){ g.fillStyle = o.kant; for(const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) g.fillText(s, Math.round(x + dx), Math.round(y + dy)); }
  g.fillStyle = o.farg || INK; g.fillText(s, Math.round(x), Math.round(y));
  return g.measureText(s).width;
}
// radbrytning: tal som «5 000» hålls ihop (hårt mellanslag i fmt)
function rader(s, max, size, bold){ g.font = `${bold ? 700 : 400} ${size}px ${FONT}`; const ut = []; let r = '';
  for(const ord of String(s).split(' ')){ const t = r ? r + ' ' + ord : ord; if(g.measureText(t).width > max && r){ ut.push(r); r = ord; } else r = t; } if(r) ut.push(r); return ut; }
function txtBryt(s, x, y, max, o = {}){ const size = o.size || 13, rad = o.rad || size + 4, rr = rader(s, max, size, o.bold); rr.forEach((r, i) => txt(r, x, y + i * rad, o)); return rr.length * rad; }
const bredd = (s, size = 14, bold) => { g.font = `${bold ? 700 : 400} ${size}px ${FONT}`; return g.measureText(String(s)).width; };
// en storlek som får plats: krymper texten i steg men aldrig under min
const passa = (s, max, size, min = 10, bold = true) => { while(size > min && bredd(s, size, bold) > max) size--; return size; };

// ================= tryckytor och knappar =================
let KN = [];
const yta = (x, y, w, hh, fn, id) => KN.push({ x, y, w, h: hh, fn, id });
function knapp(x, y, w, hh, text, fn, o = {}){
  const id = o.id || text, nere = T.tryck?.id === id && T.tryck.inne, farg = o.av ? 'gra' : (o.farg || 'gron');
  const sk = T.skak[id] && T.t - T.skak[id] < 0.35 ? Math.sin((T.t - T.skak[id]) * 60) * 4 : 0;
  rit(R.platta(w >> 1, hh >> 1, farg, nere), x + sk, y);
  if(sk) { g.fillStyle = 'rgba(194,62,58,.35)'; g.fillRect(x + sk, y, w, hh - 6); }
  const dy = nere ? 6 : 0, cy = y + (hh >> 1) - 3 + dy, mork = ['gul', 'gra'].includes(farg);
  let tx = x + (w >> 1) + sk;
  const size = text ? passa(text, w - (o.ikon ? 46 : 10), o.size || 15, 10) : 0;
  if(o.ikon){ const tw = text ? Math.min(bredd(text, size, true), w - 46) : 0, tot = 32 + (text ? 4 + tw : 0), ix = x + (w - tot) / 2 + sk;
    rit(o.ikon.getContext ? o.ikon : R.ikon(o.ikon), ix, cy - 16); tx = ix + 36 + tw / 2; }
  if(text) txt(text, tx, cy, { size, bold: true, align: 'center', farg: o.av ? '#6e6a70' : mork ? INK : KRAM, kant: mork || o.av ? null : 'rgba(42,28,30,.5)', max: w - (o.ikon ? 46 : 8) });
  yta(x, y, w, hh, () => { if(o.av && !o.alltid){ spela('oj'); T.skak[id] = T.t; if(o.varfor) o.varfor(); return; } spela('klick'); fn(); }, id);
  return { x, y, w, h: hh };
}
function toast(text, ikon){ T.toast = { text, t: T.t, ikon }; }
function konfetti(n = 60, x = Wd / 2, y = Hd * 0.35){ for(let i = 0; i < n; i++) T.konf.push({ x: x + (Math.random() - 0.5) * 80, y, vx: (Math.random() - 0.5) * 340, vy: -Math.random() * 380 - 120, i, t: T.t }); }

// ================= rutkön (K9): en ruta i taget, de automatiska väntar på sin tur =================
const AUTO = new Set(['valkommen', 'gava', 'niva', 'erbj', 'notis', 'belon', 'allaKlara', 'uppdragKlar']);
function oppna(m, data, flik){
  if(T.modal && T.modal !== m && AUTO.has(m) && AUTO.has(T.modal)){ T.ko.push({ m, data, flik }); return; }
  const byte = T.modal && T.modal !== m;   // från en ruta till en annan: byt direkt, inga två texter i lager (rapporten a6)
  if(byte) T.ut = null;
  T.modal = m; T.mdata = data || null; T.scroll = 0; T.mT = T.t; T.mIn = byte ? T.t - 1 : T.t; if(flik) T.flik = flik;
  T.paus = m === 'paus'; if(T.paus) W.spara();
}
function koa(m, data){ if(!T.modal && guideKlar()) oppna(m, data); else T.ko.push({ m, data }); }
function stang(){
  if(!T.modal || T.tonarUt) return;   // en ruta som tonar ut får inte stänga nästa ruta
  T.ut = { m: T.modal, data: T.mdata, t: T.t }; T.modal = null; T.mdata = null; T.scroll = 0; T.paus = false;
}
function nastaIKon(){ if(T.modal || !T.ko.length || !guideKlar()) return; const n = T.ko.shift(); oppna(n.m, n.data, n.flik); }
const guideKlar = () => S().guide.klar;

// ================= händelser från simuleringen =================
let sistTom = 0;
W.nar((n, d) => {
  if(n === 'ljud') spela(d);
  else if(n === 'stat') h(d);
  else if(n === 'tom'){ T.skak['st_' + d] = T.t; if(guideKlar() && T.t - sistTom > 3){ sistTom = T.t; toast(tr(['This workshop is waiting for material. The crew brings it from the yard store.', 'Verkstaden väntar på material. Arbetslaget hämtar det i lagret.']), 'plank'); } }
  else if(n === 'del'){ for(let i = 0; i < 4; i++) T.konf.push({ x: sx(d.x), y: sy(d.y), vx: (Math.random() - 0.5) * 160, vy: -Math.random() * 160, i: 1 + i, t: T.t, liten: true }); }
  else if(n === 'tjana'){ if(d.x != null && !T.modal && guideKlar()) flygTill('mynt', sx(d.x), sy(d.y), 1); }   // annars räknar räknaren bara upp (rapporten a5)
  else if(n === 'kranStyr'){ T.camMal = 0; T.krokT = T.t; spela('klick'); }
  else if(n === 'kranSlapp'){
    if(d.perfekt){ spela('fanfar'); konfetti(30, sx(Gm.HUSX), sy(Gm.BOM + 20)); toast(tr(['Perfect lift! This house pays double.', 'Perfekt lyft! Huset betalar dubbelt.']), 'stjarna'); h('kran_perfekt'); }
    else if(d.av != null){ spela('oj'); toast(tr(['Almost! The crane driver straightens the wall.', 'Nästan! Kranföraren rättar till väggen.']), 'kran'); h('kran_miss', { av: Math.round(d.av) }); }
  }
  else if(n === 'handelseMal'){ spela('gava'); toast(tr(['{0}: a goal is done! Collect the reward.', '{0}: ett mål är klart! Hämta belöningen.'], tr(W.handelse().namn)), 'stjarna'); }
  else if(n === 'husKlart'){ konfetti(40, sx(Gm.HUSX), sy(Gm.BAS - 40)); spela('jubel'); }
  else if(n === 'betalt'){
    // mynten flyger från huset till kassan, stjärnorna till nivåbrickan
    for(let i = 0; i < 6; i++) T.flyg.push({ ikon: 'mynt', x0: sx(d.x), y0: sy(d.y), x1: sx(R.KASSA.x + 42), y1: sy(R.KASSA.y + 10), t0: T.t + i * 0.06, dur: 0.7, mal: 'kassa' });
    for(let i = 0; i < d.stj; i++) T.flyg.push({ ikon: 'stjarna', x0: sx(d.x), y0: sy(d.y) - 20, x1: 60 + 18, y1: ST + 8 + 16, t0: T.t + 0.2 + i * 0.2, dur: 0.9, mal: 'niva' });
    T.hall.kassa = T.t + 0.8;
    if(S().hus === 1 && !guideKlar()) {} else if(S().hus % 10 === 0) rate.gladStund('hus' + S().hus, W.speldagar());
    kollaStartpaket();
  }
  else if(n === 'kassa'){
    const n2 = Math.min(10, 3 + Math.floor(Math.log10(d.m + 1) * 2));
    for(let i = 0; i < n2; i++) T.flyg.push({ ikon: 'mynt', x0: sx(R.KASSA.x + 42), y0: sy(R.KASSA.y + 6), x1: myntRuta().x + 18, y1: myntRuta().y + 22, t0: T.t + i * 0.05, dur: 0.6, mal: 'mynt' });
    T.hall.mynt = T.t + 0.6; spela('kassa');
  }
  else if(n === 'niva'){ spela('fanfar'); konfetti(110); T.avtack = T.t; setTimeout(() => koa('niva', { niva: d }), 1200); h('niva_upp', { plats: 'niva' + d }); rate.gladStund('niva' + d, W.speldagar()); }
  else if(n === 'flyttat'){ spela('fanfar'); konfetti(120); toast(tr(['Welcome to {0}! Every house pays {1}% more.', 'Välkommen till {0}! Varje hus betalar {1} % mer.'], tr(D.STADER[d].namn), Math.round(D.STADBONUS * 100 * d)), 'stad'); }
  else if(n === 'allaKlara'){ spela('fanfar'); konfetti(140); koa('allaKlara'); h('alla_klara'); }
  else if(n === 'saknar'){ if(d.bultar){ spela('oj'); toast(tr(['Not enough gold bolts.', 'Inte tillräckligt med guldbultar.']), 'bult'); oppna('butik', null, 'bultar'); h('butik_oppnad', { plats: 'saknar_bultar' }); } }
  else if(n === 'byggt'){
    const p = R.PLATS[d === 'betong' ? 'blandare' : d], px = p ? p.x + 28 : Gm.KRANX, py = p ? p.y + 30 : Gm.BAS - 4;
    spela('mont'); konfetti(30, sx(px), sy(py - 20)); T.nytt[d] = T.t; h('station_byggd', { plats: d });
    V.damm.push({ x: px - 10, y: py, t: V.t, stor: true }, { x: px + 10, y: py, t: V.t + 0.1, stor: true });
  }
  else if(n === 'uppgraderat'){ spela('kop'); T.nytt[d] = T.t; }
  else if(n === 'anstallt'){ spela('kop'); }
  else if(n === 'verktyg'){ if(d == null) spela('kop'); else nyMaskin(d); }
  else if(n === 'uppdragKlart'){ toast(tr(['Mission complete! Collect the bolts from Uncle Tore.', 'Uppdraget är klart! Hämta bultarna hos farbror Tore.']), 'uppdrag'); }
  else if(n === 'uppdragBonus'){ toast(tr(['All three missions done: +{0} gold bolts!', 'Alla tre uppdragen klara: +{0} guldbultar!'], W.regler().uppdragBonus), 'bult'); }
  else if(n === 'kranKo'){ if(guideKlar() && !S().erbj.guldkranVisad && S().sessioner >= 2 && farErbjuda('guldkran')){ S().erbj.guldkranVisad = NU(); visaErbj('guldkran', 'kranko'); } }
  else if(n === 'rusning'){ spela('fanfar'); konfetti(40); }
  else if(n === 'bradskaKlar'){ if(d){ toast(tr(['Just in time! The customer pays triple.', 'Precis i tid! Kunden betalar tre gånger så mycket.']), 'klocka'); konfetti(50); h('bradska_i_tid'); } else h('bradska_for_sent'); }
});
// en sak flyger i en båge till en räknare (K17)
function flygTill(ikon, x, y, n, mal = 'mynt'){
  const r = mal === 'mynt' ? myntRuta() : bultRuta();
  for(let i = 0; i < n; i++) T.flyg.push({ ikon, x0: x, y0: y, x1: r.x + 18, y1: r.y + 22, t0: T.t + i * 0.06, dur: 0.55, mal });
  T.hall[mal] = T.t + 0.55;
}

// regn och snö faller över gården (rapporten s6); måleriet får droppar över sig när det regnar
function ritaVader(){
  const vd = T.vd; if(!vd || !(vd.regn || vd.sno)) return;
  if(vd.regn && W.harStation('maleri') && guideKlar() && !T.modal && T.regnBlock !== vd.block){ T.regnBlock = vd.block; toast(tr(['It is raining: the paint dries slower in the paint shop.', 'Det regnar: färgen torkar långsammare i måleriet.']), 'pensel'); }
  const x0 = sx(0), w2 = Gm.W * 2, y0 = TOPP, hh = BOTT - TOPP;
  if(vd.regn){ g.fillStyle = 'rgba(120,150,200,.7)';
    for(let i = 0; i < 60; i++){ const x = x0 + ((i * 53 + T.t * 30) % w2), y = y0 + ((i * 97 + T.t * 420) % hh); g.fillRect(jamn(x), jamn(y), 2, 10); }
    if(W.harStation('maleri')){ const p = R.PLATS.maleri; for(let i = 0; i < 3; i++){ const a = (T.t * 1.2 + i / 3) % 1; g.fillStyle = `rgba(90,150,220,${1 - a})`; g.fillRect(sx(p.x + 18 + i * 10), sy(p.y - 8 + a * 8), 4, 6); } } }
  else { g.fillStyle = 'rgba(248,250,252,.9)';
    for(let i = 0; i < 50; i++){ const x = x0 + ((i * 61 + Math.sin(T.t + i) * 8 + T.t * 8) % w2 + w2) % w2, y = y0 + ((i * 89 + T.t * 50) % hh); g.fillRect(jamn(x), jamn(y), i % 3 ? 2 : 4, i % 3 ? 2 : 4); } }
}
// händelsen (rapporten s7): en skylt överst på gården med tiden kvar; den öppnar rutan med målen
const tidKvar = (ms) => { const m = Math.max(0, Math.floor(ms / 60000)), d = Math.floor(m / 1440), h2 = Math.floor(m / 60) % 24; return d ? tr(['{0} d {1} h', '{0} d {1} h'], d, h2) : tr(['{0} h {1} min', '{0} h {1} min'], h2, m % 60); };
function ritaHandelse(){
  const hd = W.handelse(); if(!hd) return;
  const s = S(); if(!s.visat['h_' + hd.id] && !T.modal){ s.visat['h_' + hd.id] = 1; W.spara(); koa('handelse'); }
  const namn = tr(hd.namn), tk = tidKvar(hd.slut - NU()), w = Math.max(bredd(namn, 13, true), bredd(tk, 11)) + 48, x = sx(4), y = Math.max(TOPP + 6, sy(2)), vant = W.handelseVantar();
  g.fillStyle = INK; g.fillRect(x, y, w, 38); g.fillStyle = '#84aed0'; g.fillRect(x, y + 36, w, 2);
  rit(R.hjalmIkon(hd.hjalm), x + 4, y + 3);
  txt(namn, x + 40, y + 12, { size: 13, bold: true, farg: KRAM }); txt(tk, x + 40, y + 28, { size: 11, farg: '#d2e8f6' });
  if(vant){ const p = Math.abs(Math.sin(T.t * 4)); g.fillStyle = ROD; g.fillRect(x + w - 10, y - 4 - p * 3, 12, 12); }
  yta(x, y, w, 38, () => { spela('klick'); oppna('handelse'); }, 'handelse');
}
// ================= byggarbetsplatsen =================
const PLATS_FOR = (id) => R.PLATS[id === 'betong' ? 'blandare' : id];
const TOMKRAN_X = Gm.W - 58;
const JATTE_X = 118;          // jättebygget vid horisonten, till höger om tomten   // den tomma kranplatsen inne på skärmen (rapporten u3)
const VERK = ['lager', 'snickarbod', 'blandare', 'maleri', 'el', 'glas'];
function ritaGard(){
  const s = S(), fi = T.fi, o = s.order, b = W.bygget(o.niva);
  ritG(R.mark(s.niva, W.stadNr()), 0, 0);
  // väder och tid på dygnet (rapporten s6): kvällshimmel, grå regnhimmel, snö på marken på vintern
  const vd = W.vader(); T.vd = vd;
  if(vd.kvall || vd.regn || vd.sno){ const y0 = sy(0), y1 = sy(Gm.BAS - 4), hh = y1 - y0, w2 = Gm.W * 2;
    if(vd.kvall){ g.fillStyle = 'rgba(46,34,96,.5)'; g.fillRect(sx(0), y0, w2, hh * 0.6); g.fillStyle = 'rgba(70,50,110,.38)'; g.fillRect(sx(0), y0 + hh * 0.6, w2, hh * 0.25); g.fillStyle = 'rgba(232,130,90,.3)'; g.fillRect(sx(0), y0 + hh * 0.85, w2, hh * 0.15); }
    if(vd.regn || vd.sno){ g.fillStyle = vd.regn ? 'rgba(96,104,120,.32)' : 'rgba(200,210,224,.25)'; g.fillRect(sx(0), y0, w2, hh); } }
  ritG(R.stad(s.hus, s.niva, vd.kvall, vd.vinter), 0, 0);
  if(vd.vinter){ g.fillStyle = '#f4f6fa'; for(let x = 0; x < Gm.W; x += 2){ const k = ((x * 37) % 5) < 2 ? 1 : 0; g.fillRect(sx(x), sy(Gm.BAS - 3 - k), 4, (2 + k) * 2); } }
  // staden: varje hus går att trycka på, och en gång om dagen guppar ett mynt över ett av dem (rapporten s5)
  if(guideKlar()){ const n = Math.min(40, s.hus);
    for(let i = 0; i < n; i++){ const sh = R.stadHus(i); yta(sx(sh.x), sy(sh.botten - sh.h), Math.max(24, sh.w * 2), sh.h * 2, () => { spela('klick'); oppna('stad', { i }); }, 'stad' + i); }
    if(W.hyraKlar() && n && !V.kranStyr){ const sh = R.stadHus(n - 1), p = Math.abs(Math.sin(T.t * 3)); rit(R.ikon('mynt'), sx(sh.x + sh.w / 2) - 16, sy(sh.botten - sh.h) - 34 - p * 6); } }
  // veckans jättebygge vid horisonten, en etapp per hämtad etapp (rapporten s2/m10)
  if(guideKlar()){ const v = W.vecka(); ritG(R.jatte(W.veckobygget().id, Math.min(5, v.tagna)), JATTE_X, Gm.BAS - 4 - R.JATTE.h); }
  for(const m of T.moln){ m[0] += 1.2 * (T.dt || 0);   // bildpunkter per sekund, lika fort på 60 och 120 Hz (rapporten a9)
    if(m[0] > Gm.W + 10) m[0] = -40; ritG(R.moln(m[1] & 1), m[0], m[1]); }
  // huset (flyttar ut i staden när kunden har fått nycklarna)
  const hb = R.hus(b, W.husLage(o), fi >> 3), hx = Gm.HUSX - (hb.width >> 1), hy = Gm.BAS + 3 - hb.height;
  if(!o.klar && !V.utflytt){ const tx = sx(Gm.HUSX - (b.w >> 1) - 3), ty = sy(Gm.BAS - R.husHojd(b) - 1), tw = (b.w + 6) * 2, th = sy(Gm.BAS + 1) - ty;
    g.fillStyle = 'rgba(255,246,226,.32)'; g.fillRect(tx, ty, tw, th);
    g.fillStyle = 'rgba(54,88,124,.75)'; for(let x = 0; x < tw; x += 8){ g.fillRect(tx + x, ty, 4, 2); } for(let y = 0; y < th; y += 8){ g.fillRect(tx, ty + y, 2, 4); g.fillRect(tx + tw - 2, ty + y, 2, 4); }
    g.fillStyle = 'rgba(232,188,120,.9)'; g.fillRect(tx - 4, sy(Gm.BAS + 1), tw + 8, 4); }
  if(V.utflytt){ const a = Math.min(1, V.utflytt.t / 1.1); ritG(hb, hx, hy - a * a * 30, 1 - a); } else ritG(hb, hx, hy);
  // hissen
  if(W.harStation('hiss') && b.van > 1){ const hl = W.hissLage(), th = b.van * R.VAN_H + 6; ritG(R.hissTorn(th), R.HISSX(b.w) - 5, Gm.BAS - th);
    if(hl){ ritG(R.hissKorg(hl.bar), hl.x - 7, hl.y - 11); } }
  // kranen
  if(W.harStation('kran')){
    const kl = W.kranLage(), guld = W.guldkran();
    ritG(R.kranTorn(guld), Gm.KRANX - 11, Gm.KRANTOPP);
    ritG(R.kranBom(guld), 0, Gm.BOM - 6);
    ritG(R.kranVagn(), kl.x - 5, Gm.BOM + 3);
    R.kranLina(g, sx(kl.x) - 1, sy(Gm.BOM + 8), sy(kl.y + 1));
    // spelaren styr kroken (rapporten s1): väggen svajar efter fingret, målet blinkar på huset
    const sv = kl.styr ? (T.svaj = (T.svaj || 0) * 0.85 + ((T.krokFore ?? kl.x) - kl.x) * 0.5, T.krokFore = kl.x, Math.max(-4, Math.min(4, T.svaj))) : (T.svaj = 0, T.krokFore = null, 0);
    if(kl.styr && V.kran){ const [mx, my] = W.vaggPlats(V.kran.mal), bw2 = Math.round(b.w / b.vpv), on = (T.fi >> 3) & 1, nara = Math.abs(kl.x - mx) <= 2;
      g.fillStyle = nara ? 'rgba(120,220,90,.55)' : on ? 'rgba(246,208,80,.6)' : 'rgba(246,208,80,.25)';
      g.fillRect(sx(mx - bw2 / 2), sy(my - R.VAN_H / 2), bw2 * 2, R.VAN_H * 2);
      g.fillStyle = nara ? '#4c8a36' : '#c8642a'; const ox = sx(mx - bw2 / 2), oy = sy(my - R.VAN_H / 2), ow = bw2 * 2, oh = R.VAN_H * 2;
      g.fillRect(ox, oy, ow, 2); g.fillRect(ox, oy + oh - 2, ow, 2); g.fillRect(ox, oy, 2, oh); g.fillRect(ox + ow - 2, oy, 2, oh);
      g.fillStyle = 'rgba(42,28,30,.5)'; for(let yy = sy(kl.y + 14); yy < sy(my - R.VAN_H / 2); yy += 8) g.fillRect(sx(kl.x) - 1, yy, 2, 4);
      const tt = tr(['Drag the hook to the yellow spot and let go!', 'Dra kroken till den gula platsen och släpp!']), tw = bredd(tt, 13, true) + 20, tx = Math.max(6, Math.min(Wd - tw - 6, sx(Gm.HUSX) - tw / 2)), ty = sy(Gm.BOM - 22);
      g.fillStyle = INK; g.fillRect(jamn(tx), ty, jamn(tw), 26); g.fillStyle = '#f6d050'; g.fillRect(jamn(tx), ty + 24, jamn(tw), 2);
      txt(tt, tx + tw / 2, ty + 12, { size: 13, bold: true, align: 'center', farg: KRAM });
      if(!V.kranStyr.rord){ const p = (T.t * 0.8) % 1; rit(R.ikon('hand'), sx(kl.x + (mx - kl.x) * p) - 8, sy(kl.y) + 20); } }
    ritG(R.krok(), kl.x - 4 + sv * 0.4, kl.y);
    if(kl.bar) ritG(R.sak('vagg'), kl.x - 6 + sv, kl.y + 7);
  } else if(s.niva >= D.STATIONER.kran.niva - 1){ ritG(R.tomPlats(s.niva < D.STATIONER.kran.niva), TOMKRAN_X, Gm.BAS - 37); }
  // delen som monteras glider i en båge från upplaget till sin plats och landar med damm (rapporten a2)
  if(V.montera && V.montera.T !== 'vaggU' && V.montera.tot){ const m = V.montera, a = Math.min(1, 1 - Math.max(0, m.t) / m.tot), e = a * a * (3 - 2 * a), u = R.UPPLAG();
    ritG(R.sak(m.T), u.x - 5 + (m.x - u.x) * e, u.y - 13 + (m.y - 4 - u.y + 12) * e - Math.sin(e * Math.PI) * 10); }
  // högarna: upplaget vid tomten och väggarna vid kranfoten
  const upp = R.UPPLAG(); let k = 0;
  for(const [T2, n] of Object.entries(V.upplag)) for(let i = 0; i < n && k < 8; i++, k++) ritG(R.sak(T2), upp.x - 6 + (k % 4) * 4, upp.y - 11 - (k >> 2) * 3);
  for(let i = 0; i < Math.min(6, V.kranfot); i++) ritG(R.sak('vagg'), R.KRANFOT().x - 6 + (i & 1) * 2, R.KRANFOT().y - 11 - i * 2);
  // stationerna
  for(const id of VERK){
    const p = R.PLATS[id], eg = id === 'blandare' && W.harStation('betong') ? 'betong' : id, lv = s.st[eg] | 0;
    const skak = T.skak['st_' + id] && T.t - T.skak['st_' + id] < 0.35 ? Math.sin((T.t - T.skak['st_' + id]) * 60) * 2 : 0;
    if(lv > 0 || id === 'lager'){
      const v = W.verkLage(eg), jobbar = !!v.pagar, nyss = T.nytt[eg] && T.t - T.nytt[eg] < 0.4 ? 1 - (T.t - T.nytt[eg]) / 0.4 : 0;
      const bild = R.station(eg, Math.max(1, lv), jobbar ? fi : 0);
      if(nyss){ const sk = 1 - nyss * 0.3; g.save(); g.translate(sx(p.x + 28), sy(p.y + 38)); g.scale(sk, sk); rit(bild, -56, -R.STH * 2); g.restore(); }
      else ritG(bild, p.x + skak, p.y + 38 - R.STH);
      if(v.knack > 0) for(let i = 0; i < 3; i++) ritG(R.gnista(i + fi), p.x + 21 + i * 6, p.y + 13 - i * 2);
      // mätaren för delen som görs, och de färdiga delarna i en hög vid dörren
      if(jobbar && v.tot){ R.matare(g, sx(p.x + 14), sy(p.y - 8), 28, 4, 1 - v.t / v.tot, 'gul'); }
      v.ut.forEach((T2, i) => { if(i < 4) ritG(R.sak(T2), p.x + 37 + (i & 1) * 5, p.y + 27 - (i >> 1) * 4); });
      if(v.ko.length) for(let i = 0; i < Math.min(3, v.ko.length); i++) ritG(R.sak(D.DELAR[v.ko[i]].ra), p.x + 3 + i * 4, p.y + 28);
    } else {
      const las = s.niva < D.STATIONER[id].niva;
      if(s.niva >= D.STATIONER[id].niva - 1) ritG(R.tomPlats(las), p.x, p.y + 38 - R.STH);
      else { ritG(R.tomPlats(true), p.x, p.y + 38 - R.STH, 0.55); }
    }
  }
  // kassan
  ritG(R.kassa(Math.min(6, Math.ceil(Math.log10(S().kassa + 1))), fi >> 2), R.KASSA.x, R.KASSA.y - 6);
  // Platschefen när kassan har stått orörd i mer än en timme, en gång per dag (rapporten p5)
  if(s.kassa > 0){ if(!s.kassaSedan) s.kassaSedan = NU(); } else s.kassaSedan = 0;
  const lappDag = s.visat.chefLapp === W.dagId();
  if(!W.platschef() && guideKlar() && s.kassa > 0 && s.kassaSedan && NU() - s.kassaSedan > 3600e3 && (lappDag ? T.chefLapp : farErbjuda('platschef'))){
    if(!lappDag){ markErbj('platschef'); s.visat.chefLapp = W.dagId(); T.chefLapp = true; h('erbjudande_visat', { plats: 'kassalapp' }); W.spara(); }
    const lt = tr(['The Site Manager empties it for you', 'Platschefen tömmer den åt dig']), lw = jamn(Math.min(Wd - 20, bredd(lt, 11, true) + 40)), lx = jamn(Math.min(Wd - lw - 8, sx(R.KASSA.x + 25) - lw / 2)), ly = sy(R.KASSA.y - 9) - 52;
    rit(R.lapp(lw >> 1, 14), lx, ly); rit(R.ikon('platschef'), lx + 2, ly - 2); txt(lt, lx + 34, ly + 14, { size: 11, bold: true, max: lw - 38 });
    yta(lx, ly, lw, 28, () => { spela('klick'); T.chefLapp = false; koa('erbj', { k: 'platschef' }); }, 'chefslapp');
  } else if(s.kassa <= 0) T.chefLapp = false;
  if(S().kassa > 0){ const p = Math.abs(Math.sin(T.t * 3)); txt('+' + fmt(T.vis.kassa), sx(R.KASSA.x + 25), sy(R.KASSA.y - 9) - p * 3, { size: 13, bold: true, align: 'center', farg: '#fff0a0', kant: INK }); }
  ritaMaskiner();
  // betongbilen
  if(V.bil) ritG(R.betongbil(V.bil.dir, fi), V.bil.x - 20, V.bil.y - 19);
  // arbetslaget, sorterat uppifrån och ner
  const folk = V.gubbar.map(w => ({ w, y: w.y })).concat(V.kund ? [{ k: V.kund, y: V.kund.y }] : []).sort((a, c) => a.y - c.y);
  for(const f of folk){
    if(f.k){ const k = f.k; ritG(kundBild(k.i, k.dir, k.lage === 'jubel' ? 'jubel' : k.lage === 'vantar' ? 'kors' : 'gar', Math.floor(k.f)), k.x - 7, k.y - 20);
      if(k.lage === 'jubel'){ ritG(R.nyckel(), k.x - 6, k.y - 32 - Math.abs(Math.sin(T.t * 6)) * 3); } continue; }
    const w = f.w, pose = w.bar ? 'bar' : w.fas === 'lastar' ? 'bar' : w.gar ? 'gar' : 'sta';
    if(w.ny > 0){ continue; }
    const karra = w.bar === 'sten' || w.bar === 'grund';
    ritG(arbetare({ hud: w.utse.hud, hjalm: S().hjalm }, w.dir === 1 && !w.gar ? 0 : w.dir, karra ? (w.gar ? 'gar' : 'sta') : pose, Math.floor(w.f)), w.x - 7, w.y - 20);
    if(karra) ritG(skottkarra(w.dir, w.bar), w.x + (w.dir === 2 ? -19 : w.dir === 3 ? 4 : -8), w.y - 10);
    else if(w.bar) ritG(R.sak(w.bar), w.x - 6, w.y - 29);
  }
  // kunden vill ha en viss färg: en färgburk guppar över måleriet tills färgen är vald (rapporten s8)
  if(guideKlar() && W.kanValjaFarg() && W.harStation('maleri') && !o.fargVal){ const p = R.PLATS.maleri, b2 = Math.abs(Math.sin(T.t * 3)), bx = sx(p.x + 28) - 22, by = sy(p.y) - 30 - b2 * 4;
    rit(R.pratbubbla(26, 22), bx - 4, by - 6); g.fillStyle = INK; g.fillRect(bx + 4, by + 2, 20, 20); g.fillStyle = R.kroppFarg(o.onskar); g.fillRect(bx + 6, by + 4, 16, 16); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(bx + 6, by + 4, 16, 2);
    txt('?', bx + 34, by + 12, { size: 16, bold: true, align: 'center', farg: INK }); }
  // brådskande beställning: kunden står vid grinden med ett utropstecken (rapporten s3)
  if(o.bradskaErbj && guideKlar() && !o.klar){ const bx = 14, by = Gm.GATA - 4, p = Math.abs(Math.sin(T.t * 4));
    ritG(kundBild(o.kund, 0, 'sta', fi), bx - 7, by - 20);
    const ux = sx(bx) - 14, uy = sy(by - 37) - p * 4; g.fillStyle = INK; g.fillRect(ux - 2, uy - 2, 32, 30); g.fillStyle = ROD; g.fillRect(ux, uy, 28, 26);
    txt('!', ux + 14, uy + 13, { size: 20, bold: true, align: 'center', farg: KRAM }); txt('×3', ux + 36, uy + 13, { size: 13, bold: true, farg: '#fff0a0', kant: INK }); }
  // damm där en del sattes på plats, flytande texter
  for(const d of V.damm){ const a = (V.t - d.t) / 0.7, i = Math.min(3, Math.floor(a * 4)); ritG(R.damm(i), d.x - 6 - (d.stor ? 6 : 0), d.y - 4, 1 - a); if(d.stor) ritG(R.damm(i), d.x + 2, d.y - 2, 1 - a); }
  for(const f of V.flyt){ const a = (V.t - f.t) / 1.4; txt(f.text, sx(f.x), sy(f.y) - a * 26, { size: 13, bold: true, align: 'center', farg: '#fff0a0', kant: INK }); }
  ritaOrderSkylt();
}
// maskinparken längs gatan; drönaren svävar över tomten
function ritaMaskiner(){
  const n = W.antalMaskiner();
  for(const i of D.MASKINER.map((_, i) => i).filter(i => i < n).sort((a, b) => R.MASKINPLATS[D.MASKINER[a].id].y - R.MASKINPLATS[D.MASKINER[b].id].y)){ const id = D.MASKINER[i].id, pl = R.MASKINPLATS[id], b = R.maskin(id, T.fi), a = T.nytt['m_' + id] ? Math.min(1, (T.t - T.nytt['m_' + id]) / 0.5) : 1, luft = id === 'dronare';
    const dx = luft ? Math.round(Math.sin(T.t * 0.5) * 22) : 0, dy = luft ? Math.round(Math.sin(T.t * 1.7) * 3) : 0;
    ritG(b, pl.x + dx - (luft ? 0 : Math.round((1 - a) * (1 - a) * 60)), pl.y + dy - b.height, luft ? a : 1); }
}
// skylten över tomten: vad som byggs, för vem och hur långt det har kommit
const etikett = (o) => o.dag || o.perfekt || o.bradska || (o.onskar && !o.klar);
function etikettRad(text, cx, y, farg, emax, fargruta){
  const size = passa(text, emax - 20 - (fargruta ? 20 : 0), 12, 8), tw = bredd(text, size, true), w = jamn(tw + 20 + (fargruta ? 20 : 0)), x = jamn(cx - w / 2);
  rit(R.bricka(w >> 1, 11), x, y);
  if(fargruta){ g.fillStyle = INK; g.fillRect(x + 6, y + 4, 14, 14); g.fillStyle = fargruta; g.fillRect(x + 8, y + 6, 10, 10); }
  txt(text, x + w / 2 + (fargruta ? 8 : 0), y + 10, { size, bold: true, align: 'center', farg });
}
function ritaOrderSkylt(){
  const o = S().order, w = 172, b = W.bygget(o.niva);
  const min = Math.max(TOPP + 2, W.harStation('kran') ? sy(Gm.BOM + 8) : 0), vill = sy(Gm.BAS - R.husHojd(b) - 3) - 40 - (etikett(o) ? 24 : 0), uppe = vill < min - 8 && W.harStation('kran'), y = jamn(uppe ? TOPP + 2 : Math.max(min, vill)), x = uppe ? sx(3) : jamn(sx(Gm.HUSX) - w / 2);
  rit(R.bricka(w >> 1, 19), x, y);
  let namn = tr(D.KUNDER[o.kund]) + ': ' + husNamn(o.niva);
  const nmax = w - 26 - bredd(W.delar(o).n <= 40 ? tr(['{0}/{1} parts', '{0}/{1} delar'], W.delar(o).k, W.delar(o).n) : '100 %', 12, true);
  if(bredd(namn, 11, true) > nmax) namn = husNamn(o.niva);   // hellre bara huset än ett avhugget namn
  txt(namn, x + 10, y + 12, { size: passa(namn, nmax, 13, 10), bold: true, farg: o.dag ? '#fff0a0' : KRAM, max: nmax });
  // delarna räknas på skylten (rapporten m2): «2/4 delar», och för stora hus procent
  const dl = W.delar(o), dt = dl.n <= 40 ? tr(['{0}/{1} parts', '{0}/{1} delar'], dl.k, dl.n) : Math.floor(W.andel() * 100) + ' %';
  txt(dt, x + w - 10, y + 12, { size: 12, bold: true, align: 'right', farg: '#fff0a0' });
  R.matare(g, x + 8, y + 24, (w - 16) >> 1, 4, W.andel(), o.klar ? 'gul' : 'gron');
  const mx = uppe ? x + w + 4 + (Gm.W * 2 - w - 14) / 2 : x + w / 2, ey = uppe ? y + 8 : y + 38, emax = uppe ? Gm.W * 2 - w - 14 : Wd - 12;
  if(o.bradska && !o.klar){ const kvar = Math.max(0, Math.ceil((o.bradska.slut - NU()) / 1000)), mm = Math.floor(kvar / 60), ss = String(kvar % 60).padStart(2, '0');
    etikettRad(kvar > 0 ? tr(['Rush order ×3 · {0}', 'Brådskande ×3 · {0}'], mm + ':' + ss) : tr(['Too late for ×3, finish anyway', 'För sent för ×3, bygg klart ändå']), mx, ey, kvar > 0 ? (kvar < 20 && (T.fi & 4) ? '#ff9a7a' : '#fff0a0') : '#d8d0c4', emax); }
  else if(o.dag) etikettRad(tr(['Today\'s customer: double pay', 'Dagens kund: dubbel betalning']), mx, ey, '#fff0a0', emax);
  else if(o.perfekt) etikettRad(tr(['Perfect lift: double pay', 'Perfekt lyft: dubbel betalning']), mx, ey, '#fff0a0', emax);
  else if(o.onskar && !o.klar){ const fn = tr(D.FARGVAL.find(f => f.id === o.onskar).namn); etikettRad(o.fargVal === o.onskar ? tr(['Right colour: {0}', 'Rätt färg: {0}'], fn) : tr(['Wants it {0}', 'Vill ha det {0}'], fn), mx, ey, '#fff0a0', emax, R.kroppFarg(o.onskar)); }
  yta(x, y, w, 38, () => { spela('klick'); oppna('order'); }, 'orderskylt');
}
// tryckytorna på gården (läggs först, så att HUD och rutor ligger ovanpå)
function gardYtor(){
  const s = S();
  if(guideKlar() && W.kanValjaFarg() && W.harStation('maleri') && !s.order.fargVal){ const p = R.PLATS.maleri; yta(sx(p.x + 28) - 32, sy(p.y) - 44, 64, 52, () => { spela('klick'); oppna('farg'); }, 'fargval'); }
  if(guideKlar() && s.order.bradskaErbj && !s.order.klar) yta(sx(14) - 30, sy(Gm.GATA - 4) - 96, 100, 100, () => { spela('klick'); oppna('bradska'); }, 'bradska');
  if(guideKlar()) yta(sx(JATTE_X), sy(Gm.BAS - 4 - R.JATTE.h), R.JATTE.w * 2, R.JATTE.h * 2, () => { spela('klick'); oppna('uppdrag'); T.scroll = 9999; }, 'jatte');
  for(const id of VERK){
    const p = R.PLATS[id], eg = id === 'blandare' && W.harStation('betong') ? 'betong' : id, finns = id === 'lager' || (s.st[eg] | 0) > 0;
    yta(sx(p.x), sy(p.y), p.w * 2, p.h * 2, () => {
      if(finns){ const ok = W.knacka(eg); if(ok){ T.nytt['puff_' + id] = T.t; } if(!guideKlar()) guideTryck('st_' + id); }
      else { spela('klick'); oppna('station', { id }); }
    }, 'st_' + id);
  }
  if(!W.harStation('kran') && s.niva >= D.STATIONER.kran.niva) yta(sx(TOMKRAN_X), sy(Gm.BAS - 32), 112, 64, () => { spela('klick'); oppna('station', { id: 'kran' }); }, 'tomkran');
  const b = W.bygget(s.order.niva), hh = R.husHojd(b);
  yta(sx(Gm.HUSX - b.w / 2 - 6), sy(Gm.BAS - hh - 4), (b.w + 12) * 2, (hh + 10) * 2, () => { if(!W.skyndaMontering()) { spela('knack'); } }, 'huset');
  yta(sx(R.KASSA.x - 2), sy(R.KASSA.y - 10), (R.KASSA.w + 4) * 2, (R.KASSA.h + 12) * 2, () => {
    const m = W.tomKassa(); if(!m){ spela('oj'); T.skak.kassa = T.t; toast(tr(['The cash box is empty. Finished houses pay into it.', 'Kassan är tom. Färdiga hus betalar in hit.']), 'kassa'); }
    if(!guideKlar()) guideTryck('kassa');
  }, 'kassa');
}

// ================= HUD =================
const myntRuta = () => T.hud?.mynt || { x: 100, y: ST + 8, w: 100, h: 44 };
const bultRuta = () => T.hud?.bult || { x: 210, y: ST + 8, w: 80, h: 44 };
function ritaHUD(){
  const s = S(), y = ST + 8, hh = 44;
  T.hud = {};
  // ⏸ paus (K8) och nivån
  knapp(8, y, 44, 52, '', () => oppna('paus'), { ikon: 'pause', farg: 'natt', id: 'hudpaus' });
  txt(tr(['Pause', 'Paus']), 30, y + 44, { size: 10, bold: true, align: 'center', farg: KRAM, max: 42 });
  const nb = Wd < 400 ? 66 : 76, nx = 56, studsN = T.studs.niva && T.t - T.studs.niva < 0.3 ? -4 : 0;
  rit(R.bricka(nb >> 1, 26), nx, y + studsN);
  rit(R.ikon('stjarna'), nx + 2, y + 2 + studsN);
  const nt = tr(['Lv {0}', 'Nv {0}'], s.niva);
  txt(nt, nx + 34, y + 18 + studsN, { size: passa(nt, nb - 38, 15, 9), bold: true, farg: '#fff0a0', max: nb - 36 });
  const m = W.aktuellaMal(); R.matare(g, nx + 6, y + 38, (nb - 12) >> 1, 4, m.length ? m.reduce((a, x) => { const [v, n] = W.malVarde(x); return a + Math.min(1, v / n); }, 0) / m.length : 1, 'gul');
  yta(nx, y, nb, 52, () => { spela('klick'); oppna('mal'); }, 'hudniva');
  // mynt och bultar (öppnar butiken, K22)
  const gw = 52, rest = Wd - 8 - nx - nb - 6 - gw - 6 - 6, mw = jamn(rest * 0.58), bw = jamn(rest - mw - 6);
  const mx = nx + nb + 6, sM = T.studs.mynt && T.t - T.studs.mynt < 0.25 ? -4 : 0;
  rit(R.bricka(mw >> 1, 26), mx, y + sM); rit(R.ikon('mynt'), mx + 2, y + 10 + sM);
  txt(fmt(T.vis.mynt), mx + 36, y + 26 + sM, { size: passa(fmt(T.vis.mynt), mw - 40, 17, 9), bold: true, farg: KRAM, max: mw - 38 });
  T.hud.mynt = { x: mx, y, w: mw, h: hh };
  yta(mx, y, mw, 52, () => { spela('klick'); oppna('butik', null, 'bultar'); h('butik_oppnad', { plats: 'hud_mynt' }); }, 'hudmynt');
  const bx = mx + mw + 6, sB = T.studs.bultar && T.t - T.studs.bultar < 0.25 ? -4 : 0;
  rit(R.bricka(bw >> 1, 26), bx, y + sB); rit(R.ikon('bult'), bx - 4, y + 10 + sB);
  txt(fmt(T.vis.bultar), bx + 26, y + 26 + sB, { size: passa(fmt(T.vis.bultar), bw - 30, 17, 9), bold: true, farg: KRAM, max: bw - 28 });
  T.hud.bult = { x: bx, y, w: bw, h: hh };
  yta(bx, y, bw, 52, () => { spela('klick'); oppna('butik', null, 'bultar'); h('butik_oppnad', { plats: 'hud_bultar' }); }, 'hudbult');
  // dagens gåva
  const gx = Wd - 8 - gw;
  knapp(gx, y, gw, 52, '', () => oppna('gava'), { ikon: 'gava', farg: W.gavaIdag() ? 'gul' : 'natt', id: 'hudgava' });
  txt(tr(['Gift', 'Gåva']), gx + gw / 2, y + 44, { size: 10, bold: true, align: 'center', farg: W.gavaIdag() ? INK : KRAM, max: gw - 4 });
  if(W.gavaIdag() && guideKlar()) rit(R.prick(), gx + gw - 12, y - 4);
  // hämtade gåvor: en bricka med en liten stjärna bredvid talet. Den går aldrig ner, inte heller efter en missad dag.
  if(s.dag.index >= 2){ const st = String(Math.min(99, s.dag.index)), tw = bredd(st, 12, true), bw2 = jamn(tw + 30), bx2 = gx - 6, by2 = y - 8;
    g.fillStyle = INK; g.fillRect(bx2, by2, bw2, 20); g.fillStyle = '#f08a3c'; g.fillRect(bx2 + 2, by2 + 2, bw2 - 4, 16);
    rit(R.smaStjarna(), bx2 + 4, by2 + 3); txt(st, bx2 + 22, by2 + 10, { size: 12, bold: true, farg: KRAM }); }
  // tidsrusningen
  if(W.rusning()){ const kvar = (s.rusning - NU()) / 1000, ry = y + 58; rit(R.bricka(60, 14), 8, ry); rit(R.ikon('rusning'), 10, ry - 2);
    txt(tr(['Rush ×2 · {0}', 'Rusning ×2 · {0}'], W.tidText(kvar)), 44, ry + 14, { size: 12, bold: true, farg: '#fff0a0', max: 72 }); }
}
// ================= målet och knappraden =================
const navRuta = (i) => { const w = jamn((Wd - 16 - 18) / 4); return { x: 8 + i * (w + 6), y: NAVY, w, h: 56 }; };
const NAV = [['hammare', ['Build', 'Bygg'], 'bygg', 'gron'], ['arbetare', ['Crew', 'Personal'], 'personal', 'orange'], ['uppdrag', ['Missions', 'Uppdrag'], 'uppdrag', 'bla'], ['butik', ['Shop', 'Butik'], 'butik', 'gul']];
function ritaBotten(){
  const s = S(), y0 = MALY - 6;
  g.fillStyle = INK; g.fillRect(0, y0, Wd, Hd - y0);
  for(let x = 0; x < Wd; x += 16){ g.fillStyle = (x / 16) & 1 ? '#f6d050' : INK; g.fillRect(x, y0, 16, 4); }
  // målet för nästa nivå med siffror och stapel (K10)
  const m = W.aktuellaMal(), ej = m.find(x => !W.malKlart(x)), mw = Wd - 16;
  rit(R.lapp(mw >> 1, 18, false), 8, MALY);
  if(s.allaKlara){ const kan = W.kanFlytta(); rit(R.ikon(kan ? 'stad' : 'krona'), 14, MALY + 2); txt(kan ? tr(['The city is built! Tap to move to {0}.', 'Staden är byggd! Tryck för att flytta till {0}.'], tr(D.STADER[W.stadNr() + 1].namn)) : tr(['The city is built! More is coming in an update.', 'Staden är byggd! Mer kommer i en uppdatering.']), 50, MALY + 18, { size: 13, bold: true, max: mw - 52 });
    if(kan) yta(8, MALY, mw, 36, () => { spela('klick'); oppna('flytta'); }, 'malflytta'); }
  else if(ej){
    const [v, n] = W.malVarde(ej), mal = W.malText(ej);
    rit(R.ikon(W.malIkon(ej)), 14, MALY + 2);
    txt(tr(['Next: {0}', 'Nästa: {0}'], tr(D.BYGGEN[Math.min(10, s.niva + 1)].namn)), 50, MALY + 10, { size: 10, bold: true, farg: INK2, max: mw - 160 });
    txt(mal, 50, MALY + 25, { size: passa(mal, mw - 160, 13, 10), bold: true, max: mw - 158 });
    R.matare(g, 8 + mw - 104, MALY + 8, 30, 6, v / n, 'gron');
    txt(`${fmt(Math.min(v, n))}/${fmt(n)}`, 8 + mw - 10, MALY + 28, { size: 12, bold: true, align: 'right', farg: INK2 });
  }
  if(!(s.allaKlara && W.kanFlytta())) yta(8, MALY, mw, 36, () => { spela('klick'); oppna('mal'); if(!guideKlar()) guideTryck('mal'); }, 'malrad');
  NAV.forEach(([ik, t, mod, farg], i) => { const r = navRuta(i), id = 'nav' + mod, nere = T.tryck?.id === id && T.tryck.inne;
    rit(R.platta(r.w >> 1, r.h >> 1, farg, nere), r.x, r.y);
    const dy = nere ? 6 : 0;
    rit(R.ikon(ik), r.x + (r.w >> 1) - 16, r.y + 2 + dy);
    txt(tr(t), r.x + r.w / 2, r.y + 40 + dy, { size: passa(tr(t), r.w - 8, 13, 10), bold: true, align: 'center', farg: farg === 'gul' ? INK : KRAM, kant: farg === 'gul' ? null : 'rgba(42,28,30,.5)', max: r.w - 6 });
    yta(r.x, r.y, r.w, r.h, () => { spela('klick'); oppna(mod, null, mod === 'butik' ? 'kop' : null);
      if(mod === 'butik') h('butik_oppnad', { plats: 'nav' });
      if(!guideKlar()) guideTryck(id);
    }, id);
    const prick = guideKlar() && ((mod === 'bygg' && nagotAttBygga()) || (mod === 'personal' && nagotAttAnstalla()) || (mod === 'uppdrag' && (W.uppdragVantar() || W.etappVantar())) || (mod === 'butik' && startpaketAktivt()));
    if(prick) rit(R.prick(), r.x + r.w - 14, r.y - 4);
  });
}
function nagotAttBygga(){ const s = S(); return Object.keys(D.STATIONER).some(id => s.niva >= D.STATIONER[id].niva && (s.st[id] | 0) < D.STATION_MAX && W.prisStation(id) != null && s.mynt >= W.prisStation(id) && (s.st[id] | 0) === 0); }
function nagotAttAnstalla(){ const p = W.prisArbetare(); return p != null && S().mynt >= p; }

// ================= rutorna =================
let MR = null;
const HOJ = {};   // listans höjd per ruta, så att rutan inte blir större än innehållet
function ruta(titel, hojd, o = {}){
  g.fillStyle = 'rgba(42,28,30,.6)'; g.fillRect(0, 0, Wd, Hd);
  yta(0, 0, Wd, Hd, () => { if(!o.lasa) stang(); }, 'bakom');
  const w = jamn(Math.min(Wd - 16, 392)), maxH = Hd - ST - SB - 24;
  const auto = hojd === Hd && T.ritar !== 'butik' ? HOJ[T.ritar] : 0, hh = jamn(Math.min(maxH, auto || hojd)), x = jamn((Wd - w) / 2), y = jamn(Math.max(ST + 12, (Hd - hh) / 2));
  rit(R.kort(w >> 1, hh >> 1), x, y);
  yta(x, y, w, hh, () => {}, 'ruta');
  txt(titel, x + 14, y + 14, { size: passa(titel, w - 72, 16, 12), bold: true, farg: KRAM, max: w - 70 });
  if(!o.lasa) knapp(x + w - 50, y + 2, 46, 44, '', stang, { ikon: 'stang', farg: 'natt', id: 'stang' });
  MR = { x, y, w, h: hh, inre: { x: x + 14, y: y + 40, w: w - 32, h: hh - 52 } };
  return MR;
}
function rad(x, y, w, ikon, titel, text, knTxt, fn, o = {}){
  const hh = o.h || 70;
  rit(R.lapp(w >> 1, hh >> 1, !!o.markera), x, y);
  if(ikon) rit(ikon.getContext ? ikon : R.ikon(ikon), x + 10, y + (hh >> 1) - 16);
  const tx = x + (ikon ? 48 : 12), kbw = knTxt != null ? (o.kbw || 104) : 0, tmax = w - (tx - x) - kbw - 12;
  if(text && String(text).length < 14 && bredd(titel, 11, true) > tmax){ const b = txtBryt(titel, tx, y + 14, tmax, { size: 12, bold: true, rad: 14 }); txt(text, tx, y + 18 + b, { size: 12, farg: INK2 }); text = null; }   // lång rubrik på två rader (K4)
  else txt(titel, tx, text ? y + 16 : y + (hh >> 1), { size: passa(titel, tmax, 14, 11), bold: true, max: tmax });
  if(text){ const ryms = Math.max(1, Math.floor((hh - 40) / 13) + 1); let sz = 12; while(sz > 10 && rader(text, tmax, sz).length > ryms) sz--;
    txtBryt(text, tx, y + 33, tmax, { size: sz, farg: INK2, rad: sz + 1 }); }
  if(knTxt != null) return knapp(x + w - kbw - 6, y + (hh >> 1) - 22, kbw, 44, knTxt, fn, { farg: o.farg || 'gron', av: o.av, varfor: o.varfor, id: o.id || titel + knTxt, ikon: o.kIkon, size: 14, alltid: o.alltid });
  return null;
}
// lång lista: rullar, tonas ut nedtill och visar «▼ 3 till» (K6)
function lista(radlista, radH = 76){
  const Ri = MR.inre, tot = radlista.length * radH; HOJ[T.ritar] = tot + Ri.y - MR.y + 14;
  T.smax = Math.max(0, tot - Ri.h); T.scroll = Math.max(0, Math.min(T.smax, T.scroll));
  g.save(); g.beginPath(); g.rect(Ri.x - 6, Ri.y, Ri.w + 12, Ri.h); g.clip();
  const forst = KN.length;
  radlista.forEach((r, i) => { const y = Ri.y + i * radH - T.scroll; if(y + radH < Ri.y || y > Ri.y + Ri.h) return; r(Ri.x, y, Ri.w); });
  KN = KN.slice(0, forst).concat(KN.slice(forst).filter(k => k.y + k.h / 2 > Ri.y && k.y + k.h / 2 < Ri.y + Ri.h));
  g.restore();
  if(T.smax > 0){
    const sh = Ri.h * Ri.h / tot; g.fillStyle = '#a47440'; g.fillRect(Ri.x + Ri.w + 6, Ri.y + (Ri.h - sh) * T.scroll / T.smax, 4, sh);
    const kvar = Math.ceil((tot - T.scroll - Ri.h) / radH);
    if(kvar > 0){ const gr = g.createLinearGradient(0, Ri.y + Ri.h - 40, 0, Ri.y + Ri.h); gr.addColorStop(0, 'rgba(232,188,120,0)'); gr.addColorStop(1, 'rgba(232,188,120,.95)'); g.fillStyle = gr; g.fillRect(Ri.x - 6, Ri.y + Ri.h - 40, Ri.w + 12, 40);
      txt(tr(['+{0} more', '+{0} till'], kvar), Ri.x + Ri.w / 2, Ri.y + Ri.h - 10, { size: 12, bold: true, align: 'center', farg: INK }); }
  }
}
const MODALER = {};
function ritaModal(m, data, alfa = 1, skala = 1){
  const fore = KN.length, spar = T.mdata; T.mdata = data;
  g.save(); g.globalAlpha = alfa;
  if(skala !== 1){ g.translate(Wd / 2, Hd / 2); g.scale(skala, skala); g.translate(-Wd / 2, -Hd / 2); }
  T.ritar = m;
  // första bilden: mät listan osynligt, så att rutan har rätt höjd från början
  if(T.mattM !== m + T.mT){ T.mattM = m + T.mT; const kn = KN; delete HOJ[m]; g.save(); g.globalAlpha = 0; g.beginPath(); g.rect(0, 0, 0, 0); g.clip(); try { MODALER[m]?.(); } catch { /* ritas om direkt nedanför */ } g.restore(); KN = kn.slice(0, fore); }
  try { MODALER[m]?.(); } catch(e){ console.error(e); }
  g.restore(); T.mdata = spar;
  return fore;
}

// ---------- Bygg: stationerna ----------
function saknasText(p){
  const fattas = Math.max(0, p - S().mynt), takt = Math.max(1, S().takt || W.bygget().pris);
  return tr(['Missing {0} coins · about {1}', 'Saknas {0} mynt · ungefär {1}'], fmt(fattas), W.tidText(fattas / takt * 60));
}
function stationRad(id){
  return (x, y, w) => {
    const s = S(), st = D.STATIONER[id], lv = s.st[id] | 0, p = W.prisStation(id), malet = W.aktuellaMal().some(m => m.t === 'station' && m.id === id && !W.malKlart(m));
    const titel = lv ? tr(['{0} · level {1}', '{0} · nivå {1}'], tr(st.namn), lv) : tr(st.namn);
    if(s.niva < st.niva) return rad(x, y, w, 'las', tr(st.namn), tr(['Opens at level {0}: {1}. Finish houses to get there.', 'Öppnas på nivå {0}: {1}. Bygg klart hus för att komma dit.'], st.niva, tr(D.BYGGEN[st.niva].namn)), tr(['Goals', 'Mål']), () => oppna('mal'), { farg: 'natt', id: 'bl' + id });
    if(lv >= D.STATION_MAX || p == null) return rad(x, y, w, 'bock', titel, tr(['Fully upgraded.', 'Fullt utbyggd.']), null, null);
    const kort = s.mynt < p;
    const k = rad(x, y, w, st.ikon, titel, kort ? saknasText(p) : tr(st.text), fmt(p), () => { const ny = !lv; if(W.byggStation(id)){ if(!guideKlar()) guideTryck('bygg_' + id); else if(ny) visaPaGarden(id); } }, { kIkon: 'mynt', id: 'bygg_' + id, markera: malet, av: kort, alltid: false, varfor: () => visaSaknar(p, 'bygg_' + id, titel) });
    if(!guideKlar() && id === T.guideStation) T.guideMal = k;
  };
}
// maskinparken: ett verktyg i taget, lite mer betalt för alla hus, och en ny maskin vid gatan ibland
function maskinRad(){
  return (x, y, w) => {
    const s = S(), n = s.verktyg | 0, p = W.prisVerktyg(), m = W.antalMaskiner(), max = VERKTYG.max, titel = tr(['Machine park · {0}/{1}', 'Maskinparken · {0}/{1}'], n, max);
    const nasta = D.MASKINER[m], text = nasta ? tr(['Every tool makes all houses pay 1% more. {0} at {1} tools.', 'Varje verktyg ger 1 % mer betalt för alla hus. {0} vid {1} verktyg.'], tr(nasta.namn), MASKIN_VID[m]) : tr(['Every tool makes all houses pay 1% more. All machines are here!', 'Varje verktyg ger 1 % mer betalt för alla hus. Alla maskiner är här!']);
    if(p == null) return rad(x, y, w, 'bock', titel, tr(['Fully upgraded.', 'Fullt utbyggd.']), null, null);
    const kort = s.mynt < p;
    rad(x, y, w, 'maskin', titel, kort ? saknasText(p) : text, fmt(p), () => W.kopVerktyg(), { kIkon: 'mynt', id: 'verktyg', av: kort, varfor: () => visaSaknar(p, 'verktyg', tr(['A new tool', 'Ett nytt verktyg'])) });
  };
}
function nyMaskin(i){
  const m = D.MASKINER[i], pl = R.MASKINPLATS[m.id]; if(!m || !pl) return;
  spela('fanfar'); T.nytt['m_' + m.id] = T.t; T.camMal = m.id === 'dronare' ? 0 : T.maxCam;
  konfetti(40, sx(pl.x + 13), sy(pl.y - 10)); V.damm.push({ x: pl.x + 6, y: pl.y, t: V.t, stor: true }, { x: pl.x + 20, y: pl.y, t: V.t + 0.1, stor: true });
  toast(tr(['New machine: {0}!', 'Ny maskin: {0}!'], tr(m.namn)), 'maskin'); h('maskin', { plats: m.id });
}
// en ny verkstad: rutan stängs och kameran glider dit, så att dammet och konfettin syns (rapporten m6/a3)
function visaPaGarden(id){
  const p = R.PLATS[id === 'betong' ? 'blandare' : id], yb = p ? p.y + 19 : Gm.BAS - 40;
  stang(); T.camMal = Math.max(0, Math.min(T.maxCam, yb - (BOTT - TOPP) / 4));
}
// låsta rader fälls ihop till en rad (rapporten u6)
function lastaRad(namn, niva){
  return (x, y, w) => rad(x, y, w, 'las', tr(['{0} more to unlock', '{0} till att låsa upp'], namn.length), tr(['{0}. Next one opens at level {1}.', '{0}. Nästa öppnas på nivå {1}.'], namn.join(', '), niva), tr(['Goals', 'Mål']), () => oppna('mal'), { farg: 'natt', id: 'lasta' });
}
// Bygg: målet för nästa nivå överst, sedan det som går att bygga, och de låsta ihop (rapporten u6)
MODALER.bygg = () => {
  ruta(tr(['Build', 'Bygg']), Hd);
  const s = S(), ids = Object.keys(D.STATIONER).sort((a, b) => D.STATIONER[a].niva - D.STATIONER[b].niva);
  const malet = (id) => W.aktuellaMal().some(m => m.t === 'station' && m.id === id && !W.malKlart(m)), last = (id) => s.niva < D.STATIONER[id].niva;
  const ordning = [...ids.filter(id => !last(id) && malet(id)), ...ids.filter(id => !last(id) && !malet(id))], lasta = ids.filter(last);
  const rl = [];
  for(const id of ordning){ rl.push(stationRad(id)); if(id === 'kran' && W.harStation('kran') && !W.guldkran()) rl.push(iapRad('guldkran', 'bygg')); }
  if(W.verktygOppen()) rl.splice(ordning.filter(malet).length, 0, maskinRad());   // direkt efter målen
  if(lasta.length) rl.push(lastaRad(lasta.map(id => tr(D.STATIONER[id].namn)), D.STATIONER[lasta[0]].niva));
  lista(rl);
};
MODALER.station = () => {
  const id = T.mdata.id, st = D.STATIONER[id];
  const gk = id === 'kran' && W.harStation('kran') && !W.guldkran();
  ruta(tr(st.namn), gk ? 410 : 326);
  const Ri = MR.inre;
  rit(R.station(id, Math.max(1, S().st[id] | 0), T.fi, id === 'kran' && W.guldkran()), jamn(Ri.x + Ri.w / 2 - 56), Ri.y + 4);
  txtBryt(tr(st.text), Ri.x + 4, Ri.y + 104, Ri.w - 8, { size: 13 });
  if(gk){ if(!T.mdata.gkSett){ T.mdata.gkSett = 1; h('erbjudande_visat', { plats: 'kranruta' }); } iapRad('guldkran', 'kranruta')(Ri.x, Ri.y + Ri.h - 164, Ri.w); }
  stationRad(id)(Ri.x, Ri.y + Ri.h - 80, Ri.w);
};
// ---------- Personal ----------
MODALER.personal = () => {
  ruta(tr(['Crew', 'Personal']), Hd);
  const s = S(), radlista = [];
  radlista.push((x, y, w) => {
    const p = W.prisArbetare(), titel = tr(['Workers: {0} of {1}', 'Arbetare: {0} av {1}'], s.arb, D.ARBETARE.max);
    if(p == null) return rad(x, y, w, 'arbetare', titel, tr(['The crew is complete.', 'Arbetslaget är fullt.']), null, null);
    const kort = s.mynt < p, k = rad(x, y, w, 'arbetare', titel, kort ? saknasText(p) : tr(['One more pair of hands: more material on the move at once.', 'Ett par händer till: mer material i rörelse samtidigt.']), fmt(p), () => { if(W.anstall() && !guideKlar()) guideTryck('anstall'); }, { kIkon: 'mynt', id: 'anstall', av: kort, varfor: () => visaSaknar(p, 'anstall', tr(['A new worker', 'En ny arbetare'])), markera: W.aktuellaMal().some(m => m.t === 'arb' && !W.malKlart(m)) });
    T.guideAnstall = k;
  });
  // målet först, sedan det som går, och yrkena som öppnas senare ihop till en rad (rapporten u6)
  const yMal = (id) => W.aktuellaMal().some(m => m.t === 'yrke' && m.id === id && !W.malKlart(m)), yLast = (id) => s.niva < D.YRKEN[id].niva;
  const yIds = Object.keys(D.YRKEN), yLasta = yIds.filter(yLast);
  for(const id of [...yIds.filter(i => !yLast(i) && yMal(i)), ...yIds.filter(i => !yLast(i) && !yMal(i))]) radlista.push((x, y, w) => {
    const y_ = D.YRKEN[id], lv = s.yrke[id] | 0, p = W.prisYrke(id), titel = lv ? tr(['{0} · level {1}', '{0} · nivå {1}'], tr(y_.namn), lv) : tr(y_.namn);
    if(!W.harStation(y_.station)) return rad(x, y, w, 'las', tr(y_.namn), tr(['Needs: {0}', 'Kräver: {0}'], tr(D.STATIONER[y_.station].namn)), tr(['Build', 'Bygg']), () => oppna('station', { id: y_.station }), { farg: 'natt', id: 'yl' + id });
    if(p == null) return rad(x, y, w, 'bock', titel, tr(['Top level.', 'Högsta nivån.']), null, null);
    const kort = s.mynt < p;
    rad(x, y, w, y_.ikon, titel, kort ? saknasText(p) : tr(y_.text), fmt(p), () => W.yrkeUpp(id), { kIkon: 'mynt', id: 'yrke' + id, av: kort, varfor: () => visaSaknar(p, 'yrke' + id, titel), markera: W.aktuellaMal().some(m => m.t === 'yrke' && m.id === id && !W.malKlart(m)) });
  });
  if(yLasta.length) radlista.push(lastaRad(yLasta.map(id => tr(D.YRKEN[id].namn)), Math.min(...yLasta.map(id => D.YRKEN[id].niva))));
  lista(radlista);
};
// ---------- för lite mynt (K22): vad som fattas, gratisvägen och köpet ----------
function visaSaknar(p, plats, vad){
  h('pengar_racker_inte', { plats });
  // Mynthögen visas högst en gång per speltillfälle; valet görs när rutan öppnas så att knappen står kvar (rapporten u2/p1)
  const s = S(), visaKop = guideKlar() && s.sessioner >= 2 && farErbjuda('mynthog');
  if(visaKop){ markErbj('mynthog'); h('erbjudande_visat', { plats: 'saknar' }); }
  oppna('saknar', { p, plats, vad, visaKop, tillbaka: T.modal, tbData: T.mdata });
}
MODALER.saknar = () => {
  const d = T.mdata, s = S(), fattas = Math.max(0, d.p - s.mynt), bultar = W.bultarFor(d.p);
  const visaRus = guideKlar() && !W.rusning();
  ruta(tr(['Not enough coins', 'För lite mynt']), 410 + (visaRus ? 54 : 0) + (d.visaKop ? 70 : 0));
  const Ri = MR.inre;
  rit(R.ikon('mynt'), Ri.x + 4, Ri.y + 6);
  if(d.vad) txt(d.vad, Ri.x + 44, Ri.y + 12, { size: 15, bold: true, max: Ri.w - 48 });
  txtBryt(saknasText(d.p), Ri.x + 44, Ri.y + (d.vad ? 34 : 14), Ri.w - 48, d.vad ? { size: 13, farg: INK2 } : { size: 15, bold: true });
  txtBryt(tr(['Finished houses pay into the cash box. More workers and faster workshops build faster.', 'Färdiga hus betalar in i kassan. Fler arbetare och snabbare verkstäder bygger fortare.']), Ri.x + 4, Ri.y + 74, Ri.w - 8, { size: 12, farg: INK2 });
  let y = Ri.y + 122;
  if(s.kassa > 0){ knapp(Ri.x, y, Ri.w, 46, tr(['Empty the cash box: +{0}', 'Töm kassan: +{0}'], fmt(s.kassa)), () => { W.tomKassa(); tillbaka(d); }, { farg: 'gron', ikon: 'kassa', id: 'skassa' }); y += 54; }
  knapp(Ri.x, y, Ri.w, 46, tr(['Pay the rest with {0} bolts', 'Betala resten med {0} bultar'], bultar), () => { if(W.betalaMedBultar(d.p)){ spela('kop'); tillbaka(d); } else { oppna('butik', null, 'bultar'); h('butik_oppnad', { plats: 'saknar' }); } }, { farg: 'bla', ikon: 'bult', id: 'sbult' }); y += 54;
  // tidsrusningen där mynten fattas (rapporten p4): bultar, eller en sparad rusning
  if(visaRus){ const har = s.rusningar > 0;
    knapp(Ri.x, y, Ri.w, 46, har ? tr(['Start a time rush ({0} left)', 'Starta en tidsrusning ({0} kvar)'], s.rusningar) : tr(['Time rush: 30 bolts', 'Tidsrusning: 30 bultar']), () => { if(W.startaRusning(har)){ spela('kop'); h('rusning', { plats: 'saknar' }); tillbaka(d); } }, { farg: 'bla', ikon: 'rusning', id: 'srus' }); y += 54; }
  knapp(Ri.x, y, Ri.w, 46, tr(['Wait and keep building', 'Vänta och bygg vidare']), () => tillbaka(d), { farg: 'natt', id: 'svanta' }); y += 54;
  if(d.visaKop) knapp(Ri.x, y, Ri.w, 46, tr(shop.PRODUKTER.mynthog.namn) + '  ' + shop.pris('mynthog'), () => kopIAP('mynthog', 'saknar'), { farg: 'gul', ikon: 'hog', id: 'shog' });
  else if(fattas > 0) txt(tr(['Missing {0} coins', 'Saknas {0} mynt'], fmt(fattas)), Ri.x + Ri.w / 2, y + 20, { size: 12, align: 'center', farg: INK2 });
};
const tillbaka = (d) => { if(d.tillbaka) oppna(d.tillbaka, d.tbData); else stang(); };
// ---------- uppdragen: farbror Tores tre uppdrag och veckobygget ----------
MODALER.uppdrag = () => {
  ruta(tr(['Missions', 'Uppdrag']), Hd);
  const s = S(), radlista = [];
  radlista.push((x, y, w) => { rit(tore('wave', T.fi >> 1), x + 2, y + 2); txtBryt(tr(['Three jobs from me every day. Do all three for a bonus!', 'Tre jobb från mig varje dag. Klara alla tre så får du en bonus!']), x + 58, y + 14, w - 62, { size: 12, farg: INK2 }); });
  W.uppdragIdag().forEach((u, i) => radlista.push((x, y, w) => {
    const klar = u.v >= u.n;
    if(u.tagen) return rad(x, y, w, 'bock', W.uppdragText(u), tr(['Collected', 'Hämtat']), null, null);
    // ett uppdrag som kräver en station som inte finns än pekar dit (rapporten u5)
    const krav = D.UPPDRAG.find(z => z.t === u.t)?.station;
    if(krav && !W.harStation(krav)) return rad(x, y, w, 'las', W.uppdragText(u), tr(['Needs: {0}', 'Kräver: {0}'], tr(D.STATIONER[krav].namn)), tr(['Go there', 'Gå dit']), () => oppna('station', { id: krav }), { farg: 'natt', id: 'upp' + i, kbw: 96 });
    rad(x, y, w, klar ? 'stjarna' : 'uppdrag', W.uppdragText(u), `${fmt(u.v)} / ${fmt(u.n)}`, '+' + u.b, () => { if(W.taUppdrag(i)){ spela('gava'); flygTill('bult', x + w - 50, y + 30, 4, 'bultar'); } }, { av: !klar, varfor: () => toast(tr(['Not done yet.', 'Inte klart än.']), 'uppdrag'), farg: 'gul', kIkon: 'bult', id: 'upp' + i, kbw: 96, markera: klar });
  }));
  radlista.push((x, y, w) => txt(s.uppdrag.bonus ? tr(['Bonus collected: +{0} bolts', 'Bonusen hämtad: +{0} bultar'], W.regler().uppdragBonus) : tr(['All three: +{0} bolts', 'Alla tre: +{0} bultar'], W.regler().uppdragBonus), x + w / 2, y + 30, { size: 13, bold: true, align: 'center', farg: s.uppdrag.bonus ? GRON : INK2 }));
  // veckobygget
  const v = W.vecka(), vb = W.veckobygget(), e = D.ETAPPER[v.tagna];
  radlista.push((x, y, w) => { txt(tr(['This week\'s mega build: {0}', 'Veckans jättebygge: {0}'], tr(vb.namn)), x + 4, y + 22, { size: 14, bold: true, max: w - 8 });
    txtBryt(tr(['Every house you finish this week builds a stage. It starts over on Monday.', 'Varje hus du bygger klart i veckan bygger en etapp. Det börjar om på måndag.']), x + 4, y + 42, w - 8, { size: 12, farg: INK2 }); });
  D.ETAPPER.forEach((et, i) => radlista.push((x, y, w) => {
    const klar = i < v.tagna, nu = i === v.tagna, kan = nu && v.hus >= et.hus;
    rad(x, y, w, klar ? 'bock' : nu ? 'vecka' : 'las', tr(['Stage {0}: {1} houses', 'Etapp {0}: {1} hus'], i + 1, et.hus), klar ? tr(['Done', 'Klar']) : `${fmt(Math.min(v.hus, et.hus))} / ${et.hus}`,
      klar ? null : '+' + W.etappBultar(i), () => { const r = W.taEtapp(); if(r){ spela('fanfar'); konfetti(50); flygTill('bult', x + w - 50, y + 30, 5, 'bultar'); h('etapp', { plats: 'etapp' + (i + 1) }); } },
      { farg: 'gul', kIkon: 'bult', av: !kan, id: 'etapp' + i, kbw: 96, markera: kan, varfor: () => toast(tr(['{0} more houses this week.', '{0} hus till i veckan.'], et.hus - v.hus), 'hus') });
  }));
  lista(radlista);
};
// ---------- butiken (K24: erbjudandet överst, sedan det bästa köpet, paketen och mynten sist) ----------
// Bygglådan ligger alltid i butiken, utan nedräkning. Pricken visas tills spelaren har sett den där.
const startpaketAktivt = () => { const s = S(); return !!s.erbj.bygglada && !s.ager.bygglada && !s.erbj.butikSedd; };
async function kopIAP(k, plats){
  const r = await shop.kop(k, plats);
  if(r === 'ok'){ spela('kop'); konfetti(80); oppna('belon', { ikon: shop.PRODUKTER[k].ikon, titel: tr(['Thank you!', 'Tack!']), text: tr(shop.PRODUKTER[k].text), anvand: k }); W.spara(); }
  else if(r === 'web') toast(tr(['Purchases work in the app on your iPhone.', 'Köpen fungerar i appen på din iPhone.']), 'butik');
  else if(r === 'vantar') toast(tr(['The purchase is waiting for approval.', 'Köpet väntar på godkännande.']), 'klocka');
  else if(r === 'agt') toast(tr(['You already have this.', 'Du har redan det här.']), 'bock');
  else if(r === 'fel') toast(tr(['The purchase did not go through. Please try again.', 'Köpet gick inte igenom. Försök igen.']), 'info');
}
async function aterstallKop(){ const n = await shop.aterstall(); toast(n === 'web' ? tr(['Purchases work in the app on your iPhone.', 'Köpen fungerar i appen på din iPhone.']) : n === 'fel' ? tr(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : tr(['{0} purchases restored.', '{0} köp återställda.'], n), 'aterstall'); }
function iapRad(k, plats = 'butik'){
  return (x, y, w) => {
    const s = S(), p = shop.PRODUKTER[k], ag = p.once && s.ager[k];
    rad(x, y, w, p.ikon, tr(p.namn), tr(p.text), ag ? '' : shop.pris(k), () => kopIAP(k, plats), { kIkon: ag ? 'bock' : null, farg: ag ? 'gra' : 'gul', av: ag, id: 'iap' + k, h: 76, kbw: 96 });
    if(p.marke && !ag){ const mt = tr(p.marke), mw = jamn(Math.min(110, bredd(mt, 11, true) + 14)), mx = x + w - 8 - mw;
      g.fillStyle = INK; g.fillRect(mx - 2, y + 2, mw + 4, 18); g.fillStyle = '#4f7fa8'; g.fillRect(mx, y + 4, mw, 14);
      txt(mt, mx + mw / 2, y + 11, { size: 11, bold: true, farg: KRAM, align: 'center', max: mw - 4 }); }
  };
}
function bultVara(ikon, titel, text, pris, fn, id){
  return (x, y, w) => rad(x, y, w, ikon, titel, text, String(pris), () => { if(S().bultar < pris){ spela('oj'); toast(tr(['Not enough gold bolts.', 'Inte tillräckligt med guldbultar.']), 'bult'); return; } S().bultar -= pris; fn(); W.spara(); }, { farg: 'bla', kIkon: 'bult', id, h: 76, kbw: 96 });
}
MODALER.butik = () => {
  ruta(tr(['Shop', 'Butik']), Hd);
  const s = S(), Ri = MR.inre;
  const flikar = [['kop', tr(['Offers', 'Erbjudanden'])], ['bultar', tr(['Bolts', 'Bultar'])], ['hjalmar', tr(['Helmets', 'Hjälmar'])]];
  const fw = jamn((Ri.w - 16) / 3);
  flikar.forEach(([k, t], i) => knapp(Ri.x + i * (fw + 8), Ri.y, fw, 44, t, () => { T.flik = k; T.scroll = 0; }, { farg: T.flik === k ? 'gul' : 'natt', id: 'flik' + k, size: 13 }));
  MR.inre = { x: Ri.x, y: Ri.y + 52, w: Ri.w, h: Ri.h - 52 };
  const radlista = [];
  if(T.flik === 'kop'){
    if(startpaketAktivt()) s.erbj.butikSedd = 1;
    for(const k of ['bygglada', 'byggbolaget', 'guldkran', 'platschef', 'mynthog']) radlista.push(iapRad(k));
    radlista.push((x, y, w) => { knapp(x, y + 14, w, 46, tr(['Restore purchases', 'Återställ köp']), aterstallKop, { farg: 'natt', ikon: 'aterstall', id: 'aterstall', size: 14 }); });
    radlista.push((x, y, w) => txtBryt(tr(['One-time purchases, no subscriptions and no ads. Purchases follow your Apple account.', 'Engångsköp, inga prenumerationer och ingen reklam. Köpen följer ditt Apple-konto.']), x + 4, y + 12, w - 8, { size: 12, farg: INK2 }));
  } else if(T.flik === 'bultar'){
    radlista.push(iapRad('bultficka'));
    radlista.push((x, y, w) => { const har = s.rusningar > 0;
      rad(x, y, w, 'rusning', tr(['Time rush', 'Tidsrusning']), tr(['10 minutes of double pay and faster workshops.', '10 minuter med dubbel betalning och snabbare verkstäder.']), har ? tr(['Use ({0})', 'Använd ({0})'], s.rusningar) : '30', () => { if(W.startaRusning(har)){ spela('kop'); h('rusning'); stang(); } }, { farg: har ? 'gron' : 'bla', kIkon: har ? null : 'bult', id: 'rusning', h: 76, kbw: 104 }); });
    const m = W.vaxlaMynt();
    radlista.push(bultVara('mynt', tr(['{0} coins', '{0} mynt'], fmt(m)), tr(['About {0} minutes of building.', 'Ungefär {0} minuters bygge.'], W.regler().vaxlaMin), W.VAXLA_BULTAR, () => { s.mynt += m; spela('kassa'); h('vaxla'); flygTill('mynt', Wd / 2, Hd / 2, 6); }, 'vaxla'));
    radlista.push(iapRad('mynthog'));
  } else {
    for(const hj of D.HJALMAR) radlista.push((x, y, w) => {
      const har = s.hjalmar.includes(hj.id), vald = s.hjalm === hj.id;
      rit(R.lapp(w >> 1, 35, vald), x, y); rit(R.hjalmIkon(hj.id), x + 10, y + 10); rit(arbetare({ hud: 1, hjalm: hj.id }, 0, 'sta', T.fi), x + 44, y + 13);
      txt(tr(hj.namn), x + 82, y + 24, { size: 14, bold: true, max: w - 190 });
      if(vald) txt(tr(['The crew wears it', 'Arbetslaget bär den']), x + 82, y + 46, { size: 12, farg: GRON, max: w - 190 });
      if(har && !vald) knapp(x + w - 102, y + 12, 96, 44, tr(['Wear', 'Ta på']), () => { s.hjalm = hj.id; W.spara(); spela('kop'); }, { farg: 'gron', id: 'hv' + hj.id, size: 14 });
      else if(!har && hj.handelse){ const hd = D.HANDELSER.find(x => x.id === hj.handelse); knapp(x + w - 102, y + 12, 96, 44, tr(hd.namn), () => { if(W.handelse()?.id === hd.id) oppna('handelse'); else toast(tr(['Win it in the {0} event in January.', 'Vinn den i {0} i januari.'], tr(hd.namn)), 'hjalm'); }, { farg: 'natt', id: 'hh' + hj.id, size: 11 }); }
      else if(!har && hj.kop) knapp(x + w - 102, y + 12, 96, 44, tr(shop.PRODUKTER[hj.kop].namn), () => { T.flik = 'kop'; }, { farg: 'gul', id: 'hk' + hj.id, size: 11 });
      else if(!har) knapp(x + w - 102, y + 12, 96, 44, String(hj.bultar), () => { if(s.bultar < hj.bultar){ spela('oj'); toast(tr(['Not enough gold bolts.', 'Inte tillräckligt med guldbultar.']), 'bult'); return; } s.bultar -= hj.bultar; s.hjalmar.push(hj.id); s.hjalm = hj.id; spela('kop'); W.spara(); }, { farg: 'bla', ikon: 'bult', id: 'hb' + hj.id, size: 14 });
    });
  }
  lista(radlista, 82);
};
// ---------- pausen och inställningarna (K8) ----------
MODALER.paus = () => {
  ruta(tr(['Paused', 'Pausat']), Hd);
  const lv = ljudVal(), radlista = [];
  radlista.push((x, y, w) => knapp(x, y + 4, w, 50, tr(['Continue', 'Fortsätt']), stang, { farg: 'gron', id: 'pfort', ikon: 'hammare' }));
  const vxl = (ikon, t, pa, fn, id) => (x, y, w) => rad(x, y, w, ikon, t, '', pa ? tr(['On', 'På']) : tr(['Off', 'Av']), fn, { farg: pa ? 'gron' : 'gra', id, h: 54, kbw: 86 });
  radlista.push(vxl('musik', tr(['Music', 'Musik']), lv.musik, () => { sattLjud('musik', !lv.musik); if(lv.musik) spelaMusik('bygge', true); }, 'pmusik'));
  radlista.push(vxl('ljud', tr(['Sounds', 'Ljud']), lv.effekter, () => sattLjud('effekter', !lv.effekter), 'pljud'));
  radlista.push(vxl('notis', tr(['Notifications', 'Notiser']), notis.notiserPa(), () => notis.sattNotiser(!notis.notiserPa()), 'pnotis'));
  const pil = (ikon, t, fn, id, hoger = '›', kbw = 64) => (x, y, w) => rad(x, y, w, ikon, t, '', hoger, fn, { farg: 'natt', h: 54, kbw, id });
  radlista.push(pil('sprak', tr(['Language', 'Språk']), () => oppna('sprak'), 'psprak', sprakNamn(), 132));
  radlista.push(pil('info', tr(['Show the guide again', 'Visa guiden igen']), () => { S().guide = { steg: 0, klar: false }; V.guideVantar = false; stang(); W.spara(); }, 'pguide'));
  radlista.push(pil('kompis', tr(['Friends', 'Kompisar']), () => { oppna('kompisar'); notis.vanner?.lista?.(); }, 'pkomp'));
  radlista.push(pil('spel', tr(['More games from 8bitcat', 'Fler spel från 8bitcat']), () => oppna('fler'), 'pfler'));
  radlista.push(pil('dela', tr(['Invite a friend', 'Bjud in en vän']), () => rate.dela(), 'pdela'));
  if(S().hus >= 1) radlista.push(pil('dela', tr(['Share my town', 'Dela min stad']), () => { stang(); oppna('stad', { i: Math.max(0, Math.min(40, S().hus) - 1) }); }, 'pstad'));
  radlista.push(pil('betyg', tr(['Rate the game', 'Betygsätt spelet']), () => rate.betygLank(), 'pbetyg'));
  radlista.push(pil('aterstall', tr(['Restore purchases', 'Återställ köp']), aterstallKop, 'pater'));
  radlista.push(pil('info', tr(['Privacy and support', 'Integritet och support']), () => rate.oppna(rate.integritetUrl()), 'pinteg'));
  radlista.push((x, y, w) => txt(APPNAMN + ' ' + VERSION + ' · 8bitcat', x + w / 2, y + 26, { size: 11, align: 'center', farg: INK2 }));
  lista(radlista, 60);
};
MODALER.sprak = () => { ruta(tr(['Language', 'Språk']), Hd); lista(SPRAKEN.map(([id, namn]) => (x, y, w) => knapp(x, y + 2, w, 46, namn, () => bytSprak(id), { farg: id === SPRAK ? 'gul' : 'natt', id: 'sp' + id, size: 15 })), 52); };
MODALER.fler = () => {
  ruta(tr(['More games from 8bitcat', 'Fler spel från 8bitcat']), Hd);
  lista(rate.andraSpel().map((a) => (x, y, w) => { rit(R.lapp(w >> 1, 29, false), x, y); const ik = rate.spelIkon(a, 40); if(ik) g.drawImage(ik, x + 10, y + 9, 40, 40); else rit(R.ikon('spel'), x + 14, y + 13);
    txt(a.namn, x + 60, y + 29, { size: 14, bold: true, max: w - 160 }); knapp(x + w - 92, y + 7, 86, 44, tr(['Open', 'Öppna']), () => rate.oppnaSpel(a), { farg: 'bla', id: 'fs' + a.id, size: 14 }); }), 64);
};
MODALER.kompisar = () => {
  ruta(tr(['Friends', 'Kompisar']), notis.vanner?.cachad?.()?.vanner?.length ? 560 : 390);
  const Ri = MR.inre, v = notis.vanner, kod = v?.kod?.() || '------';
  txt(tr(['Your code', 'Din kod']), Ri.x + Ri.w / 2, Ri.y + 10, { size: 13, align: 'center', farg: INK2 });
  txt(kod, Ri.x + Ri.w / 2, Ri.y + 38, { size: 28, bold: true, align: 'center' });
  const hw = jamn(Ri.w / 2 - 4);
  knapp(Ri.x, Ri.y + 62, hw, 46, tr(['Add friend', 'Lägg till']), async () => {
    const k = window.prompt(tr(['Enter your friend\'s six-digit code', 'Skriv kompisens sexsiffriga kod']) || '');
    if(!k) return; const r = await v.laggTill(k); toast(r?.ok ? tr(['Friend added!', 'Kompisen är tillagd!']) : tr(['Could not add the code.', 'Koden gick inte att lägga till.']), 'kompis'); v.lista?.(); }, { farg: 'gron', id: 'vadd', size: 14 });
  knapp(Ri.x + hw + 8, Ri.y + 62, hw, 46, tr(['Invite', 'Bjud in']), () => rate.dela(), { farg: 'bla', id: 'vbjud', size: 14 });
  const l = v?.cachad?.()?.vanner || [];
  knapp(Ri.x, Ri.y + Ri.h - 46, Ri.w, 44, tr(['Reset my friend code', 'Nollställ min kompiskod']), async () => {
    if(!window.confirm(tr(['Remove you from the server and get a new code?', 'Ta bort dig från servern och få en ny kod?']))) return;
    await v?.nollstall?.(); }, { farg: 'natt', id: 'vnoll', size: 13 });
  MR.inre = { x: Ri.x, y: Ri.y + 118, w: Ri.w, h: Ri.h - 118 - 54 };
  if(!l.length){ txtBryt(tr(['No friends yet. Share your code and see how many houses your friends have built today!', 'Inga kompisar än. Dela din kod och se hur många hus kompisarna har byggt i dag!']), Ri.x + 4, Ri.y + 134, Ri.w - 8, { size: 13, farg: INK2 }); return; }
  lista(l.map(f => (x, y, w) => rad(x, y, w, 'kompis', f.namn || f.kod, tr(['Level {0}', 'Nivå {0}'], f.rang || 1) + (f.idag?.stjarnor ? ' · ' + tr(['{0} houses today', '{0} hus i dag'], f.idag.stjarnor) : ''), null, null, { h: 54 })), 58);
};
// ---------- dagens gåva (K17: lådan skakas och öppnas innan belöningen flyger) ----------
MODALER.gava = () => {
  ruta(tr(['Daily gift', 'Dagens gåva']), 420);
  const s = S(), Ri = MR.inre, idx = s.dag.index % 7, kan = W.gavaIdag(), oppnas = T.mdata?.oppnas;
  const kw = jamn((Ri.w - 24) / 4), kh = 96;
  D.DAGKORT.forEach((k, i) => {
    const rr = i < 4 ? 0 : 1, cc = i < 4 ? i : i - 4, x = Ri.x + cc * (kw + 8) + (rr ? (kw + 8) / 2 : 0), y = Ri.y + 2 + rr * (kh + 10);
    const klar = i < idx, nu = i === idx, v = W.gavaVarde(i);
    let sk = 0; if(nu && oppnas){ const a = T.t - oppnas; sk = a < 0.6 ? Math.sin(a * 50) * 3 : 0; }
    rit(R.platta(kw >> 1, kh >> 1, nu && kan ? 'gul' : klar ? 'gra' : 'bla'), x + sk, y);
    const fg = nu && kan || klar ? INK : KRAM;
    txt(tr(['Day {0}', 'Dag {0}'], i + 1), x + kw / 2 + sk, y + 14, { size: 12, bold: true, align: 'center', farg: fg, max: kw - 6 });
    rit(R.ikon(k.stor ? 'gava' : k.sallsynt ? 'lada' : k.b && !k.m ? 'bult' : 'mynt'), x + kw / 2 - 16 + sk, y + 24);
    txt(v.m ? fmt(v.m) : '+' + v.b, x + kw / 2 + sk, y + 72, { size: 13, bold: true, align: 'center', farg: fg, max: kw - 6 });
    if(klar) rit(R.ikon('bock'), x + kw - 30, y + 2);
    if(nu && T.mdata && !T.mdata.res){ T.mdata.kx = x + kw / 2; T.mdata.ky = y + kh / 2; }
  });
  // gåvan öppnas (rapporten m9/a10): locket flyger av och vinsten står stort i en sekund innan den flyger till räknaren
  const res = T.mdata?.res;
  if(res){ const a = T.t - T.mdata.visT, kx = T.mdata.kx, ky = T.mdata.ky;
    if(a < 0.7){ g.save(); g.translate(kx + a * 60, ky - 30 - a * 160 + a * a * 120); g.rotate(a * 5); g.fillStyle = '#c23e3a'; g.fillRect(-30, -8, 60, 16); g.fillStyle = '#f6d050'; g.fillRect(-4, -8, 8, 16); g.fillStyle = '#2a1c1e'; g.fillRect(-30, 6, 60, 2); g.restore(); }
    const ut = tr(res.m ? ['+{0} coins', '+{0} mynt'] : ['+{0} bolts', '+{0} bultar'], fmt(res.m || res.b)), sz = Math.min(30, 16 + a * 40);
    txt(ut, Math.max(Ri.x + 90, Math.min(Ri.x + Ri.w - 90, kx)), ky + 8 - Math.min(1, a * 3) * 24, { size: sz, bold: true, align: 'center', farg: '#fff0a0', kant: INK });
    if(res.m && res.b) txt(tr(['+{0} bolts', '+{0} bultar'], res.b), Math.max(Ri.x + 90, Math.min(Ri.x + Ri.w - 90, kx)), ky + 40 - Math.min(1, a * 3) * 24, { size: 18, bold: true, align: 'center', farg: '#a8c8ec', kant: INK });
  }
  txt(tr(['Gifts collected: {0}  ·  +{1}% bonus', 'Hämtade gåvor: {0}  ·  +{1} % bonus'], s.dag.index, Math.round(W.gavaBonus() * 100)), Ri.x + Ri.w / 2, Ri.y + 228, { size: 13, align: 'center', farg: INK2 });
  txtBryt(tr(['Every gift makes the next one 10% bigger, up to +100%. A missed day never takes anything away.', 'Varje gåva gör nästa 10 % större, upp till +100 %. En missad dag tar aldrig bort något.']), Ri.x + 6, Ri.y + 252, Ri.w - 12, { size: 12, farg: INK2 });
  knapp(Ri.x, Ri.y + Ri.h - 54, Ri.w, 52, kan ? tr(['Open the gift', 'Öppna gåvan']) : tr(['Come back tomorrow', 'Kom tillbaka i morgon']), () => {
    if(oppnas) return;
    T.mdata = { oppnas: T.t }; MODALER.gava.data = T.mdata; spela('knack');
    setTimeout(() => { const r = W.taGava(); if(!r) return; spela('gava'); if(!T.mdata) T.mdata = {}; konfetti(60, T.mdata.kx ?? Wd / 2, T.mdata.ky ?? Hd / 2); h('dagens_gava', { plats: 'dag' + r.dag });
      T.mdata.res = r; T.mdata.visT = T.t;
      setTimeout(() => { const kx = T.mdata?.kx ?? Wd / 2, ky = (T.mdata?.ky ?? Hd / 2) - 60; if(r.m) flygTill('mynt', kx, ky, 8); if(r.b) flygTill('bult', kx, ky, 5, 'bultar'); if(T.modal === 'gava') stang(); }, 1100); }, 650);
  }, { farg: kan ? 'gul' : 'gra', av: !kan, id: 'tagava', ikon: 'gava', varfor: () => toast(tr(['Come back tomorrow for the next gift.', 'Kom tillbaka i morgon för nästa gåva.']), 'klocka') });
};
// ---------- målen och vägen genom de tio byggena ----------
MODALER.mal = () => {
  ruta(tr(['Level {0}: {1}', 'Nivå {0}: {1}'], S().niva, husNamn(S().niva)), Hd);
  const s = S(), radlista = [];
  if(W.stadNr() > 0) radlista.push((x, y, w) => rad(x, y, w, 'stad', tr(D.STADER[W.stadNr()].namn), tr(['Every house pays {0}% more here.', 'Här betalar varje hus {0} % mer.'], Math.round(D.STADBONUS * 100 * W.stadNr())), null, null, { h: 64 }));
  if(!s.allaKlara){
    radlista.push((x, y, w) => txt(s.niva >= D.MAXNIVA ? tr(['Goals for the finished city', 'Mål för den färdiga staden']) : tr(['Goals for level {0}: {1}', 'Mål för nivå {0}: {1}'], s.niva + 1, husNamn(s.niva + 1)), x + 4, y + 34, { size: 15, bold: true, max: w - 8 }));
    for(const m of W.aktuellaMal()) radlista.push((x, y, w) => { const [v, n] = W.malVarde(m), ok = v >= n;
      const knTxt = ok ? null : m.t === 'stj' ? null : tr(['Go', 'Gå dit']);
      rad(x, y, w, ok ? 'bock' : W.malIkon(m), W.malText(m), `${fmt(Math.min(v, n))} / ${fmt(n)}`, knTxt, () => oppna(m.t === 'station' ? 'bygg' : 'personal'), { h: 64, markera: ok, farg: 'bla', kbw: 92, id: 'malga' + m.t + (m.id || '') }); });
  }
  radlista.push((x, y, w) => txt(tr(['From garden shed to skyscraper', 'Från friggebod till skyskrapa']), x + 4, y + 34, { size: 15, bold: true, max: w - 8 }));
  for(let n = 1; n <= D.MAXNIVA; n++) radlista.push((x, y, w) => {
    const nya = nyttPaNiva(n).slice(0, 2).map(a => a[1]).join(', '), b = D.BYGGEN[n];
    const text = tr(['{0} floors', '{0} våningar'], b.van) + (nya ? ' · ' + nya : '');
    rad(x, y, w, n < s.niva || s.allaKlara ? 'bock' : n === s.niva ? 'hus' : 'las', tr(['{0}. {1}', '{0}. {1}'], n, tr(b.namn)), b.typ === 'bro' ? nya : text, n === 10 && n > s.niva && guideKlar() && s.sessioner >= 2 ? shop.pris('mynthog') : null, () => { h('erbjudande_visat', { plats: 'mal_skyskrapa' }); kopIAP('mynthog', 'mal_skyskrapa'); }, { h: 64, markera: n === s.niva, farg: 'gul', kIkon: 'hog', kbw: 104, id: 'malhog' });
  });
  lista(radlista, 70);
};
function nyttPaNiva(n){
  const ut = [];
  for(const [id, st] of Object.entries(D.STATIONER)) if(st.niva === n && !st.start) ut.push([st.ikon, tr(st.namn), id]);
  for(const y of Object.values(D.YRKEN)) if(y.niva === n && n > 1) ut.push([y.ikon, tr(y.namn)]);
  return ut;
}
// ny nivå: låset faller (avtäckning, K18) och sedan kommer det nya med en knapp som använder det (K12)
MODALER.niva = () => {
  const n = T.mdata.niva, a = T.t - T.mT;
  ruta(tr(['Level {0}!', 'Nivå {0}!'], n), 268 + 54 * (Math.min(3, nyttPaNiva(n).length) + 1), { lasa: true });
  const Ri = MR.inre;
  rit(tore('jubel', T.fi >> 1), jamn(Ri.x + Ri.w / 2 - 26), Ri.y + 2);
  if(a < 1.2){ const f = Math.min(1, a / 1.0); rit(R.ikon('las'), jamn(Ri.x + Ri.w / 2 - 16), Ri.y + 80 + f * f * 120, 1 - f * 0.8); return; }
  const th = txtBryt(tr(['The customers now order: {0}!', 'Kunderna beställer nu: {0}!'], husNamn(n)), Ri.x + Ri.w / 2, Ri.y + 84, Ri.w, { size: 15, bold: true, align: 'center' });
  let y = Ri.y + 92 + th;
  const nya = nyttPaNiva(n);
  for(const [ik, t] of [...nya.slice(0, 3), ['bult', '+20 ' + tr(['gold bolts', 'guldbultar'])]]){ rad(Ri.x, y, Ri.w, ik, t, '', null, null, { h: 48 }); y += 54; }
  const st = nya.find(x => x[2]);
  // Byggbolaget en gång vid nivå 5 och 8, efter att spelaren har gått vidare (rapporten p2)
  const bb = () => { const x = S(); if((n === 5 || n === 8) && !x.ager.byggbolaget && !x.visat['bb' + n] && x.sessioner >= 2 && farErbjuda('byggbolaget')){ x.visat['bb' + n] = 1; W.spara(); setTimeout(() => visaErbj('byggbolaget', 'niva' + n), 2500); } };
  if(st) knapp(Ri.x, Ri.y + Ri.h - 52, Ri.w, 50, tr(['Build it now', 'Bygg den nu']), () => { stang(); oppna('station', { id: st[2] }); bb(); }, { farg: 'gul', id: 'nivbygg', ikon: 'hammare' });
  else knapp(Ri.x, Ri.y + Ri.h - 52, Ri.w, 50, tr(['Keep building', 'Bygg vidare']), () => { stang(); bb(); }, { farg: 'gul', id: 'nivok' });
};
// staden och hyran (rapporten s5): kunderna bor i husen spelaren har byggt
MODALER.stad = () => {
  const s = S(), i = T.mdata?.i | 0, kund = tr(D.KUNDER[(i + 1) % D.KUNDER.length]), kan = W.hyraKlar();
  ruta(tr(['Your town', 'Din stad']), 540);
  const Ri = MR.inre;
  rit(kundBild((i + 1) % D.KUNDER.length, 0, 'jubel', T.fi >> 1), Ri.x + 8, Ri.y + 6);
  txtBryt(tr(['{0} lives here, in house number {1}. Everyone you have built for lives in town now: {2} houses.', '{0} bor här, i hus nummer {1}. Alla du har byggt åt bor i staden nu: {2} hus.'], kund, i + 1, fmt(s.hus)), Ri.x + 44, Ri.y + 12, Ri.w - 48, { size: 14 });
  txtBryt(tr(['Once a day the town pays you rent.', 'En gång om dagen betalar staden hyra till dig.']), Ri.x + 4, Ri.y + 84, Ri.w - 8, { size: 13, farg: INK2 });
  // vykortet som delas, i liten skala (rapporten s9)
  const kort = stadsBild(), sk = Math.min((Ri.h - 230) / kort.height, (Ri.w - 16) / kort.width), kh = Math.round(kort.height * sk), kw = Math.round(kort.width * sk), kx = Ri.x + ((Ri.w - kw) >> 1), ky = Ri.y + 110 + ((Ri.h - 230 - kh) >> 1);
  g.fillStyle = INK; g.fillRect(kx - 3, ky - 3, kw + 6, kh + 6); g.imageSmoothingEnabled = true; g.drawImage(kort, kx, ky, kw, kh); g.imageSmoothingEnabled = false;
  knapp(Ri.x, Ri.y + Ri.h - 114, Ri.w, 52, tr(['Share my town', 'Dela min stad']), () => { spela('klick'); delaStad(); }, { farg: 'bla', id: 'delastad' });
  knapp(Ri.x, Ri.y + Ri.h - 54, Ri.w, 52, kan ? tr(['Collect the rent: +{0}', 'Hämta hyran: +{0}'], fmt(W.hyra())) : tr(['Rent collected today', 'Hyran är hämtad i dag']), () => {
    const m = W.taHyra(); if(!m) return; spela('kassa'); flygTill('mynt', Wd / 2, Ri.y + Ri.h - 30, 8); h('hyra', { m }); stang(); }, { farg: kan ? 'gul' : 'gra', av: !kan, ikon: 'mynt', id: 'hyra', varfor: () => toast(tr(['Come back tomorrow for more rent.', 'Kom tillbaka i morgon för mer hyra.']), 'klocka') });
};
// händelsens ruta med målen (rapporten s7)
MODALER.handelse = () => {
  const hd = W.handelse(); if(!hd){ stang(); return; }
  const l = W.handelseLage(), namn = tr(hd.namn);
  ruta(namn, 410);
  const Ri = MR.inre;
  rit(tore('jubel', T.fi >> 1), Ri.x + 4, Ri.y + 2);
  txtBryt(tr(['Three days with goals of their own. Reach all of them and the crew gets the Winter helmet! Ends in {0}.', 'Tre dagar med egna mål. Klara alla så får arbetslaget Vinterhjälmen! Slutar om {0}.'], tidKvar(hd.slut - NU())), Ri.x + 60, Ri.y + 10, Ri.w - 64, { size: 13 });
  let y = Ri.y + 96;
  hd.mal.forEach((m, i) => {
    const v = Math.min(m.n, l[m.t] | 0), klar = v >= m.n, tagen = l.tagna.includes(i);
    const titel = m.t === 'hus' ? tr(['Build {0} houses', 'Bygg {0} hus'], m.n) : tr(['Collect {0} missions', 'Hämta {0} uppdrag'], m.n);
    const pris = (m.hjalm ? tr(['Winter helmet', 'Vinterhjälm']) + ' + ' : '') + m.b + ' ' + tr(['gold bolts', 'guldbultar']);
    if(tagen) rad(Ri.x, y, Ri.w, 'bock', titel, tr(['Collected', 'Hämtat']), null, null, { h: 76 });
    else rad(Ri.x, y, Ri.w, m.hjalm ? R.hjalmIkon(hd.hjalm) : klar ? 'stjarna' : 'uppdrag', titel, `${fmt(v)} / ${fmt(m.n)} · ${pris}`, tr(['Collect', 'Hämta']), () => { const r = W.taHandelseMal(i); if(!r) return; spela('gava'); flygTill('bult', Ri.x + Ri.w - 50, y + 30, 4, 'bultar'); if(r.hjalm){ konfetti(80); toast(tr(['The crew wears the Winter helmet!', 'Arbetslaget bär Vinterhjälmen!']), 'hjalm'); } }, { av: !klar, varfor: () => toast(tr(['Not done yet.', 'Inte klart än.']), 'uppdrag'), farg: 'gul', id: 'hm' + i, kbw: 96, markera: klar, h: 76 });
    y += 84;
  });
};
// «Dela min stad» (rapporten s9): ett vykort med staden, veckans jättebygge och det största huset spelaren bygger
let STADSKORT = null;
function stadsBild(){
  const s = S(), nyckel = s.hus + '_' + s.niva + '_' + W.vecka().tagna + '_' + SPRAK;
  if(STADSKORT?.k === nyckel) return STADSKORT.c;
  const b = W.bygget(s.niva), hb = R.hus(b, { grund: b.grund, vagg: Array(b.van).fill(b.vpv), tak: 1, el: b.el, fonster: b.fonster, farg: b.farg, klar: true, fargVal: null }, 0);
  const K = 4, topp = Math.max(0, Math.min(50, Gm.BAS + 3 - hb.height - 8)), hoj = Gm.BAS + 14 - topp, band = 132, c = document.createElement('canvas');
  c.width = Gm.W * K; c.height = hoj * K + band;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const r = (bi, bx, by) => { if(bi) x.drawImage(bi, bx * K, (by - topp) * K, bi.width * K, bi.height * K); };
  r(R.mark(s.niva, W.stadNr()), 0, 0); r(R.stad(s.hus, s.niva), 0, 0);
  r(R.jatte(W.veckobygget().id, Math.min(5, W.vecka().tagna)), JATTE_X, Gm.BAS - 4 - R.JATTE.h);
  r(hb, Gm.HUSX - (hb.width >> 1), Gm.BAS + 3 - hb.height);
  x.fillStyle = INK; x.fillRect(0, hoj * K, c.width, band); x.fillStyle = '#f6d050'; x.fillRect(0, hoj * K, c.width, 6);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = KRAM;
  x.font = `700 40px ${FONT}`; x.fillText(tr(['My town: {0} houses', 'Min stad: {0} hus'], fmt(s.hus)), c.width / 2, hoj * K + 50);
  x.font = `400 26px ${FONT}`; x.fillStyle = '#f6d050'; x.fillText(tr(['Level {0}', 'Nivå {0}'], s.niva) + ' · ' + APPNAMN, c.width / 2, hoj * K + 100);
  STADSKORT = { k: nyckel, c };
  return c;
}
async function delaStad(){
  const s = S(), c = stadsBild();
  const blob = await new Promise(res => { try { c.toBlob(res, 'image/png'); } catch { res(null); } });
  const r = await rate.delaBild(blob, tr(['I have built {0} houses in my town in Construction Tycoon: Builder. Come and build with me!', 'Jag har byggt {0} hus i min stad i Construction Tycoon: Builder. Kom och bygg med mig!'], fmt(s.hus)));
  h('delaStad', { r }); if(r === 'kopierad') toast(tr(['Link copied.', 'Länken är kopierad.']), 'bock');
}
// färgvalet vid måleriet (rapporten s8)
MODALER.farg = () => {
  const o = S().order; if(!W.kanValjaFarg()){ stang(); return; }
  const onsk = D.FARGVAL.find(f => f.id === o.onskar);
  ruta(tr(['Choose the paint', 'Välj färgen']), 330);
  const Ri = MR.inre;
  rit(kundBild(o.kund, 0, 'sta', T.fi >> 1), Ri.x + 8, Ri.y + 6);
  txtBryt(tr(['{0} wants the {1} painted {2}. The right colour pays 20% more!', '{0} vill ha {1} målad {2}. Rätt färg ger 20 % mer betalt!'], tr(D.KUNDER[o.kund]), husNamn(o.niva).toLowerCase(), tr(onsk.namn)), Ri.x + 44, Ri.y + 12, Ri.w - 48, { size: 14 });
  const bw = jamn((Ri.w - 16) / 3);
  D.FARGVAL.forEach((f, i) => { const x = Ri.x + (i % 3) * (bw + 8), y = Ri.y + 92 + Math.floor(i / 3) * 100, vald = o.fargVal === f.id;
    rit(R.fargprov(bw >> 1, 42, R.kroppFarg(f.id), f.id, vald), x, y);
    txt(tr(f.namn), x + bw / 2, y + 66, { size: 13, bold: true, align: 'center', max: bw - 8 });
    yta(x, y, bw, 84, () => { if(W.valjFarg(f.id)){ spela(f.id === o.onskar ? 'kop' : 'klick'); if(f.id === o.onskar) toast(tr(['Just what the customer wanted: +20%!', 'Precis vad kunden ville ha: +20 %!']), 'bock'); stang(); } }, 'farg_' + f.id); });
};
// brådskande beställning (rapporten s3)
MODALER.bradska = () => {
  const o = S().order; if(!o.bradskaErbj) { stang(); return; }
  ruta(tr(['Rush order!', 'Brådskande!']), 290);
  const Ri = MR.inre, t = W.bradskaTid(), tt = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  rit(kundBild(o.kund, 0, 'sta', T.fi >> 1), Ri.x + 8, Ri.y + 6);
  txtBryt(tr(['{0} needs the {1} within {2}. Finish in time and they pay three times as much! Tap the workshops to build faster.', '{0} behöver {1} inom {2}. Bli klar i tid så betalar hen tre gånger så mycket! Tryck på verkstäderna så går det fortare.'], tr(D.KUNDER[o.kund]), husNamn(o.niva).toLowerCase(), tt), Ri.x + 44, Ri.y + 14, Ri.w - 48, { size: 14 });
  txt(tr(['Pays {0} coins', 'Betalar {0} mynt'], fmt(W.orderPris(o) * 3)), Ri.x + Ri.w / 2, Ri.y + Ri.h - 82, { size: 15, bold: true, align: 'center', farg: '#c8642a' });
  const bw = jamn((Ri.w - 8) / 2);
  knapp(Ri.x, Ri.y + Ri.h - 52, bw, 50, tr(['Not now', 'Inte nu']), () => { W.avstaBradska(); h('bradska_nej'); stang(); }, { farg: 'natt', id: 'brnej' });
  knapp(Ri.x + bw + 8, Ri.y + Ri.h - 52, bw, 50, tr(['Take the job', 'Ta jobbet']), () => { W.antaBradska(); spela('kop'); stang(); }, { farg: 'gron', id: 'brja', ikon: 'klocka' });
};
MODALER.allaKlara = () => {
  const kan = W.kanFlytta(), nasta = kan ? tr(D.STADER[W.stadNr() + 1].namn) : '';
  ruta(tr(['The city is built!', 'Staden är byggd!']), kan ? 430 : 350, { lasa: true });
  const Ri = MR.inre;
  rit(tore('jubel', T.fi >> 1), jamn(Ri.x + Ri.w / 2 - 26), Ri.y + 2);
  txtBryt(kan ? tr(['From a garden shed to a skyscraper: you are the biggest builders in town. Move to {0} and start again from the garden shed, with {1}% more pay on everything, for good. Gold bolts, helmets and purchases come with you.', 'Från friggebod till skyskrapa: ni är stadens största byggbolag. Flytta till {0} och börja om från friggeboden, med {1} % mer betalt på allt, för alltid. Guldbultar, hjälmar och köp följer med.'], nasta, Math.round(D.STADBONUS * 100 * (W.stadNr() + 1)))
    : tr(['From a garden shed to a skyscraper: you are the biggest builders in town. Keep building skyscrapers for coins and stars. New cities are coming in an update.', 'Från friggebod till skyskrapa: ni är stadens största byggbolag. Bygg vidare på skyskrapor för mynt och stjärnor. Nya städer kommer i en uppdatering.']), Ri.x + 6, Ri.y + 86, Ri.w - 12, { size: 14 });
  if(!kan){ knapp(Ri.x, Ri.y + Ri.h - 52, Ri.w, 50, tr(['Keep building', 'Bygg vidare']), stang, { farg: 'gul', id: 'allaok' }); return; }
  const bw = jamn((Ri.w - 8) / 2);
  knapp(Ri.x, Ri.y + Ri.h - 52, bw, 50, tr(['Stay here', 'Stanna här']), stang, { farg: 'natt', id: 'allaok' });
  knapp(Ri.x + bw + 8, Ri.y + Ri.h - 52, bw, 50, tr(['Move', 'Flytta']), () => { stang(); oppna('flytta'); }, { farg: 'gul', id: 'allaflytta', ikon: 'stad' });
};
// flytten till en ny stad (rapporten s4): vad som följer med och vad som börjar om
MODALER.flytta = () => {
  if(!W.kanFlytta()){ stang(); return; }
  const nasta = tr(D.STADER[W.stadNr() + 1].namn), p = Math.round(D.STADBONUS * 100 * (W.stadNr() + 1));
  ruta(tr(['Move to {0}?', 'Flytta till {0}?'], nasta), 380);
  const Ri = MR.inre;
  rad(Ri.x, Ri.y + 6, Ri.w, 'stad', tr(['New: {0}% more pay', 'Nytt: {0} % mer betalt'], p), tr(['On every house, for good.', 'På varje hus, för alltid.']), null, null, { h: 76, markera: true });
  rad(Ri.x, Ri.y + 90, Ri.w, 'bock', tr(['Comes with you', 'Följer med']), tr(['Gold bolts, helmets, purchases, missions and the daily gift.', 'Guldbultar, hjälmar, köp, uppdrag och dagens gåva.']), null, null, { h: 76 });
  rad(Ri.x, Ri.y + 174, Ri.w, 'aterstall', tr(['Starts again', 'Börjar om']), tr(['Level, coins, workshops, machines and staff.', 'Nivå, mynt, verkstäder, maskiner och personal.']), null, null, { h: 76 });
  const bw = jamn((Ri.w - 8) / 2);
  knapp(Ri.x, Ri.y + Ri.h - 52, bw, 50, tr(['Stay here', 'Stanna här']), stang, { farg: 'natt', id: 'flyttnej' });
  knapp(Ri.x + bw + 8, Ri.y + Ri.h - 52, bw, 50, tr(['Move', 'Flytta']), () => { stang(); if(W.flytta()){ T.cam = 0; T.camMal = null; } }, { farg: 'gul', id: 'flyttja', ikon: 'stad' });
};
MODALER.order = () => {
  const o = S().order, b = W.bygget(o.niva), bh = W.behov(o);
  ruta(tr(['{0} for {1}', '{0} åt {1}'], husNamn(o.niva), tr(D.KUNDER[o.kund])), 116 + Object.values(bh).filter(Boolean).length * 50 + (['maleri', 'el', 'glas'].some((id, i) => !o.med[['farg', 'el', 'fonster'][i]] && S().niva >= D.STATIONER[id].niva) ? 44 : 0));
  const Ri = MR.inre;
  txtBryt(tr(['Pays {0} coins when the keys are handed over.', 'Betalar {0} mynt när nycklarna lämnas över.'], fmt(W.orderPris(o))) + (o.dag ? ' ' + tr(['Today\'s customer: double pay and two stars.', 'Dagens kund: dubbel betalning och två stjärnor.']) : ''), Ri.x + 4, Ri.y + 10, Ri.w - 8, { size: 13 });
  let y = Ri.y + 54;
  for(const T2 of ['grund', 'vagg', 'vaggU', 'tak', 'fonster', 'el', 'farg']){
    if(!bh[T2]) continue;
    const n = bh[T2], k = Math.min(n, o.gjort[T2] | 0);
    rad(Ri.x, y, Ri.w, R.sak(T2).width ? bildIkon(T2) : null, tr(D.DELAR[T2].namn), `${k} / ${n}` + (T2 === 'vaggU' && !W.harStation('kran') ? ' · ' + tr(['carried up the ladder', 'bärs upp på stegen']) : ''), null, null, { h: 46, markera: k >= n });
    y += 50;
  }
  const saknas = [['maleri', 'farg'], ['el', 'el'], ['glas', 'fonster']].filter(([id, T2]) => !o.med[T2] && (T2 === 'farg' ? b.farg : T2 === 'el' ? b.el : b.fonster) && S().niva >= D.STATIONER[id].niva);
  if(saknas.length) txtBryt(tr(['Build {0} and the next houses pay more.', 'Bygg {0} så betalar nästa hus mer.'], saknas.map(([id]) => tr(D.STATIONER[id].namn)).join(', ')), Ri.x + 4, y + 8, Ri.w - 8, { size: 12, farg: INK2 });
};
const bildIkon = (T2) => { const c = document.createElement('canvas'); c.width = 16; c.height = 16; c.getContext('2d').drawImage(R.sak(T2), 2, 3); return c; };
MODALER.valkommen = () => {
  const d = T.mdata, visaChef = !!d.visaChef && !W.platschef();
  ruta(tr(['Welcome back!', 'Välkommen tillbaka!']), visaChef ? 450 : 270, { lasa: true });
  const Ri = MR.inre;
  txtBryt(tr(['The crew kept building while you were away for {0}. The money is in the cash box.', 'Arbetslaget byggde vidare medan du var borta i {0}. Pengarna ligger i kassan.'], W.tidText(d.borta)), Ri.x + 4, Ri.y + 8, Ri.w - 8, { size: 13 });
  rit(R.ikon('kassa'), Ri.x + Ri.w / 2 - 80, Ri.y + 60); txt('+' + fmt(d.fick), Ri.x + Ri.w / 2 - 40, Ri.y + 76, { size: 26, bold: true, farg: '#c8642a' });
  if(visaChef){
    txtBryt(tr(['The crew stopped after {0} hours and {1} coins were lost. The Site Manager keeps them going for 24 hours.', 'Arbetslaget slutade efter {0} timmar och {1} mynt gick förlorade. Platschefen håller dem igång i 24 timmar.'], d.tak / 3600, fmt(d.miste)), Ri.x + 4, Ri.y + 112, Ri.w - 8, { size: 12, farg: ROD });
    knapp(Ri.x, Ri.y + 172, Ri.w, 46, tr(shop.PRODUKTER.platschef.namn) + '  ' + shop.pris('platschef'), () => kopIAP('platschef', 'valkommen'), { farg: 'gul', ikon: 'platschef', id: 'vchef', size: 14 });
  }
  knapp(Ri.x, Ri.y + Ri.h - 52, Ri.w, 50, tr(['Collect', 'Hämta']), () => { W.tomKassa(); stang(); }, { farg: 'gron', ikon: 'mynt', id: 'vhamta' });
};
// högst ett erbjudande per speltillfälle, räknat över alla sorter, och i ordningen Bygglådan → det som gäller för alltid → mynten
function farErbjuda(k){
  const s = S(); if(T.erbjPass) return false;
  if(k === 'bygglada') return true;
  if(!s.erbj.bygglada && !s.ager.bygglada) return false;
  return k !== 'mynthog' || !!s.erbj.permanent || W.guldkran() || W.platschef();
}
function markErbj(k){ T.erbjPass = k; if(k !== 'bygglada' && k !== 'mynthog') S().erbj.permanent = NU(); W.spara(); }
function visaErbj(k, plats){ markErbj(k); koa('erbj', { k }); h('erbjudande_visat', { plats: plats || k }); }
MODALER.erbj = () => {
  const k = T.mdata.k, p = shop.PRODUKTER[k];
  const rubrik = { bygglada: tr(['Your first houses are done! A box of tools for a growing firm.', 'Dina första hus är klara! En låda verktyg till en växande firma.']),
    guldkran: tr(['The walls are queuing under the crane! The Gold Crane lifts twice as fast.', 'Väggarna köar under kranen! Guldkranen lyfter dubbelt så fort.']),
    platschef: tr(['Never lose income while you are away.', 'Förlora aldrig intäkter medan du är borta.']),
    byggbolaget: (() => { const kost = W.aktuellaMal().filter(m => m.t === 'station' && !W.malKlart(m)).reduce((a, m) => a + (W.prisStation(m.id) || 0), 0);
      return (kost ? tr(['The workshops for the next level cost about {0} coins. ', 'Verkstäderna till nästa nivå kostar ungefär {0} mynt. '], fmt(kost)) : '') + tr(['With the Big Builder Co. every house pays double, forever.', 'Med Byggbolaget betalar varje hus dubbelt, för alltid.']); })() }[k] || '';
  const tb = Math.min(Wd - 16, 392) - 40;
  ruta(tr(p.namn), 262 + rader(rubrik, tb, 14, true).length * 18 + rader(tr(p.text), tb, 13).length * 17);
  const Ri = MR.inre; rit(R.scen(Ri.w >> 1, 50, p.ikon), Ri.x, Ri.y + 2);
  const hh = txtBryt(rubrik, Ri.x + 4, Ri.y + 122, Ri.w - 8, { size: 14, bold: true });
  txtBryt(tr(p.text), Ri.x + 4, Ri.y + 130 + hh, Ri.w - 8, { size: 13, farg: INK2 });
  knapp(Ri.x, Ri.y + Ri.h - 54, Ri.w, 52, shop.pris(k), () => kopIAP(k, 'erbjudande'), { farg: 'gul', id: 'ekop', ikon: p.ikon });
};
MODALER.belon = () => {
  const d = T.mdata;
  ruta(d.titel, 290, { lasa: true });
  const Ri = MR.inre;
  rit(R.ikon(d.ikon), jamn(Ri.x + Ri.w / 2 - 16), Ri.y + 16);
  txtBryt(d.text, Ri.x + 6, Ri.y + 74, Ri.w - 12, { size: 14 });
  // det nya går att använda direkt (K12)
  const anv = { bygglada: [tr(['Wear the gold helmet', 'Ta på guldhjälmen']), () => { S().hjalm = 'guld'; stang(); }], mynthog: [tr(['Start a time rush', 'Starta en tidsrusning']), () => { W.startaRusning(true); stang(); }],
    guldkran: [tr(['Watch the crane', 'Titta på kranen']), stang] }[d.anvand];
  knapp(Ri.x, Ri.y + Ri.h - 54, Ri.w, 52, anv ? anv[0] : tr(['Great!', 'Härligt!']), anv ? anv[1] : stang, { farg: 'gul', id: 'belok' });
};
// notisfrågan (K26): en egen ruta med ett konkret löfte, iPhones ruta först efter ett ja
MODALER.notis = () => {
  ruta(tr(['Notifications?', 'Notiser?']), 250, { lasa: true });
  const Ri = MR.inre, kl = Math.min(20, Math.max(9, new Date().getHours()));
  rit(tore('wave', T.fi >> 1), jamn(Ri.x + 4), Ri.y + 4);
  txtBryt(tr(['Shall I tell you at {0}:00 when today\'s customer is waiting, and when the cash box is full? At most twice a day, never at night.', 'Ska jag säga till kl. {0} när dagens kund väntar och när kassan är full? Högst två gånger om dagen, aldrig på natten.'], kl), Ri.x + 60, Ri.y + 10, Ri.w - 64, { size: 13 });
  const bw = jamn((Ri.w - 8) / 2);
  knapp(Ri.x, Ri.y + Ri.h - 52, bw, 50, tr(['Not now', 'Inte nu']), () => { notis.avsta(); stang(); }, { farg: 'natt', id: 'nnej' });
  knapp(Ri.x + bw + 8, Ri.y + Ri.h - 52, bw, 50, tr(['Yes please', 'Ja tack']), () => { notis.fraga(); stang(); }, { farg: 'gron', id: 'nja' });
};

// ================= guiden (1c, K14, K15): spelaren gör för att komma framåt =================
// 0 välkommen (Nästa) · 1 tryck på lagret · 2 tryck på snickarboden · 3 titta när friggeboden byggs (vänta) ·
// 4 tryck på Personal · 5 anställ en arbetare · 6 målet (Nästa) · 7 tryck på kassan och hämta pengarna → klar
const STEG = 8;
function guideNasta(){
  const s = S(); s.guide.steg++; h('guide_steg_' + s.guide.steg);
  if(s.guide.steg === 5){ const p = W.prisArbetare() || 0; s.mynt += p; T.vis.mynt = s.mynt; } // Tore bjuder: hans mynt, inte spelarens (rapporten m3)
  if(s.guide.steg === 6 && T.modal === 'personal') stang();
  if(s.guide.steg >= STEG) avslutaGuide();
  W.spara();
}
function avslutaGuide(){
  const s = S(); if(s.guide.klar) return;
  s.guide.klar = true; s.guide.steg = STEG; V.guideVantar = false; h('intro_klar'); W.spara();
  if(T.modal) stang();
  setTimeout(() => { if(notis.kanFraga() && !S().notisFragad){ S().notisFragad = true; koa('notis'); } }, 1800);
}
function guideHoppa(){ V.guideVantar = false; avslutaGuide(); }
// spelaren tryckte på något: går guiden vidare? Ett fel tryck skakar målet (K15)
function guideTryck(id){
  const st = S().guide.steg;
  const ratt = { 1: 'st_lager', 2: 'st_snickarbod', 4: 'navpersonal', 5: 'anstall', 7: 'kassa' }[st];
  if(!ratt || (st === 2 && !W.verkLage('snickarbod').pagar)) return;
  if(id === ratt){ if(st !== 5) guideNasta(); else guideNasta(); }
  else { T.skak.guide = T.t; }
}
const gardRuta = (xb, yb, wb, hb) => ({ x: sx(xb), y: sy(yb), w: wb * 2, h: hb * 2 });
function guideInfo(){
  const s = S(), st = s.guide.steg;
  if(st === 0) return { text: tr(['Welcome to {0}! I am Uncle Tore. My firm is yours now: one worker, a wheelbarrow and an empty plot. Let us become the biggest builders in town!', 'Välkommen till {0}! Jag är farbror Tore. Min firma är din nu: en arbetare, en skottkärra och en tom tomt. Nu blir vi stadens största byggbolag!'], firma()), nasta: true };
  if(st === 1) return { r: gardRuta(R.PLATS.lager.x, R.PLATS.lager.y, 56, 38), id: 'st_lager', text: tr(['{0} wants a garden shed. Tap the yard store and your worker fetches the first material!', '{0} vill ha en friggebod. Tryck på lagret så hämtar arbetaren det första materialet!'], tr(D.KUNDER[s.order.kund])) };
  if(st === 2 && !W.verkLage('snickarbod').pagar) return { text: tr(['Your worker carries the planks to the carpentry shed. Wait until they arrive…', 'Arbetaren bär plankorna till snickarboden. Vänta tills de är framme …']), vanta: true, nere: true };
  if(st === 2) return { r: gardRuta(R.PLATS.snickarbod.x, R.PLATS.snickarbod.y, 56, 38), id: 'st_snickarbod', text: tr(['Planks go to the carpentry shed, stones to the cement mixer. Tap the carpentry shed to hammer faster!', 'Plank går till snickarboden, sten till blandaren. Tryck på snickarboden så hamrar den fortare!']) };
  if(st === 3) return { text: tr(['Watch the shed grow part by part: foundation, walls, roof. Tap a workshop to speed it up.', 'Titta hur boden växer del för del: grund, väggar, tak. Tryck på en verkstad så går det fortare.']), vanta: true, nere: true };
  if(st === 4) return { r: navRuta(1), id: 'navpersonal', text: tr(['The shed is done and the money is in the cash box. More hands build faster: tap Crew.', 'Boden är klar och pengarna ligger i kassan. Fler händer bygger fortare: tryck på Personal.']) };
  if(st === 5) return { r: T.guideAnstall || null, id: 'anstall', text: tr(['Hire a second worker. This one is on me!', 'Anställ en arbetare till. Den här bjuder jag på!']) };
  if(st === 6) return { r: { x: 8, y: MALY, w: Wd - 16, h: 36 }, text: tr(['Your goal is always shown here: finish houses for stars and reach the next level. Bigger houses, new workshops!', 'Målet syns alltid här: bygg klart hus för stjärnor och nå nästa nivå. Större hus, nya verkstäder!']), nasta: true };
  if(st === 7) return { r: gardRuta(R.KASSA.x - 2, R.KASSA.y - 10, R.KASSA.w + 4, R.KASSA.h + 12), id: 'kassa', text: tr(['Last thing: tap the cash box and collect the money from the shed!', 'Sista saken: tryck på kassan och hämta pengarna för boden!']) };
  return null;
}
function guideKoll(){
  const s = S(); if(s.guide.klar) return;
  if(s.guide.steg > 1) V.guideVantar = false;
  if(s.guide.steg === 3 && s.order.betald){ guideNasta(); }
  if(s.guide.steg === 3 && s.hus >= 1) guideNasta();
  if(s.guide.steg === 5 && T.modal !== 'personal' && s.arb < 2) oppna('personal');
  if(s.guide.steg === 5 && s.arb >= 2) guideNasta();
  if(s.guide.steg === 7 && s.kassa <= 0) avslutaGuide();
}
function ritaGuide(){
  const s = S(); if(s.guide.klar) return;
  if(T.modal && !(T.modal === 'personal' && s.guide.steg === 5)) return;
  const gi = guideInfo(); if(!gi) return;
  // bara målet tar emot tryck (och guidens egna knappar)
  KN = KN.filter(k => { if(!gi.r) return false; const cx = k.x + k.w / 2, cy = k.y + k.h / 2; return k.id !== 'bakom' && k.id !== 'ruta' && cx >= gi.r.x && cx <= gi.r.x + gi.r.w && cy >= gi.r.y && cy <= gi.r.y + gi.r.h; });
  if(gi.r){ yta(0, 0, Wd, Hd, () => { T.skak.guide = T.t; spela('oj'); }, 'guidefel'); const k = KN.pop(); KN.unshift(k); }
  if(!gi.vanta){
    g.fillStyle = 'rgba(42,28,30,.6)';
    if(gi.r){ const r = gi.r, sk = T.skak.guide && T.t - T.skak.guide < 0.35 ? Math.sin((T.t - T.skak.guide) * 60) * 4 : 0;
      g.fillRect(0, 0, Wd, r.y); g.fillRect(0, r.y + r.h, Wd, Hd - r.y - r.h); g.fillRect(0, r.y, r.x, r.h); g.fillRect(r.x + r.w, r.y, Wd - r.x - r.w, r.h);
      const p = Math.abs(Math.sin(T.t * 4)); g.strokeStyle = `rgba(246,208,80,${0.6 + p * 0.4})`; g.lineWidth = 4; g.strokeRect(r.x - 3 + sk, r.y - 3, r.w + 6, r.h + 6);
      const px = r.x + r.w / 2 - 16 + sk;
      if(r.y > Hd / 2) rit(R.ikon('pil'), px, r.y - 40 - p * 8); else { g.save(); g.translate(px + 16, r.y + r.h + 40 + p * 8); g.scale(1, -1); rit(R.ikon('pil'), -16, -16); g.restore(); }
    } else if(!gi.nere) g.fillRect(0, 0, Wd, Hd);
  }
  // bubblan på motsatt sida om målet (K5)
  const w = jamn(Math.min(Wd - 20, 372)), x = jamn((Wd - w) / 2);
  const th = jamn(Math.max(110, 26 + rader(gi.text, w - 92, 14).length * 18 + 60));
  const ty = gi.nere ? jamn(MALY - th - 10) : gi.r && gi.r.y + gi.r.h / 2 > Hd / 2 ? jamn(TOPP + 6) : jamn(Math.min(MALY - th - 10, Hd - SB - th - 140));
  rit(R.bubbla(w >> 1, th >> 1), x, ty);
  yta(x, ty, w, th, () => { if(gi.nasta) guideNasta(); }, 'guidebubbla');
  rit(tore(gi.nasta ? 'wave' : 'idle', T.fi >> 1), x + 8, ty + 12);
  txtBryt(gi.text, x + 70, ty + 22, w - 88, { size: 14, rad: 18 });
  if(gi.nasta) knapp(x + w - 124, ty + th - 54, 112, 46, tr(['Next', 'Nästa']), () => guideNasta(), { farg: 'gron', id: 'gnasta' });
  // Hoppa över: en riktig knapp i bubblans hörn (K7)
  const ht = tr(['Skip guide', 'Hoppa över']), hw = jamn(Math.min(150, bredd(ht, 13, true) + 26));
  knapp(x + 12, ty + th - 52, hw, 44, ht, guideHoppa, { farg: 'natt', id: 'ghoppa', size: 13 });
}

// ================= engångstips efter guiden (K14): pil, en rad om vad det är, var man får det, vad det används till =================
const TIPS = {
  farg: { nar: () => W.kanValjaFarg() && W.harStation('maleri') && !S().order.fargVal, ruta: () => { const p = R.PLATS.maleri; return { x: sx(p.x + 28) - 32, y: sy(p.y) - 44, w: 64, h: 52 }; }, text: () => tr(['Customers now want a colour. Tap the paint can above the paint shop and pick the colour on the sign: the right one pays 20% more.', 'Kunderna vill nu ha en färg. Tryck på färgburken över måleriet och välj färgen som står på skylten: rätt färg ger 20 % mer.']) },
  uppdragen: { nar: () => S().hus >= 1, ruta: () => navRuta(2), text: () => tr(['While you save up for the next build: here are my three missions for today. They give gold bolts!', 'Medan du sparar till nästa bygge: här är mina tre uppdrag för i dag. De ger guldbultar!']) },
  bultar: { nar: () => S().hus >= 4, ruta: () => bultRuta(), text: () => tr(['These are gold bolts. You get them from missions, the daily gift and new levels. Use them for time rushes, helmets, or to pay the rest when coins run short.', 'Det här är guldbultar. Du får dem av uppdragen, dagens gåva och nya nivåer. Använd dem till tidsrusningar, hjälmar eller för att betala resten när mynten inte räcker.']) },
  uppdrag: { nar: () => W.uppdragVantar(), ruta: () => navRuta(2), text: () => tr(['A mission is done! Missions give gold bolts. Collect them under Missions.', 'Ett uppdrag är klart! Uppdragen ger guldbultar. Hämta dem under Uppdrag.']) },
  verktyg: { nar: () => S().hus >= 6 && !(S().verktyg | 0) && S().mynt >= (W.prisVerktyg() || 1e99), ruta: () => navRuta(0), text: () => tr(['You can start a machine park! Under Build you buy tools. Each one makes every house pay 1% more, and now and then a new machine arrives.', 'Nu kan du starta en maskinpark! Under Bygg köper du verktyg. Vart och ett ger 1 % mer betalt för alla hus, och då och då kommer en ny maskin.']) },
  kran: { nar: () => W.harStation('kran'), ruta: () => ({ x: sx(Gm.KRANX - 14), y: sy(Gm.KRANTOPP), w: 56, h: (Gm.BAS - Gm.KRANTOPP) * 2 }), text: () => tr(['Your tower crane! Walls for the upper floors go to its foot, and it lifts them into place. No more carrying them up the ladder.', 'Din tornkran! Väggarna till de övre våningarna läggs vid dess fot, och den lyfter dem på plats. Slut på att bära dem uppför stegen.']) },
};
function kollaTips(){
  if(!guideKlar() || T.modal || T.ko.length) return;
  const vis = S().visat;
  for(const [id, t] of Object.entries(TIPS)) if(!vis['tips_' + id] && t.nar()){ vis['tips_' + id] = 1; W.spara(); oppna('tips', { id }); h('tips_' + id); return; }
}
MODALER.tips = () => {
  const t = TIPS[T.mdata.id], r = t.ruta();
  g.fillStyle = 'rgba(42,28,30,.6)';
  g.fillRect(0, 0, Wd, r.y); g.fillRect(0, r.y + r.h, Wd, Hd - r.y - r.h); g.fillRect(0, r.y, r.x, r.h); g.fillRect(r.x + r.w, r.y, Wd - r.x - r.w, r.h);
  const p = Math.abs(Math.sin(T.t * 4)); g.strokeStyle = `rgba(246,208,80,${0.6 + p * 0.4})`; g.lineWidth = 4; g.strokeRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6);
  yta(0, 0, Wd, Hd, () => {}, 'bakom');
  const w = jamn(Math.min(Wd - 20, 372)), x = jamn((Wd - w) / 2), text = t.text();
  const th = jamn(Math.max(120, 26 + rader(text, w - 92, 14).length * 18 + 62));
  const ty = r.y + r.h / 2 > Hd / 2 ? jamn(TOPP + 6) : jamn(MALY - th - 10);
  const px = r.x + r.w / 2 - 16;
  if(ty > r.y) { g.save(); g.translate(px + 16, r.y + r.h + 40 + p * 8); g.scale(1, -1); rit(R.ikon('pil'), -16, -16); g.restore(); } else rit(R.ikon('pil'), px, r.y - 40 - p * 8);
  rit(R.bubbla(w >> 1, th >> 1), x, ty);
  rit(tore('idle', T.fi >> 1), x + 8, ty + 12);
  txtBryt(text, x + 70, ty + 22, w - 88, { size: 14, rad: 18 });
  if(T.mdata.id === 'uppdragen') knapp(x + w - 164, ty + th - 54, 152, 46, tr(['Show missions', 'Visa uppdragen']), () => { stang(); oppna('uppdrag'); }, { farg: 'gron', id: 'tipsok' });
  else knapp(x + w - 140, ty + th - 54, 128, 46, tr(['Got it', 'Uppfattat']), stang, { farg: 'gron', id: 'tipsok' });
};

// ================= erbjudanden =================
function kollaStartpaket(){
  const s = S(); if(!guideKlar() || s.ager.bygglada || s.erbj.bygglada || !farErbjuda('bygglada')) return;
  if(s.sessioner >= 3 && s.hus >= 3){ markErbj('bygglada'); s.erbj.bygglada = NU(); W.spara(); setTimeout(() => visaErbj('bygglada', 'efter_hus'), 2200); }
}

// ================= tryck =================
let ptr = null, musik = false;
function ner(x, y){
  vakna(); if(!musik){ musik = true; spelaMusik('bygge'); }
  T.camMal = null; ptr = { x0: x, y0: y, cam: T.cam, sc: T.scroll, drag: false };
  // kranen styrs med fingret var som helst på gården ovanför gångarna (rapporten s1)
  if(V.kranStyr && !T.modal && y > TOPP && y < sy(Gm.L1 + 10) && !(hitta(x, y)?.id || '').startsWith('hud')){ ptr.kran = true; W.styrKrok(x / 2 - OX); return; }
  const k = hitta(x, y); T.tryck = k ? { id: k.id, inne: true } : null;
}
function flytta(x, y){
  if(!ptr) return;
  if(ptr.kran){ W.styrKrok(x / 2 - OX); return; }
  if(Math.abs(y - ptr.y0) > 10 || Math.abs(x - ptr.x0) > 10){ ptr.drag = true; if(T.tryck) T.tryck.inne = false; }
  if(ptr.drag){ if(T.modal) T.scroll = Math.max(0, Math.min(T.smax || 0, ptr.sc - (y - ptr.y0)));
    else if(guideKlar()) T.cam = Math.max(0, Math.min(T.maxCam, ptr.cam - (y - ptr.y0) / 2)); }
}
function upp(x, y){
  const p = ptr; ptr = null; T.tryck = null;
  if(p?.kran){ if(V.kranStyr) W.slappKrok(x / 2 - OX); return; }
  if(!p || p.drag) return;
  const k = hitta(x, y); if(k){ try { k.fn(); } catch(e){ console.error(e); } }
}
function hitta(x, y){ for(let i = KN.length - 1; i >= 0; i--){ const k = KN[i]; if(x >= k.x && y >= k.y && x < k.x + k.w && y < k.y + k.h) return k; } return null; }
cv.addEventListener('pointerdown', (e) => { e.preventDefault(); ner(e.clientX, e.clientY); });
cv.addEventListener('pointermove', (e) => flytta(e.clientX, e.clientY));
cv.addEventListener('pointerup', (e) => upp(e.clientX, e.clientY));
cv.addEventListener('pointercancel', () => { ptr = null; T.tryck = null; });
cv.addEventListener('wheel', (e) => { if(T.modal) T.scroll = Math.max(0, Math.min(T.smax || 0, T.scroll + e.deltaY)); else if(guideKlar()) T.cam = Math.max(0, Math.min(T.maxCam, T.cam + e.deltaY / 2)); }, { passive: true });

// ================= huvudloopen =================
let sist = performance.now();
function loop(){
  const nu = performance.now(), dt = Math.min(0.1, (nu - sist) / 1000); sist = nu; T.dt = dt;
  T.t += dt; T.fi = Math.floor(T.t * 8);
  if(!T.paus) W.uppdatera(dt);
  guideKoll(); nastaIKon(); kollaTips();
  // räknarna räknar upp när mynten har landat (K17)
  for(const [k, v] of [['mynt', S().mynt], ['bultar', S().bultar], ['kassa', S().kassa]]){
    if(T.hall[k] && T.t < T.hall[k]) continue;
    const d = v - T.vis[k]; T.vis[k] = Math.abs(d) < 1 ? v : T.vis[k] + d * Math.min(1, dt * 7);
  }
  if(!guideKlar()) T.cam += (T.maxCam - T.cam) * Math.min(1, dt * 4);
  else if(T.camMal != null){ T.cam += (T.camMal - T.cam) * Math.min(1, dt * 5); if(Math.abs(T.camMal - T.cam) < 0.5){ T.cam = T.camMal; T.camMal = null; } }
  if(V.kranStyr && (T.modal || !guideKlar())) V.kranStyr.t = Math.max(0, V.kranStyr.t - dt);   // kranen väntar medan en ruta är öppen (rapporten s1)
  KN = [];
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.imageSmoothingEnabled = false;
  g.fillStyle = INK; g.fillRect(0, 0, Wd, Hd);
  ritaGard();
  ritaVader();
  gardYtor();
  ritaHandelse();
  ritaBotten();
  // himlen ovanför gården och HUD:en ligger överst
  g.fillStyle = INK; g.fillRect(0, 0, Wd, TOPP - 2);
  ritaHUD();
  // rutan som stängs tonas ut, den nya skalas in (K16)
  if(T.ut){ const a = (T.t - T.ut.t) / 0.15; if(a >= 1) T.ut = null; else { const f = KN.length; T.tonarUt = true; ritaModal(T.ut.m, T.ut.data, 1 - a, 1 - a * 0.04); T.tonarUt = false; KN.length = f; } }
  if(T.modal){ const a = Math.min(1, (T.t - (T.mIn ?? T.mT)) / 0.18), e = 1 - Math.pow(1 - a, 3); KN = KN.filter(k => k.id && k.id.startsWith('nav') && false); ritaModal(T.modal, T.mdata, Math.min(1, a * 1.6), 0.9 + 0.1 * e); }
  ritaGuide();
  // saker som flyger till räknarna, ovanpå allt (K17)
  T.flyg = T.flyg.filter(f => {
    const a = (T.t - f.t0) / f.dur; if(a < 0) return true;
    if(a >= 1){ T.studs[f.mal === 'kassa' ? 'kassa' : f.mal] = T.t; if(f.mal === 'mynt' || f.mal === 'bultar') spela('mynt'); if(f.mal === 'niva') spela('klar'); return false; }
    const e = a * a * (3 - 2 * a), x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * e - Math.sin(a * Math.PI) * 90;
    rit(R.ikon(f.ikon), x - 16, y - 16); return true;
  });
  T.konf = T.konf.filter(k => T.t - k.t < (k.liten ? 0.8 : 2.5));
  for(const k of T.konf){ k.vy += 600 * dt; k.x += k.vx * dt; k.y += k.vy * dt; rit(k.liten ? R.gnista(k.i) : R.konfetti(k.i), k.x, k.y); }
  if(T.toast){ const age = T.t - T.toast.t; if(age > 3.2) T.toast = null; else {
    const a = Math.min(1, age * 6, (3.2 - age) * 3), w = jamn(Math.min(Wd - 24, 372)), x = jamn((Wd - w) / 2);
    const rr = rader(T.toast.text, w - 62, 13).length, th = jamn(Math.max(48, 20 + rr * 16)), y = T.modal ? jamn(Hd - SB - th - 12) : jamn(MALY - th - 10);
    g.globalAlpha = Math.max(0, a); rit(R.lapp(w >> 1, th >> 1, false), x, y + (1 - Math.min(1, age * 6)) * 10);
    if(T.toast.ikon) rit(R.ikon(T.toast.ikon), x + 10, y + th / 2 - 16); txtBryt(T.toast.text, x + 48, y + 17, w - 58, { size: 13, rad: 16 }); g.globalAlpha = 1; } }
  requestAnimationFrame(loop);
}

// ================= ett nytt speltillfälle: vid start, och när appen kommer fram igen efter minst två minuter =================
function nyttPass(){
  const s = S(), idag = W.dagId();
  s.sessioner = (s.sessioner || 0) + 1; T.erbjPass = null; T.chefLapp = false;
  if(!s.dagar.includes(idag)){ s.dagar.push(idag); s.dagar = s.dagar.slice(-60); }
}
function bortaRuta(){
  const d = W.tidBorta(); if(!d) return null;
  if(d.miste > 0 && !W.platschef() && farErbjuda('platschef')){ d.visaChef = true; markErbj('platschef'); h('erbjudande_visat', { plats: 'valkommen' }); }
  return d;
}
// förut räknades tiden borta bara när appen startades om, inte när den låg kvar i bakgrunden
let dold = 0;
function doldEllerFramme(){
  if(document.hidden){ W.spara(); dold = NU(); return; }
  if(!dold || NU() - dold < 120e3 || !guideKlar()){ dold = 0; return; }
  S().sist = dold; dold = 0; V.start = NU(); V.tjanat = [];
  nyttPass(); const d = bortaRuta(); if(d) koa('valkommen', d); else if(W.gavaIdag()) koa('gava');
  W.spara();
}
// ================= start =================
export async function start(){
  storlek(); window.addEventListener('resize', storlek);
  try { await Promise.race([Promise.all([400, 700].map(w => document.fonts.load(w + ' 16px "Pix"', 'Ab0123456789$%'))), new Promise(r => setTimeout(r, 1500))]); } catch { /* typsnittet kommer senare */ }
  const ny = W.ladda(), s = S();
  nyttPass();
  try { st8()?.start(STATS_APP, { version: VERSION, befintlig: !ny && s.sessioner > 1 }); } catch { /* ingen statistik */ }
  if(s.guide.steg > 1 || s.guide.klar) V.guideVantar = false;
  T.vis = { mynt: s.mynt, bultar: s.bultar, kassa: s.kassa };
  T.cam = T.maxCam;
  // högst en ruta öppnas av sig själv per start (K9): välkommen tillbaka går före gåvan
  const borta = bortaRuta();
  if(borta) oppna('valkommen', borta);
  else if(guideKlar() && W.gavaIdag()) setTimeout(() => { if(!T.modal) oppna('gava'); }, 900);
  W.spara();
  shop.kopplaKop({ ge: W.geKop, sett: (tid) => S().tx.includes(tid), minns: (tid) => { S().tx.push(tid); S().tx = S().tx.slice(-60); W.spara(); }, ager: (k) => !!S().ager[k] });
  shop.startaKop((k) => { if(k){ spela('kop'); toast(tr(['Purchase complete!', 'Köpet är klart!']), shop.PRODUKTER[k]?.ikon || 'bock'); } });
  notis.startaNotiser({
    lage: () => { const x = S(); return { kassaFull: x.guide.klar ? NU() + W.offlineTak() * 1000 : null, husKlart: x.guide.klar && !x.order.klar ? NU() + 20 * 60e3 : null, hus: husNamn(), firma: firma() }; },
    info: () => { const x = S(); return { niva: x.niva, svit: x.dag.svit, idag: x.idag.d === W.dagId() ? x.idag.hus : 0 }; },
    oppnad: () => {},
  });
  startaUppdatering();
  document.addEventListener('visibilitychange', doldEllerFramme);
  window.SPEL = { S, V, T, W, R, kn: () => KN.map(k => ({ id: k.id, x: Math.round(k.x), y: Math.round(k.y), w: Math.round(k.w), h: Math.round(k.h) })), oppna, stang, avslutaGuide, guideNasta, stadsBild, punkt: (xb, yb) => ({ x: sx(xb), y: sy(yb) }) };
  requestAnimationFrame(loop);
}

start();
