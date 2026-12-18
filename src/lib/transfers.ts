import { lineMap } from '../data/rail'
import links from '../data/rail/transfers.json' with { type: 'json' }

// 徒歩で乗り換えられる別IDの駅は事業者が案内する組だけ。近さや名前による自動接続はしない。
type Transfer = [string, string, string, string]
export const transfers = links as Transfer[]
const linked = new Map<string, string[]>()
for (const [a, b] of transfers) {
  for (const [from, to] of [[a, b], [b, a]]) {
    if (!linked.has(from)) linked.set(from, [])
    linked.get(from)!.push(to)
  }
}

export function walkTo(id: string) {
  return linked.get(id) ?? []
}

export function transferLink(from: string, to: string) {
  return transfers.find(([a, b]) => (a === from && b === to) || (b === from && a === to))
}

// 一つの駅IDに複数の事業者・改札がある場合は、出典が案内する接続だけを使う。
const otemachi = new Set(['tokyo-tozai', 'through-tozai-sobu', 'through-tozai-toyo', 'jp-99303', 'through-mita-meguro'])

export function canTransfer(arrival: string, incoming: string, departure: string, outgoing: string) {
  if (incoming === outgoing) return false
  if (arrival === departure) return true
  if (!walkTo(arrival).includes(departure)) return false
  if (arrival === 'JY17' && departure === 's9930102') return incoming === 'tokyo-marunouchi' && outgoing === 'jp-99301'
  if (arrival === 's9930102' && departure === 'JY17') return outgoing === 'tokyo-marunouchi' && incoming === 'jp-99301'
  if (arrival === 'JY01' && departure === 'T09') return !!lineMap.get(incoming)?.operator.startsWith('JR') && otemachi.has(outgoing)
  if (arrival === 'T09' && departure === 'JY01') return !!lineMap.get(outgoing)?.operator.startsWith('JR') && otemachi.has(incoming)
  return true
}

export const maxTransfers = 3
