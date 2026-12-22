# Beslut – Construction Tycoon: Builder

Rekommenderade val som jag tog utan att fråga (startfilen och appstore.md: «gå på rekommenderade val så långt vi kan gå»).
Nyast överst.

## 2026-12-22

- **Apprapporten är klar** (fem flikar, 44 förslag, 42 som självuppdatering): https://kingensdator.taildec823.ts.net/rapport/construction-tycoon-builder/. Största fynden: 1) Pixelify Sans gör 2, 3 och 5 till 8, 8 och S i alla tal. 2) Mynthögen i «För lite mynt» syns en bildruta (`T.sagtSaknar` sätts i ritfunktionen). 3) Rutan för Tornkranen och Bygghissen ritar lagrets bild. 4) Guiden ber spelaren trycka på den tomma snickarboden, och Tore «bjuder» med spelarens egna 23 mynt. 5) Husets delar poppar fram utan att röra sig. Ingen kod ändrades.
- **Inskick:** 1.0 (1) skickades till App Review 22 dec (inskick 4d669a8d) med alla sex köp i samma inskick, och släpps efter godkännande. Bygget var VALID, inskickskollen gav 0 fel och 1 varning (2.3.8: namnet syns inte i tornets App Store-läge än, eftersom appen inte är ute). Skärmbilder finns bara i 6,9 tum (APP_IPHONE_67), och Apple skalar dem till de mindre storlekarna.

### Spelet
- **Kartan:** byggarbetsplatsen i ett stående snitt. Tomten med huset och tornkranen ligger överst, under den två rader verkstäder (lager, snickarbod, blandare/betongstation; måleri, elverkstad, glasverkstad) med plankgångar mellan, och längst ner gatan med byggkontoret (kassan). Staden vid horisonten fylls med ett litet hus för varje färdigt bygge.
- **Flödet** följer konceptet: lager → verkstad → upplaget vid tomten eller kranfoten → huset monteras del för del (grund, väggar per våning, fönster, el, färg, tak). Utan kran bärs de övre väggarna uppför stegen (långsamt). Betongbilen kommer på nivå 5 och bygghissen på nivå 7.
- **Guiden:** farbror Tore (vit hjälm, skägg, rutig skjorta) i stället för en anonym röst. Den har 8 steg, och spelaren gör för att komma framåt (1c, K15): lagret, snickarboden, se boden byggas, Personal, anställ (Tore betalar), målet (Nästa), och sist kassan (K14: guiden slutar med att något hämtas).
- **Första passet (K13), uppmätt med `tools/guideprov.cjs` och riktiga tryck:** något att göra direkt (lagret, 1 s), första boden klar efter 28 s, guiden klar efter 34 s. Första boden i guiden byggs 2,2 gånger fortare, eftersom den annars tog 54 s.
- **Balansen**, uppmätt med `tools/balans.cjs` (en enkel spelare utan köp och utan tryck): nivå 2 efter 2 min, nivå 4 efter 11 min, nivå 6 efter 75 min, nivå 8 efter 3,1 h, nivå 10 efter 9,4 h och allt klart efter 10,6 h aktiv tid. Med offlinepengarna (tak 8 h) blir det ungefär en vecka för en vanlig spelare. Husens betalning växer ×2,4 per nivå, och målen kräver verkstadsnivåer, så pengarna styr takten och inte antalet stjärnor. Första körningen gav hela spelet på 56 min.
- **Premiumvalutan heter guldbultar.** De kommer från uppdrag, nivåer, dagens gåva och veckobygget, och används till tidsrusning (×2 i 10 min), hjälmar, mynt och resten av ett bygge.
- **Engångstips efter guiden (K14):** guldbultarna (efter 4 hus), första klara uppdraget och tornkranen. Varje tips har en pil, ligger på motsatt sida och har knappen «Uppfattat».

### Köp (G1–G3, K22–K24)
- Konceptets betalplan med två ändringar för G3: **Bultpåsen $0.99** (300 bultar) lades till, och **Byggbolaget höjdes till $19.99** (konceptet hade 119 kr).
- **Bygglådan $2.99 är startpaketet (G2/K23).** Den visas från tredje passet efter ett färdigt hus, i 72 h, inte i första firandet som konceptet sa, eftersom K23 förbjuder erbjudanden under första passet.
- Guldkranen erbjuds när väggarna köar under kranen (från pass 2), Platschefen i välkommen tillbaka-rutan när taket på 8 h nåddes, och Mynthögen i «För lite mynt» (högst en gång per pass, aldrig i guiden).
- Priserna i spelvaluta står i koden (G4 «läses från servern» delvis): självuppdateringen kan ändra dem utan bygge.

