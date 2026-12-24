# Beslut – Construction Tycoon: Builder

Rekommenderade val som jag tog utan att fråga (startfilen och appstore.md: «gå på rekommenderade val så långt vi kan gå»).
Nyast överst.

## 2026-12-24

### Balansen (gren `balans`, utgår från 1.1.1, inte släppt)
Mätt med balansagenten, 3 frön, 26 dagar: **I BALANS, 17 av 20 mål klaras** (3 gäller inte, eftersom spelet inte har någon väntetid).

| Mål | 1.1.1 | Nu |
|---|---|---|
| Nio av tio köp kommer inom | 5,7 min | 3,2 min |
| Dagar med något nytt, av 14 | 5 | 14 |
| Allt upplåst | dag 5 | dag 24 |
| Bortavaron ger, mot spelandet | 47,5 gånger | 1,6 gånger |
| Byggbolaget kommer fram fortare | 1 gånger | 1,6 gånger (gränsen är 2) |

- **Alla siffror ligger i `spel/js/balans.js`.** Sparfilens `v` väljer regler. `v: 1` är alla gamla firmor och behåller priser, mål, bultar och bortavaro som i 1.1.1. `v: 2` är nya firmor.
- **Maskinparken är ny, för alla spelare.** Under Bygg köper man verktyg, upp till 400. Varje verktyg ger 1 % mer betalt för alla hus, och elva maskiner ställs på gården i tur och ordning (truck, minigrävare, vält, servicebil, lastare, saxlift, dumper, manskapsvagn, elverk, kompressor och drönare). De är ritade i kod i spelets stil. Ett engångstips visar var man köper. Parken öppnar på nivå 3, eftersom de billiga verktygen annars åt upp mynten till Måleriet (upptäckt när jag spelade i webbläsaren).
- **Bortavaron i nya firmor:** högst två pass, med Platschefen tre, och fortfarande 8 respektive 24 timmar.
- **Bultar i nya firmor:** etapperna ger 5–40, uppdragen hälften och bonusen 12. Växlingen av 50 bultar ger 3 minuters bygge i stället för 30. Bultpåsen är fortfarande 300 bultar för samma pris, men i en ny firma ger bultarna mindre mynt när de växlas.
- **Bygglådan ligger alltid i butiken**, utan nedräkning. «Populärast» och «Bäst värde» är borttagna, eftersom vi inte har siffror bakom dem. Priser och innehåll i köpen är oförändrade.
- **Högst ett erbjudande per speltillfälle**, i ordningen Bygglådan, köp som gäller för alltid, Mynthögen.
- **Gåvans bonus** räknas på antalet hämtade gåvor och går aldrig ner efter en missad dag. Märket på Gåva visar samma antal.

### Fel som rättades på vägen
- **Bygget kunde stanna för alltid.** Stängdes appen under sekunderna mellan att kunden betalat och att huset flyttat ut, startade aldrig nästa hus. Sparfiler som redan har fastnat lagas när de öppnas.
- **Ingen inkomst när appen låg i bakgrunden.** Tiden borta räknades bara när appen startades om. Nu räknas den också när appen kommer fram igen efter minst två minuter.
- `kopskydd.js` är uppdaterad till version 3 från källan.

### Prov
- En sparfil från 1.1.1 (nivå 10) öppnad i båda versionerna har samma mynt, bultar, nivå, verkstäder, yrken, priser, mål och bortapengar.
- De första 13 minuterna spelade med riktiga tryck i 390×844. Under agentens första pass (6 min) stämmer tiderna: Måleriet 161 s mot agentens 181 s, nivå 3 234 s mot 285 s, trucken 287 s mot 332 s. Inga fel.
- Guideprovet: 31 s, inga fel. i18n-koll: 0 fel på 13 språk. Köpkollen: KÖPSKYDDET ÄR MED, MÄTNINGEN ÄR MED. Inget riktigt testköp är gjort.
- `app/appstore-en.md`: granskningstexten säger inte längre «72 hours». Klistra in den vid nästa inskick.

## 2026-12-22

