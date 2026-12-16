#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
bt=${BUILD_TOOLS:-${ANDROID_HOME:-}/build-tools/35.0.0}
jar=${ANDROID_JAR:-${ANDROID_HOME:-}/platforms/android-35/android.jar}
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/res/drawable" "$tmp/classes"
cp web/icon.png "$tmp/res/drawable/"
"$bt/aapt2" compile --dir "$tmp/res" -o "$tmp/res.zip"
"$bt/aapt2" link -I "$jar" --manifest android/AndroidManifest.xml -A web -o "$tmp/base.apk" "$tmp/res.zip"
javac --release 8 -classpath "$jar" -d "$tmp/classes" android/MainActivity.java
"$bt/d8" --lib "$jar" --min-api 26 --output "$tmp" "$tmp"/classes/com/skyhop/cloudduel/*.class
(cd "$tmp" && zip -q base.apk classes.dex)
"$bt/zipalign" -f 4 "$tmp/base.apk" "$tmp/aligned.apk"
key="$HOME/.android/skyhop-debug.jks"
mkdir -p "$HOME/.android"
if [[ ! -f "$key" ]]; then
 keytool -genkeypair -keystore "$key" -storepass android -keypass android -alias skyhop -keyalg RSA -keysize 2048 -validity 3650 -dname "CN=Skyhop Debug"
fi
"$bt/apksigner" sign --ks "$key" --ks-pass pass:android --out Skyhop.apk "$tmp/aligned.apk"
"$bt/apksigner" verify --verbose Skyhop.apk
