import { useState } from 'react'
import { Bookmark, BookOpen, Clock3, CloudRain, Coffee, Footprints, Landmark, MapPin, MapPinned, Palette, Sun, Trees, Wallet } from 'lucide-react'
import { photoFor, photoPath } from '../data'
import { closed } from '../lib/calendar'
import { stationLabel, stationName } from '../lib/route'
import { prefectures, stationMap } from '../data/rail'
import { priceText, totalMinutes } from '../lib/roulette'
import { weatherFor, weatherLabel } from '../lib/display'
import type { Spot } from '../types'
import { useTrip } from '../useTrip'

export function SaveButton({ spot, label = false }: { spot: Spot; label?: boolean }) {
  const { book, toggleFavorite } = useTrip()
  const saved = book.favorites.includes(spot.id)
  return (
    <button className={`${label ? 'button save-button' : 'icon-button bookmark'} ${saved ? 'saved' : ''}`}
      aria-pressed={saved} aria-label={`${label && saved ? '保存済み　' : ''}${spot.name}を行きたい${saved ? 'から外す' : 'に保存'}`}
      onClick={() => toggleFavorite(spot.id)}>
      <Bookmark fill={saved ? 'currentColor' : 'none'} />
      {label && (saved ? '保存済み' : '行きたい')}
    </button>
  )
}

// 1枚の挿絵シートを左上から行ごとに 0〜8 で指定。実際の商品の写真ではありません。
const illustrations: Record<string, number> = {
  'ok-takadanobaba': 0, 'hanamaru-takadanobaba': 1, 'onigiri-kawashima': 2, 'suzuno-omusubi': 2,
  'kagurazaka-isuzu': 3, dixans: 4, rose: 5, 'dari-k': 6, 'kamome-books': 7, 'akomeya-kagurazaka': 8,
  'tokyo-honnoriya': 2, 'ueno-sakura-tullys': 4, 'shimbashi-ginza-doutor': 4, 'shinjuku-chococro': 6,
  'ikebukuro-fujisoba': 1, 'nakano-hanamaru': 1, 'kichijoji-ozasa': 3, 'muza-excelsior': 4,
  'omori-kiraku': 1, 'jujo-musashiya': 3, 'yokohama-harbour-sogo': 3, 'hachinoya-jiyugaoka': 3,
  'shibuya-omusubi': 2, 'ikebukuro-junkudo': 7, 'shinokubo-seoulichiba': 0, 'nakameguro-tokyu-store': 0,
  'shinjuku-oiwake-dango': 3, 'toritsudai-saint-germain': 4, 'ebisu-coffee': 4, 'akihabara-manneken': 6,
  'harakado-cover': 7, 'toshima-central-library': 7, 'akasaka-hidakaya': 1, 'azabu-mamegen': 3,
}

export function SpotPhoto({ spot, caption = false }: { spot: Spot; caption?: boolean }) {
  const [failed, setFailed] = useState(false)
  const photo = photoFor(spot)
  if (spot.walkMinutes === null && !photo) {
    const station = stationMap.get(spot.stationId)!
    const icons = { '散歩': Trees, 'カフェ': Coffee, 'グルメ': Coffee, '買い物': BookOpen, 'アート': Palette, '学び': Landmark }
    const Icon = spot.kind === 'station' ? MapPinned : icons[spot.genre]
    return (
      <span className={`spot-photo station-print station-tone-${station.prefecture % 4}`} aria-hidden="true">
        <span className="print-station map-print">
          <Icon />
          <b>{station.name}</b>
          <small>{prefectures[station.prefecture]} ・ {spot.kind === 'station' ? '駅周辺' : spot.genre}</small>
        </span>
      </span>
    )
  }
  const generic = photo?.spotId !== spot.id
  const illustration = illustrations[spot.id]
  // 店や食品の写真がないとき、一覧では挿絵で区別し、提案・詳細では街の参考写真を見せる。
  if (generic && typeof illustration === 'number' && (!caption || !photo)) {
    const position = `${(illustration % 3) * 50}% ${Math.floor(illustration / 3) * 50}%`
    return (
      <span className="spot-photo illustrated">
        <span className="sketch" style={{ backgroundPosition: position }} aria-hidden="true" />
        <span className="caption">イメージ</span>
      </span>
    )
  }
  if (!photo || failed) {
    // 外部URL写真が読めないときも、壊れた画像アイコンではなく駅のしおりで表示する。
    return (
      <span className="spot-photo station-print" aria-hidden="true">
        <span className="print-station"><MapPin />{stationName(spot.stationId)}<small>駅のしおり</small></span>
      </span>
    )
  }
  return (
    <span className="spot-photo">
      <img src={photoPath(photo)} alt={photo.title} loading="lazy" decoding="async" width="960" height="640" onError={() => setFailed(true)} />
      {(caption || generic) &&
        <span className="caption">{generic ? (photo.file?.startsWith('view-') ? '駅の風景' : '駅周辺の風景') : photo.title}</span>}
    </span>
  )
}

function WeatherFact({ spot }: { spot: Spot }) {
  const weather = weatherFor(spot)
  const Icon = weather === 'rain-ok' ? CloudRain : Sun
  return <span className={`weather-fact ${weather}`} title={weather === 'rain-ok' ? '屋内中心で、雨の日でも行きやすい目安です' : '屋外中心で、晴れた日がおすすめの目安です'}>
    <Icon aria-hidden="true" />{weatherLabel[weather]}
  </span>
}

export function SpotFacts({ spot, walk = false }: { spot: Spot; walk?: boolean }) {
  if (spot.walkMinutes === null) {
    return (
      <span className="facts map-facts">
        <span><MapPinned />{spot.kind === 'place' ? '地図の候補' : '駅周辺マップ'}</span>
        {spot.distance && <span>直線 約{spot.distance}m</span>}
        <WeatherFact spot={spot} />
        {walk && <span>料金・時間は未確認</span>}
      </span>
    )
  }
  return (
    <span className="facts">
      {walk && <span><Footprints />{spot.walkMinutes ? `徒歩${spot.walkMinutes}分` : '駅直結'}</span>}
      <span><Clock3 />約{totalMinutes(spot)}分</span>
      <span><Wallet />{priceText(spot.priceYen)}</span>
      <WeatherFact spot={spot} />
    </span>
  )
}

export function SpotCard({ spot }: { spot: Spot }) {
  const { show, date, section } = useTrip()
  return (
    <article className="spot-card">
      <button className="open-spot" onClick={() => show(spot)}>
        <SpotPhoto spot={spot} />
        <span className="card-info">
          <span className="location">
            <MapPin />{stationLabel(spot.stationId)}
            <span className="sep" />{spot.genre}
            {closed(spot, date) ? <span className="day-off">本日休み</span> :
              !section.some(s => s.id === spot.stationId) ? <span className="day-off">区間外</span> :
              spot.discount && <span className="student">学割あり</span>}
          </span>
          <strong className="spot-name">{spot.name}</strong>
          <SpotFacts spot={spot} walk />
          <span className="sr-only">詳細を見る</span>
        </span>
      </button>
      <SaveButton spot={spot} />
    </article>
  )
}

export function Cards({ list }: { list: Spot[] }) {
  return <div className="cards">{list.map(s => <SpotCard key={s.id} spot={s} />)}</div>
}
