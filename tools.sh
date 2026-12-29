#!/bin/bash
# Fetches what build.sh needs into tools/ (all open source, from GitHub): the Android platform, aapt2, D8 and the signer
set -e; cd "$(dirname "$0")"; mkdir -p tools stubs/classes; cd tools; G=https://github.com
[ -f android-34.jar ] || { git clone -q --depth 1 --filter=blob:none --no-checkout $G/Sable/android-platforms.git ap; git -C ap show HEAD:android-34/android.jar > android-34.jar; }
[ -f aapt2 ] || { curl -sSLf -o apktool.jar $G/iBotPeaches/Apktool/releases/download/v2.10.0/apktool_2.10.0.jar; unzip -p apktool.jar prebuilt/linux/aapt2_64 > aapt2; chmod +x aapt2; }
[ -f r8.jar ] || { curl -sSLf -o jadx.zip $G/skylot/jadx/releases/download/v1.5.1/jadx-1.5.1.zip; unzip -p jadx.zip lib/jadx-1.5.1-all.jar > r8.jar; }
[ -f signer.jar ] || curl -sSLf -o signer.jar $G/patrickfav/uber-apk-signer/releases/download/v1.3.0/uber-apk-signer-1.3.0.jar
cd ..; javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath tools/android-34.jar -d stubs/classes stubs/src/java/lang/invoke/*.java 2>/dev/null; ls -la tools/*.jar tools/aapt2
