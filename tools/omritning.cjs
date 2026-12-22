// Före- och efterbilder till omritningen, sex sidor samtidigt: node tools/omritning.cjs <fore|efter> [del av scennamn]
// «fore» läser spelet som det såg ut på main (tools/out/fore/spel, git archive main spel), «efter» läser spel/.
// Bilderna hamnar i tools/out/omritning/<scen>-<fore|efter>.png (390×844 ×2).
const fs = require('fs'), path = require('path'), http = require('http');
const PW = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const [lage = 'efter', filter = ''] = process.argv.slice(2);
const ROT = lage === 'fore' ? path.join(__dirname, 'out', 'fore', 'spel') : path.join(__dirname, '..', 'spel'), UT = path.join(__dirname, 'out', 'omritning');
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 100000);
// spelaren: nivå, hur långt huset kommit (andel), hur stor staden är och vilka extra saker som gäller
const LAGE = ([niva, andel, o]) => { const { W, S, V, T } = window.SPEL, s = S(); window.SPEL.avslutaGuide(); T.paus = true;
  Object.assign(s, { niva, hus: o.hus ?? 6 + niva * 5, mynt: 1850 * niva * niva, bultar: 240, arb: Math.min(8, 2 + niva), sessioner: 30, notisFragad: true, hjalm: o.hjalm || 'gul', kassa: o.kassa ?? 4200 * niva });
  if(o.stad) s.stadNr = o.stad;
  s.st = { lager: 3, snickarbod: 3, blandare: 3, maleri: niva >= 2 ? 2 : 0, kran: niva >= 3 ? 2 : 0, el: niva >= 4 ? 2 : 0, betong: niva >= 5 ? 2 : 0, glas: niva >= 6 ? 2 : 0, hiss: niva >= 7 ? 1 : 0 };
  for(const k of ['bultar', 'uppdrag', 'kran', 'farg']) s.visat['tips_' + k] = 1;
  s.dag.svit = 4; s.erbj.bygglada = 0; s.erbj.guldkranVisad = 1; if(o.vecka != null) W.vecka().tagna = o.vecka;
  V.gubbar.length = 0; W.nyOrder(); for(let i = 0; i < 40000 && W.andel() < andel; i++) W.uppdatera(0.1); for(let i = 0; i < 20; i++) W.uppdatera(0.1);
  T.paus = false; T.modal = null; T.ko = []; T.toast = null; T.konf = []; T.flyg = []; V.kranStyr = null; if(o.cam != null) T.cam = Math.min(T.maxCam, o.cam); };
const SC = [];
const scen = (namn, niva, andel, o = {}) => SC.push({ namn, niva, andel, o });
const kl = '2026-12-22T12:30:00', hoppa = { js: 'void 0' };
scen('guide-1', 0, 0, { guide: 1 });
scen('gard-01-friggebod', 1, 0.6); scen('gard-02-stuga', 2, 0.7); scen('gard-03-villa-kran', 3, 0.55); scen('gard-04-radhus', 4, 0.75);
scen('gard-05-flerfamilj', 5, 0.6); scen('gard-06-skola', 6, 0.85); scen('gard-07-sjukhus', 7, 0.7, { vecka: 2 }); scen('gard-08-kontor', 8, 0.8, { vecka: 3 });
scen('gard-09-bro', 9, 0.8, { vecka: 4 }); scen('gard-10-skyskrapa', 10, 0.85, { vecka: 5 });
scen('gard-nere', 8, 0.5, { cam: 999 });
scen('stad-hamn', 6, 0.5, { stad: 1, hus: 14, tid: '2026-09-22T12:30:00' }); scen('stad-fjall', 7, 0.5, { stad: 2, hus: 14, tid: '2026-09-22T12:30:00' }); scen('stad-oken', 5, 0.6, { stad: 3, hus: 14, tid: '2026-09-22T12:30:00' });
scen('sommar', 4, 0.6, { tid: '2026-07-14T12:30:00' }); scen('kvall', 6, 0.6, { tid: '2026-07-14T20:30:00' });
const ruta = (n, js, niva = 6) => scen('ruta-' + n, niva, 0.4, { js });
ruta('bygg', "SPEL.oppna('bygg')"); ruta('personal', "SPEL.oppna('personal')"); ruta('uppdrag', "SPEL.oppna('uppdrag')"); ruta('butik', "SPEL.oppna('butik',null,'kop')");
ruta('hjalmar', "SPEL.oppna('butik',null,'hjalmar')"); ruta('bultar', "SPEL.oppna('butik',null,'bultar')"); ruta('paus', "SPEL.oppna('paus')"); ruta('gava', "SPEL.oppna('gava')");
ruta('niva', "SPEL.oppna('niva',{niva:7})"); ruta('mal', "SPEL.oppna('mal')"); ruta('kran', "SPEL.oppna('station',{id:'kran'})"); ruta('hiss', "SPEL.oppna('station',{id:'hiss'})", 7);
ruta('order', "SPEL.oppna('order')"); ruta('farg', "SPEL.oppna('farg')"); ruta('stad', "SPEL.oppna('stad',{i:3})"); ruta('valkommen', "SPEL.oppna('valkommen',{borta:30600,fick:18400,miste:0,tak:28800})");
ruta('fler', "SPEL.oppna('fler')"); ruta('kompisar', "SPEL.oppna('kompisar')"); ruta('erbj', "SPEL.oppna('erbj',{k:'guldkran'})");
(async () => {
  fs.mkdirSync(UT, { recursive: true });
  const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await PW.chromium.launch({ channel: 'msedge' }), fel = [], ko = SC.filter(s => filter.split(',').some(f => s.namn.includes(f)));
  await Promise.all([0, 1, 2, 3, 4, 5].map(async () => { for(let s; (s = ko.shift());){
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), p = await c.newPage();
    p.on('pageerror', e => fel.push(s.namn + ': ' + (e.stack || e))); p.on('console', m => { if(m.type() === 'error' && !/Failed to load|ERR_/.test(m.text())) fel.push(s.namn + ': ' + m.text()); });
    await p.route(/8bitcat\.(io|github)|mzstatic|github\.io/, r => r.abort());
    await p.clock.install({ time: new Date(s.o.tid || kl) });
    await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?notch=1&lang=sv&testkop=1`); await p.waitForFunction(() => window.SPEL);
    if(!s.o.guide) await p.evaluate(LAGE, [s.niva, s.andel, s.o]); await p.clock.runFor(700);
    if(!s.o.guide) await p.evaluate(() => { SPEL.T.modal = null; SPEL.T.ko = []; SPEL.T.toast = null; });
    if(s.o.cam != null) await p.evaluate(c => { SPEL.T.cam = Math.min(SPEL.T.maxCam, c); }, s.o.cam);
    if(s.o.js) await p.evaluate(s.o.js).catch(e => fel.push(s.namn + ': ' + e.message));
    await p.clock.runFor(500); await p.screenshot({ path: path.join(UT, `${s.namn}-${lage}.png`) }); await c.close(); } }));
  console.log(fel.length ? 'FEL:\n' + [...new Set(fel)].join('\n') : 'inga fel'); await b.close(); srv.close(); process.exit(0);
})();
