import { mkdir } from 'node:fs/promises'
import { isIP } from 'node:net'
import QRCode from 'qrcode'

// URL の文字列だけを使い、外部の QR サービスには送信しない。
function publicUrl(value) {
  const url = new URL(value)
  const host = url.hostname.toLowerCase().replace(/\.$/, '')
  if (url.protocol !== 'https:' || url.username || url.password
      || isIP(host) || host.startsWith('[') || !host.includes('.')
      || /(^|\.)(localhost|local|internal|invalid|test|example|example\.(com|net|org))$/.test(host)) {
    throw new Error('会場で使える公開 URL が必要です')
  }
  return url.href
}

let url
try {
  url = publicUrl(process.argv[2])
} catch {
  console.error('公開後の HTTPS の URL を指定してください。localhost、IP アドレス、認証情報付き URL は使えません。')
  process.exit(1)
}

await mkdir('qr', { recursive: true })
const options = { errorCorrectionLevel: 'M', margin: 4, width: 1024 }
await QRCode.toFile('qr/app.png', url, options)
await QRCode.toFile('qr/app.svg', url, options)
console.log(`qr/app.png と qr/app.svg を作成しました。\n${url}\n配布前にスマホのモバイル回線で読み取ってください。`)
