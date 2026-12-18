import test from 'node:test'
import assert from 'node:assert/strict'
import { spots } from '../src/data'
import { lines, prefectures, selectable, stationMap, stations } from '../src/data/rail'
import placeRows from '../src/data/rail/places.json' with { type: 'json' }
import { defaultRoute, directionName, lineOf, optionVia, routeOptions, routeStations, sample } from '../src/lib/route'
import { normalizeRail, searchLines } from '../src/lib/railSearch'
import { forSection, savedSpot } from '../src/lib/guide'
import { candidates, matches, noFilters, totalMinutes } from '../src/lib/roulette'
import { parseBook } from '../src/lib/notebook'
import type { Direction } from '../src/types'

function route(lineId: string, start: string, end: string, direction?: Direction) {
  const line = lineOf(lineId)!
  const id = (name: string) => line.stations.find(s => s.name === name)!.id
  return { lineId, from: id(start), to: id(end), direction, sample: false }
}

function path(line: string, from: string, to: string, direction?: Direction) {
  return routeStations(route(line, from, to, direction)).map(s => s.name).join(' ')
}

test('全国47都道府県と首都圏の駅、都道府県の名前・ID・位置が対応する', () => {
  assert.equal(prefectures.length, 48)
  assert.equal(prefectures[13], '東京都')
  assert.equal(prefectures[27], '大阪府')
  assert.equal(prefectures[47], '沖縄県')
  assert.equal(stations.length, 9020)
  assert.equal(selectable.size, 8911)
  assert.equal(lines.length, 646)
  assert.equal(lines.filter(l => l.stations.filter(s => !s.restriction).length >= 2).length, 639)
  assert.equal(stations.filter(s => s.prefecture >= 8 && s.prefecture <= 14).length, 1966)
  assert.equal(new Set(stations.filter(s => selectable.has(s.id)).map(s => s.prefecture)).size, 47)
  for (const st of stations) {
    assert.ok(prefectures[st.prefecture] && st.name && st.kana, st.name)
    assert.ok(st.lat >= 24 && st.lat < 46 && st.lng > 122 && st.lng < 147, st.name)
  }
  for (const line of lines) {
    const available = line.stations.filter(st => !st.restriction)
    const section = routeStations(defaultRoute(line))
    assert.equal(section.length >= 2, available.length >= 2, line.name)
    assert.equal(new Set(line.stations.map(s => s.name)).size, line.stations.length, line.name)
  }
})

test('漢字・ひらがな・カタカナ・駅番号・別称・同名駅と2駅の検索', () => {
  assert.equal(normalizeRail('四ツ谷'), normalizeRail('四ッ谷'))
  assert.equal(normalizeRail('市ケ谷'), normalizeRail('市ヶ谷'))
  for (const [query, expected] of [
    ['やまのてせん', 'jr-yamanote'], ['ヤマノテセン', 'jr-yamanote'],
    ['ＪＹ１５', 'jr-yamanote'], ['東横線', 'tokyu-toyoko'], ['江ノ電', 'jp-99320'],
    ['アーバンパークライン', 'jp-21004'], ['新京成線', 'jp-23007'], ['りんかい線', 'jp-99337'],
    ['新宿　八王子', 'jr-chuo'], ['松戸 柏', 'jp-11320'], ['ゆいレール', 'jp-99927'],
    ['オオサカカンジョウセン', 'jp-11623'], ['箱根登山ケーブルカー', 'cable-005247'],
  ]) assert.equal(searchLines(query)[0]?.line.id, expected, query)
  assert.deepEqual(searchLines('新宿駅 八王子駅')[0].matches.map(s => s.name), ['新宿', '八王子'])
  const nakano = [10, 13, 20].map(code => searchLines('なかの', code)[0].matches[0])
  assert.deepEqual(nakano.map(st => st.prefecture), [10, 13, 20])
  assert.equal(new Set(nakano.map(st => st.id)).size, 3)
  for (const name of ['広島駅', '富山駅', 'さっぽろ', 'なんば', '難波']) {
    assert.equal(searchLines(name)[0].matches[0].name, name)
  }
  assert.equal(searchLines('存在しない駅名').length, 0)
  assert.equal(searchLines('千葉 大手町').length, 0)
  assert.equal(searchLines('東京 大阪').length, 0)
  assert.equal(searchLines('東京 新大阪')[0].line.id, 'jp-1002')
  assert.equal(searchLines('横浜 羽田空港')[0].line.id, 'through-haneda-yokohama')
  assert.equal(searchLines('三鷹 東葉勝田台')[0].line.id, 'through-tozai-toyo')
  assert.ok(searchLines('', 47).every(h => h.line.id === 'jp-99927'))
})

