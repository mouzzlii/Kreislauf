#!/usr/bin/env bash
# Offline web payload repack of the project's original known Capacitor preview APK.
# Intentionally TEST ONLY: separate app ID, self-signed local test certificate.
set -euo pipefail
if [[ $# != 4 ]]; then
 echo "Usage: $0 original-preview.apk built-www/ output.apk path-to-local-test-key.p12" >&2; exit 2
fi
here=$(cd "$(dirname "$0")" && pwd)
base=$(realpath "$1"); www=$(realpath "$2"); out=$(realpath -m "$3"); key=$(realpath -m "$4")
: "${ANDROID_SDK_ROOT:?Set ANDROID_SDK_ROOT to a locally installed official Android SDK}"
: "${JAVA_HOME:?Set JAVA_HOME to JDK 21 (or compatible local JDK)}"
bt="$ANDROID_SDK_ROOT/build-tools/35.0.0"; export PATH="$JAVA_HOME/bin:$PATH"
for f in "$bt/aapt" "$bt/apksigner" "$bt/zipalign" "$JAVA_HOME/bin/keytool"; do test -x "$f" || { echo "Missing tool: $f" >&2; exit 2; }; done
[[ "$out" != "$base" && "$out" != "$key" && ! -e "$out" ]] || { echo 'Output must be a new path; source/key never overwritten' >&2; exit 2; }
# Use a dedicated test key outside the repo and outside the deliverable folder. Never release with it.
[[ "$key" != "$(dirname "$out")/"* ]] || { echo 'Store the key outside the deliverable folder' >&2; exit 2; }
umask 077; mkdir -p "$(dirname "$out")" "$(dirname "$key")"
if [[ ! -f "$key" ]]; then
 "$JAVA_HOME/bin/keytool" -genkeypair -keystore "$key" -storepass android -keypass android -alias linzpreview10 -dname 'CN=Underground Scooter Racing Linz Preview 10, O=Local Test, C=AT' -keyalg RSA -keysize 2048 -validity 10000 -storetype PKCS12
fi
work=$(mktemp -d); trap 'rm -rf -- "$work"' EXIT
p="$work/Preview10"
python3 "$here/repack.py" "$base" "$www" "$p-unsigned.apk" "$p-audit.json"
"$bt/zipalign" -P 16 -f 4 "$p-unsigned.apk" "$p-aligned.apk"
"$bt/apksigner" sign --ks "$key" --ks-key-alias linzpreview10 --ks-pass pass:android --key-pass pass:android --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --v4-signing-enabled false --out "$p.apk" "$p-aligned.apk"
"$bt/apksigner" verify --verbose --print-certs "$p.apk" > "$p-signature.txt"
"$bt/zipalign" -c -P 16 4 "$p.apk"
"$bt/aapt" dump badging "$p.apk" > "$p-badging.txt"
"$bt/aapt" dump xmltree "$p.apk" AndroidManifest.xml > "$p-manifest.txt"
"$bt/aapt" dump resources "$p.apk" > "$p-resources.txt"
python3 "$here/verify.py" "$p.apk" "$p-audit.json" "$p"
# Copy verified signed binary and text-only evidence; never the signer/private key.
cp -- "$p.apk" "$out"
for suffix in audit.json signature.txt badging.txt manifest.txt; do cp -- "$p-$suffix" "${out%.apk}-$suffix"; done