### Grafik, ljud och språk
- **Drömgården-stilen** med kit.js, 1 bildpunkt = 2×2 överallt. Menyerna är egna: plywood med varningsrand, ritningspapper i raderna och byggskyltar.
- **Ljudet i 1.0 är spelets egna syntljud** (ritade i kod i `ljud.js`, inga köpta ljud). Hela GPU-kön (KO.md) är pausad, och ai-ljud flyttas till NVMe. Det lokala AI-ljudet (ACE-Step + Stable Audio) görs när kön är igång och går ut som självuppdatering: `ljud.js` läser redan `audio/manifest.json`. Samma val som Airport Tycoon.
- **15 språk**, översatta av fyra agenter, med `i18n-koll` 0 fel på alla. «▼» finns inte i typsnittet, så «+3 till» används i stället.
- **Ingen haptik** (K20): det finns inget haptikplugin i appen. Återkopplingen är puff, gnistor, skak med röd blink och ljud.

### App Store
- Namnet «Construction Tycoon: Builder» behålls (appen finns inte i NAMNVAL.md). Visningsnamnet på telefonen är «Construction Tycoon» (APPLE-FEL 2.3.8).
- Gratis app, alla länder utom Kina, 4+, Games → Simulation och Casual, släpps efter godkännande. DSA: inte näringsidkare (trader false). App Privacy: 7 rader, inget kopplat till person, ingen spårning.
- Rubriker på alla App Store-bilder (K27), på 15 språk. Första bilden visar kärnmomentet: kranen lyfter och arbetslaget bär.
- Servern `construction.8bitcat.io` driftsattes på Cloudflares gratisnivå (ingen ny kostnad). SERVERTEST GODKÄNT.
- Likhetskollen: 18 % mot Airport Tycoon och 4–7 % mot de andra tycoon-spelen (gränsen är 30 %).

### K1–K27 (avbockat 22 dec)
| | Status |
|---|---|
| K1 tryckytor | ✓ HUD 52 pt, knappraden 56 pt, radknappar 44 pt, verkstäder 112×76 pt, ✕ 46×44 |
| K2 säker yta | ✓ env(safe-area) + provat med `?notch=1` (47/34 pt) vid 390×844 och 375×667 |
| K3 ikoner har text | ✓ Paus, Gåva, Bygg, Personal, Uppdrag, Butik |
| K4 texten får plats | ✓ text bryts och krymper, tal hålls ihop, tyska och finska granskade vid 390 pt |
| K5 inget skymmer | ✓ guidebubblan och tipsen på motsatt sida om målet |
| K6 långa listor | ✓ tonas ut och visar «+N till» |
| K7 stäng och hoppa över | ✓ ✕ uppe till höger, «Hoppa över» är en knapp i bubblans hörn |
| K8 paus | ✓ ⏸ uppe till vänster pausar och sparar. Pausrutan har Fortsätt, Musik, Ljud, Notiser, Språk, Guide, Kompisar, Fler spel, Betyg och Återställ köp. Spelet har ingen startmeny (idle). |
| K9 en kö | ✓ en kö för automatiska rutor, inget under guiden, högst en ruta själv per start |
| K10 nästa mål | ✓ målraden med siffror och stapel, «Nästa: Sommarstuga» |
| K11 låst säger varför | ✓ «Saknas X mynt · ungefär Y» och «Öppnas på nivå N», knapp till lösningen |
| K12 det nya används direkt | ✓ «Bygg den nu», «Ta på guldhjälmen», «Starta en tidsrusning» |
| K13 första passet | ✓ 1 s / 28 s / 34 s (se ovan) |
| K14 guiden täcker kärnan | ✓ slutar med att kassan hämtas, och engångstips efteråt |
| K15 1c | ✓ bara rena förklaringssteg har Nästa, och fel tryck skakar målet |
| K16 inga hårda klipp | ✓ rutor skalas in på 0,18 s och tonas ut på 0,15 s |
| K17 belöningar flyger | ✓ mynt och stjärnor flyger i båge, räknaren räknar upp och studsar, och gåvan skakas först |
| K18 fira och avtäck | ✓ konfetti och fanfar, och låset faller 1,2 s innan nya nivåns innehåll kommer. Nya verkstäder får dammoln. |
| K19 figurer | ✓ gångcykel i fyra riktningar, kunden kommer in från gatan, bär, jubel |
| K20 återkoppling | ✓ (utan haptik, se ovan) |
| K21 mätning | ✓ butik_oppnad, erbjudande_visat, kop_start, kop, kop_avbrutet, kop_fel, pengar_racker_inte, guide_steg_N |
| K22 köpet där bristen uppstår | ✓ «För lite mynt» med kassan, bultarna, vänta och köpet |
| K23 rätt tillfälle | ✓ inga köp i första passet, Bygglådan från pass 3, nedräkning i timmar och märke på Butik |
| K24 butiken | ✓ erbjudandet, Byggbolaget, paketen, Mynthögen, Återställ köp, allt syns vid 390×844 |
| K25 röda prickar | ✓ Gåva, Bygg, Personal, Uppdrag, Butik |
| K26 notis och betyg | ✓ egen ruta efter guiden («kl. 18 …»), betyg i glada ögonblick |
| K27 App Store-bilderna | ✓ rubrik på varje bild |
