import { useState } from 'react'
import { ArrowRight, CalendarDays, Clock3, ExternalLink, Footprints, GraduationCap, MapPin, MapPinned, Share2, Stamp as StampIcon, Undo2, Wallet } from 'lucide-react'
import { closed } from '../lib/calendar'
import { stationLabel, stationName } from '../lib/route'
import { nearQuery } from '../lib/guide'
import { priceText, totalMinutes } from '../lib/roulette'
import { isUnconfirmedInfo, spotShareText } from '../lib/display'
import type { MapSpot, ReviewedSpot, Spot } from '../types'
import { useTrip } from '../useTrip'
import { Dialog, External } from './Dialog'
import { photoFor } from '../data'
import { SaveButton, SpotPhoto } from './SpotCard'
import { Stamp } from './Stamp'

const sourceTitles: Record<string, string> = {
  'https://www.campusmembers.jp/members.html': '対象の大学を調べる',
  'https://www.campusmembers.jp/exhibition.html': '対象の展示と料金',
  'https://www.campusmembers.jp/faq.html': '学生証の提示方法',
  'https://www.momat.go.jp/events/20260929': '所蔵作品展の案内',
}

function mapLink(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

function MapInfo({ spot }: { spot: MapSpot }) {
  return (
    <>
      <dl className="detail-list">
        <div><dt><MapPin />{spot.distance ? '地図の候補' : '周辺マップ'}</dt>
          <dd>{spot.distance ? `駅から直線で約${spot.distance}m` : stationLabel(spot.stationId) + 'を地図で表示'}
            <span>出口や歩く道によって実際の距離は変わります。</span>
          </dd>
        </div>
        <div><dt><Clock3 />利用情報</dt>
          <dd>料金・所要時間・営業日時・学割は未確認です。<span>予算や時間を指定した検索には含みません。</span></dd>
        </div>
      </dl>
      <div className="detail-links map-links">
        <External href={mapLink(spot.mapQuery!)}><MapPinned />地図を見る</External>
        {spot.kind === 'place' && <External href={mapLink(nearQuery(spot.stationId, spot.name))}>施設名で検索<ExternalLink /></External>}
      </div>
      <div className="nearby-links">
        <span>駅の近くで探す</span>
        {['公園', 'カフェ', '書店'].map(term =>
          <External key={term} href={mapLink(nearQuery(spot.stationId, term))}>{term}<ExternalLink size={13} /></External>
        )}
      </div>
      <p className="fine">
        <External href={spot.sourceUrl}>{spot.kind === 'place' ? 'Overture Maps' : '駅データの出典'}</External>
        から作成（{spot.checkedAt}）。施設の位置や名前に誤りがある場合があります。出発前に場所と営業状況をご確認ください。
      </p>
    </>
  )
}

function ReviewedInfo({ spot, date }: { spot: ReviewedSpot; date: string }) {
  const name = stationName(spot.stationId)
  const access = spot.exit.includes(`${name}駅`) ? spot.exit : `${name}駅 ${spot.exit}`
  const mapURL = mapLink(spot.mapQuery ?? `${spot.name} ${name}駅`)
  const showHours = !isUnconfirmedInfo(spot.hours) || !!spot.validUntil || closed(spot, date)
  const showDiscount = !isUnconfirmedInfo(spot.discount)
  return (
    <>
      <dl className="detail-list">
        <div><dt><Footprints />アクセス</dt><dd>{access}{spot.walkMinutes > 0 && `　徒歩約${spot.walkMinutes}分`}{spot.walkEstimate && <span>徒歩時間は編集時の推定です。</span>}</dd></div>
        <div><dt><Clock3 />所要時間</dt><dd>約{totalMinutes(spot)}分<span>徒歩往復 {spot.walkMinutes * 2}分 ＋ 滞在 {spot.stayMinutes}分</span></dd></div>
        <div><dt><Wallet />予算</dt><dd>{priceText(spot.priceYen)}<span>{spot.priceNote}</span></dd></div>
        {showHours && <div><dt><CalendarDays />営業案内</dt><dd>{!isUnconfirmedInfo(spot.hours) && spot.hours}
          {spot.validUntil && <span>掲載期間　{spot.validFrom} 〜 {spot.validUntil}</span>}
          {closed(spot, date) && <span className="error">本日は休業予定です。</span>}
        </dd></div>}
        {showDiscount && <div><dt><GraduationCap />学割</dt><dd>{spot.discount}</dd></div>}
      </dl>
      <div className="detail-links">
        <External href={mapURL}><MapPinned />地図を見る</External>
        <External href={spot.sourceUrl}>公式情報<ExternalLink /></External>
      </div>
      {!!spot.additionalUrls?.length && (
        <details className="sources">
          <summary>料金・アクセスなどの出典</summary>
          {spot.additionalUrls.map((url, i) =>
            <External key={url} href={url}>{i + 1}. {sourceTitles[url] ?? new URL(url).hostname}<ExternalLink size={14} /></External>)}
        </details>
      )}
      <p className="fine">{spot.checkedAt} 確認。徒歩は記載した出口からの目安です。駅構内の移動と交通費は含みません。料金や臨時休業はお出かけ前に公式情報をご確認ください。</p>
    </>
  )
}

export function SpotDetail({ spot }: { spot: Spot }) {
  const { show, date, book, visit, unvisit, stats, navigate, section } = useTrip()
  const [stamped, setStamped] = useState(false)
  const [shareMessage, setShareMessage] = useState('')
  const [first, setFirst] = useState(false)
  const outside = !section.some(s => s.id === spot.stationId)
  const photo = photoFor(spot)
  const record = book.visits.find(v => v.spotId === spot.id)

  async function share() {
    const text = spotShareText(spot, stationLabel(spot.stationId))
    const url = location.href.split(/[?#]/)[0]
    try {
      if (navigator.share) await navigator.share({ title: spot.name, text, url })
      else {
        await navigator.clipboard.writeText(`${text}\n${url}`)
        setShareMessage('紹介文をコピーしました。')
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        setShareMessage('コピーできませんでした。地図や公式情報のリンクをご利用ください。')
      }
    }
  }

  function mark() {
    setFirst(!stats.visited.has(spot.stationId))
    visit(spot)
    setStamped(true)
  }

  if (stamped && record) {
    return (
      <Dialog key="success" title="訪問を記録しました" close={() => show(null)} className="success-dialog">
        <div className="dialog-body success" role="status">
          <Stamp stationId={spot.stationId} code={section.find(st => st.id === spot.stationId)?.code} animated />
          <h2>{first ? `${stationLabel(spot.stationId)}のスタンプを獲得！` : '訪問を記録しました'}</h2>
          <p>{spot.name}</p>
          <p className="sub">{!first && 'この駅のスタンプは獲得済みです。'}{outside ? '現在の区間外の記録として残ります。'
            : `この区間で ${stats.count} / ${section.length} 駅を訪問。探索率は ${stats.percent}% です。`}</p>
          <button className="button primary wide" onClick={() => navigate('record')}>きろくを見る<ArrowRight /></button>
          <button className="text-button" onClick={() => { unvisit(spot.id); setStamped(false) }}><Undo2 />今の記録を取り消す</button>
        </div>
      </Dialog>
    )
  }

  return (
    <Dialog key="detail" title={spot.name} close={() => show(null)} className="spot-dialog">
      <SpotPhoto spot={spot} caption />
      <div className="dialog-body">
        <div className="location"><MapPin />{stationLabel(spot.stationId)} <span className="sep" /> {spot.genre}
          {outside && <span className="day-off">設定区間外</span>}
          {closed(spot, date) && <span className="day-off">本日休み</span>}
        </div>
        <h2>{spot.name}</h2>
        <p className="action-copy">{spot.action}</p>
        {spot.walkMinutes === null ? <MapInfo spot={spot} /> : <ReviewedInfo spot={spot} date={date} />}
        <div className="share-row">
          <button className="text-button" onClick={share}><Share2 />このスポットを共有</button>
          <span role="status">{shareMessage}</span>
        </div>
        {photo && <details className="photo-source">
          <summary>写真と出典</summary>
          <p><External href={photo.sourceUrl}>{photo.title}</External> ／ {photo.author} ／ <External href={photo.licenseUrl}>{photo.license}</External></p>
          <p>{photo.note}</p>
        </details>}
      </div>
      <div className="detail-actions">
        <SaveButton spot={spot} label />
        {record
          ? <button className="button outline" onClick={() => unvisit(spot.id)}><Undo2 />記録を取り消す</button>
          : <button className="button primary" onClick={mark}><StampIcon />行ってきた！</button>}
      </div>
    </Dialog>
  )
}
