// Byggfirmans tillstånd och simulering. S = sparfilen, V = det som bara finns medan spelet körs.
// Flödet: en kund beställer ett hus → arbetarna hämtar råvara i lagret och bär den till en verkstad → verkstaden gör en
// byggdel → en arbetare bär delen till upplaget vid tomten (eller till kranfoten om det är en övre vägg) → delarna
// monteras i ordning: grund, väggar våning för våning (kranen lyfter de övre), tak, och sist fönster, el och färg →
// kunden kommer och får nycklarna, mynten går till kassan och huset flyttar ut i staden.
// Händelser till skärmen går genom pa(namn, data).
import { T as tr } from './i18n.js';
import * as D from './data.js';
import * as B from './balans.js';
import { G, PLATS, dorr, UPPLAG, KRANFOT, kassaDorr, VAN_H, HISSX } from './rita.js';
import { NYCKEL } from './config.js';
import { nyArbetare } from './gubbar.js';

export const NU = () => Date.now();
export const dagId = (t = NU()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const veckaNr = (t = NU()) => Math.floor((t / 864e5 + 3) / 7);
const LAGER = NYCKEL + '.spar';
const lyss = [];
export const nar = (fn) => lyss.push(fn);
const pa = (n, d) => { for(const f of lyss) try { f(n, d); } catch(e){ console.error(e); } };

// ================= sparfilen =================
const STATION_START = () => ({ lager: 1, snickarbod: 1, blandare: 1, maleri: 0, kran: 0, el: 0, betong: 0, glas: 0, hiss: 0 });
function ny(){
  return { v: B.NY_VERSION, verktyg: 0, passar: [], passNu: 0, mynt: 15, bultar: 20, niva: 1, stj: 0, hus: 0, del: 0, st: STATION_START(), arb: 1,
    yrke: { snickare: 0, betongare: 0, malare: 0, kranforare: 0, elektriker: 0, glasmastare: 0 },
    order: null, kassa: 0, hjalm: 'gul', hjalmar: ['gul'], ager: {}, guide: { steg: 0, klar: false },
    dag: { tagen: '', index: 0, svit: 0 }, uppdrag: { dag: '', lista: [], bonus: false }, vecka: { nr: 0, hus: 0, tagna: 0 },
    dagKund: '', sist: NU(), takt: 0, sessioner: 0, erbj: {}, rusning: 0, rusningar: 0, dagar: [], forsta: {}, tx: [],
    notisFragad: false, idag: { d: '', hus: 0 }, skapad: NU(), allaKlara: false, kundNr: 0, visat: {} };
}
export let S = ny();
export function ladda(){
  let s = null; try { s = JSON.parse(localStorage.getItem(LAGER) || 'null'); } catch { /* trasig fil */ }
  const forsta = !s;
  S = Object.assign(ny(), s || {});
  for(const k of ['st', 'yrke', 'guide', 'dag', 'uppdrag', 'idag', 'erbj', 'forsta', 'ager', 'vecka', 'visat']) S[k] = Object.assign(ny()[k], S[k] || {});
  if(!S.v) S.v = 1;
  // huset var betalt men hade inte flyttat ut när appen stängdes: förut stod bygget still för alltid
  if(!S.order || (S.order.klar && S.order.betald)) nyOrder();
  return forsta;
}
export function spara(){ S.sist = NU(); try { localStorage.setItem(LAGER, JSON.stringify(S)); } catch { /* fullt */ } }
// ================= ny stad (rapporten s4) =================
export const stadNr = () => S.stadNr | 0;
export const stadBonus = () => 1 + D.STADBONUS * stadNr();
export const kanFlytta = () => !!S.allaKlara && stadNr() < D.STADER.length - 1;
export function flytta(){
  if(!kanFlytta()) return false;
  S.husTidigare = (S.husTidigare | 0) + (S.hus | 0); S.stadNr = stadNr() + 1;
  Object.assign(S, { mynt: 15, niva: 1, stj: 0, hus: 0, del: 0, st: STATION_START(), arb: 1 + (S.ager.bygglada ? 1 : 0), verktyg: 0, kassa: 0, takt: 0, husTid: 0, allaKlara: false, order: null,
    yrke: { snickare: 0, betongare: 0, malare: 0, kranforare: 0, elektriker: 0, glasmastare: 0 } });
  Object.assign(V, { gubbar: [], verk: {}, upplag: {}, kranfot: 0, kran: null, hiss: null, bil: null, kund: null, montera: null, kranStyr: null, flyt: [], damm: [], flyg: [], tjanat: [], utflytt: null });
  nyOrder(); ordnaArbetslag(); pa('flyttat', S.stadNr); pa('stat', 'ny_stad_' + S.stadNr); spara(); return true;
}
export const regler = () => B.regler(S.v);
export function nollstall(){ S = ny(); nyOrder(); spara(); }

// ================= körtiden =================
export const V = { t: 0, gubbar: [], verk: {}, upplag: {}, kranfot: 0, kran: null, hiss: null, bil: null, kund: null, montera: null, kranStyr: null,
  flyt: [], damm: [], flyg: [], tjanat: [], taktT: 0, start: NU(), sparT: 0, kranKoT: 0, utflytt: null, guideVantar: true, nyttT: 0 };
function verk(id){ return V.verk[id] || (V.verk[id] = { ko: [], t: 0, pagar: null, ut: [], res: 0, knack: 0 }); }

// ================= uträkningar =================
export const bygget = (n = S.niva) => D.BYGGEN[Math.min(D.MAXNIVA, Math.max(1, n))];
export const harStation = (id) => (S.st[id] | 0) > 0;
export const rusning = () => S.rusning > NU();
export const guldkran = () => !!(S.ager.guldkran || S.ager.byggbolaget);
export const platschef = () => !!(S.ager.platschef || S.ager.byggbolaget);
export const dubbelt = () => !!S.ager.byggbolaget;
const delStation = (T) => T === 'grund' && harStation('betong') ? 'betong' : D.DELAR[T].station;
export function tid(id){
  const st = D.STATIONER[id], lv = Math.max(1, S.st[id] | 0);
  const yrke = Object.entries(D.YRKEN).find(([, y]) => y.station === (id === 'betong' ? 'blandare' : id));
  let t = st.tid * Math.pow(0.85, lv - 1) / (1 + 0.3 * (yrke ? S.yrke[yrke[0]] : 0));
  if(id === 'kran' && guldkran()) t /= 2;
  if(id === 'maleri' && vader().regn) t *= 1.5;   // färgen torkar långsammare när det regnar (rapporten s6)
  if(rusning()) t /= 1.5;
  return t;
}
// vädret följer telefonens klocka (rapporten s6): vinter dec–feb, kväll 18–06, och varannan timme lottas regn eller snöfall
export function vader(t = NU()){
  if(V.vaderTest) return V.vaderTest;
  const d = new Date(t), m = d.getMonth(), h = d.getHours(), vinter = m === 11 || m <= 1;
  const block = Math.floor(t / 7200000), r = (Math.imul(block ^ 0x5bd1e995, 2654435761) >>> 0) % 100;
  const ned = !!S.guide?.klar && r < (vinter ? 30 : 22);
  return { vinter, kvall: h >= 18 || h < 6, regn: ned && !vinter, sno: ned && vinter, block };
}
export const gangFart = () => 30 * (rusning() ? 1.3 : 1);
export const lastTid = () => D.STATIONER.lager.tid * Math.pow(0.8, (S.st.lager | 1) - 1);
export function behov(o = S.order){
  const b = bygget(o.niva);
  return { grund: b.grund, vagg: b.vpv, vaggU: b.vpv * (b.van - 1), tak: 1, farg: o.med.farg ? b.farg : 0, el: o.med.el ? b.el : 0, fonster: o.med.fonster ? b.fonster : 0 };
}
export function orderPris(o = S.order){
  const b = bygget(o.niva);
  let m = b.pris * (1 + (o.med.farg && b.farg ? 0.25 : 0) + (o.med.el && b.el ? 0.3 : 0) + (o.med.fonster && b.fonster ? 0.35 : 0));
  if(o.dag) m *= 2;
  if(o.onskar && o.fargVal === o.onskar) m *= 1.2;
  if(o.perfekt) m *= 2;
  m *= stadBonus();   // varje ny stad ger +50 % för alltid (rapporten s4)   // perfekt lyft med kranen (rapporten s1)
  if(o.bradska && (o.betald || o.klar ? o.bradska.ok : NU() <= o.bradska.slut)) m *= 3;   // brådskande beställning i tid (rapporten s3)
  m *= maskinBonus();
  if(dubbelt()) m *= 2;
  if(rusning()) m *= 2;
  return Math.round(m);
}
export const delPris = () => Math.max(1, Math.round(bygget(S.order.niva).pris * 0.05 * maskinBonus() * (dubbelt() ? 2 : 1) * (rusning() ? 2 : 1)));
export function andel(o = S.order){ const b = behov(o); let n = 0, k = 0; for(const T in b){ n += b[T]; k += Math.min(b[T], o.gjort[T] | 0); } return n ? k / n : 0; }
// husets ritläge: antal klara delar per sort och väggar per våning
export function husLage(o = S.order){
  const b = bygget(o.niva), g = o.gjort, vagg = [];
  for(let v = 0; v < b.van; v++) vagg.push(v === 0 ? Math.min(b.vpv, g.vagg | 0) : Math.max(0, Math.min(b.vpv, (g.vaggU | 0) - (v - 1) * b.vpv)));
  return { grund: g.grund | 0, vagg, tak: g.tak | 0, el: g.el | 0, fonster: g.fonster | 0, farg: g.farg | 0, klar: !!o.klar, fargVal: o.fargVal || null };
}

// ================= beställningen =================
export function nyOrder(){
  const b = bygget(S.niva), idag = dagId();
  const dag = S.guide.klar && S.dagKund !== idag;
  if(dag) S.dagKund = idag;
  S.kundNr = (S.kundNr | 0) + 1;
  // ibland står en kund vid grinden med en brådskande beställning: klar i tid ger ×3 (rapporten s3)
  const bradskaErbj = S.guide.klar && S.niva >= 2 && !dag && (S.hus | 0) >= 5 && NU() - (S.bradskaSist || 0) > 8 * 60e3 && Math.random() < 0.35;
  if(bradskaErbj) S.bradskaSist = NU();
  const onskar = harStation('maleri') && b.farg && S.guide.klar ? D.FARGVAL[Math.floor(Math.random() * D.FARGVAL.length)].id : null;
  // ibland får spelaren styra kranen själv vid första övre väggen (rapporten s1)
  const kranSpel = S.guide.klar && harStation('kran') && b.van > 1 && Math.random() < (S.visat?.kranSpel ? 0.35 : 1);
  S.order = { niva: S.niva, id: b.id, kund: S.kundNr % D.KUNDER.length, dag, klar: false, betald: false, start: NU(), bradskaErbj, onskar, fargVal: null, kranSpel,
    med: { farg: harStation('maleri'), el: harStation('el'), fonster: harStation('glas') },
    gjort: { grund: 0, vagg: 0, vaggU: 0, tak: 0, farg: 0, el: 0, fonster: 0 } };
  V.upplag = {}; V.kranfot = 0; V.montera = null;
  for(const v of Object.values(V.verk)){ v.ko = []; v.ut = []; v.pagar = null; v.res = 0; }
  for(const w of V.gubbar){ if(w.uppg){ w.uppg = null; w.bar = null; w.mal = []; } }
  pa('nyOrder', S.order);
}
// vad som är kvar att sätta igång för en sort (räknar bort allt som redan är på väg)
function kvar(T){
  const o = S.order, b = behov(o)[T] || 0;
  let n = b - (o.gjort[T] | 0) - (V.upplag[T] | 0);
  if(T === 'vaggU') n -= V.kranfot + (V.kran?.last ? 1 : 0) + (V.hiss?.last ? 1 : 0);
  for(const w of V.gubbar) if(w.uppg && w.uppg.T === T) n--;
  for(const [id, v] of Object.entries(V.verk)){ n -= v.ko.filter(x => x === T).length + (v.pagar === T ? 1 : 0) + v.ut.filter(x => x === T).length; }
  if(T === 'grund' && V.bil?.last) n--;
  if(V.montera?.T === T) n--;
  return n;
}
const ORDNING = ['grund', 'vagg', 'vaggU', 'tak', 'fonster', 'el', 'farg'];
// får delen monteras nu? (grund först, sedan våning för våning, tak, sist det invändiga)
function kanMontera(T){
  const o = S.order, b = bygget(o.niva), bh = behov(o), g = o.gjort;
  if((g[T] | 0) >= (bh[T] | 0)) return false;
  if(T === 'grund') return true;
  if(g.grund < bh.grund) return false;
  if(T === 'vagg') return true;
  if(g.vagg < bh.vagg) return false;
  if(T === 'vaggU') return true;
  if(g.vaggU < bh.vaggU) return false;
  if(T === 'tak') return true;
  return g.tak >= 1;
}

// ================= vägarna på gården =================
// alla platser ligger på en gång (L1, L2, L3); lodrätt byts gång vid X1 eller X2
function vag(a, b){
  // arbetarna ställer sig bredvid varandra vid samma dörr, inte på samma punkt (rapporten a7)
  if(a.utse) b = { x: b.x + ((a.id % 3) - 1) * 10, y: b.y };
  if(Math.abs(a.y - b.y) < 0.5) return [[b.x, b.y]];
  const v = [G.X1, G.X2].sort((p, q) => (Math.abs(a.x - p) + Math.abs(b.x - p)) - (Math.abs(a.x - q) + Math.abs(b.x - q)))[0];
  return [[v, a.y], [v, b.y], [b.x, b.y]];
}

// ================= arbetslaget =================
let nid = 1;
function ordnaArbetslag(){
  while(V.gubbar.length < S.arb){
    const i = V.gubbar.length, p = dorr('lager');
    V.gubbar.push({ id: nid++, x: p.x - 10 + i * 5, y: p.y, dir: 0, mal: [], uppg: null, bar: null, t: 0, utse: nyArbetare(i), gar: false, f: Math.random() * 4, ny: i > 0 ? 1.2 : 0 });
  }
}
export const arbetsplatser = () => V.gubbar;
function ge(w, uppg){ w.uppg = uppg; w.fas = 'gar'; w.mal = vag(w, uppg.mot); }
function hittaJobb(w){
  if(!S.guide.klar && V.guideVantar) return;
  // 1. en färdig del i en verkstad: bär den till tomten
  for(const [id, v] of Object.entries(V.verk)){
    if(id === 'betong') continue;
    const fri = v.ut.length - v.res; if(fri <= 0) continue;
    const T = v.ut[v.res]; v.res++;
    ge(w, { typ: 'del', T, id, mot: dorr(id) }); return;
  }
  // 2. råvara till den verkstad som behövs först
  for(const T of ORDNING){
    const id = delStation(T); if(id === 'betong' || !harStation(id)) continue;
    if(kvar(T) <= 0) continue;
    ge(w, { typ: 'ra', T, id, mot: dorr('lager') }); return;
  }
}
function framme(w){
  const u = w.uppg; if(!u) return;
  if(u.typ === 'ra'){
    if(w.fas === 'gar'){ w.fas = 'lastar'; w.t = lastTid(); w.dir = 1; return; }
    if(w.fas === 'lastar'){ w.bar = D.DELAR[u.T].ra; w.fas = 'tillVerk'; w.mal = vag(w, dorr(u.id)); return; }
    if(w.fas === 'tillVerk'){ verk(u.id).ko.push(u.T); w.bar = null; w.uppg = null; w.dir = 1; pa('ljud', 'lagg'); return; }
  } else {
    if(w.fas === 'gar'){
      const v = verk(u.id); const i = v.ut.indexOf(u.T); if(i < 0){ w.uppg = null; return; }
      v.ut.splice(i, 1); v.res = Math.max(0, v.res - 1);
      w.bar = u.T; const upp = u.T === 'vaggU' && (harStation('kran') || harStation('hiss'));
      w.fas = 'tillTomt'; w.mal = vag(w, upp ? KRANFOT() : UPPLAG()); w.upp = upp; return;
    }
    if(w.fas === 'tillTomt'){
      if(w.upp) V.kranfot++; else V.upplag[u.T] = (V.upplag[u.T] | 0) + 1;
      w.bar = null; w.uppg = null; w.dir = 1; pa('ljud', 'lagg');
      tjana(delPris(), w.x, w.y - 18); S.del++; uppdragSteg('del');
      if(!S.forsta.del){ S.forsta.del = 1; pa('stat', 'forsta_leverans'); }
      return;
    }
  }
}
function uppdateraGubbar(dt){
  ordnaArbetslag();
  const fart = gangFart();
  for(const w of V.gubbar){
    w.f += dt * (w.mal.length ? 8 : 3);
    if(w.ny > 0){ w.ny -= dt; continue; }
    if(w.t > 0){ w.t -= dt; w.gar = false; if(w.t <= 0) framme(w); continue; }
    const m = w.mal[0];
    if(m){
      const dx = m[0] - w.x, dy = m[1] - w.y, d = Math.hypot(dx, dy), s = fart * dt;
      if(Math.abs(dx) > Math.abs(dy)) w.dir = dx < 0 ? 2 : 3; else if(Math.abs(dy) > 0.3) w.dir = dy < 0 ? 1 : 0;
      w.gar = true;
      if(d <= s){ w.x = m[0]; w.y = m[1]; w.mal.shift(); if(!w.mal.length) framme(w); }
      else { w.x += dx / d * s; w.y += dy / d * s; }
      continue;
    }
    w.gar = false;
    if(!w.uppg) hittaJobb(w);
  }
}

// ================= verkstäderna =================
function uppdateraVerk(dt){
  for(const id of Object.keys(D.STATIONER)){
    if(id === 'lager' || id === 'kran' || id === 'hiss' || !harStation(id)) continue;
    if(id === 'blandare' && harStation('betong')) continue;
    const v = verk(id);
    // betongstationen tar sin sten ur silon: den börjar själv när grunden behövs
    if(id === 'betong' && !v.pagar && !v.ko.length && kvar('grund') > 0) v.ko.push('grund');
    if(!v.pagar && v.ko.length){ v.pagar = v.ko.shift(); v.t = tid(id); v.tot = v.t; }
    if(v.pagar){ v.t -= dt; if(v.t <= 0){ v.ut.push(v.pagar); v.pagar = null; pa('ljud', id === 'snickarbod' ? 'saga' : id === 'blandare' || id === 'betong' ? 'blanda' : 'klar'); pa('verkKlar', id); } }
  }
}
// spelaren trycker på en verkstad: delen som görs blir klar fortare
export function knacka(id){
  if(id === 'lager'){ let n = 0; for(const w of V.gubbar) if(w.fas === 'lastar' && w.t > 0.1){ w.t = 0.05; n++; }
    if(!S.guide.klar && V.guideVantar){ V.guideVantar = false; n = 1; }
    uppdragSteg('hammare'); pa('ljud', n ? 'lasta' : 'knack'); return true; }
  const v = V.verk[id];
  uppdragSteg('hammare');
  if(v?.pagar){ v.t = Math.max(0.05, v.t - Math.max(0.5, v.tot * 0.3)); v.knack = 0.25; pa('ljud', 'hammare'); return true; }
  pa('ljud', 'knack'); pa('tom', id); return false;
}
export const verkLage = (id) => V.verk[id] || { ko: [], ut: [], pagar: null, t: 0 };

// ================= betongbilen =================
function uppdateraBil(dt){
  if(!harStation('betong')){ V.bil = null; return; }
  const v = verk('betong');
  if(!V.bil) V.bil = { x: dorr('betong').x, y: G.L2, mal: [], last: false, dir: 2, f: 0 };
  const b = V.bil; b.f += dt * 6;
  if(!b.mal.length){
    if(!b.last && v.ut.length && b.x === dorr('betong').x && b.y === G.L2){ v.ut.shift(); b.last = true; b.mal = vag(b, UPPLAG()); }
    else if(b.last){ V.upplag.grund = (V.upplag.grund | 0) + 1; b.last = false; tjana(delPris(), b.x, b.y - 16); S.del++; uppdragSteg('del'); pa('ljud', 'hall'); b.mal = vag(b, { x: dorr('betong').x, y: G.L2 }); }
    return;
  }
  const m = b.mal[0], dx = m[0] - b.x, dy = m[1] - b.y, d = Math.hypot(dx, dy), s = 46 * dt * (rusning() ? 1.3 : 1);
  if(Math.abs(dx) > 0.5) b.dir = dx < 0 ? 2 : 3;
  if(d <= s){ b.x = m[0]; b.y = m[1]; b.mal.shift(); } else { b.x += dx / d * s; b.y += dy / d * s; }
}

// ================= kranen och hissen =================
// segmentet som en övre vägg hamnar på: [x, y] i bildpunkter
export function vaggPlats(index){
  const b = bygget(S.order.niva), v = 1 + Math.floor(index / b.vpv), k = index % b.vpv;
  return [Math.round(G.HUSX - b.w / 2 + (k + 0.5) * b.w / b.vpv), G.BAS - 2 - (v + 0.5) * VAN_H];
}
function uppdateraLyft(dt){
  for(const typ of ['kran', 'hiss']){
    if(!harStation(typ)){ V[typ] = null; continue; }
    const L = V[typ] || (V[typ] = { p: 0, last: false, tid: 1, mal: 0 });
    if(!L.last){
      const kunde = kanMontera('vaggU') && V.kranfot > 0;
      const index = (S.order.gjort.vaggU | 0) + (typ === 'hiss' && V.kran?.last ? 1 : 0) + (typ === 'kran' && V.hiss?.last ? 1 : 0);
      if(kunde && index < behov().vaggU){ V.kranfot--; L.last = true; L.p = 0; L.tid = tid(typ) * (typ === 'hiss' ? 1.4 : 1); L.mal = index; pa('ljud', typ === 'kran' ? 'kran' : 'hiss'); }
      continue;
    }
    if(L.styr){ const k = V.kranStyr; if(!k){ L.styr = false; L.p = 0.6; } else { k.t += dt; if(k.t > 20) slappKrok(null); } continue; }
    const fore = L.p;
    L.p += dt / L.tid;
    // kranen stannar högt upp med väggen och spelaren drar kroken till rätt plats (rapporten s1)
    if(typ === 'kran' && fore < 0.2 && L.p >= 0.2 && S.order.kranSpel && !S.order.kranGjort){ S.order.kranGjort = true; L.styr = true; L.p = 0.2;
      V.kranStyr = { x: KRANFOT().x, mal: vaggPlats(L.mal)[0], t: 0, rord: false }; pa('kranStyr'); continue; }
    if(L.p >= 1){ L.last = false; L.p = 0; L.fran = null; S.order.gjort.vaggU++; const [x, y] = vaggPlats(L.mal); monterad('vaggU', x, y); uppdragSteg('lyft'); }
  }
  // Guldkranen erbjuds när väggarna köar under kranen
  if(V.kranfot >= 3 && harStation('kran') && !guldkran()){ V.kranKoT += dt; if(V.kranKoT > 6){ V.kranKoT = -60; pa('kranKo'); } } else if(V.kranKoT > 0) V.kranKoT = 0;
}
// spelaren styr kroken: x i bildpunkter (rapporten s1)
export function styrKrok(x){ const k = V.kranStyr; if(!k) return; const b = bygget(S.order.niva); k.x = Math.max(G.HUSX - b.w / 2 - 20, Math.min(KRANFOT().x, x)); k.rord = true; }
// släpp kroken: inom 2 bildpunkter = perfekt lyft, dubbel betalning för huset. null = kranföraren tar över
export function slappKrok(x){
  const k = V.kranStyr, L = V.kran; if(!k || !L) return null;
  if(x != null) styrKrok(x);
  const av = x == null ? null : Math.abs(k.x - k.mal), perfekt = av != null && av <= 2;
  if(perfekt) S.order.perfekt = true;
  V.kranStyr = null; L.styr = false; L.p = 0.6; L.fran = k.x;
  pa('kranSlapp', { perfekt, av });
  if(perfekt){ uppdragSteg('perfekt'); if(!S.forsta.perfekt){ S.forsta.perfekt = 1; pa('stat', 'forsta_perfekt'); } }
  S.visat.kranSpel = 1; spara();
  return perfekt;
}
// kranens läge just nu: vagnens x, krokens y och om den bär (för ritningen)
export function kranLage(){
  const L = V.kran, fot = KRANFOT().x, topp = G.BOM + 8;
  if(!L || !L.last) return { x: fot, y: topp + 10, bar: false };
  if(V.kranStyr) return { x: V.kranStyr.x, y: topp, bar: true, styr: true };
  const [mx, my] = vaggPlats(L.mal), p = L.p, botten = G.L1 - 10;
  if(p < 0.2) return { x: fot, y: topp + (botten - topp) * Math.sin(p / 0.2 * Math.PI), bar: p > 0.1 };
  if(p < 0.6){ const a = (p - 0.2) / 0.4; return { x: fot + (mx - fot) * a, y: topp, bar: true }; }
  if(p < 0.85){ const a = (p - 0.6) / 0.25, x = L.fran != null ? L.fran + (mx - L.fran) * Math.min(1, a * 2.5) : mx; return { x, y: topp + (my - 6 - topp) * a, bar: true }; }
  const a = (p - 0.85) / 0.15; return { x: mx + (fot - mx) * a, y: my - 6 - (my - 6 - topp) * a, bar: false };
}
export function hissLage(){
  const L = V.hiss, b = bygget(S.order.niva); if(!L) return null;
  if(!L.last) return { x: HISSX(b.w), y: G.BAS - 4, bar: false };
  const [, my] = vaggPlats(L.mal), a = L.p < 0.8 ? L.p / 0.8 : 1 - (L.p - 0.8) / 0.2;
  return { x: HISSX(b.w), y: G.BAS - 4 + (my - (G.BAS - 4)) * a, bar: L.p < 0.8 };
}

// ================= montering på tomten =================
function monterad(T, x, y){
  V.damm.push({ x, y, t: V.t }); pa('ljud', 'mont'); pa('del', { T, x, y });
  if(!S.forsta.mont){ S.forsta.mont = 1; pa('stat', 'forsta_del'); }
}
// var nästa del av typen T hamnar på huset (bildpunkter); delen glider dit från upplaget medan den monteras (rapporten a2)
function delPlats(o, T){
  const b = bygget(o.niva), lage = husLage(o), n = (o.gjort[T] | 0) + 1;
  let x = G.HUSX, y = G.BAS - 2;
  if(T === 'vagg' || T === 'vaggU'){ const i = T === 'vagg' ? n - 1 : b.vpv + n - 1, v = Math.floor(i / b.vpv), k = i % b.vpv; x = Math.round(G.HUSX - b.w / 2 + (k + 0.5) * b.w / b.vpv); y = G.BAS - 2 - (v + 0.5) * VAN_H; }
  else if(T === 'tak') y = G.BAS - 2 - b.van * VAN_H - 4;
  else if(T !== 'grund') y = G.BAS - 2 - (lage.vagg.length * VAN_H) / 2;
  return [x, y];
}
// delar klara och totalt (skylten visar «2/4 delar», rapporten m2)
export function delar(o = S.order){ const b = behov(o); let n = 0, k = 0; for(const T in b){ n += b[T]; k += Math.min(b[T], o.gjort[T] | 0); } return { k, n }; }
function uppdateraMontering(dt){
  const o = S.order;
  // ett klart hus väntar på sin kund (t.ex. när förra kunden fortfarande gick ut, eller efter en omstart)
  if(o.klar){ if(!V.kund && !o.betald) kundKommer(o); return; }
  if(V.montera){
    V.montera.t -= dt; if(V.montera.t > 0) return;
    const { T, x, y } = V.montera; V.montera = null; o.gjort[T] = (o.gjort[T] | 0) + 1;
    monterad(T, x, y);
  }
  if(!V.montera) for(const T of ORDNING){
    if((V.upplag[T] | 0) > 0 && kanMontera(T)){
      V.upplag[T]--;
      const t = T === 'vaggU' ? 2.2 : 0.45, [x, y] = delPlats(o, T);   // utan kran bär arbetslaget upp väggen på stegen
      V.montera = { T, t, tot: t, x, y };
      break;
    }
  }
  // allt monterat: huset är klart. Kunden har redan gått ut från gatan när de sista delarna monterades (rapporten m5/a11).
  const bh = behov(o), kvarDelar = Object.keys(bh).reduce((n, T) => n + Math.max(0, bh[T] - (o.gjort[T] | 0)), 0);
  if(!V.kund && kvarDelar <= 2) kundKommer(o);
  if(kvarDelar === 0 && !V.montera){
    o.klar = true; o.klarT = NU(); if(o.bradska){ o.bradska.ok = o.klarT <= o.bradska.slut; pa('bradskaKlar', o.bradska.ok); } pa('husKlart', o); pa('ljud', 'pling');
    if(!V.kund) kundKommer(o);
    else if(V.kund.lage === 'vantar'){ V.kund.lage = 'jubel'; V.kund.t = 1.6; V.kund.dir = 0; betala(); }
  }
}
// färgen kan väljas tills målningen har börjat (rapporten s8)
export const kanValjaFarg = () => { const o = S.order; return !!o.onskar && !o.klar && !(o.gjort.farg | 0); };
export function valjFarg(id){ if(!kanValjaFarg()) return false; S.order.fargVal = id; pa('stat', S.order.onskar === id ? 'farg_ratt' : 'farg_fel'); spara(); return true; }
// brådskande: tiden är ungefär 80 % av hur lång tid ett hus brukar ta, så att det lönar sig att trycka på verkstäderna
export const bradskaTid = () => Math.max(45, Math.min(900, Math.round((S.husTid || 120) * 0.8 / 10) * 10));
export function antaBradska(){ const o = S.order; if(!o.bradskaErbj || o.klar) return false; o.bradskaErbj = false; const t = bradskaTid(); o.bradska = { slut: NU() + t * 1000, tid: t }; pa('stat', 'bradska_tagen'); spara(); return true; }
export function avstaBradska(){ S.order.bradskaErbj = false; spara(); }
function kundKommer(o){ V.kund = { x: -8, y: G.GATA - 4, mal: [[G.X1, G.GATA - 4], [G.X1, G.L1], [UPPLAG().x - 16, G.L1]], lage: 'kommer', t: 0, i: o.kund, f: 0, dir: 3 }; }
export function skyndaMontering(){ if(V.montera && V.montera.t > 0.1){ V.montera.t = Math.min(V.montera.t, 0.1); uppdragSteg('hammare'); pa('ljud', 'hammare'); return true; } return false; }

// ================= kunden, betalningen och utflytten =================
function uppdateraKund(dt){
  const k = V.kund; if(!k) return;
  k.f += dt * 8;
  if(k.lage === 'kommer' || k.lage === 'gar'){
    const m = k.mal[0];
    if(m){ const dx = m[0] - k.x, dy = m[1] - k.y, d = Math.hypot(dx, dy), s = 40 * dt;
      if(Math.abs(dx) > Math.abs(dy)) k.dir = dx < 0 ? 2 : 3; else if(Math.abs(dy) > 0.3) k.dir = dy < 0 ? 1 : 0;
      if(d <= s){ k.x = m[0]; k.y = m[1]; k.mal.shift(); } else { k.x += dx / d * s; k.y += dy / d * s; } return; }
    if(k.lage === 'kommer'){ k.dir = 0; if(S.order.klar){ k.lage = 'jubel'; k.t = 1.6; betala(); } else k.lage = 'vantar'; }
    else V.kund = null;
    return;
  }
  if(k.lage === 'jubel'){ k.t -= dt; if(k.t <= 0){ k.lage = 'gar'; k.mal = [[G.X1, G.L1], [G.X1, G.GATA - 4], [-12, G.GATA - 4]]; V.utflytt = { t: 0 }; pa('ljud', 'flytt'); } }
}
function betala(){
  const o = S.order; if(o.betald) return; o.betald = true;
  const m = orderPris(o), stj = o.dag ? 2 : 1;
  if(o.start){ const t = (NU() - o.start) / 1000; if(t > 5 && t < 3600) S.husTid = S.husTid ? S.husTid * 0.7 + t * 0.3 : t; }
  S.kassa += m; S.stj += stj; S.hus++; tjanatTakt(m);
  if(S.idag.d !== dagId()) S.idag = { d: dagId(), hus: 0 }; S.idag.hus++;
  if(S.vecka.nr !== veckaNr()) S.vecka = { nr: veckaNr(), hus: 0, tagna: 0 }; S.vecka.hus++;
  uppdragSteg('hus'); handelseSteg('hus');
  pa('betalt', { m, stj, x: UPPLAG().x - 16, y: G.L1 - 14, dag: o.dag });
  if(!S.forsta.hus){ S.forsta.hus = 1; pa('stat', 'forsta_vinst'); }
  if(platschef()) setTimeout(() => tomKassa(true), 900);
  spara();
}
function uppdateraUtflytt(dt){
  const u = V.utflytt; if(!u) return;
  u.t += dt;
  if(u.t > 1.1){ V.utflytt = null; V.damm.push({ x: G.HUSX, y: G.BAS - 8, t: V.t, stor: true }); nyOrder(); spara(); }
}
// kassan: mynten från husen ligger kvar tills spelaren (eller platschefen) tömmer den
export function tomKassa(auto = false){
  const m = Math.floor(S.kassa); if(m <= 0) return 0;
  S.kassa = 0; S.mynt += m; if(!auto) uppdragSteg('kassa');
  pa('kassa', { m, auto });
  if(!S.forsta.kassa){ S.forsta.kassa = 1; pa('stat', 'forsta_kassa'); }
  spara(); return m;
}

// ================= pengarna =================
function tjanatTakt(m){ V.tjanat.push([NU(), m]); S.passNu = (S.passNu || 0) + m; }
function tjana(m, x, y){
  m = Math.round(m); S.mynt += m; tjanatTakt(m);
  if(x != null) V.flyt.push({ x, y, text: '+' + fmt(m), ikon: 'mynt', t: V.t });
  pa('tjana', { m, x, y });
}
export function fmt(n){
  n = Math.floor(n);
  if(n < 10000) return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const e = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']].find(([v]) => n >= v);
  const x = n / e[0]; return (x < 100 ? x.toFixed(1).replace(/\.0$/, '') : Math.floor(x)) + e[1];
}
export const tidText = (s) => { s = Math.max(0, Math.ceil(s)); if(s < 60) return s + ' s'; const m = Math.ceil(s / 60); if(m < 60) return m + ' min'; const h = Math.floor(m / 60); return h + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''); };
export const speldagar = () => S.dagar.length;

