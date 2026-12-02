import { Filesystem, Directory } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import { isNativeApp } from '@/lib/platform'

// One way to hand a generated file (backup, PDF, attachment) to the person.
//
// - Browser: a normal download.
// - iOS app: WKWebView ignores <a download>, so the file is written to the
//   app's cache folder and the share sheet opens (Save to Files, AirDrop,
//   Mail, Print…).
//
// Resolves true when the file was handed over, false if the person cancelled
// the share sheet — callers that record "last backup" must check this.

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

function safeFileName(name: string): string {
  return name.replace(/[^\w.\- ]+/g, '-').replace(/-+/g, '-') || 'file'
}

export async function saveFile(blob: Blob, fileName: string): Promise<boolean> {
  if (!isNativeApp()) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
    return true
  }

  const path = safeFileName(fileName)
  const { uri } = await Filesystem.writeFile({
    path,
    data: await blobToBase64(blob),
    directory: Directory.Cache,
  })
  try {
    await Share.share({ title: fileName, files: [uri] })
    return true
  } catch (err) {
    // The share sheet rejects when the person closes it without choosing.
    if (/cancel/i.test(String((err as Error)?.message ?? err))) return false
    throw err
  } finally {
    // Don't leave copies (backups can be unencrypted) in the cache; wait briefly
    // so a slow destination such as AirDrop has finished reading it.
    setTimeout(() => { Filesystem.deleteFile({ path, directory: Directory.Cache }).catch(() => {}) }, 30_000)
  }
}
