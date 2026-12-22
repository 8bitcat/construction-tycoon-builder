// Ljudet på byggarbetsplatsen. Musik och effekter görs av den lokala AI:n (tools/ljud/: ACE-Step och Stable Audio
// Open) och ligger i audio/ med audio/manifest.json. Saknas en fil spelas ett eget syntljud (hammarslag, såg, pling),
// så att varje tryck alltid hörs. Capacitor svarar status 0 på lokala filer, därför godtas både ok och 0.
import { NYCKEL } from './config.js';

const NYCKELN = NYCKEL + '.ljud';
const inst = (() => { const v = { musik: true, effekter: true }; try { Object.assign(v, JSON.parse(localStorage.getItem(NYCKELN) || '{}')); } catch { /* inget */ } return v; })();
let ac = null, man = null, mBus = null, eBus = null, brus = null, spelar = null, onskad = null;
const buffert = {}, laddar = {};
const MUSIK_VOL = 0.38, EFF_VOL = 0.8;

function hamta(sort, namn){
  const k = sort + '/' + namn;
  if(k in buffert) return buffert[k];
  if(!laddar[k] && man?.[sort]?.[namn]){
    laddar[k] = fetch('audio/' + man[sort][namn])
      .then(r => { if(!r.ok && r.status !== 0) throw new Error('status ' + r.status); return r.arrayBuffer(); })
      .then(ab => new Promise((ok, fel) => ac.decodeAudioData(ab, ok, fel)))
      .then(b => { buffert[k] = b; if(sort === 'music' && onskad === namn) spelaMusik(namn, true); })
      .catch(() => { buffert[k] = null; });
  }
  return null;
}
export function vakna(){
  if(ac){ if(ac.state !== 'running') ac.resume().catch(() => {}); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { ac = null; return; }
  mBus = ac.createGain(); mBus.gain.value = inst.musik ? MUSIK_VOL : 0; mBus.connect(ac.destination);
  eBus = ac.createGain(); eBus.gain.value = inst.effekter ? EFF_VOL : 0; eBus.connect(ac.destination);
  brus = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate); const d = brus.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  fetch('audio/manifest.json').then(r => (r.ok || r.status === 0) ? r.json() : {}).catch(() => ({})).then(m => {
    man = m || {}; for(const n of Object.keys(man.sfx || {})) hamta('sfx', n); if(onskad) spelaMusik(onskad, true); });
}
// ---- syntljuden: en ton (fr → till) och/eller ett brusslag ----
function ton(t0, fr, till, len, typ = 'square', vol = 0.05){
  const o = ac.createOscillator(), v = ac.createGain();
  o.type = typ; o.frequency.setValueAtTime(fr, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, till), t0 + len);
  v.gain.setValueAtTime(vol, t0); v.gain.exponentialRampToValueAtTime(0.0006, t0 + len);
  o.connect(v); v.connect(eBus); o.start(t0); o.stop(t0 + len + 0.02);
}
function slag(t0, len, filterHz, vol = 0.12, q = 1){
  const k = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
  k.buffer = brus; f.type = 'bandpass'; f.frequency.value = filterHz; f.Q.value = q;
  v.gain.setValueAtTime(vol, t0); v.gain.exponentialRampToValueAtTime(0.0006, t0 + len);
  k.connect(f); f.connect(v); v.connect(eBus); k.start(t0); k.stop(t0 + len + 0.02);
}
const SYNT = {
  klick: (t) => ton(t, 900, 700, 0.03, 'square', 0.035),
  oj: (t) => { ton(t, 330, 160, 0.2, 'triangle', 0.07); },
  knack: (t) => slag(t, 0.06, 900, 0.1, 2),
  hammare: (t) => { slag(t, 0.05, 2400, 0.16, 3); ton(t, 1800, 1500, 0.06, 'triangle', 0.03); },
  saga: (t) => { for(let i = 0; i < 4; i++) slag(t + i * 0.07, 0.06, 3200 + (i & 1) * 900, 0.06, 4); },
  blanda: (t) => { ton(t, 70, 60, 0.4, 'sawtooth', 0.03); slag(t, 0.35, 300, 0.05, 0.7); },
  klar: (t) => ton(t, 660, 990, 0.1, 'triangle', 0.05),
  lagg: (t) => slag(t, 0.08, 500, 0.1, 1.5),
  lasta: (t) => { slag(t, 0.05, 700, 0.1, 2); slag(t + 0.06, 0.05, 900, 0.08, 2); },
  mont: (t) => { slag(t, 0.07, 1600, 0.14, 2.5); slag(t + 0.09, 0.06, 1900, 0.1, 2.5); },
  pling: (t) => { ton(t, 1047, 1047, 0.18, 'triangle', 0.06); ton(t + 0.12, 1568, 1568, 0.35, 'triangle', 0.06); },
  kassa: (t) => { ton(t, 1200, 1800, 0.07, 'square', 0.04); ton(t + 0.08, 1600, 2400, 0.12, 'square', 0.04); },
  mynt: (t) => ton(t, 1400, 2100, 0.06, 'square', 0.03),
  kop: (t) => { ton(t, 784, 1175, 0.12, 'triangle', 0.06); ton(t + 0.1, 1175, 1568, 0.16, 'triangle', 0.05); },
  gava: (t) => { for(let i = 0; i < 4; i++) ton(t + i * 0.07, 660 * Math.pow(1.26, i), 700 * Math.pow(1.26, i), 0.12, 'triangle', 0.05); },
  fanfar: (t) => { [523, 659, 784, 1047].forEach((f, i) => ton(t + i * 0.11, f, f, i === 3 ? 0.5 : 0.14, 'square', 0.04)); },
  kran: (t) => { ton(t, 220, 260, 0.5, 'sawtooth', 0.02); slag(t, 0.2, 2600, 0.03, 8); },
  hiss: (t) => ton(t, 160, 240, 0.6, 'sawtooth', 0.02),
  hall: (t) => { slag(t, 0.5, 220, 0.09, 0.6); ton(t, 90, 70, 0.5, 'sawtooth', 0.025); },
  flytt: (t) => { slag(t, 0.4, 400, 0.06, 0.8); ton(t, 300, 600, 0.4, 'triangle', 0.03); },
  jubel: (t) => { for(let i = 0; i < 3; i++) ton(t + i * 0.09, 600 + i * 150, 900 + i * 150, 0.1, 'triangle', 0.04); },
};
const sist = {};
export function spela(namn){
  if(!ac || !inst.effekter) return;
  const t = ac.currentTime; if(t - (sist[namn] ?? -1) < 0.06) return; sist[namn] = t;
  const b = hamta('sfx', namn);
  if(b){ const k = ac.createBufferSource(); k.buffer = b; k.playbackRate.value = 0.94 + Math.random() * 0.12; k.connect(eBus); k.start(); return; }
  SYNT[namn]?.(t);
}
export function spelaMusik(namn, tvinga = false){
  if(onskad === namn && spelar && !tvinga) return;
  onskad = namn; if(!ac) return;
  const b = hamta('music', namn); if(!b || spelar?.namn === namn) return;
  const t = ac.currentTime;
  if(spelar){ const g = spelar; g.v.gain.linearRampToValueAtTime(0, t + 0.8); setTimeout(() => { try { g.k.stop(); } catch { /* redan stoppad */ } }, 1000); }
  const k = ac.createBufferSource(), v = ac.createGain(); k.buffer = b; k.loop = true; k.connect(v); v.connect(mBus);
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(1, t + 1.2); k.start(); spelar = { namn, k, v };
}
export const ljudVal = () => inst;
export function sattLjud(sort, pa){
  inst[sort] = !!pa; try { localStorage.setItem(NYCKELN, JSON.stringify(inst)); } catch { /* inget */ }
  if(sort === 'musik' && mBus) mBus.gain.value = pa ? MUSIK_VOL : 0;
  if(sort === 'effekter' && eBus) eBus.gain.value = pa ? EFF_VOL : 0;
}
document.addEventListener('visibilitychange', () => { if(ac) (document.hidden ? ac.suspend() : ac.resume()).catch(() => {}); });
