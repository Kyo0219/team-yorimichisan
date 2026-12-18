import test from 'node:test'
import assert from 'node:assert/strict'
import { spots } from '../src/data'
import { closed, japanDate, published } from '../src/lib/calendar'
import { lines, routeStations, sample, shorterDirection, yamanote } from '../src/lib/route'
import { featuredStations } from '../src/data/rail'
import { addVisit, parseBook, progress, STORAGE_KEY } from '../src/lib/notebook'
import { alongRoute, candidates, draw, matches, noFilters, priceText, relaxations, totalMinutes } from '../src/lib/roulette'
import type { Criteria } from '../src/types'

const stations = routeStations(sample)
const presentation = '2027-01-16'
const example: Criteria = { budget: 500, minutes: 40, tags: ['ひとり', '静か'] }
const spot = (id: string) => spots.find(s => s.id === id)!

test('乗降駅も含めて並べ、逆向きでは順序を反転する', () => {
  const route = { ...sample, from: 'T07', to: 'T04' }
  const section = routeStations(route)
  assert.deepEqual(section.map(s => s.id), ['T07', 'T06', 'T05', 'T04'])
  const available = alongRoute(spots, section, presentation)
  assert.deepEqual([...new Set(available.map(s => s.stationId))], section.map(s => s.id))
  assert.deepEqual(routeStations(sample).map(s => s.code), ['T03', 'T04', 'T05', 'T06', 'T07', 'T08', 'T09'])
})

test('未対応駅・同一駅・別路線では勝手に全区間へ広げない', () => {
  for (const invalid of [{ from: 'T99' }, { to: sample.from }, { lineId: 'other' }]) {
    assert.deepEqual(routeStations({ ...sample, ...invalid }), [])
  }
})

test('日本時間0時で会期が切り替わる。終了日は含む', () => {
  const event = spot('momat')
  assert.equal(published(event, '2026-09-28'), false)
  assert.equal(published(event, '2026-09-29'), true)
  assert.equal(published(event, japanDate(new Date('2027-01-11T14:59:59Z'))), true)
  assert.equal(published(event, japanDate(new Date('2027-01-11T15:00:00Z'))), false)
  assert.equal(candidates([event], noFilters, presentation).length, 0)
})

test('定休日・特別開館・臨時休業・期間休業・第n曜日の境界を処理する', () => {
  const momat = spot('momat')
  assert.ok(closed(momat, '2026-12-21'))
  assert.equal(closed(momat, '2027-01-11'), false)
  assert.ok(closed(momat, '2027-01-01'))
  assert.equal(closed(momat, '2027-01-02'), false)
  assert.ok(closed(spot('showakan'), '2027-01-12'))
  assert.ok(closed(spot('canal-cafe'), '2027-01-18'))
  assert.equal(closed(spot('canal-cafe'), '2027-01-25'), false)
})

test('予算は通常料金で判定。未確認と無料を区別する', () => {
  const unknown = { ...spots[0], priceYen: null }
  const free = { ...noFilters, budget: 0 }
  assert.equal(priceText(null), '料金要確認')
  assert.equal(priceText(0), '無料')
  assert.ok(matches(unknown, noFilters))
  assert.equal(matches(unknown, free), false)
  assert.ok(matches(spot('kitanomaru'), free))
  assert.equal(matches(spot('momat'), { ...noFilters, budget: 250 }), false)
})

test('駅からの往復と滞在の合計、タグの共通条件を使う', () => {
  const s = spot('showakan')
  assert.equal(totalMinutes(s), 37)
  assert.equal(matches(s, { ...example, minutes: 36 }), false)
  assert.ok(matches(s, { ...example, minutes: 37 }))
  assert.equal(matches(s, { ...example, tags: ['静か', '甘いもの'] }), false)
})

