#!/bin/bash
# phone.sh <api>: an Android phone inside the machine, then run.py
API=$1; export PATH=$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH; mkdir -p out; exec > >(tee out/log.txt) 2>&1
export ANDROID_AVD_HOME=$PWD/avd; mkdir -p "$ANDROID_AVD_HOME"
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules >/dev/null; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm; ls -la /dev/kvm; java -version 2>&1 | head -1
I="system-images;android-$API;google_apis;x86_64"; (yes | sdkmanager --licenses) >/dev/null 2>&1; sdkmanager --install emulator platform-tools "$I" 2>&1 | grep -v "^\[\|^$" | tail -5
echo no | avdmanager create avd -n t -k "$I" -d pixel_6 --force 2>&1 | tail -4; ls "$ANDROID_AVD_HOME"
printf 'hw.keyboard=yes\nhw.ramSize=3072\ndisk.dataPartition.size=4G\n' >> "$ANDROID_AVD_HOME/t.avd/config.ini"
nohup emulator -avd t -no-window -gpu swiftshader_indirect -no-snapshot -no-audio -no-boot-anim -camera-back none -camera-front none -memory 3072 > emulator.txt 2>&1 &
timeout 200 adb wait-for-device; for i in $(seq 1 70); do [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; pgrep -f "avd t" >/dev/null || break; sleep 4; done
if [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" != 1 ]; then echo "the phone does not start"; tail -40 emulator.txt; exit 1; fi
echo "started after $((i*4)) s: Android $(adb shell getprop ro.build.version.release)"
pip install -q --break-system-packages websocket-client pillow 2>&1 | tail -1
python3 -m http.server 8080 --directory web >/dev/null 2>&1 & echo $! > server.pid
timeout 1500 python3 -u test/run.py "$API"; adb logcat -d -t 6000 | grep -iE "mealprep|AndroidRuntime|chromium.*console" | tail -200 > out/logcat.txt; tail -5 emulator.txt
