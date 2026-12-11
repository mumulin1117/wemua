#!/bin/zsh
set -euo pipefail
task_root=${0:A:h:h}
device=${1:?Pass the dedicated Wemua H5 QA simulator UUID}
results=${2:?Pass a new absolute result directory}
case "$device" in
  87CBF26C-BD3B-41DD-B4B1-64AD08991C70|00119EE4-D55D-4B60-AEFE-255C5F604403|7FFCBDD9-1E75-4A91-AE0A-DEACAEA72D6F|6238E15B-1AA1-4A31-8981-C743DD1F2791) ;;
  *) print -u2 'Only the explicitly listed Wemua H5 QA simulators are allowed.';exit 2 ;;
esac
[[ "$results" = /* && ! -e "$results" ]] || { print -u2 'Use a new absolute output directory.';exit 2; }
[[ "${WEMUA_H5_QA_FRESH:-}" = 1 ]] || { print -u2 'These UI scenarios require fresh QA data. Set WEMUA_H5_QA_FRESH=1 to replace only this dedicated QA app installation.';exit 2; }
mkdir -p "$results"
cd "$task_root/h5"
npm run build > "$results/web-build.log" 2>&1
npm run sync:ios >> "$results/web-build.log" 2>&1
cd "$task_root"
xcrun simctl boot "$device" 2>/dev/null || true
xcrun simctl bootstatus "$device" -b > "$results/boot.log" 2>&1
xcrun simctl uninstall "$device" com.lisBuatoia.WemuanoneBed 2>/dev/null || true
xcodebuild -project WemuanoneBed/WemuanoneBed.xcodeproj -scheme WemuaAuthQA -configuration Debug \
  -destination "platform=iOS Simulator,id=$device" -derivedDataPath "${WEMUA_H5_DERIVED_DATA:-/tmp/wemua-h5-verification}" \
  -parallel-testing-enabled NO -resultBundlePath "$results/Tests.xcresult" -only-testing:WemuaStoreTests -only-testing:WemuaAuthUITests/WemuaH5UITests \
  CODE_SIGNING_ALLOWED=NO test > "$results/xcode.log" 2>&1
xcrun xcresulttool get test-results summary --path "$results/Tests.xcresult" --format json > "$results/summary.json"
xcrun xcresulttool export attachments --path "$results/Tests.xcresult" --output-path "$results/attachments" > "$results/attachments.log"
