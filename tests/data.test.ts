import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { spots, allPhotos as photos, photoFor, photoPath } from '../src/data'
import { lines, stations } from '../src/lib/route'
import { featuredStations } from '../src/data/rail'
import { genres, tags } from '../src/types'

function validDate(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && new Date(date).toISOString().slice(0, 10) === date
}

test('スポットID・駅・分類・料金・所要時間・出典を確認', () => {
  const ids = new Set<string>()
  for (const s of spots) {
    const check = (ok: unknown, field: string) => assert.ok(ok, `${s.id ?? s.name} の ${field} を確認してください`)
    check(/^[a-z0-9-]+$/.test(s.id) && !ids.has(s.id), 'id（半角英数とハイフン、重複不可）')
    ids.add(s.id)
    check(stations.some(st => st.id === s.stationId), 'stationId')
    for (const key of ['name','action','exit','priceNote','hours','sourceUrl'] as const) {
      check(typeof s[key] === 'string' && s[key].trim(), key)
    }
    check(genres.includes(s.genre), 'genre')
    check(s.tags.length && s.tags.every(t => tags.includes(t)) && new Set(s.tags).size === s.tags.length, 'tags')
    check(s.discount === null || (typeof s.discount === 'string' && s.discount.trim()), 'discount')
    if (s.weather !== undefined) check(s.weather === 'rain-ok' || s.weather === 'sunny', 'weather')
    check(s.priceYen === null || (Number.isInteger(s.priceYen) && s.priceYen >= 0), 'priceYen')
    check(Number.isInteger(s.walkMinutes) && s.walkMinutes >= 0, 'walkMinutes')
    if (s.walkEstimate !== undefined) check(typeof s.walkEstimate === 'boolean', 'walkEstimate')
    check(Number.isInteger(s.stayMinutes) && s.stayMinutes > 0, 'stayMinutes')
    for (const url of [s.sourceUrl, ...s.additionalUrls ?? []]) {
      check(new URL(url).protocol === 'https:', '公式情報のURL')
    }
    check(validDate(s.checkedAt), 'checkedAt')
    check(s.closedDays.every(d => Number.isInteger(d) && d >= 0 && d <= 6), 'closedDays')
    for (const rule of s.closedWeeks ?? []) {
      check(Number.isInteger(rule.day) && rule.day >= 0 && rule.day <= 6
        && rule.weeks.every(w => Number.isInteger(w) && w >= 1 && w <= 5), 'closedWeeks')
    }
    for (const date of [...s.openDates ?? [], ...s.closedDates ?? []]) check(validDate(date), '休業日の例外')
    for (const range of s.closedRanges ?? []) {
      check(validDate(range.from) && validDate(range.until) && range.from <= range.until, 'closedRanges')
    }
    if (s.validFrom || s.validUntil) {
      check(s.validFrom && s.validUntil && validDate(s.validFrom) && validDate(s.validUntil)
        && s.validFrom <= s.validUntil, 'validFrom / validUntil')
    }
  }
})

test('写真が存在し、出典・利用条件・駅IDの対応が揃っている', () => {
  assert.equal(featuredStations.length, 167)
  for (const station of featuredStations) assert.ok(spots.some(p => p.stationId === station.id), station.name)
  const covered = new Set(photos.map(p => p.stationId))
  const core = lines.filter(line => line.id.startsWith('jr-') || line.id.startsWith('tokyo-') || line.id === 'tokyu-toyoko')
  for (const line of core) {
    for (const station of line.stations) assert.ok(covered.has(station.id), line.name + ' ' + station.name)
  }
  assert.equal(new Set(photos.map(p => p.sourceUrl)).size, photos.length)
  const shared = photos.filter(p => !p.spotId).map(p => p.stationId)
  assert.equal(new Set(shared).size, shared.length)
  // ローカル写真は public/photos の webp と完全一致。外部URL写真はファイルを持たない。
  const local = photos.filter(p => p.file)
  assert.deepEqual(local.map(p => p.file).sort(), readdirSync('public/photos').filter(f => f.endsWith('.webp')).sort())
  assert.equal(new Set(photos.map(p => p.file ?? p.imageUrl)).size, photos.length)
  const assigned = photos.flatMap(p => p.spotId ? [p.spotId] : [])
  assert.equal(new Set(assigned).size, assigned.length)
  for (const spot of spots) {
    const photo = photoFor(spot)
    if (photo) assert.ok(photo.stationId === spot.stationId && (!photo.spotId || photo.spotId === spot.id), spot.id)
  }
  for (const p of photos) {
    const label = p.file ?? p.imageUrl ?? p.title
    assert.ok(stations.some(st => st.id === p.stationId), label)
    // file と imageUrl はどちらか一方だけ。URL写真は https の安定した画像URLに限る。
    assert.ok(!!p.file !== !!p.imageUrl, label)
    if (p.file) assert.ok(existsSync('public/photos/' + p.file), label)
    if (p.imageUrl) {
      const url = new URL(p.imageUrl)
      assert.equal(url.protocol, 'https:', label)
      assert.match(url.pathname, /\.(jpe?g|png|webp)$/i, label)
      assert.equal(photoPath(p), p.imageUrl)
    }
    if (p.spotId) assert.ok(spots.some(s => s.id === p.spotId && s.stationId === p.stationId), label)
    assert.ok(p.title && p.author && p.license && p.note, label)
    assert.equal(new URL(p.sourceUrl).protocol, 'https:')
    assert.equal(new URL(p.licenseUrl).protocol, 'https:')
  }
  // 全スポットに写真（専用または駅周辺）が表示できること。
  for (const spot of spots) assert.ok(photoFor(spot), spot.id + ' の写真がありません')
})

test('路線内の駅と駅番号が一意で、共通駅はどの路線でも同じIDを使う', () => {
  const names = new Map<string, string>()
  const originals = new Map<string, string>()
  assert.equal(new Set(lines.map(l => l.id)).size, lines.length)
  for (const line of lines) {
    assert.match(line.id, /^[a-z0-9-]+$/)
    assert.ok(line.name && line.operator && line.shortName && validDate(line.checkedAt), line.id)
    assert.match(line.color, /^#[0-9a-f]{6}$/i)
    assert.equal(new URL(line.sourceUrl).protocol, 'https:')
    assert.ok(line.stations.length >= 2, line.id)
    assert.equal(new Set(line.stations.map(st => st.id)).size, line.stations.length, line.id)
    const numbered = line.stations.map(st => st.code).filter(Boolean)
    assert.equal(new Set(numbered).size, numbered.length, line.id)
    for (const { id, code, name } of line.stations) {
      assert.ok(name.trim() && id.trim(), line.id)
      if (code) assert.match(code, /^[A-Za-z0-9-]{1,6}$/)
      if (names.has(id)) assert.equal(names.get(id), name, id)
      names.set(id, name)
      if (!id.startsWith('s')) {
        if (originals.has(name)) assert.equal(originals.get(name), id, name)
        originals.set(name, id)
      }
    }
  }
  assert.equal(stations.length, names.size)
})