// ================= målen för nästa nivå =================
export const aktuellaMal = () => regler().mal[S.niva] || [];
export function malVarde(m){
  switch(m.t){
    case 'stj': return [S.stj, m.n];
    case 'arb': return [S.arb, m.n];
    case 'station': return [Math.min(m.n, S.st[m.id] | 0), m.n];
    case 'yrke': return [Math.min(m.n, S.yrke[m.id] | 0), m.n];
  }
  return [0, 1];
}
export const malKlart = (m) => { const [v, n] = malVarde(m); return v >= n; };
export function malText(m){
  switch(m.t){
    case 'stj': return tr(['Finish houses: {0} stars', 'Bygg klart hus: {0} stjärnor'], m.n);
    case 'arb': return tr(['Hire {0} workers', 'Anställ {0} arbetare'], m.n);
    case 'station': return m.n === 1 ? tr(['Build: {0}', 'Bygg: {0}'], tr(D.STATIONER[m.id].namn)) : tr(['{0} at level {1}', '{0} i nivå {1}'], tr(D.STATIONER[m.id].namn), m.n);
    case 'yrke': return tr(['{0} at level {1}', '{0} i nivå {1}'], tr(D.YRKEN[m.id].namn), m.n);
  }
  return '';
}
export const malIkon = (m) => m.t === 'stj' ? 'stjarna' : m.t === 'arb' ? 'arbetare' : m.t === 'station' ? D.STATIONER[m.id].ikon : D.YRKEN[m.id].ikon;
function kollaNiva(){
  if(!S.guide.klar || S.allaKlara) return;
  const m = aktuellaMal(); if(!m.length || !m.every(malKlart)) return;
  if(S.niva >= D.MAXNIVA){ S.allaKlara = true; pa('allaKlara'); spara(); return; }
  S.niva++; S.stj = 0; S.bultar += 20; pa('niva', S.niva); spara();
}