test('該当なしで勝手に条件を変えず、本当に候補の増える緩和案を返す', () => {
  const filter = { ...example, minutes: 1 }
  assert.deepEqual(candidates(spots, filter, presentation), [])
  assert.equal(draw([], new Set(), true), null)
  const help = relaxations(spots, filter, presentation)
  assert.deepEqual(help.map(h => h.label), ['時間の上限を外す'])
  assert.ok(candidates(spots, help[0].value, presentation).length)
  assert.deepEqual(relaxations([], filter, presentation), [])
})

test('未訪問を優先し、全駅訪問済みでも候補を出す。再抽選では直前のスポットを避ける', () => {
  const first = spot('showakan')
  const second = spot('kitanomaru')
  const pair = [first, second]
  const visited = new Set([first.stationId])
  assert.equal(draw(pair, visited, true, undefined, () => 0)?.id, second.id)
  assert.equal(draw(pair, visited, false, undefined, () => 0)?.id, first.id)
  assert.equal(draw(pair, visited, true, second.id)?.id, first.id)
  visited.add(second.stationId)
  assert.equal(draw(pair, visited, true, first.id, () => 0)?.id, second.id)
  assert.equal(draw([first], visited, true, first.id)?.id, first.id)
})

test('複数の訪問でも同じ駅を重複集計しない。区間を変えても過去の訪問を保持する', () => {
  const first = addVisit([], spot('showakan'), presentation)
  const duplicate = addVisit(first, spot('showakan'), '2027-01-17')
  assert.deepEqual(duplicate, first)
  const sameStation = addVisit(first, spot('chidorigafuchi'), presentation)
  assert.equal(sameStation.length, 2)
  assert.equal(progress(sameStation, stations).count, 1)
  assert.equal(progress(sameStation, stations).percent, 14)
  assert.equal(progress(sameStation, stations.slice(0, 2)).count, 0)
  assert.equal(progress(sameStation.slice(1), stations).count, 1)
  assert.equal(progress(sameStation, stations.filter(s => s.id === 'T07')).percent, 100)
})

test('記録は表示名に依存しない。重複や不正な行があっても有効な記録を残す', () => {
  assert.equal(STORAGE_KEY, 'wf-trip-notebook:v1')
  const entries = addVisit([], spot('showakan'), presentation)
  const old = JSON.stringify({ route: sample, visits: [...entries, ...entries, null], favorites: ['momat', 'momat', 2] })
  assert.deepEqual(parseBook(old), { route: sample, visits: entries, favorites: ['momat'] })
  assert.deepEqual(parseBook(null), { route: null, visits: [], favorites: [] })
})

test('発表予定日の条件例で有効な候補があり、終了済みの展示と休館中の施設を除く', () => {
  const daily = candidates(spots, noFilters, presentation)
  assert.ok(daily.every(s => !['momat', 'science-museum-tus'].includes(s.id)))
  const available = candidates(daily, example, presentation)
  assert.ok(available.find(s => s.id === 'showakan'))
  assert.ok(available.find(s => s.id === 'haruki-library'))
})

test('2026年12月17日〜2027年3月末は初期対応の167駅に毎日無料・45分以内の候補がある', () => {
  for (let t = Date.UTC(2026, 11, 17); t < Date.UTC(2027, 3, 1); t += 86_400_000) {
    const date = japanDate(new Date(t))
    const options = candidates(spots, { budget: 0, minutes: 45, tags: [] }, date)
    const covered = new Set(options.map(s => s.stationId))
    for (const station of featuredStations) assert.ok(covered.has(station.id), date + ' ' + station.name)
    for (const route of [sample, yamanote]) {
      const available = alongRoute(spots, routeStations(route), date)
      assert.ok(candidates(available, example, date).length, date + ' ' + route.lineId)
    }
  }
})

