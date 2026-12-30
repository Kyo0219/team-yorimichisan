import test from 'node:test'
import assert from 'node:assert/strict'
import { spots, photoFor } from '../src/data'
import { isUnconfirmedInfo, matchesQuickFilters, sortSpots, spotShareText, weatherFor } from '../src/lib/display'
import { addRecent, parseBook } from '../src/lib/notebook'

test('未確認だけの営業案内・学割は詳細で隠せる', () => {
  for (const value of [null, undefined, '', '  ', '未確認です', '特典情報は未確認です。', '記載はありません', '不明']) {
    assert.equal(isUnconfirmedInfo(value), true, String(value))
  }
  for (const value of ['10:00〜19:00。年末年始は要確認。', '学生証の提示で200円', '常時開園。工事中は案内に沿って迂回を。']) {
    assert.equal(isUnconfirmedInfo(value), false, value)
  }
})

test('天気表示はデータ指定を優先し、未指定は雨の日タグと屋外らしさで仮判定する', () => {
  const library = spots.find(s => s.id === 'chiyoda-library')!
  assert.equal(library.weather, 'rain-ok')
  assert.equal(weatherFor(library), 'rain-ok')
  assert.equal(weatherFor({ ...library, weather: 'sunny' }), 'sunny')

  const park = spots.find(s => s.id === 'kitanomaru')!
  assert.equal(weatherFor({ ...park, weather: undefined, tags: park.tags.filter(t => t !== '雨の日') }), 'sunny')

  const cafe = spots.find(s => s.genre === 'カフェ')!
  assert.equal(weatherFor({ ...cafe, weather: undefined }), 'rain-ok')
})

test('新規スポットは既存の駅周辺写真で表示でき、写真クレジットの対応を壊さない', () => {
  const library = spots.find(s => s.id === 'chiyoda-library')!
  const photo = photoFor(library)
  assert.ok(photo)
  assert.equal(photo.stationId, library.stationId)
  assert.ok(!photo.spotId || photo.spotId === library.id)
  assert.ok(photo.author && photo.license && photo.sourceUrl.startsWith('https://'))
})

test('並び替えは徒歩・時間・料金の小さい順で、未確認の地図候補は後ろに置く', () => {
  const reviewed = spots.filter(s => s.walkMinutes !== null).slice(0, 20)
  const byWalk = sortSpots(reviewed, 'walk')
  assert.ok(byWalk.every((s, i) => i === 0 || (byWalk[i - 1].walkMinutes ?? 0) <= (s.walkMinutes ?? 0)))
  const byPrice = sortSpots(reviewed, 'price')
  const prices = byPrice.map(s => s.priceYen).filter((v): v is number => v !== null)
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b))
  assert.equal(sortSpots(reviewed, 'recommended'), reviewed)
})

test('クイック絞り込みは複数条件をすべて満たすスポットだけを残す', () => {
  const library = spots.find(s => s.id === 'chiyoda-library')!
  assert.equal(matchesQuickFilters(library, ['rain-ok', 'budget'], '2027-01-16'), true)
  assert.equal(matchesQuickFilters(library, ['short'], '2027-01-16'), false)
  const park = spots.find(s => s.id === 'kitanomaru')!
  assert.equal(matchesQuickFilters({ ...park, weather: undefined, tags: [] }, ['rain-ok'], '2027-01-16'), false)
})

test('最近見たスポットは新しい順に重複なく最大8件で、旧保存データも読める', () => {
  assert.deepEqual(addRecent(['a', 'b'], 'b'), ['b', 'a'])
  assert.equal(addRecent(['1','2','3','4','5','6','7','8'], '9').length, 8)
  assert.deepEqual(parseBook(JSON.stringify({ route: null, favorites: [], visits: [], recent: ['a', 'a', 2] })).recent, ['a'])
  assert.equal(parseBook(JSON.stringify({ route: null, favorites: [], visits: [] })).recent, undefined)
})

test('共有文には駅・徒歩・時間・料金・天気を含める', () => {
  const library = spots.find(s => s.id === 'chiyoda-library')!
  const text = spotShareText(library, '九段下駅')
  assert.match(text, /千代田区立千代田図書館（九段下駅・学び）/)
  assert.match(text, /徒歩約5分／合計約40分／無料／雨OK/)
})
