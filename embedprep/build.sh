#!/bin/sh
# Usage: ANDROID_HOME=/path/to/sdk ./build.sh   (needs build-tools 34 and platform 34)
set -eu
cd "$(dirname "$0")"
BT="$ANDROID_HOME/build-tools/34.0.0"; JAR="$ANDROID_HOME/platforms/android-34/android.jar"
rm -rf build; mkdir -p build/classes build/dex
"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link -I "$JAR" --manifest AndroidManifest.xml -A assets build/res.zip -o build/app.unsigned.apk
javac --release 11 -classpath "$JAR" -d build/classes src/com/embedprep/MainActivity.java
"$BT/d8" --min-api 24 --lib "$JAR" --output build/dex build/classes/com/embedprep/*.class
(cd build/dex && zip -q ../app.unsigned.apk classes.dex)
"$BT/zipalign" -f 4 build/app.unsigned.apk build/app.aligned.apk
[ -f debug.keystore ] || keytool -genkeypair -keystore debug.keystore -storepass android -keypass android -alias debug -keyalg RSA -validity 10000 -dname CN=EmbedPrepDebug
"$BT/apksigner" sign --ks debug.keystore --ks-pass pass:android --out build/EmbedPrep.apk build/app.aligned.apk
"$BT/apksigner" verify build/EmbedPrep.apk && echo "built build/EmbedPrep.apk"