test('全駅の表記と読みから該当の駅IDを探せて、全路線を名前で検索できる', () => {
  for (const st of stations) {
    const hits = searchLines(st.name, st.prefecture)
    assert.equal(hits[0]?.matches[0]?.name, st.name)
    assert.ok(hits.some(h => h.matches.some(s => s.id === st.id)), st.id)
    const byKana = searchLines(st.kana, st.prefecture)
    assert.ok(byKana.some(h => h.matches.some(s => s.id === st.id)), st.kana)
  }
  for (const line of lines) {
    assert.ok(searchLines(line.name).some(h => h.line.id === line.id), line.name)
  }
})

test('支線を誤って直列にしない。乗降駅から分岐を通って本線に戻れる', () => {
  assert.equal(path('tokyo-marunouchi', '方南町', '新中野'), '方南町 中野富士見町 中野新橋 中野坂上 新中野')
  assert.equal(path('jp-11303', '川崎', '浜川崎'), '川崎 尻手 八丁畷 川崎新町 小田栄 浜川崎')
  assert.equal(path('jp-11304', '新芝浦', '大川'), '新芝浦 浅野 安善 大川')
  assert.equal(path('jp-11327', '酒々井', '久住'), '酒々井 成田 久住')
  assert.equal(path('jp-11327', '久住', '下総松崎'), '久住 成田 下総松崎')
  assert.equal(path('jp-99301', '新宿', '西新宿五丁目'), '新宿 都庁前 西新宿五丁目')
  assert.equal(path('jp-11109', '新千歳空港', '千歳'), '新千歳空港 南千歳 千歳')
  assert.equal(path('jp-11902', '下関', '小倉'), '下関 門司 小倉')
  assert.equal(path('jp-sotetsu', '西谷', '大崎'), '西谷 羽沢横浜国大 武蔵小杉 西大井 大崎')
  assert.equal(path('jp-11320', '北千住', '松戸'), '北千住 松戸')
  assert.equal(path('jp-joban-local', '北千住', '松戸'), '北千住 綾瀬 亀有 金町 松戸')
  assert.equal(path('through-tozai-toyo', '原木中山', '東海神'), '原木中山 西船橋 東海神')
  assert.equal(path('through-tojo-toyoko', '反町', '新高島'), '反町 横浜 新高島')
  assert.equal(path('through-haneda-asakusa', '糀谷', '梅屋敷'), '糀谷 京急蒲田 梅屋敷')
  assert.equal(path('through-kobe', '新神戸', '県庁前'), '新神戸 三宮(神戸三宮) 県庁前')
  assert.equal(path('jp-11304', '鶴見', '海芝浦'), '')
  assert.equal(path('jp-99308', '大原', '上総中野'), '')
})

test('環状線の短絡と一方向の環状区間、片側電停を区別する', () => {
  assert.equal(path('jp-11623', '天王寺', '寺田町', 'inner'), '天王寺 寺田町')
  assert.equal(path('jp-11623', '天王寺', '新今宮', 'outer'), '天王寺 新今宮')
  assert.equal(directionName(lineOf('jp-99514')!, 'inner'), '左回り')
  assert.equal(path('jp-99313', '井野', '地区センター'), '井野 公園 地区センター')
  assert.equal(path('jp-99313', '地区センター', '井野'), '地区センター 公園 女子大 中学校 井野')
  assert.equal(path('jp-99648', '北埠頭', '南公園'), '北埠頭 中公園 みなとじま 市民広場 南公園')
  assert.equal(path('jp-99913', '住吉', '千歳町'), '住吉 千歳町')
  assert.equal(path('jp-99913', '千歳町', '住吉'), '千歳町 昭和町通 住吉')
  assert.equal(path('jp-99413', '荒町', '西町'), '荒町 西町')
})

