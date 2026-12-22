// Notiser: lokala påminnelser som planeras när appen går i bakgrunden, och pushkoden till vår server
// (construction.8bitcat.io: kompispush och kom tillbaka-push efter 3/7/14 dagar). Högst två lokala per dag,
// aldrig 21–08, inget efter 14 dagar. ?testnotis=1 låtsas att notiser finns (proven).
import { T, SPRAK } from './i18n.js';
import { NYCKEL } from './config.js';
import { vanner } from './vanner.js';
export { vanner };

const Q = (() => { try { return new URLSearchParams(location.search); } catch { return new URLSearchParams(); } })();
const ios = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
const plugin = (n) => { try { return ios() ? window.Capacitor.Plugins?.[n] || null : null; } catch { return null; } };
const st = () => window.stats8 || null;
const h = (n, f) => { try { st()?.h(n, f); } catch { /* inget */ } };
const DYGN = 864e5;
const LOK = () => plugin('LocalNotifications') || (Q.has('testnotis') ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null);
const PUSH = () => plugin('PushNotifications');

const NK = NYCKEL + '.notis';
const N = (() => { const d = { fragad: false, av: false, token: '', timme: 18 }; try { Object.assign(d, JSON.parse(localStorage.getItem(NK) || '{}')); } catch { /* inget */ } return d; })();
const minns = () => { try { localStorage.setItem(NK, JSON.stringify(N)); } catch { /* inget */ } };
const ID = { kassa: 711, dag: 712, ko: 713, gava: 714, tre: 715, sju: 716, hus: 717 };

let lage = () => ({}), info = () => ({});
const dagKl = (d, t, m = 0) => { const x = new Date(); x.setDate(x.getDate() + d); x.setHours(t, m, 0, 0); return x.getTime(); };
const vaken = (ms) => { const x = new Date(ms); if(x.getHours() >= 21){ x.setDate(x.getDate() + 1); x.setHours(9, 0, 0, 0); } else if(x.getHours() < 8) x.setHours(9, 0, 0, 0); return x.getTime(); };
// lage() → { kassaFull: ms|null, husKlart: ms|null, hus: namn, firma: namn }
export function planera(nu = Date.now()){
  const s = lage(), t = Math.min(20, Math.max(9, N.timme | 0)), ut = [];
  if(s.husKlart && s.husKlart > nu + 5 * 60e3) ut.push({ id: ID.hus, p: 0, t: s.husKlart, text: T(['The {0} is finished! The customer is waiting for the keys.', '{0} är klar! Kunden väntar på nycklarna.'], s.hus) });
  if(s.kassaFull && s.kassaFull > nu + 30 * 60e3) ut.push({ id: ID.kassa, p: 0, t: s.kassaFull, text: T(['The cash box is full. Collect your money before the crew takes a break.', 'Kassan är full. Hämta dina pengar innan arbetslaget tar rast.']) });
  ut.push({ id: ID.dag, p: 1, t: dagKl(1, t, 5), text: T(['Today\'s customer pays double for a {0}. Can your crew build it?', 'Dagens kund betalar dubbelt för en {0}. Hinner arbetslaget bygga den?'], s.hus) });
  ut.push({ id: ID.gava, p: 2, t: dagKl(2, t, 5), text: T(['Uncle Tore left a gift for you in the site office.', 'Farbror Tore har lagt en gåva åt dig i byggboden.']) });
  const serverSkoter = !!(N.token && !N.av);
  if(!serverSkoter){
    ut.push({ id: ID.ko, p: 2, t: dagKl(3, t, 10), text: T(['New customers are queuing for houses. Hire another worker?', 'Nya kunder står i kö för hus. Anställ en arbetare till?']) });
    ut.push({ id: ID.sju, p: 2, t: dagKl(7, t, 10), text: T(['{0} has new orders. The customers are waiting for the builders!', '{0} har nya beställningar. Kunderna väntar på byggarna!'], s.firma) });
  }
  const perDag = {}, valda = [];
  for(const n of ut.sort((a, b) => a.p - b.p)){ n.t = vaken(n.t); const d = new Date(n.t).toDateString(); if((perDag[d] | 0) < 2){ perDag[d] = (perDag[d] | 0) + 1; valda.push(n); } }
  return valda.filter(n => n.t > nu && n.t < nu + 14 * DYGN).sort((a, b) => a.t - b.t);
}
async function farVisa(){ const l = LOK(); if(!l) return false; try { return (await l.checkPermissions())?.display === 'granted'; } catch { return false; } }
async function rensa(){ const l = LOK(); if(!l?.cancel) return; try { await l.cancel({ notifications: Object.values(ID).map(id => ({ id })) }); } catch { /* inget */ } }
async function lagg(){
  const l = LOK(); if(!l?.schedule || N.av || !(await farVisa())) return;
  try { await rensa(); const p = planera(); if(p.length) await l.schedule({ notifications: p.map(n => ({ id: n.id, title: 'Construction Tycoon', body: n.text, schedule: { at: new Date(n.t), allowWhileIdle: true } })) }); }
  catch(e){ console.warn('notiser', e?.message || e); }
}
let rapporterat = '';
export function tillServern(){
  try {
    const i = info() || {};
    vanner.reg({ sprak: SPRAK, token: N.token && !N.av ? N.token : null, rang: i.niva | 0, streak: i.svit | 0 }).then(() => {
      if(i.idag > 0){ const d = new Date(), dag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        if(rapporterat !== dag + i.idag){ rapporterat = dag + i.idag; vanner.rapportera({ dag, stjarnor: Math.min(99, i.idag), streak: i.svit | 0, rang: i.niva | 0 }); } }
    }).catch(() => {});
  } catch { /* inget nät */ }
}
async function pushReg(){ const p = PUSH(); if(!p) return; try { if((await p.checkPermissions())?.receive === 'prompt') await p.requestPermissions(); if((await p.checkPermissions())?.receive === 'granted') await p.register(); } catch { /* inget */ } }
export const kanFraga = () => !N.fragad && !!LOK();
export async function fraga(){
  if(N.fragad) return; N.fragad = true; minns();
  const l = LOK(); if(!l) return;
  try { if((await l.checkPermissions())?.display === 'prompt'){ const r = await l.requestPermissions(); h(r?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } } catch { /* inget */ }
  pushReg();
}
export function avsta(){ N.fragad = true; N.av = true; minns(); h('notis_nej'); }
export const notiserPa = () => N.fragad && !N.av;
export function sattNotiser(pa){ N.av = !pa; minns(); if(pa){ if(N.fragad) pushReg(); else fraga(); } else rensa(); tillServern(); }
export function startaNotiser(o){
  lage = o.lage; info = o.info || info;
  N.timme = new Date().getHours(); minns();
  const l = LOK(), p = PUSH();
  l?.addListener?.('localNotificationActionPerformed', () => { h('notis_oppnad'); o.oppnad?.(); });
  if(p?.addListener){
    p.addListener('registration', (t) => { if(t?.value){ N.token = t.value; minns(); tillServern(); } });
    p.addListener('pushNotificationActionPerformed', () => { h('notis_oppnad'); o.oppnad?.(); });
    if(N.fragad && !N.av) pushReg();
  }
  document.addEventListener('visibilitychange', () => { if(document.hidden) lagg(); else { rensa(); tillServern(); } });
  rensa(); tillServern();
}
