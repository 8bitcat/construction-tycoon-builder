// Spelar hela spelet snabbspolat med en enkel spelare (Playwright) och skriver tiden till varje nivå.
// Spelaren: tömmer kassan, köper det billigaste som ett mål behöver, sedan arbetare och yrken. Inga köp för pengar.
// node tools/balans.cjs [timmar=12] [tryck per minut=0]
const fs = require('fs'), path = require('path'), http = require('http');
const PW = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.join(__dirname, '..', 'spel');
const [TIM = '12', TPM = '0'] = process.argv.slice(2);
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.ttf': 'font/ttf' };
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const b = await PW.chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const fel = []; p.on('pageerror', e => fel.push(String(e.stack || e)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=sv`);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.SPEL);
  const ut = await p.evaluate(({ tim, tpm }) => {
    const { W, S, T } = SPEL; T.paus = true; SPEL.avslutaGuide(); SPEL.stang();
    const D = { mal: () => W.aktuellaMal() }, logg = [], dt = 0.1; let t = 0, sistNiva = S().niva, sistHus = 0, husT = [];
    const kop = () => {
      const s = S(); if(s.kassa > 0) W.tomKassa();
      for(const m of W.aktuellaMal()){ if(W.malKlart(m)) continue;
        if(m.t === 'station'){ const pr = W.prisStation(m.id); if(pr != null && s.mynt >= pr) W.byggStation(m.id); }
        if(m.t === 'arb'){ const pr = W.prisArbetare(); if(pr != null && s.mynt >= pr) W.anstall(); }
        if(m.t === 'yrke'){ const pr = W.prisYrke(m.id); if(pr != null && s.mynt >= pr) W.yrkeUpp(m.id); } }
      // annars: det billigaste av arbetare, verkstäder och yrken, om det kostar högst 40 % av pengarna
      const val = [];
      const pa = W.prisArbetare(); if(pa != null) val.push([pa, () => W.anstall()]);
      for(const id of ['lager', 'snickarbod', 'blandare', 'maleri', 'kran', 'el', 'betong', 'glas', 'hiss']){ const pr = W.prisStation(id); if(pr != null && s.niva >= (window.SPEL_D?.[id] || 0)) val.push([pr, () => W.byggStation(id)]); }
      for(const id of ['snickare', 'betongare', 'malare', 'kranforare', 'elektriker', 'glasmastare']){ const pr = W.prisYrke(id); if(pr != null) val.push([pr, () => W.yrkeUpp(id)]); }
      val.sort((a, c) => a[0] - c[0]); if(val.length && val[0][0] <= s.mynt * 0.4) val[0][1]();
    };
    const knackId = ['snickarbod', 'blandare', 'lager'];
    while(t < tim * 3600){
      W.uppdatera(dt); t += dt;
      if(tpm > 0 && Math.random() < tpm / 60 * dt){ W.knacka(knackId[(Math.random() * 3) | 0]); W.skyndaMontering(); }
      if(Math.round(t * 10) % 50 === 0) kop();
      const s = S();
      if(s.hus !== sistHus){ sistHus = s.hus; husT.push(t); }
      if(s.niva !== sistNiva){ logg.push({ niva: s.niva, min: Math.round(t / 6) / 10, hus: s.hus, mynt: Math.round(s.mynt), arb: s.arb, st: JSON.stringify(s.st), yrke: JSON.stringify(s.yrke) }); sistNiva = s.niva; }
      if(s.allaKlara) break;
    }
    const s = S();
    return { logg, slut: { min: Math.round(t / 6) / 10, niva: s.niva, hus: s.hus, mynt: Math.round(s.mynt), bultar: s.bultar, arb: s.arb, st: s.st, yrke: s.yrke }, forsta5: husT.slice(0, 5).map(x => Math.round(x)) };
  }, { tim: +TIM, tpm: +TPM });
  console.log('första 5 husen (s):', ut.forsta5.join(', '));
  for(const l of ut.logg) console.log(`nivå ${l.niva}: ${l.min} min · ${l.hus} hus · ${l.mynt} mynt · ${l.arb} arb · ${l.st}`);
  console.log('slut:', JSON.stringify(ut.slut));
  console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel'); await b.close(); srv.close(); process.exit(0);
});
