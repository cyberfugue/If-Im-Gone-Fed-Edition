# iOS app and Codemagic

If I'm Gone ships as a native iPhone/iPad app using [Capacitor](https://capacitorjs.com).
The same web app (`dist/`) is bundled inside the app, so it opens instantly,
works with no connection, and keeps its data in the app's own storage on the device.

Builds are made in the cloud by [Codemagic](https://codemagic.io) — no Mac needed —
and uploaded to TestFlight.

## How it fits together

| Piece | Where |
|---|---|
| Capacitor config (bundle ID, app name) | `capacitor.config.ts` |
| Xcode project (Swift Package Manager, no CocoaPods) | `ios/App/App.xcodeproj` |
| Permissions text, device settings | `ios/App/App/Info.plist` |
| App icon + launch screen sources | `assets/` → generated into `ios/App/App/Assets.xcassets` |
| CI workflows | `codemagic.yaml` |

Differences from the web version:

- **Saving files**: iOS apps can't "download". Backups, PDFs and attachments open the
  **share sheet** instead (Save to Files, AirDrop, Mail, Print). All of this goes
  through `saveFile()` in `src/lib/files.ts`.
- **Updates** come from TestFlight / the App Store, so the web "new version available"
  banner and service worker are switched off in the app.
- **Storage**: data lives in the app's container and is only removed if the app is
  deleted. Backups are still important in case the phone is lost.

## One-time setup

You need an [Apple Developer Program](https://developer.apple.com/programs/) membership.

1. **Check the bundle ID.** It's `com.cyberfugue.ifimgone` in `capacitor.config.ts` and
   `codemagic.yaml`. It can't be changed after the first upload, so change both now if
   you want a different one.
2. **Register the bundle ID** at developer.apple.com → Certificates, IDs & Profiles →
   Identifiers → "+" → App IDs → App.
3. **Create the app** in [App Store Connect](https://appstoreconnect.apple.com) → My Apps
   → "+" → New App, using that bundle ID. Copy its numeric **Apple ID** (App Information
   page) into `APP_STORE_APPLE_ID` in `codemagic.yaml`.
4. **Create an App Store Connect API key**: App Store Connect → Users and Access →
   Integrations → App Store Connect API → "+" with the **App Manager** role. Download the
   `.p8` file (only offered once) and note the Issuer ID and Key ID.
5. **Add the key to Codemagic**: Team settings → Team integrations → Developer Portal →
   Manage keys → Add key. Name it exactly `Gone App Store Connect key` (or change
   `integrations.app_store_connect` in `codemagic.yaml` to match).
6. **Signing**: Team settings → Code signing identities → iOS certificates → generate an
   **Apple Distribution** certificate (Codemagic can create it with the key above). The
   App Store provisioning profile is fetched automatically during the build.
7. **Add the repository** to Codemagic and pick "codemagic.yaml" as the configuration.

## Making a build

Codemagic → the Gone app → Start new build → workflow **iOS → TestFlight**.
About 10–15 minutes later the build appears in TestFlight.

To install on a phone: add the person in App Store Connect → Users and Access (internal
testers need no review), then add them to the build under TestFlight. They install
Apple's **TestFlight** app and accept the invitation. TestFlight builds expire after
90 days, so make a fresh build at least every few months.

## Before submitting to the public App Store

TestFlight is enough for family use. If you do submit publicly:

- **Privacy policy URL** — required even though the app collects nothing. In App Privacy,
  answer **Data Not Collected**.
- **Export compliance** — Apple asks whether the app uses encryption. It does (passcode and
  backups use the device's built-in Web Crypto AES/PBKDF2). Answer the questions in App
  Store Connect; once you know the answer, add `ITSAppUsesNonExemptEncryption` to
  `Info.plist` so you aren't asked on every upload.
- **App Review** may question apps that are mainly a web view (guideline 4.2). It helps
  that this app works fully offline and uses native sharing; describe that in the review notes.
- **Screenshots** for 6.9" iPhone and 13" iPad are required.

## Working on it locally (needs a Mac)

```bash
npm ci
npm run ios:sync      # build the web app and copy it into ios/
npm run ios:open      # open in Xcode, then Run on a simulator or device
```

After changing anything in `src/`, run `npm run ios:sync` again before building in Xcode.
To change the icon or launch screen, replace the images in `assets/` and run
`npx @capacitor/assets generate --ios`.
