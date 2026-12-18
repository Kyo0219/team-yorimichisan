import { BookOpen, Coffee, Film, Landmark, Leaf, Trees, University, TrainFront, Flower2, Building2, Music, Camera, Sailboat, TowerControl, type LucideIcon } from 'lucide-react'
import { stationName } from '../lib/route'

// スタンプは手帳の駅 ID から描画。色や絵柄を変えても訪問記録は変わりません。
const motifs: Record<string, LucideIcon> = {
  JY01: Landmark, JY05: Trees, JY13: Music, JY17: Building2, JY20: Camera,
  JY25: TrainFront, JK12: Sailboat, Z14: TowerControl,
  T03: Film, T04: University, T05: BookOpen, T06: Coffee, T07: Landmark, T08: Trees, T09: Leaf,
}

const pictures = [Flower2, TrainFront, BookOpen, Coffee, Leaf, Trees, Landmark, Camera]

export function Stamp({ stationId, code, animated = false }: { stationId: string; code?: string; animated?: boolean }) {
  const name = stationName(stationId)
  const seed = Number(stationId.slice(-2))
  const Icon = motifs[stationId] ?? pictures[seed % pictures.length] ?? Leaf
  return (
    <div className={`stamp stamp-tone-${seed % 4} stamp-${stationId} ${animated ? 'stamping' : ''}`} aria-hidden="true">
      <span>✦　{code || (stationId.startsWith('s') ? 'TRIP' : stationId)}　✦</span>
      <Icon />
      <strong className={name.length > 10 ? 'long-name' : ''}>{name}</strong>
      <span className="stamp-stars">● ─ ✧ ─ ●</span>
    </div>
  )
}
