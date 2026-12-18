import test from 'node:test'
import assert from 'node:assert/strict'
import { selectable } from '../src/data/rail'
import { exactStation, searchStations } from '../src/lib/railSearch'
import { legStations, lineOf, routeKey, routeStations, sample, stationName } from '../src/lib/route'
import { canTransfer, maxTransfers, transferLink, transfers, walkTo } from '../src/lib/transfers'
import { linesAt, needsTicket, searchJourneys } from '../src/lib/journeys'
import { parseBook } from '../src/lib/notebook'
import { forSection } from '../src/lib/guide'
import { candidates, searchPlaces } from '../src/lib/roulette'
import type { Route } from '../src/types'

const id = (name: string) => exactStation(name)!.id
const query = { from: id('立川'), to: id('町田') }

test('乗車駅検索は読み、末尾の駅、駅番号を扱い、同名駅や部分一致から勝手に決めない', () => {
  for (const word of ['高田馬場', '高田馬場駅', 'たかだのばば', 'タカダノババ', 'ＪＹ１５']) {
    assert.equal(id(word), 'T03')
  }
  for (const word of ['', '→', '大宮', '中野駅', 'T03', 'たかだのば', '架空の駅XYZ']) {
    assert.equal(exactStation(word), undefined, word)
  }
  const nakano = searchStations('中野').filter(s => s.score === 0)
  assert.ok(nakano.length > 1)
  assert.equal(nakano[0].station.prefecture, 13)
  assert.equal(new Set(nakano.map(s => s.station.id)).size, nakano.length)
  assert.notEqual(id('さっぽろ'), id('札幌'))
})

test('複数の乗換候補を返し、どれを保存しても経路順・駅の数・乗換駅の一意性が保たれる', () => {
  const trips = searchJourneys(query)
  assert.ok(trips.length >= 2 && trips.length <= 8)
  assert.deepEqual(trips.slice(0, 2).map(t => stationName(t.legs[0].to)), ['八王子', '登戸'])
  assert.deepEqual(trips.slice(0, 2).map(t => t.section.length), [13, 22])
  assert.equal(new Set(trips.map(t => routeKey(t.route))).size, trips.length)
  for (const { legs, section, route } of trips) {
    assert.ok(legs.length > 1 && legs.length <= maxTransfers + 1)
    assert.equal(section[0].id, query.from)
    assert.equal(section.at(-1)!.id, query.to)
    assert.equal(section.length, new Set(section.map(s => s.id)).size)
    assert.ok(section.every(s => !s.restriction))
    assert.deepEqual(routeStations(parseBook(JSON.stringify({ route })).route!), section)
    assert.deepEqual(legs.map(l => legStations(l)[0].id), legs.map(l => l.from))
  }
})

test('経由駅を指定したら必ず通り、逆順の経路にも指定が効く', () => {
  const via = id('登戸')
  const trips = searchJourneys({ ...query, via })
  assert.ok(trips.length)
  for (const trip of trips) assert.ok(trip.section.some(s => s.id === via))
  const reverse = searchJourneys({ from: query.to, to: query.from, via })
  assert.deepEqual(reverse[0].section.map(s => s.id), trips[0].section.map(s => s.id).reverse())
  for (const invalid of [query.from, query.to, id('那覇空港'), 'unknown']) {
    assert.deepEqual(searchJourneys({ ...query, via: invalid }), [])
  }
})

test('経由駅での乗り換えを指定すると、通過するだけの直通経路が外れる', () => {
  const q = { from: id('新宿'), to: id('横浜'), via: id('渋谷') }
  assert.ok(searchJourneys(q).some(t => t.legs.length === 1))
  const trips = searchJourneys({ ...q, changeAtVia: true })
  assert.ok(trips.every(t => t.legs.some(leg => leg.to === q.via || leg.from === q.via)))
  assert.ok(trips.some(t => t.legs.map(l => l.lineId).join('/') === 'jr-yamanote/tokyu-toyoko'))
})

