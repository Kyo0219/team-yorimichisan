import test from 'node:test'
import assert from 'node:assert/strict'
import { spots, photoFor } from '../src/data'
import { isUnconfirmedInfo, weatherFor } from '../src/lib/display'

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
