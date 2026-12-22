# Lägger in nya översättningar i spel/js/i18n/<kod>.js och tar bort nycklar som inte längre finns i tools/texter.json.
#   python tools/oversatt.py tools/oversattning/<fil>.json
# Filen: {"English text": {"de": "...", "fr": "...", ...}, ...}
import io, json, os, re, sys
HIT = os.path.dirname(os.path.abspath(__file__))
I18N = os.path.join(HIT, '..', 'spel', 'js', 'i18n')
SPRAK = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms']

def las(kod):
    t = io.open(os.path.join(I18N, kod + '.js'), encoding='utf-8').read()
    huvud = t[:t.index('export default')]
    kropp = t[t.index('{', t.index('export default')):t.rindex('}') + 1]
    kropp = re.sub(r',\s*}$', '}', kropp)
    return huvud, json.loads(kropp)

def skriv(kod, huvud, d):
    rader = ',\n'.join('  ' + json.dumps(k, ensure_ascii=False) + ': ' + json.dumps(v, ensure_ascii=False) for k, v in d.items())
    io.open(os.path.join(I18N, kod + '.js'), 'w', encoding='utf-8', newline='\n').write(huvud + 'export default {\n' + rader + ',\n};\n')

nya = json.load(io.open(sys.argv[1], encoding='utf-8')) if len(sys.argv) > 1 else {}
texter = json.load(io.open(os.path.join(HIT, 'texter.json'), encoding='utf-8'))
nycklar = set(t[0] if isinstance(t, list) else t.get('en', t.get('English')) for t in texter) if isinstance(texter, list) else set(texter)
for kod in SPRAK:
    huvud, d = las(kod)
    for en, per in nya.items():
        if kod in per: d[en] = per[kod]
    bort = [k for k in d if nycklar and k not in nycklar]
    for k in bort: del d[k]
    skriv(kod, huvud, d)
    print(kod, len(d), 'texter', ('· bort: ' + ', '.join(bort)) if bort else '')
