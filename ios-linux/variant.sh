# Varianten för bygget i WSL (kopierat från heroes-tycoon/ios-linux 2026-12-20, som kom från mobilfabriken).
# Construction Tycoon: Builder har bara en variant.
#   . ios-linux/variant.sh [bygg]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut-<APPNAMN>/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-bygg}
case "$VARIANT" in
  bygg) APPNAMN=ConstructionTycoon; BUNDLE=io.eightbitcat.constructiontycoonbuilder; APPID=6850600156; NAMN="Construction Tycoon: Builder"; SCHEMA=constructiontycoon ;;
  *) echo "okänd variant «$VARIANT» (bygg)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
