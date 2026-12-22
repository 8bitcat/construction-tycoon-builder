# Tornsidan med före och efter: python tools/omritning-sida.py "<släppraden>" (bilderna från tools/omritning.cjs)
import os, sys, subprocess, io
from PIL import Image
ROT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); UT='D:/GamesProjects/kontrolltorn/app/rapporter/construction-tycoon-builder-omritning'
SLAPP=sys.argv[1] if len(sys.argv)>1 else ''
D=[('bygget','Bygget',[('gard-01-friggebod','Friggeboden'),('gard-02-stuga','Sommarstugan'),('gard-03-villa-kran','Villan och kranen'),('gard-04-radhus','Radhuset'),('gard-05-flerfamilj','Flerfamiljshuset'),('gard-06-skola','Skolan'),('gard-07-sjukhus','Sjukhuset'),('gard-08-kontor','Kontorshuset'),('gard-09-bro','Bron'),('gard-10-skyskrapa','Skyskrapan'),('gard-nere','Verkstäderna längst ner'),('sommar','Sommar'),('kvall','Kväll'),('guide-1','Guiden')]),
('stader','Städerna',[('stad-hamn','Hamnstaden'),('stad-fjall','Fjällbyn'),('stad-oken','Ökenstaden')]),
('rutor','Rutorna',[('ruta-bygg','Bygg'),('ruta-personal','Personal'),('ruta-uppdrag','Uppdrag'),('ruta-mal','Mål'),('ruta-butik','Butik: Erbjudanden'),('ruta-bultar','Butik: Bultar'),('ruta-hjalmar','Butik: Hjälmar'),('ruta-erbj','Erbjudandet Guldkranen'),('ruta-kran','Kranen'),('ruta-hiss','Hissen'),('ruta-order','Beställningen'),('ruta-farg','Välj färg'),('ruta-niva','Ny nivå'),('ruta-gava','Dagens gåva'),('ruta-valkommen','Välkommen tillbaka'),('ruta-stad','Dela min stad'),('ruta-kompisar','Kompisar'),('ruta-fler','Fler spel'),('ruta-paus','Paus')])]
os.makedirs(UT+'/b',exist_ok=True)
def spara(im,namn): im.convert('RGB').save(f'{UT}/b/{namn}.jpg',quality=88)
def par(n,t): return f'<h3>{t}</h3><div class="par"><figure><img loading="lazy" src="b/{n}-fore.jpg" alt="Före: {t}"><figcaption>Före</figcaption></figure><figure><img loading="lazy" src="b/{n}-efter.jpg" alt="Efter: {t}"><figcaption class="e">Efter</figcaption></figure></div>'
h=''; antal=1; med=set()
for sid,rub,l in D:
    h+=f'<section id="{sid}"><h2>{rub} <span>{len(l)} vyer</span></h2>'
    for n,t in l:
        antal+=1; med.add(n)
        for v in ('fore','efter'): spara(Image.open(f'{ROT}/tools/out/omritning/{n}-{v}.png'),f'{n}-{v}')
        h+=par(n,t)
    h+='</section>'
kvar={f[:-10] for f in os.listdir(f'{ROT}/tools/out/omritning') if f.endswith('-efter.png')}-med
if kvar: print('saknas på sidan:',kvar)
gammal=subprocess.run(['git','show','6ca934c:spel/assets/ui/appicon.png'],cwd=ROT,capture_output=True).stdout
spara(Image.open(io.BytesIO(gammal)).resize((512,512),0),'ikon-fore'); spara(Image.open(f'{ROT}/spel/assets/ui/appicon.png').resize((512,512),0),'ikon-efter')
h+='<section id="ikon"><h2>Appikonen</h2>'+par('ikon','Appikonen')+'</section><section id="butik"><h2>Nya App Store-bilder <span>läggs in med 1.0.1</span></h2><div class="par tre">'
for i in range(1,6):
    spara(Image.open(f'{ROT}/app/store/skarmbilder/sv/iphone69-{i}.png').resize((660,1434),Image.LANCZOS),f'butik-{i}'); h+=f'<figure><img loading="lazy" src="b/butik-{i}.jpg" alt="App Store-bild {i}"></figure>'
h+='</div></section>'
css='''body{margin:0;background:#2a1c1e;color:#fff8ec;font:16px/1.5 system-ui,sans-serif}header{background:#46332f;padding:18px 20px;border-bottom:8px solid;border-image:repeating-linear-gradient(135deg,#f8c840 0 12px,#2a1c1e 12px 24px) 8}h1{margin:0 0 4px;font-size:22px}header p{margin:0 0 6px;color:#ecd9c4;max-width:70ch}
nav{position:sticky;top:0;background:#2a1c1eee;padding:4px 12px;overflow-x:auto;white-space:nowrap;z-index:2;border-bottom:1px solid #5c4740}nav a{color:#f8c840;text-decoration:none;margin-right:16px;display:inline-block;padding:10px 0}section{scroll-margin-top:52px}
main{max-width:1000px;margin:0 auto;padding:12px}h2{font-size:20px;border-bottom:2px solid #5c4740;padding-bottom:4px}h2 span{font-size:13px;color:#c8b4a4;font-weight:normal}h3{margin:18px 0 6px;font-size:16px}
.par{display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#3a2926;padding:8px;border-radius:8px}.tre{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}figure{margin:0}img{width:100%;height:auto;border-radius:4px;display:block}figcaption{font-size:13px;color:#c8b4a4}figcaption.e{color:#8ae89a;font-weight:600}'''
open(f'{UT}/index.html','w',encoding='utf8').write(f'<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Construction Tycoon: Builder – omritningen, före och efter</title><style>{css}</style></head><body><header><h1>Construction Tycoon: Builder – omritningen</h1><p>{antal} vyer, före till vänster och efter till höger. Allt är omritat i spelets egen stil: marken, husen, verkstäderna, kranen, hissen, betongbilen, arbetarna, kunderna, Farbror Tore, de fyra städerna, ikonerna, rutorna och appikonen. Rutorna är nu lika höga som sitt innehåll, och siffror och bokstäver som gick att läsa fel är omritade.</p><p>{SLAPP}</p></header><nav><a href="#bygget">Bygget</a> <a href="#stader">Städerna</a> <a href="#rutor">Rutorna</a> <a href="#ikon">Appikonen</a> <a href="#butik">App Store</a></nav><main>{h}</main></body></html>')
print(antal,'vyer')
