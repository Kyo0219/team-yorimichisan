import type { Spot } from '../types'

// ISO 日付のまま比較。ブラウザのタイムゾーンにかかわらず日本時間で日付を切り替える。
export function japanDate(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(now)
}

export function published(spot: Spot, date: string) {
  return (!spot.validFrom || spot.validFrom <= date) && (!spot.validUntil || date <= spot.validUntil)
}

// 確認できた定休日・臨時休業だけを判定する。営業時間内かどうかは判定しない。
export function closed(spot: Spot, date: string): boolean {
  if (spot.closedDates?.includes(date)) return true
  if (spot.closedRanges?.some(range => range.from <= date && date <= range.until)) return true
  if (spot.openDates?.includes(date)) return false
  const day = new Date(date + 'T00:00:00Z')
  const weekday = day.getUTCDay()
  const week = Math.ceil(day.getUTCDate() / 7)
  return spot.closedDays.includes(weekday)
    || !!spot.closedWeeks?.some(rule => rule.day === weekday && rule.weeks.includes(week))
}