test('全国の乗降駅の全組み合わせで両端と順序を検証する。運休扱いと同一駅を除き、双方向の路線は逆順も一致する', () => {
  for (const line of lines) {
    for (const a of line.stations) for (const b of line.stations) {
      const route = { lineId: line.id, from: a.id, to: b.id, sample: false }
      if (a.id === b.id || a.restriction || b.restriction) {
        assert.deepEqual(routeStations(route), [])
        continue
      }
      const path = routeStations(line.loop ? { ...route, direction: 'inner' } : route)
      const back = routeStations({
        ...route, from: b.id, to: a.id, direction: line.loop ? 'outer' : undefined,
      })
      const label = line.name + ' ' + a.name + '→' + b.name
      assert.equal(path[0]?.id, a.id, label)
      assert.equal(path.at(-1)?.id, b.id, label)
      if (!line.oneWay) assert.deepEqual(path, back.reverse(), label)
      assert.ok(path.every(s => !s.restriction), label)
      assert.equal(new Set(path.map(s => s.id)).size, path.length, label)
      if (line.loop) {
        const other = routeStations({ ...route, direction: 'outer' })
        assert.equal(path.length + other.length, line.stations.length + 2)
        assert.equal(new Set([...path, ...other]).size, line.stations.length)
        assert.equal(shorterDirection(route), path.length <= other.length ? 'inner' : 'outer')
      }
    }
  }
})

test('山手線は東京駅をまたげる。方向のない区間や別路線の駅は採用しない', () => {
  const route = { ...yamanote, from: 'JY29', to: 'JY02', direction: 'inner' } as const
  assert.deepEqual(routeStations(route).map(s => s.name), ['新橋', '有楽町', '東京', '神田'])
  assert.equal(routeStations({ ...route, direction: 'outer' }).length, 28)
  assert.equal(routeStations({ ...route, direction: undefined }).length, 0)
  assert.equal(routeStations({ ...route, to: 'T04' }).length, 0)
  assert.deepEqual(parseBook(JSON.stringify({ route })).route, route)
})

test('路線が変わっても同じ駅の記録を保持して、画面では各路線の駅番号を使う', () => {
  const section = routeStations(yamanote)
  const takadanobaba = section.find(s => s.id === 'T03')
  assert.equal(takadanobaba?.code, 'JY15')
  const visits = addVisit([], spot('takadanobaba-mural'), presentation)
  assert.equal(progress(visits, section).count, 1)
  assert.equal(progress(visits, stations).count, 1)
  const result = alongRoute(spots, section, presentation)
  assert.ok(result.some(s => s.id === 'takadanobaba-mural'))
  assert.ok(result.every(s => section.some(st => st.id === s.stationId)))
  assert.ok(!result.some(s => s.id === 'showakan'))
})

test('同じ駅から同じ駅へ向かっても選んだ路線の途中駅だけが候補になる', () => {
  const through = (lineId: string) => routeStations({ lineId, from: 'JY20', to: 'JY13', sample: false })
  assert.deepEqual(through('jr-saikyo').map(s => s.name), ['渋谷', '新宿', '池袋'])
  assert.equal(through('tokyo-fukutoshin').length, 8)
  const shibuya = routeStations(yamanote)
  assert.deepEqual(shibuya.map(s => s.name), ['渋谷', '原宿', '代々木', '新宿', '新大久保', '高田馬場', '目白', '池袋'])
  assert.deepEqual(routeStations({ ...yamanote, to: yamanote.from }), [])
  assert.deepEqual(routeStations({ ...sample, direction: 'inner' }), [])
})

test('展示は休館日と会期を守り、学生予約の条件が未確認なら通常料金で比較する', () => {
  const art = spot('kyobashi-etranger')
  assert.ok(art.discount?.includes('予約'))
  assert.ok(!matches(art, { ...noFilters, budget: 0 }))
  assert.equal(published(art, '2027-01-31'), true)
  assert.equal(published(art, '2027-02-01'), false)
  assert.ok(closed(art, '2027-01-04'))
  assert.equal(closed(art, '2027-01-11'), false)
  assert.ok(closed(art, '2027-01-12'))
  assert.equal(closed(spot('tokyo-intermediatheque'), '2026-12-28'), false)
  assert.ok(closed(spot('tokyo-intermediatheque'), '2026-12-30'))
})