### Hela rapporten byggd (Carl: «gör hela rapporten..»), en rad per del
- **u1/a1 Tydliga siffror:** typsnittet byttes till PixBygg (Airports verktyg `tools/typsnitt/bygg.py` med raka 2, 3, 5, 6, 9, B och G). Dagar i rad visas med en liten stjärna.
- **u2/m7/p1/p4 För lite mynt:** valet om Mynthögen ska visas görs när rutan öppnas, så knappen står kvar. Rutan visar vad som fattas och har en knapp för tidsrusning.
- **u3/a8 Tomten och skylten:** tomten är en ljus ruta med streckad kant. Skylten står strax ovanför taket, under kranbommen, och den tomma kranplatsen står inne på skärmen.
- **u4/a12 Kranen och hissen:** de har egna bilder i sina rutor, och Guldkranen ritas i guld.
- **u5/m8 Kranuppdraget:** uppdraget ges bara när kranen finns. Saknas en station visar uppdraget «Kräver: X» och en knapp «Gå dit».
- **u6 Bygg med målet först:** nästa nivås mål står överst i Bygg och Personal, sedan det som går att köpa. Det som är låst är hopfällt.
- **m1/a4 Guiden:** steg 2 kommer först när plankan har kommit fram. Lappen «Verkstaden väntar» visas inte under guiden.
- **m2/a2 Delarna:** skylten räknar delarna («2/4 delar», procent för stora hus), och varje del glider på plats med damm.
- **m3 Tore bjuder:** Tore ger arbetarens pris i guiden, så spelarens egna mynt finns kvar.
- **m4 Uppdragen:** efter guiden kommer ett engångstips om Uppdrag.
- **m5/a11 Kunden väntar:** kunden kommer när två delar är kvar, väntar med armarna i kors och betalar direkt när huset är klart.
- **m6/a3 Se verkstaden byggas:** rutan stängs och kameran glider till verkstaden.
- **m9/a10 Gåvan:** locket flyger av och «+N mynt» syns stort i en sekund innan mynten flyger.
- **m10/s2 Jättebygget:** veckans jättebygge växer vid horisonten, en etapp i taget, och ett tryck öppnar etapperna.
- **a5 Mynten:** inga leveransmynt flyger över öppna rutor eller guiden.
- **a6 En ruta i taget:** byte mellan rutor sker direkt, utan två texter ovanpå varandra.
- **a7 Arbetarna:** arbetare som hämtar på samma ställe står bredvid varandra.
- **a9 Molnen:** flyttas per sekund i stället för per bildruta, så de rör sig lika fort på 120 Hz.
- **p2 Byggbolaget:** erbjuds en gång vid nivå 5 och 8, efter «Bygg den nu».
- **p3 Guldkranen:** finns i kranens ruta och i Bygg när kranen finns.
- **p5 Platschefen:** en lapp över kassan när kassan stått orörd över en timme, högst en gång om dagen.
- **s3 Brådskande beställningar:** 35 % chans från nivå 2 och 5 hus, högst var 8:e minut. Tiden är 80 % av spelarens egen bygghastighet, och klart i tid ger ×3.
- **s5 Hyra:** tryck på ett hus i staden för att se vem som bor där. En gång om dagen går hyran att hämta (cirka en kvarts intäkter).
- **s8 Färgen:** kunden önskar en av fem färger. Färgburken över måleriet väljer, och rätt färg ger +20 %.
- **s9 Dela min stad:** ett vykort med staden, jättebygget och huset delas som bild (eller som text med App Store-länken om webbvyn inte kan dela filer). Knappen finns i stadsrutan och i pausmenyn.
- **s1 Kranen med fingret:** vid första huset med kran, och sedan ungefär vart tredje (35 %), stannar kranen. Spelaren drar kroken till den gula platsen, och inom 2 bildpunkter ger dubbel betalning. Efter 20 s utan tryck tar kranföraren över.
- **s6 Väder:** vädret följer telefonens klocka. Det är vinter i dec–feb (snö på mark och tak) och kväll 18–06 (mörkare himmel, tända fönster). Varannan timme lottas regn eller snöfall (22 % / 30 %), och regn gör måleriet 1,5× långsammare.
- **s7 Vinterbygget:** pågår 15–17 jan 2027, med målen 8 hus, 3 uppdrag och 25 hus. Priset är 100 bultar och Vinterhjälmen. In-App Eventet i App Store (p7) väntar på att 1.0 blir READY_FOR_SALE.
- **s4 Nya städer:** efter nivå 10 kan spelaren flytta till Hamnstaden, Fjällbyn och Ökenstaden, med +50 % betalt per flytt för alltid. Bultar, hjälmar, köp och uppdrag följer med. Varje stad har en egen horisont (hav med fyr, fjäll, öken).
- **Översättning:** 15 + 58 nya texter på 13 språk, och i18n-koll ger 0 fel.
- **Kontroller:** guideprov klarar sig efter varje del (31 s, inga fel). Balansen ligger på ~580 min till nivå 10 (var 638).
- **p6/p7** (PPO-test och In-App Event) väntar på att 1.0 blir READY_FOR_SALE.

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
- **TestFlight 1.0 (3)** (22 dec): hela rapporten utom p6/p7. Bygget är VALID och IN_BETA_TESTING, och Carl står som INSTALLED. Versionen i granskning (bygge 1) rördes inte.

## Omritningen med Opus 5.6 (22 dec)
- All grafik är omritad i Drömgården-stilen enligt `OMRITNING.md`: mark, hus, verkstäder, kran, figurer, städer, ikoner, rutor och appikon. Före och efter: https://kingensdator.taildec823.ts.net/rapport/construction-tycoon-builder-omritning/
- Typsnittet är rättat så att 7, S, Z, C, G och E går att läsa. Rutorna är lika höga som sitt innehåll.
- Rättat fel som fanns sedan tidigare: en ruta som tonade ut kunde stänga nästa ruta.
- Rekommenderat val: ny ikon och nya App Store-bilder går i 1.0.1 direkt efter godkännandet, eftersom 1.0 granskas nu.
- Likhetskollen: 14 % mot Airport Tycoon och högst 5 % mot de andra (gränsen är 30 %). Kör den mot `spel/`, i rotmappen hittar den inga filer.
- `tools/koprov.cjs` och `tools/taktprov.cjs` är rester från Airport Tycoon och går inte att köra här. Guideprovet, balansen och i18n-koll används i stället.

## Släppet 23 dec
- **Självuppdatering 1.0.1** innehåller bara grafiken och rättningarna. Rekommenderat val: s1–s9 är nytt innehåll och går via granskningen, så paketet byggdes från en egen gren utan den koden.
- **Nästa appversion heter 1.1** och inte 1.0.1, eftersom den har mycket nytt innehåll och 1.0.1 redan är självuppdateringens nummer.
- Apples timkvot tog slut kl. 10:25 när 13 av 15 språk hade fått bilder. Resten togs nästa timme. 1.1 (5) skickades in 11:07 (inskick a94c83ab). Alla 15 språk har rätt bilder (md5-kontroll), och Kina är avstängt.