// ================= dagens uppdrag =================
export function uppdragIdag(){
  const d = dagId();
  if(S.uppdrag.dag !== d){
    let fro = 0; for(const c of d) fro = (fro * 31 + c.charCodeAt(0)) | 0;
    const pool = D.UPPDRAG.filter(u => (!u.niva || S.niva >= u.niva) && (!u.station || harStation(u.station))), lista = [];
    for(let i = 0; i < 3 && pool.length; i++){
      const u = pool.splice(Math.abs(fro + i * 7919) % pool.length, 1)[0];
      const skala = u.t === 'bygg' || u.t === 'kassa' ? 1 : 1 + (S.niva - 1) * 0.2;
      lista.push({ t: u.t, n: Math.max(1, Math.round(u.n * skala)), b: Math.round(u.b * regler().uppdragDel), v: 0, tagen: false });
    }
    S.uppdrag = { dag: d, lista, bonus: false };
  }
  return S.uppdrag.lista;
}
export function uppdragSteg(t, n = 1){
  if(!S.guide.klar) return;
  for(const u of uppdragIdag()) if(u.t === t && !u.tagen && u.v < u.n){ u.v = Math.min(u.n, u.v + n); if(u.v >= u.n) pa('uppdragKlart', u); }
}
export const uppdragText = (u) => tr(D.UPPDRAG.find(x => x.t === u.t).text, fmt(u.n));
export function taUppdrag(i){
  const u = uppdragIdag()[i]; if(!u || u.tagen || u.v < u.n) return false;
  u.tagen = true; S.bultar += u.b; handelseSteg('uppdrag');
  if(!S.uppdrag.bonus && S.uppdrag.lista.every(x => x.tagen)){ S.uppdrag.bonus = true; S.bultar += regler().uppdragBonus; pa('uppdragBonus'); }
  spara(); return true;
}
export const uppdragVantar = () => S.guide.klar && uppdragIdag().some(u => u.v >= u.n && !u.tagen);
// hyran från staden (rapporten s5): en gång om dagen, ungefär en kvarts timmes intäkter, mer ju fler hus
export const hyraKlar = () => S.guide.klar && (S.hus | 0) >= 3 && S.hyraDag !== dagId();
export const hyra = () => Math.max(20, Math.round(Math.min((S.hus | 0) * bygget().pris * 0.03, Math.max(S.takt || 0, bygget().pris) * regler().hyraMin)));
export function taHyra(){ if(!hyraKlar()) return 0; const m = hyra(); S.hyraDag = dagId(); S.mynt += m; pa('stat', 'hyra'); spara(); return m; }
// veckobygget
// ================= händelser (rapporten s7) =================
export function handelse(t = NU()){
  if(!S.guide?.klar) return null;
  for(const h of D.HANDELSER){
    const s0 = new Date(h.start + 'T00:00:00').getTime(), s1 = s0 + h.dagar * 864e5;
    if(V.handelseTest === h.id) return { ...h, slut: V.handelseSlut || (V.handelseSlut = t + 2.2 * 864e5) };
    if(t >= s0 && t < s1) return { ...h, slut: s1 };
  }
  return null;
}
export function handelseLage(){ const h = handelse(); if(!h) return null; if(S.handelse?.id !== h.id) S.handelse = { id: h.id, hus: 0, uppdrag: 0, tagna: [] }; return S.handelse; }
function handelseSteg(t){ const l = handelseLage(); if(!l) return; l[t] = (l[t] | 0) + 1; for(const m of handelse().mal) if(m.t === t && l[t] === m.n) pa('handelseMal', m); }
export const handelseVantar = () => { const h = handelse(), l = h && handelseLage(); return !!h && h.mal.some((m, i) => !l.tagna.includes(i) && (l[m.t] | 0) >= m.n); };
export function taHandelseMal(i){
  const h = handelse(), l = handelseLage(), m = h?.mal[i]; if(!m || l.tagna.includes(i) || (l[m.t] | 0) < m.n) return null;
  l.tagna.push(i); S.bultar += m.b || 0;
  if(m.hjalm && !S.hjalmar.includes(h.hjalm)){ S.hjalmar.push(h.hjalm); S.hjalm = h.hjalm; pa('stat', 'handelse_hjalm'); }
  spara(); return m;
}
export function vecka(){ if(S.vecka.nr !== veckaNr()) S.vecka = { nr: veckaNr(), hus: 0, tagna: 0 }; return S.vecka; }
export const veckobygget = () => D.VECKOBYGGEN[veckaNr() % D.VECKOBYGGEN.length];
export const etappBultar = (i) => regler().etapper[i];
export const etappVantar = () => { const v = vecka(), e = D.ETAPPER[v.tagna]; return !!e && v.hus >= e.hus; };
export function taEtapp(){ const v = vecka(), e = D.ETAPPER[v.tagna]; if(!e || v.hus < e.hus) return null; S.bultar += etappBultar(v.tagna); v.tagna++; spara(); return e; }

