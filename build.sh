#!/bin/bash
# build.sh [test]: the app from its source, without Android Studio. test: may be looked into, and opens the page of a computer beside it
set -e; cd "$(dirname "$0")"; T=tools; A=$T/aapt2; J=tools/android-34.jar; R8=$T/r8.jar; unset JAVA_TOOL_OPTIONS
V=$(cat version); KIND=${1:-release}; B=out/$KIND; mkdir -p $B/gen $B/classes; find $B -name "*.class" -delete; M=$B/AndroidManifest.xml; cp app/AndroidManifest.xml $M
X=""; if [ "$KIND" = test ]; then sed -i 's/android:usesCleartextTraffic="false"/android:usesCleartextTraffic="true"/' $M; X="--debug-mode"; fi
$A compile --dir app/res -o $B/res.zip
$A link -o $B/base.apk -I $J --manifest $M --java $B/gen --min-sdk-version 26 --target-sdk-version 34 --version-code $V --version-name 1.$V $X --auto-add-overlay $B/res.zip
javac -nowarn -Xlint:-options -Xlint:deprecation -source 8 -target 8 -encoding UTF-8 -bootclasspath $J:stubs/classes -d $B/classes $(find app/src $B/gen -name "*.java") 2>&1 | grep -v "^Note\|warning: \[options\]" | grep -A2 "error\|warning" | head -${LINES_:-40} || true
[ -f $B/classes/io/github/hamzash10/mealprep/MainActivity.class ]
java -cp $R8 com.android.tools.r8.D8 --release --min-api 26 --lib $J --output $B $(find $B/classes -name "*.class")
python3 align.py $B/base.apk $B/classes.dex $B/plain.apk
if [ "$KIND" = test ]; then K="--ksDebug $B/debug.jks"; [ -f $B/debug.jks ] || keytool -genkeypair -keystore $B/debug.jks -storetype JKS -storepass android -keypass android -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US" 2>/dev/null
else K="--ks key/meal-prep.jks --ksAlias mealprep --ksPass $(cat key/pass) --ksKeyPass $(cat key/pass)"; fi
rm -f $B/signed/*.apk; java -jar $T/signer.jar --skipZipAlign -a $B/plain.apk -o $B/signed $K 2>&1 | grep -i "verif\|error\|success\|SHA256" | cut -c1-200
cp $B/signed/*.apk $B/MealPrep.apk; ls -la $B/MealPrep.apk
