#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${TOOLS:?}" "${ANDROID_JAR:?}" "${ECJ:?}" "${KEYSTORE:?}" "${FORCE_PASS:?}"
out=$(mktemp -d)
mkdir -p "$out/res/drawable-nodpi" "$out/classes" releases
cp web/icon.png "$out/res/drawable-nodpi/icon.png"
java -jar "$ECJ" -nowarn -1.8 -bootclasspath "$ANDROID_JAR" -d "$out/classes" packaging/Flight.java
"$TOOLS/d8" --min-api 26 --lib "$ANDROID_JAR" --output "$out" "$out"/classes/games/cronos880/force42/*.class
"$TOOLS/aapt" package -f -M packaging/AndroidManifest.xml -I "$ANDROID_JAR" -A web -S "$out/res" -F "$out/unsigned.apk"
(cd "$out" && "$TOOLS/aapt" add unsigned.apk classes.dex)
"$TOOLS/zipalign" -f 4 "$out/unsigned.apk" "$out/aligned.apk"
"$TOOLS/apksigner" sign --ks "$KEYSTORE" --ks-pass env:FORCE_PASS --out releases/1942-Force.apk "$out/aligned.apk"
"$TOOLS/apksigner" verify --verbose releases/1942-Force.apk
"$TOOLS/aapt" dump badging releases/1942-Force.apk |head -12
