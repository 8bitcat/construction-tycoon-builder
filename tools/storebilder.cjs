// Skärmbilder till App Store ur det riktiga spelet (aldrig startbilden, APPLE-FEL B 2.3.3), stående, med en rubrik på
// varje bild (K27). Spelet renderas pixelexakt i 360×782 pt × 3 = 1080×2346 och läggs under en rubrikremsa i 1320×2868.
//   node tools/storebilder.cjs [en|sv|de…|alla]   → app/store/skarmbilder/<spelspråk>/iphone69-N.png (1320×2868)
//   node tools/storebilder.cjs iap                → app/store/iap/granskning.jpg (butiken med köpen, 1206×2622)
// Bara 6,9" behövs: Apple skalar ner till 6,5" (UIDeviceFamily [1], ingen iPad).
// Bilderna: 1 bygget mitt i spelet (kranen lyfter, arbetslaget bär), 2 skyskrapan med hissen, 3 byggmenyn,
// 4 farbror Tores uppdrag och veckans jättebygge, 5 välkommen tillbaka med kassan.
const fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(__dirname, '..'), SPEL = path.join(ROT, 'spel');
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const IAP = process.argv[2] === 'iap';
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const VP = IAP ? { w: 402, h: 874 } : { w: 360, h: 782 };
const RUBRIK = JSON.parse(fs.readFileSync(path.join(__dirname, 'storerubriker.json'), 'utf8'));
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 1800000);

const srv = http.createServer((q, s) => { const f = path.join(SPEL, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(SPEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const port = srv.address().port, fel = [];
  const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11'] });
  for (const lang of SPRAK) {
    const pg = await br.newPage({ viewport: { width: VP.w, height: VP.h }, deviceScaleFactor: 3 });
    pg.on('pageerror', (e) => fel.push(`${lang}: ${e.message}`));
    await pg.route(/stats\.8bitcat\.io|appar\.8bitcat\.io|construction\.8bitcat\.io|github\.io/, (r) => r.fulfill({ status: 503, body: '' }));
    await pg.addInitScript(() => { if (!sessionStorage.getItem('lagd')) { localStorage.clear(); sessionStorage.setItem('lagd', '1'); } });
    await pg.goto(`http://127.0.0.1:${port}/index.html?lang=${lang}${IAP ? '&testkop=1' : ''}`);
    await pg.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
    const ev = (f, a) => pg.evaluate(f, a);
    const stang = () => ev(() => { const T = window.SPEL.T; T.modal = null; T.mdata = null; T.toast = null; T.konf = []; T.ko = []; T.ut = null; });
    // en spelare som kommit en bit: nivå (niva), verkstäder, arbetslag och yrken, guiden klar, alla tips visade
    const lage = (niva, andel) => ev(([niva, andel]) => {
      const { W, S, V, T } = window.SPEL, s = S();
      window.SPEL.avslutaGuide(); T.paus = true;
      Object.assign(s, { niva, hus: 40 + niva * 12, mynt: 18500 * niva * niva, bultar: 240, arb: Math.min(8, 2 + niva), sessioner: 30, notisFragad: true, hjalm: niva >= 9 ? 'guld' : 'gul' });
      s.st = { lager: 4, snickarbod: 4, blandare: 4, maleri: 3, kran: niva >= 3 ? 3 : 0, el: niva >= 4 ? 2 : 0, betong: niva >= 5 ? 2 : 0, glas: niva >= 6 ? 2 : 0, hiss: niva >= 7 ? 1 : 0 };
      s.yrke = { snickare: 2, betongare: 2, malare: 2, kranforare: niva >= 3 ? 2 : 0, elektriker: niva >= 4 ? 1 : 0, glasmastare: 0 };
      for (const k of ['bultar', 'uppdrag', 'uppdragen', 'farg', 'kran']) s.visat['tips_' + k] = 1;
      s.dag.svit = 6; s.erbj.bygglada = 0;
      V.vaderTest = { vinter: false, kvall: false, regn: false, sno: false, block: 1 };   // alltid sol på bilderna
      V.gubbar.length = 0; W.nyOrder();
      for (let i = 0; i < 40000 && W.andel() < andel; i++) W.uppdatera(0.1);
      for (let i = 0; i < 25; i++) W.uppdatera(0.1);
      T.paus = false;
    }, [niva, andel]);
    if (IAP) {
      await lage(5, 0.4); await stang();
      await ev(() => window.SPEL.oppna('butik', null, 'kop')); await pg.waitForTimeout(800);
      const mapp = path.join(ROT, 'app', 'store', 'iap'); fs.mkdirSync(mapp, { recursive: true });
      await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
      console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
    }
    const mapp = path.join(ROT, 'app', 'store', 'skarmbilder', lang), tmp = path.join(ROT, 'tools', 'foto', 'store');
    fs.mkdirSync(mapp, { recursive: true }); fs.mkdirSync(tmp, { recursive: true });
    for (const f of fs.readdirSync(mapp)) if (f.startsWith('iphone69-')) fs.unlinkSync(path.join(mapp, f));
    let n = 0; const bild = async (vanta) => { await pg.waitForTimeout(vanta); n++; await pg.screenshot({ path: path.join(tmp, `${lang}-${n}.png`) }); };
    await lage(6, 0.55); await stang(); await bild(1500);                                                   // 1 bygget mitt i spelet
    await lage(10, 0.62); await stang(); await bild(1500);                                                  // 2 skyskrapan
    await ev(() => window.SPEL.oppna('bygg')); await bild(600); await stang();                              // 3 byggmenyn
    await ev(() => { const s = window.SPEL.S(); const u = window.SPEL.W.uppdragIdag()[0]; u.v = u.n; window.SPEL.W.vecka().hus = 9; window.SPEL.oppna('uppdrag'); }); await bild(600); await stang();   // 4 uppdragen
    await ev(() => { window.SPEL.S().kassa = 184000; window.SPEL.oppna('valkommen', { borta: 30600, fick: 184000, miste: 0, tak: 28800 }); }); await bild(700);   // 5 välkommen tillbaka
    // rubrikremsan ovanför (K27)
    const rub = RUBRIK[lang] || RUBRIK.en;
    execFileSync('python', [path.join(__dirname, 'storerubrik.py'), tmp, lang, mapp, path.join(SPEL, 'fonts', 'PixBygg-700.ttf'), JSON.stringify(rub)], { stdio: 'inherit' });
    console.log(`✓ ${lang}: ${n} bilder`);
    await pg.close();
  }
  await br.close(); srv.close();
  if (fel.length) { console.log('FEL:\n' + [...new Set(fel)].join('\n')); process.exit(1); }
  process.exit(0);
});
