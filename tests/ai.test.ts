import test from 'node:test'
import assert from 'node:assert/strict'
import { interpret } from '../src/ai/interpret'
import { candidates } from '../src/lib/roulette'
import { spots } from '../src/data'

// 出力が与えられた場合の境界テスト。実モデルは npm run test:ai で別途動かす。
const sample = { with: 'solo', goal: 'quiet', yen: 500, minutes: 40 }

test('AIの出力は許可した条件だけを取り出し、既存のスポットの検索に使う', () => {
  const raw = JSON.stringify({ ...sample, name: '架空の施設', discount: '無料' })
  const result = interpret('ひとりで静かに。500円までで40分', raw)
  assert.deepEqual(result, { tags: ['ひとり', '静か'], budget: 500, minutes: 40 })
  const options = candidates(spots, result, '2027-01-16')
  assert.ok(options.length)
  assert.ok(options.every(s => s.name !== '架空の施設'))
})

test('AIが理由なく足した数値を使わず、入力の全角数字・桁区切り・時間を優先する', () => {
  const raw = '<think>\n\n</think>\n\n' + JSON.stringify(sample)
  assert.deepEqual(interpret('１，２００円で１時間半', raw),
    { tags: [], budget: 1200, minutes: 90 })
  assert.deepEqual(interpret('ひとりで読書', raw), { tags: ['ひとり', '静か'], budget: null, minutes: null })
  assert.equal(interpret('無料で散歩', raw).budget, 0)
  assert.equal(interpret('1時間15分まで', raw).minutes, 75)
})

test('モデルが無効なJSONや未知の分類を返したらエラーで止める', () => {
  assert.throws(() => interpret('希望なし', 'not JSON'))
  assert.throws(() => interpret('希望なし', JSON.stringify({ ...sample, goal: 'anything' })))
  assert.throws(() => interpret('希望なし', JSON.stringify({ ...sample, with: 'toString' })))
})
