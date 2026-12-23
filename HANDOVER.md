# Överlämning – Construction Tycoon: Builder (22 dec 2026)

App: Apple-id 6850600156, bundle `io.eightbitcat.constructiontycoonbuilder`, repo `C:\GamesProjects\construction-tycoon-builder` (junction från D:).

## Läget nu
- **1.0 är ute** (godkänd 23 dec). Självuppdatering **1.0.1** är publicerad 23 dec: den nya grafiken och rättningarna, utan det nya innehållet. Den byggdes från grenen `slapp-1.0.1`.
- **1.1 (bygge 5) väntar på App Review**: inskick a94c83ab-8bd9-4432-9cf8-1fa93d5bf61e, skickat 23 dec 11:07, AFTER_APPROVAL. Rör inte inskicket. Byggd från main: VALID, IN_BETA_TESTING, Carl INSTALLED. Ny ikon, nya App Store-bilder och allt nytt innehåll (s1–s9), med nyhetstexter på 15 språk. Inskickets läge: `node asc/asc-app.mjs inskick`. Loggar: `tools/foto/inskick-1.1.log` och `inskick-1.1b.log`.
- **Släpp ingen självuppdatering från main förrän 1.1 är godkänd.** Nytt innehåll går via granskningen. Behövs en rättning innan dess: bygg den från `slapp-1.0.1`. Nästa självuppdatering från main heter 1.1.1.
- **Tornsidan för omritningen:** https://kingensdator.taildec823.ts.net/rapport/construction-tycoon-builder-omritning/
- App Store-bilderna byts när 1.1 går ut, så siffrorna före och efter det datumet går inte att jämföra rakt av.
- **Rapporten** (https://kingensdator.taildec823.ts.net/rapport/construction-tycoon-builder/): 42/44 klara i framsteg.mjs. p6 och p7 är markerade `--vantar`.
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
1. **När 1.1 är godkänd (READY_FOR_SALE):** kör `asc-testflight.mjs`, kontrollera att ikonen och bilderna syns i App Store och skicka klart.mjs. Spelet har inga Game Center-bilder om inget annat står i BESLUT.md.
2. **p7 In-App Event «Vinterbygget» i App Store Connect:**
   - Eventet ska gälla 15–17 jan 2027, samma datum som i spelet (`D.HANDELSER` i `spel/js/data.js`).
   - Skapa det via API när 1.1 är godkänd (Vinterbygget finns bara i 1.1), så att det hinner godkännas före 15 jan.
   - Markera sedan `framsteg.mjs --rapport construction-tycoon-builder --klar p7`.
3. **p6 PPO-test av produktsidan:** starta det när appen är ute, och markera sedan `--klar p6`.
4. **Avvisar Apple 1.1:** rätta det som Apple anger, i en ny build från main.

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
