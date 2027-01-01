#!/bin/bash
# build.sh <build-tools dir> <android.jar> <keystore> <out.apk>   (KS_PASS = keystore password)
set -euo pipefail; cd "$(dirname "$0")/app"; B=$1 J=$2 K=$3 O=$4; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
"$B/aapt2" compile --dir res -o "$T/res.zip"
"$B/aapt2" link -I "$J" --manifest AndroidManifest.xml -A assets -o "$T/a.apk" "$T/res.zip"
javac -nowarn --release 8 -cp "$J" -d "$T/c" $(find java -name '*.java'); "$B/d8" --release --min-api 24 --lib "$J" --output "$T" $(find "$T/c" -name '*.class')
(cd "$T" && zip -qj a.apk classes.dex); "$B/zipalign" -f 4 "$T/a.apk" "$T/b.apk"
"$B/apksigner" sign --ks "$K" --ks-pass env:KS_PASS --out "$O" "$T/b.apk"; "$B/apksigner" verify --min-sdk-version 24 "$O"