// ================= byggen och köp med mynt =================
function betalaMynt(p){ if(S.mynt < p){ pa('saknar', { mynt: p - S.mynt }); return false; } S.mynt -= p; uppdragSteg('bygg'); return true; }
export const prisStation = (id) => regler().station[id][S.st[id] | 0] ?? null;
export function byggStation(id){
  const st = D.STATIONER[id], lv = S.st[id] | 0, p = prisStation(id);
  if(p == null || lv >= D.STATION_MAX || S.niva < st.niva || !betalaMynt(p)) return false;
  S.st[id] = lv + 1; pa(lv === 0 ? 'byggt' : 'uppgraderat', id); spara(); return true;
}
export const prisArbetare = () => S.arb < D.ARBETARE.max ? regler().arb[S.arb] : null;
export function anstall(){ const p = prisArbetare(); if(p == null || !betalaMynt(p)) return false; S.arb++; ordnaArbetslag(); pa('anstallt', 'arbetare'); spara(); return true; }
export const prisYrke = (id) => regler().yrke[id][S.yrke[id] | 0] ?? null;
export function yrkeUpp(id){
  const y = D.YRKEN[id], p = prisYrke(id);
  if(p == null || S.niva < y.niva || !harStation(y.station) || !betalaMynt(p)) return false;
  S.yrke[id]++; pa('anstallt', id); spara(); return true;
}
// maskinparken: varje verktyg ger lite mer betalt för allt, och vid vissa antal ställs en ny maskin vid gatan
export const maskinBonus = () => 1 + B.VERKTYG.plus * (S.verktyg | 0);
export const verktygOppen = () => S.niva >= B.VERKTYG_NIVA || (S.verktyg | 0) > 0;
export const prisVerktyg = () => verktygOppen() ? B.verktygPris(S.verktyg | 0) : null;
export const antalMaskiner = (n = S.verktyg | 0) => B.MASKIN_VID.filter(x => n >= x).length;
export function kopVerktyg(){
  const p = prisVerktyg(), fore = antalMaskiner(); if(p == null || !betalaMynt(p)) return false;
  S.verktyg = (S.verktyg | 0) + 1; const nu = antalMaskiner(); pa('verktyg', nu > fore ? nu - 1 : null); spara(); return true;
}
// växla bultar till mynt i butiken
export const VAXLA_BULTAR = 50;
export const vaxlaMynt = () => Math.max(300, Math.round((S.takt || bygget().pris) * regler().vaxlaMin));
export function vaxlaBultar(){ if(S.bultar < VAXLA_BULTAR) return 0; const m = vaxlaMynt(); S.bultar -= VAXLA_BULTAR; S.mynt += m; spara(); return m; }
// betala resten av ett pris med bultar: 1 bult per … mynt (stiger med nivån)
export const bultKurs = () => Math.max(4, Math.round(bygget().pris / 6));
export const bultarFor = (p) => Math.max(1, Math.ceil(Math.max(0, p - S.mynt) / bultKurs()));
export function betalaMedBultar(p){ const b = bultarFor(p); if(S.bultar < b) return false; S.bultar -= b; S.mynt = Math.max(S.mynt, p); return true; }
export function startaRusning(medForrad){
  if(medForrad){ if(S.rusningar <= 0) return false; S.rusningar--; }
  else { if(S.bultar < 30){ pa('saknar', { bultar: 30 - S.bultar }); return false; } S.bultar -= 30; }
  S.rusning = Math.max(NU(), S.rusning) + 600000; pa('rusning'); spara(); return true;
}

