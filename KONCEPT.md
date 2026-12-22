# Construction Tycoon: Builder

*Bygg-tycoon (byggarbetsplats med kranar och arbetslag)* · koncept k-202612221008-1 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-22 11:57:36

**Namnet är redan reserverat i App Store Connect:** Construction Tycoon: Builder, Apple ID 6850600156, bundle-id io.eightbitcat.constructiontycoonbuilder. Använd det, skapa ingen ny app.

> Starta ett litet byggbolag med en skottkärra och bygg dig upp, från friggebod till skyskrapa, med kranar, betongbilar och ett arbetslag som springer mellan stationerna.

Du har tagit över farbror Tores lilla byggfirma med en arbetare, en skottkärra och en tom tomt. Kunderna i staden beställer allt större byggen. Du ställer själv ut lager, blandare, kran och verkstäder på arbetsplatsen och anställer snickare, elektriker och kranförare tills firman är stadens största byggbolag.

## Namn och sökord
Undertitel: **Idle builder & crane simulator**. «Construction Tycoon: Builder» innehåller sökordet «construction»: de tio första träffarna i App Store har 297 k betyg tillsammans, och 1 av dem har över 100 000. Det ger 53 poäng, mot 50 för «Idle Construction: Pixel Crew».

Sökord: construction, idle construction, builder, building tycoon, crane, house builder, construction simulator, idle tycoon

## Grafikstilen (jämförelse, 1–5)
- pixel: genre 5, målgrupp 4, sticker ut 5, bygga 5 = **19** – En tycoon med många små arbetare, kranar och hus som växer i synliga steg passar 2×2-pixlarna i Drömgården-stilen, och ingen av de tio största construction-apparna ser ut så.
- low poly: genre 4, målgrupp 5, sticker ut 2, bygga 3 = **14** – Idle-spelare känner igen 3D-byggarbetsplatser, men stilen ligger nära Idle Construction 3D och simulatorerna, och varje kran, bil och hus kräver en egen modell.
- vektor/platt: genre 3, målgrupp 3, sticker ut 4, bygga 4 = **14** – Platta former går snabbt att bygga och skiljer sig från topplistan, men de ger mindre värme och mindre känsla för material som tegel, plank och betong än en tycoon behöver.

## Så spelas det
- En kund beställer en villa och ritningen visas på tomten
- Arbetarna hämtar plank och sten i lagret och bär dem i kö till snickarboden
- Betongbilen fyller grunden och kranen lyfter väggarna på plats
- Elektrikern och målaren gör färdigt, och huset växer våning för våning
- Kunden får nycklarna, mynten flyger till kassan och stjärnorna ger nästa nivå
- Du köper en större kran och ställer ut ett nytt lager så att nästa bygge går fortare

## Kärnloop
- Ta en beställning
- Arbetarna bär material mellan stationerna
- Huset byggs i synliga steg
- Kassera in och uppgradera en station eller anställ

## Huvudskärmen (skiss)
```
$ 12 400    NIVÅ 3 VILLA
[######----] 62 %
  KRAN ====T=======
           |   [HUS]
[LAGER] ->o->o-> [SNICK]
  o  o             |
[BETONG] ->o->   [MÅLA]
  o = arbetare som bär
  ! Kund: Radhus 2 vån
--------------------------
[BYGG] [PERSONAL] [BUTIK]
```

## Progression
Tio nivåer: friggebod, sommarstuga, villa, radhus, flerfamiljshus, skola, sjukhus, kontorshus, bro och skyskrapa. Varje nivå ger en större tomt, en ny station (betongstation, tornkran, hiss, glasverkstad) och nya yrken. Stapeln överst visar alltid nästa nivå och vad den låser upp.

## Skäl att komma tillbaka
- Arbetslaget bygger vidare medan du är borta, och kassan väntar med offlinepengar
- Dagens beställning ger dubbla stjärnor för ett särskilt hus
- Veckobygget: ett jättebygge (bro eller arena) som byggs i etapper under veckan

## Notiser
- Lokal: «Villan är klar! Kunden väntar på nycklarna.»
- Lokal: «Kassan är full. Hämta dina pengar innan arbetslaget tar rast.»
- Server: «Din vän Lisa byggde nyss en skyskrapa. Kan du slå henne?»

## Pengar och drivkrafter
**Kroken** (de första 30 sekunderna: vad får spelaren att börja och fastna): Första sekunden står en arbetare med skottkärra vid en tom tomt, och guiden säger «Tryck på lagret». Han springer, hämtar plank, och inom 30 sekunder reser sig friggeboden och mynten flyger till kassan. Att se sitt första hus växa fram vägg för vägg gör att man vill bygga ett till.

**Loopen** (kärnloopen och varför man spelar en runda till): Ta beställning, se arbetarna bära material, se huset växa och uppgradera stationen där kön är längst. Stapeln till nästa nivå och den lysande knappen för nästa uppgradering syns hela tiden, så det finns alltid något som nästan är klart.

