import { Capacitor } from '@capacitor/core'

/** True inside the native iOS app (Capacitor), false in a browser or Home Screen web app. */
export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform()
}
