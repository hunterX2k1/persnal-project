# Release signing & updates

This app is built as a **signed release APK** so it can be installed *and
updated in place* on a real device. This note explains how that works, how to
cut an update, and how to swap the demo key for a private one.

## Why signing matters for updates

Android treats an installed app as the same app across versions only when all
three of these match / advance:

| Property        | Rule for an in-place update                          |
|-----------------|------------------------------------------------------|
| `applicationId` | must be identical (`com.thesis.memexplorer`)         |
| signing key     | must be the **same** key as the installed APK        |
| `versionCode`   | must be **strictly higher** than the installed build |

If the signing key differs, the device rejects the update with
`INSTALL_FAILED_UPDATE_INCOMPATIBLE` and you'd have to uninstall first (losing
app data). A **debug** APK is signed with a throwaway debug key, so it can
never be the start of an update chain — that is why this project uses a real
release key.

Both the v1 (JAR) and v2/v3 (APK Signature Scheme) signatures are applied, so
the APK verifies across every supported API level (24+).

## The demo key (committed, zero-setup)

- Keystore: `android/keystore/thesis-release.jks` (PKCS12, RSA-2048, valid to 2054)
- Alias: `thesis`  ·  store & key password: `thesisdemo`
- Config: `android/keystore.properties`
- Certificate SHA-256 fingerprint:
  `8E:09:4F:FB:B1:21:B9:96:59:5C:0E:7E:57:24:89:93:0A:B7:F5:5D:55:56:19:B1:55:A8:48:37:9D:9D:0A:63`

Because the key and its password are in the repo, this is a **demo key only**.
Anyone with repo access can sign an APK your device will accept as an update.
That is fine for a self-owned lab/thesis build. **Never** use it for anything
published (Play Store, shared testers).

## Build the first APK (versionCode 1)

In CI: push to the branch, or run the **Build Android APK (signed release)**
workflow. Download the `memexplorer-apk` artifact → `memexplorer-v0.1.0-1.apk`.

Locally (needs the Android SDK):

```bash
cd android
./gradlew assembleRelease
# -> app/build/outputs/apk/release/app-release.apk
```

Install it: `adb install app-release.apk` (or copy to the phone and tap it).

## Cut an update APK (versionCode 2, 3, ...)

The signing key stays the same; only the version advances.

- **In CI:** run the workflow with inputs, e.g. `versionCode=2`,
  `versionName=0.2.0`. You get `memexplorer-v0.2.0-2.apk`.
- **Locally:**
  ```bash
  ./gradlew assembleRelease -PversionCode=2 -PversionName=0.2.0
  ```
- Or edit the defaults in `app/build.gradle` (`versionCode` / `versionName`).

Install the update over the existing app — no uninstall, app data is kept:

```bash
adb install -r memexplorer-v0.2.0-2.apk     # -r = reinstall/update
```

## Verify an APK's signature

```bash
apksigner verify --print-certs --verbose memexplorer-v0.2.0-2.apk
```

The printed certificate SHA-256 must match the fingerprint above (or your own
key's fingerprint). Two APKs with the same fingerprint form a valid update
chain.

## Switch to a private key (for anything you share)

1. Generate your own key (keep this file off the repo):
   ```bash
   keytool -genkeypair -v -keystore my-release.jks -storetype PKCS12 \
     -alias mykey -keyalg RSA -keysize 2048 -validity 10000
   ```
2. **Preferred — CI secrets (nothing private in git).** Add repository secrets:
   - `KEYSTORE_BASE64` = `base64 -w0 my-release.jks`
   - `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`

   The workflow already prefers these over the demo key when present.
3. **Or local only.** Put `my-release.jks` under `android/keystore/` (it is
   git-ignored) and point `keystore.properties` at it. The build reads env vars
   first, then `keystore.properties`.

> Keep whichever key signs a given install forever — you can only update an app
> with the key that first signed it. Lose the key and the only path is
> uninstall + fresh install.
