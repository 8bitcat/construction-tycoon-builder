# Överlämning – Construction Tycoon: Builder (22 dec 2026)

App: Apple-id 6850600156, bundle `io.eightbitcat.constructiontycoonbuilder`, repo `C:\GamesProjects\construction-tycoon-builder` (junction från D:).

## Läget nu
- **1.0 (bygge 1) väntar på App Review**: inskick 4d669a8d, AFTER_APPROVAL, med alla sex köp. Rör inte inskicket och koppla inte om bygget.
- **TestFlight 1.0 (bygge 4)**: VALID och IN_BETA_TESTING, Carl INSTALLED (job-000447 klart 22 dec 21:39, klart-notisen skickad). Omritningen av all grafik. Samma innehåll som main. Tornsidan med före och efter: https://kingensdator.taildec823.ts.net/rapport/construction-tycoon-builder-omritning/
- **Självuppdateringen är redo men inte publicerad.** `version.json` säger 1.0.0. `node tools/uppdateringsprov.cjs 68999f3` visar att bygge 1 hämtar från rätt adress. `tools/slapp.mjs` vägrar släppa så länge en version ligger hos Apple.
- **Rapporten** (https://kingensdator.taildec823.ts.net/rapport/construction-tycoon-builder/): 42/44 klara i framsteg.mjs. p6 och p7 är markerade `--vantar`.
- Inget arbete pågår, och det finns inga bakgrundsjobb eller vakter.
- Allt är committat och pushat till origin/main (`bash tools/push.sh`).

## Klart
Allt i rapporten utom p6/p7. Det finns en rad per del i BESLUT.md under «Hela rapporten byggd»:
- **UX, spelmoment och animationer:** u1–u6, m1–m10 och a1–a12.
- **Försäljning:** p1–p5.
- **Utbyggnad:**
  - s1 kranen med fingret
  - s2 jättebygget
  - s3 brådskande beställningar
  - s4 nya städer efter nivå 10
  - s5 hyra
  - s6 väder
  - s7 Vinterbygget 15–17 jan 2027
  - s8 färgval
  - s9 Dela min stad
- **Språk:** 13 språk med 0 fel i i18n-koll (`tools/oversattning/01-rapporten.json` och `02-utbyggnad.json`, som läggs in med `python tools/oversatt.py`).

## Väntar på Apple – gör detta när du väcks
1. **När 1.0 är godkänt (READY_FOR_SALE), i den här ordningen:**
   - Släpp självuppdateringen direkt: `node tools/slapp.mjs 1.0.1 "Ny grafik, nya städer och mer att bygga"`. Kontrollera sedan att `version.json` och zip-filen svarar 200 på Pages.
   - Skapa och skicka in appversion 1.0.1 utan att fråga (AFTER_APPROVAL), eftersom ikonen och App Store-bilderna i 1.0 visar den gamla grafiken. De nya bilderna ligger i `app/store/skarmbilder/` på 15 språk, och köpens granskningsbild i `app/store/iap/`. Ikonen följer med bygget. Sätt `appVersion` till 1.0.1 i app/package.json, bygg med bygg.sh och använd `asc/asc-ny-version.mjs`.
   - Kör `asc-testflight.mjs` efteråt och skicka klart.mjs.
   - Starta PPO-testet (p6) först när 1.0.1 är ute, annars avbryts det av den nya versionen.
2. **p7 In-App Event «Vinterbygget» i App Store Connect:**
   - Eventet ska gälla 15–17 jan 2027, samma datum som i spelet (`D.HANDELSER` i `spel/js/data.js`).
   - Skapa det via API så snart appen är READY_FOR_SALE, så att det hinner godkännas före 15 jan.
   - Markera sedan `framsteg.mjs --rapport construction-tycoon-builder --klar p7`.
3. **p6 PPO-test av produktsidan:** starta det när appen är ute, och markera sedan `--klar p6`.
4. **Avvisar Apple 1.0:** rätta det som Apple anger, i en ny build från main.

## Öppna frågor
- Inga till Carl. Rekommenderade val jag gjorde finns i BESLUT.md:
  - Vinterbygget ligger 15–17 jan.
  - En ny stad ger +50 % per flytt.
  - Kranen stannar i 35 % av husen.
  - Regn lottas med 22 % chans och snö med 30 % per tvåtimmarsblock.

## Bevis
- **Byggloggen för bygge 4** (`tools/foto/bygg-4.log`): «KLART: … 1.0 (4) är VALID». asc-testflight gav ✓ IN_BETA_TESTING och ✓ Carl INSTALLED.
- **Skärmbilder:** `tools/foto/` (s1kran, s1perfekt, s4stad1–3, s4flytta, s6vinter, s6regn, s7gard, s7ruta, s9ruta, s9paus, it.png).
- **Prov:**
  - `node tools/guideprov.cjs` → «klar efter 31 s, inga fel».
  - `node tools/balans.cjs` → ~580 min till nivå 10, inga fel.
  - `node tools/i18n-koll.mjs` → 0 fel på alla språk.