// ================= köp i App Store =================
export const myntHog = () => Math.max(20000, Math.round((S.takt || 60) * 180));
export function geKop(k){
  if(k === 'bygglada'){ S.ager.bygglada = true; S.mynt += 5000; if(S.arb < D.ARBETARE.max) S.arb++; if(!S.hjalmar.includes('guld')) S.hjalmar.push('guld'); S.hjalm = 'guld'; }
  else if(k === 'guldkran') S.ager.guldkran = true;
  else if(k === 'platschef'){ S.ager.platschef = true; tomKassa(true); }
  else if(k === 'mynthog'){ S.mynt += myntHog(); S.rusningar += 3; }
  else if(k === 'bultficka') S.bultar += 300;
  else if(k === 'byggbolaget'){ S.ager.byggbolaget = S.ager.guldkran = S.ager.platschef = true; S.bultar += 3000;
    for(const h of D.HJALMAR) if(h.kop === 'byggbolaget' && !S.hjalmar.includes(h.id)) S.hjalmar.push(h.id); S.hjalm = 'diamant'; }
  else return false;
  ordnaArbetslag(); spara(); return true;
}

// ================= tiden borta och dagens gåva =================
export const offlineTak = () => (platschef() ? 24 : 8) * 3600;
export function tidBorta(){
  const borta = (NU() - (S.sist || NU())) / 1000;
  if(borta < 120 || !S.guide.klar) return null;
  if(S.passNu > 0) S.passar = [...(S.passar || []), Math.round(S.passNu)].slice(-3);
  S.passNu = 0;
  const minut = Math.max(S.takt || 0, bygget().pris * 0.4), rb = regler().borta, bast = Math.max(minut * 2, ...(S.passar || []));
  const ger = (sek, tak) => rb ? Math.floor(Math.min(minut * rb.minPerTim * sek / 3600, bast * tak)) : Math.floor(minut / 60 * 0.6 * sek);
  const chef = platschef(), fick = ger(Math.min(borta, offlineTak()), chef ? rb?.takChef : rb?.tak);
  const miste = chef ? 0 : ger(rb ? Math.min(borta, 24 * 3600) : borta, rb?.takChef) - fick;
  if(fick < 5) return null;
  S.kassa += fick; spara();
  return { fick, miste, borta, tak: offlineTak() };
}
export const gavaIdag = () => S.dag.tagen !== dagId();
export function taGava(){
  if(!gavaIdag()) return null;
  const igar = dagId(NU() - 864e5);
  S.dag.svit = S.dag.tagen === igar ? S.dag.svit + 1 : 1;
  const k = D.DAGKORT[S.dag.index % 7], f = gavaFaktor() * (1 + gavaBonus());
  const m = Math.round((k.m || 0) * f), b = k.b || 0;
  S.mynt += m; S.bultar += b; S.dag.tagen = dagId(); S.dag.index++;
  spara(); return { m, b, dag: ((S.dag.index - 1) % 7) + 1 };
}
export const gavaBonus = () => B.gavoBonus(S.dag.index | 0);   // antalet gåvor, inte dagar i rad
const gavaFaktor = () => Math.max(1, bygget().pris / 30);
export const gavaVarde = (i) => { const k = D.DAGKORT[i]; return { m: Math.round((k.m || 0) * gavaFaktor()), b: k.b || 0, k }; };

