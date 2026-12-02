import type { CapacitorConfig } from '@capacitor/cli'

// Native iOS wrapper. The web app in dist/ is bundled into the app and runs
// fully offline; data stays in the app's own WKWebView storage on the device.
//
// appId is permanent once uploaded to App Store Connect — change it before the
// first upload if you want a different one (also update codemagic.yaml).
const config: CapacitorConfig = {
  appId: 'com.cyberfugue.ifimgone',
  appName: "If I'm Gone",
  webDir: 'dist',
  ios: {
    // Keep content out from under the notch / home indicator.
    contentInset: 'always',
    backgroundColor: '#faf8f5',
  },
}

export default config
