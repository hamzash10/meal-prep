#!/bin/bash
# phone.sh <api> [run|paint]: an Android phone inside the machine, then run.py (or paint.py)
API=$1; WHAT="${2:-run}"; export PATH=$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH; mkdir -p out; exec > >(tee out/log.txt) 2>&1
export ANDROID_AVD_HOME=$PWD/avd; mkdir -p "$ANDROID_AVD_HOME"
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules >/dev/null; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm; ls -la /dev/kvm; java -version 2>&1 | head -1
I="system-images;android-$API;google_apis;x86_64"; (yes | sdkmanager --licenses) >/dev/null 2>&1; for n in 1 2 3 4 5; do sdkmanager --install emulator platform-tools "$I" > sdk.txt 2>&1; [ -x "$ANDROID_HOME/emulator/emulator" ] && [ -d "$ANDROID_HOME/system-images/android-$API" ] && break; echo "the phone did not come down ($n)"; tail -c 400 sdk.txt; sleep $((n*20)); done
echo no | avdmanager create avd -n t -k "$I" -d pixel_6 --force 2>&1 | tail -4; ls "$ANDROID_AVD_HOME"
printf 'hw.keyboard=yes\nhw.ramSize=3072\ndisk.dataPartition.size=4G\n' >> "$ANDROID_AVD_HOME/t.avd/config.ini"
pip install -q --break-system-packages websocket-client pillow numpy 2>&1 | tail -1
serve(){ python3 -m http.server 8080 --directory web >/dev/null 2>&1 & echo $! > server.pid; }
for G in lavapipe swiftshader_indirect guest; do
 echo "== the phone, drawn by $G"
 nohup emulator -avd t -no-window -gpu $G -no-snapshot -wipe-data -no-audio -no-boot-anim -camera-back none -camera-front none -memory 4096 -cores 4 > emulator.txt 2>&1 &
 timeout 200 adb wait-for-device; for i in $(seq 1 90); do [ "$(timeout 10 adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; pgrep -f "avd t" >/dev/null || break; sleep 4; done
 if [ "$(timeout 10 adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" != 1 ]; then echo "the phone does not start"; R=3; else
  echo "started after $((i*4)) s: Android $(adb shell getprop ro.build.version.release)"; sleep 25; [ -f server.pid ] && kill $(cat server.pid) 2>/dev/null; serve
  for W in $WHAT; do echo "=== $W"; timeout 1900 python3 -u test/$W.py "$API"; R=$?; [ $R = 3 ] && break; done; timeout 40 adb logcat -d -t 6000 | grep -iE "mealprep|AndroidRuntime|chromium.*console" | tail -200 > out/logcat.txt
 fi
 [ $R = 3 ] || break
 echo "== what the emulator said last"; tail -25 emulator.txt | cut -c1-300; sudo dmesg | grep -iE "out of memory|oom|segfault|killed" | tail -5; free -m | head -2
 pkill -9 -f "avd t"; adb kill-server; sleep 5; mkdir -p out/first; mv out/*.jpg out/first/ 2>/dev/null
done
echo "ended with $R"
