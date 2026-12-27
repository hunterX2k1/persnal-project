#!/bin/bash
# Runs the end-to-end test on a connected emulator and collects screenshots.
set -u
adb install -r -g app/build/outputs/apk/x86/debug/app-x86-debug.apk
adb install -r app/build/outputs/apk/androidTest/x86/debug/app-x86-debug-androidTest.apk
adb logcat -c
adb shell am instrument -w com.phonebuilder.test/androidx.test.runner.AndroidJUnitRunner | tee test-out.txt
mkdir -p shots
for f in $(adb shell run-as com.phonebuilder ls files/shots | tr -d '\r'); do
  adb exec-out run-as com.phonebuilder cat "files/shots/$f" > "shots/$f"
done
adb exec-out run-as com.phonebuilder cat files/build.log > shots/build.log
adb logcat -d -s PhoneBuilderTest AndroidRuntime TestRunner > shots/logcat.txt
adb shell run-as com.phonebuilder du -sm files/home files/sdk files/toolchain
grep -q '^OK (' test-out.txt