// ================= uppdateringen varje bildruta =================
export function uppdatera(dt){
  // första boden i guiden byggs dubbelt så fort, så att första belöningen kommer inom 30 s (K13)
  if(!S.guide.klar && S.hus === 0) dt *= 2.2;
  V.t += dt;
  uppdateraGubbar(dt);
  uppdateraVerk(dt);
  uppdateraBil(dt);
  uppdateraLyft(dt);
  uppdateraMontering(dt);
  uppdateraKund(dt);
  uppdateraUtflytt(dt);
  for(const v of Object.values(V.verk)) if(v.knack > 0) v.knack -= dt;
  V.flyt = V.flyt.filter(f => V.t - f.t < 1.4);
  V.damm = V.damm.filter(d => V.t - d.t < 0.7);
  // takten (mynt per minut) till tiden borta
  const nu = NU(); V.tjanat = V.tjanat.filter(([t]) => nu - t < 300000);
  V.taktT += dt; if(V.taktT > 30){ V.taktT = 0; const sum = V.tjanat.reduce((a, [, m]) => a + m, 0), min = Math.min(5, (nu - V.start) / 60000); if(min > 0.5) S.takt = Math.round((S.takt || 0) * 0.6 + sum / Math.max(1, min) * 0.4); }
  kollaNiva();
  V.sparT += dt; if(V.sparT > 5){ V.sparT = 0; spara(); }
}