test('徒歩連絡は登録された双方向の接続に限定し、出典と路線の指定を持つ', () => {
  const seen = new Set<string>()
  for (const [a, b, url, note] of transfers) {
    const key = [a, b].sort().join('/')
    assert.ok(!seen.has(key) && a !== b, key)
    seen.add(key)
    assert.ok(selectable.has(a) && selectable.has(b) && note.length > 0, note)
    assert.ok(walkTo(a).includes(b) && walkTo(b).includes(a))
    assert.equal(transferLink(b, a)?.[2], url)
    assert.equal(new URL(url).protocol, 'https:')
    assert.ok(linesAt(a).some(x => linesAt(b).some(y => canTransfer(a, x.id, b, y.id) && canTransfer(b, y.id, a, x.id))), note)
  }
  assert.equal(canTransfer('JY01', 'jr-yamanote', 'T09', 'tokyo-tozai'), true)
  assert.equal(canTransfer('T09', 'tokyo-hanzomon', 'JY01', 'jr-chuo'), false)
  assert.equal(canTransfer('JY17', 'jr-yamanote', 's9930102', 'jp-99301'), false)
  assert.equal(canTransfer('T03', 'jr-yamanote', 'T09', 'tokyo-tozai'), false)
  assert.equal(canTransfer('T03', 'jr-yamanote', 'T03', 'tokyo-tozai'), true)
})

test('小樽から大通は札幌・さっぽろの双方を順に記録し、逆方向も歩いてつながる', () => {
  const from = id('小樽'), to = id('大通')
  const outward = searchJourneys({ from, to })[0]
  assert.deepEqual(outward.section.slice(-3).map(s => s.name), ['札幌', 'さっぽろ', '大通'])
  assert.deepEqual(routeStations(outward.route), outward.section)
  const back = searchJourneys({ from: to, to: from })[0]
  assert.deepEqual(back.section.map(s => s.id), outward.section.map(s => s.id).reverse())
})

test('旧版の保存は読み込める。改変された区間は一部だけを復元せず、保存先は残す', () => {
  const restore = (route: unknown) => parseBook(JSON.stringify({ route, favorites: ['keep'] }))
  assert.deepEqual(restore(sample).route, sample)
  const route = searchJourneys(query)[0].route
  const [first, last] = route.legs!
  const invalid: unknown[] = [
    { legs: null }, { legs: [null, last] }, { legs: [first] }, { to: first.to }, { from: last.to },
    { sample: true }, { via: first.to }, { direction: 'outer' }, { lineId: 'missing' },
    { legs: [first, { ...last, from: id('八王子みなみ野') }] },
    { legs: [first, { ...last, lineId: 'missing' }] }, { legs: [first, last, first, last, first] },
  ]
  for (const overrides of invalid) {
    const book = restore({ ...route, ...overrides as Partial<Route> })
    assert.equal(book.route, null)
    assert.deepEqual(book.favorites, ['keep'])
  }
})

test('環状線の両方向を別経路とし、一方向線の逆走はしない', () => {
  const options = searchJourneys({ from: id('渋谷'), to: id('池袋') })
  const loop = options.filter(t => t.legs.length === 1 && t.route.lineId === 'jr-yamanote')
  assert.deepEqual(loop.map(t => [t.route.direction, t.section.length]), [['outer', 8], ['inner', 24]])
  assert.notEqual(routeKey(loop[0].route), routeKey(loop[1].route))
  const line = lineOf('jp-99345')!
  const [a, b, c, d] = line.stations
  const reverse = searchJourneys({ from: b.id, to: a.id })
  assert.deepEqual(reverse[0].section.map(st => st.id), [b.id, c.id, d.id, a.id])
})

test('同駅、運休・制限駅、未接続の区間は除外。新幹線と成田エクスプレスは任意', () => {
  for (const to of ['海芝浦', '那覇空港', '立川']) assert.deepEqual(searchJourneys({ ...query, to: id(to) }), [])
  const trip = { from: id('東京'), to: id('京都') }
  assert.ok(needsTicket(lineOf('jp-11328')!))
  assert.ok(searchJourneys(trip).every(t => t.legs.every(l => !needsTicket(lineOf(l.lineId)!))))
  const tickets = searchJourneys({ ...trip, premium: true })
  assert.equal(tickets[0].legs.length, 1)
  assert.match(lineOf(tickets[0].route.lineId)!.name, /東海道新幹線/)
  assert.deepEqual(tickets[0].section, routeStations(tickets[0].route))
})

test('相談の候補は絞り込んだ範囲で安定した順に並び、未訪問の駅を優先できる', () => {
  const date = '2027-01-16'
  const all = forSection(routeStations(sample), date)
  const options = candidates(all, { budget: 500, minutes: 40, tags: ['ひとり', '静か'] }, date)
  const first = options[0].stationId
  const visited = new Set([first])
  const ordered = searchPlaces(options, visited, true)
  assert.ok(options.length > 1)
  assert.notEqual(ordered[0].stationId, first)
  assert.deepEqual(ordered, searchPlaces(options, visited, true))
  assert.deepEqual(searchPlaces(options, visited, false), options)
  assert.deepEqual(new Set(ordered), new Set(options))
  assert.equal(options[0].stationId, first)
})