test('複数経路を選べて保存・復元できる。存在しない経由駅で区間を拡大しない', () => {
  const base = route('jp-11326', '市川塩浜', '南船橋')
  const choices = routeOptions(base)
  assert.equal(choices.length, 2)
  assert.deepEqual(choices.map(c => c[1].name).sort(), ['二俣新町', '西船橋'])
  for (let i = 0; i < choices.length; i++) {
    const selected = { ...base, via: optionVia(choices, i) }
    assert.deepEqual(routeStations(selected), choices[i])
    assert.deepEqual(routeStations({ ...selected, to: base.from, from: base.to }), [...choices[i]].reverse())
    assert.equal(parseBook(JSON.stringify({ route: selected })).route?.via, selected.via)
  }
  assert.deepEqual(routeStations({ ...base, via: 'invalid' }), [])
  assert.equal(routeOptions(route('jp-11311', '岡谷', '塩尻')).length, 2)
  assert.equal(routeOptions(route('jp-24001', '新宿', '笹塚')).length, 2)
  assert.deepEqual(routeStations(sample).map(s => s.id), ['T03', 'T04', 'T05', 'T06', 'T07', 'T08', 'T09'])
})

test('追加した30駅は発表日に無料・45分以内の候補があり、休園日は駅周辺の地図を案内する', () => {
  const added = spots.filter(s => /^(suburb|local|hub)-/.test(s.id))
  assert.equal(new Set(added.map(s => s.stationId)).size, 30)
  const date = '2027-01-16'
  for (const spot of added) {
    const st = stationMap.get(spot.stationId)!
    const picks = candidates(forSection([st], date), { ...noFilters, minutes: 45, budget: 0 }, date)
    assert.ok(picks.some(s => s.id === spot.id), spot.id)
  }
  const closedDate = '2027-01-18'
  const tachikawa = stationMap.get('s1130325')!
  const options = candidates(forSection([tachikawa], closedDate), noFilters, closedDate)
  assert.deepEqual(options.map(s => s.kind), ['station'])
  assert.equal(savedSpot(options[0].id, date)?.kind, 'station')
})

test('登録済みの駅・施設の全区間に案内を用意し、地図の候補を無料や徒歩0分と判定しない', () => {
  const date = '2027-01-16'
  const known = new Set<string>()
  for (const [id, hash, type, name, lat, lng] of placeRows) {
    const st = stationMap.get(String(id))!
    assert.ok(st && selectable.has(st.id) && hash && type && name)
    assert.ok(!known.has(st.id))
    known.add(st.id)
    const meters = 111195 * Math.hypot(st.lat - Number(lat), (st.lng - Number(lng)) * Math.cos(st.lat * Math.PI / 180))
    assert.ok(meters <= 702, st.name + ' ' + name)
  }
  for (const station of stations.filter(s => selectable.has(s.id))) {
    const entries = forSection([station], date)
    assert.ok(entries.length, station.name)
    for (const spot of entries) {
      assert.equal(spot.stationId, station.id)
      assert.equal(savedSpot(spot.id, date)?.name, spot.name)
      assert.ok(spot.action && spot.genre && spot.name, spot.id)
      if (spot.walkMinutes !== null) continue
      assert.ok(!matches(spot, { ...noFilters, budget: 0 }))
      assert.ok(!matches(spot, { ...noFilters, minutes: 90 }))
      assert.equal(totalMinutes(spot), null)
      assert.equal(spot.priceYen, null)
      assert.equal(spot.discount, null)
    }
  }
  assert.equal(savedSpot('walk-nosuchstation', date), undefined)
  assert.equal(savedSpot('place-s100203-invalid', date), undefined)
})