**Återkomsten** (varför man kommer tillbaka i morgon): Arbetslaget bygger vidare medan du är borta och kassan fylls. Dagens beställning ger dubbla stjärnor, veckobygget (bro eller arena) går i etapper, och en notis säger till när huset är klart.

**Så tjänar vi pengar** (köpen, priserna och modellen): Köp i appen utan annonser: Bygglådan 29 kr, Guldkranen 49 kr, Platschefen 59 kr, Mynthögen 79 kr och Byggbolaget allt-i-ett 119 kr.

**Varför man köper** (vad som får spelaren att vilja köpa, och i vilket ögonblick köpet erbjuds): Köpen erbjuds där bristen syns: Guldkranen när väggar köar under kranen, Platschefen när spelaren kommer tillbaka till en full kassa, och Mynthögen framför en låst nivå som nästan går att köpa.

**Längre fram med köp** (hur köpen tar spelaren längre fram utan att det blir orättvist): Köpen gör det snabbare och mer automatiskt men låser inte upp något som inte går att nå utan dem. Hjälmarna är bara utseende. Det finns ingen tävling mellan spelare som köp kan avgöra, och vänlistan jämför bara byggnader.

## Så får vi folk att betala
Spelet är gratis att hämta och utan annonser. Pengarna kommer från köp som gör bygget fortare eller gör att det går av sig självt, och från ett stort allt-i-ett-paket. Spelaren betalar när kön vid en station syns och hen vill att allt flyter.

- Bygglådan (29 kr): 5 000 mynt, en extra arbetare och den gula guldhjälmen – erbjuds: Efter första färdiga huset, i firandet
- Guldkranen (49 kr): Kranen lyfter dubbelt så fort för alltid – erbjuds: När kranen blir flaskhals och kön av väggar syns under den
- Platschefen (59 kr): En platschef som hämtar kassan själv och ger offlinepengar i 24 timmar i stället för 8 – erbjuds: När spelaren kommer tillbaka och kassan har varit full länge
- Mynthögen (79 kr): Stort paket mynt och 3 tidsrusningar – erbjuds: Framför låsta nivån Skyskrapa
- Byggbolaget (allt-i-ett) (119 kr): Guldkranen, Platschefen, 2x intäkt för alltid och tre unika hjälmar – erbjuds: I butiken och efter nivå 4

Första erbjudandet: I firandet efter första färdiga huset (ca 4 minuter in). Utan annonser och utan spårning. Alla tio nivåer går att nå utan att betala, och köpen gör det bara fortare.

## Stil
Grafikstil: **pixel** – Topplistan för «construction» består av realistiska 3D-simulatorer och Idle Construction 3D, så en varm pixelstil syns direkt bland dem och passar ändå en mysig bygg-tycoon. Den är också snabbast att bygga när spelet har många små figurer, fordon och hus i flera byggsteg, eftersom allt ritas i kod med kit.js. (pixelstilen: C:\Users\palss\.claude\rules\pixelstil.md)

Drömgården-stilen (2×2-pixlar, sel-out-kontur, ljus uppifrån vänster). Arbetare i gul hjälm och orange väst, gula tornkranar, en röd betongbil som snurrar, plankhögar, tegelpallar, ställningar och hus som växer i synliga steg (grund, väggar, tak, fönster, färg). Varm grusmark med gräskant runt tomten.

Palett: #2a1c1e, #8a5a3c, #fff0d6, #f2b233, #d9603b

## Ljud
Glad, lite funkig musik med xylofon och akustisk gitarr från ACE-Step. Hammarslag, sågljud, kranens gnissel, betongbilens brum och ett pling när huset är klart, från Stable Audio. Kort jubel från kunden.

## Motor
Tycoon-motorn i D:\GamesProjects\pizzeria (Pixel Pizza) för stationer, köer och offlinepengar, och kit.js och figur.js från dromgarden-app för grafiken

## Konkurrensen i App Store (App Store-data)
- Idle Construction 3D (Green Panda Games): 229454 betyg, 4.9★, Free
- Tower Craft 3D - Idle Building (AI GAMES FZ LLC): 145204 betyg, 4.8★, Free
- Builder Buddies Craft & Mine R (Xavier Robledo): 58102 betyg, 4.7★, Free
- Idle Digging (ZPLAY (Beijing) Information Technology Co.,Ltd.): 38005 betyg, 4.6★, Free
- Dig Tycoon - Idle Game (Sablo Studio): 30948 betyg, 4.9★, Free

## Risker
- Husen som växer i steg kräver många mellanbilder per byggnad
- Spelet kan bli likt Airport Tycoon och Hospital Tycoon om tomten inte får en egen känsla med kranar och höjd
- Sökordet construction har starka 3D-spel, så ikonen behöver sticka ut

## Varför
Folk söker mycket på construction och builder, Carl gillar Drömgården-tycoons och känner själv byggbranschen, och motorn finns redan. Ett hus som byggs vägg för vägg ger en tydlig belöning som är svår att sluta titta på.

Konceptsidan med bilder: tornet → Studio → Öppna sidan
