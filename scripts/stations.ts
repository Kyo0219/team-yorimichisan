// スポットの追加に使う駅IDをアプリと同じデータから調べる。位置情報や通信は不要。
import { lines, prefectures, stationMap } from '../src/data/rail'
import { normalizeRail, searchLines } from '../src/lib/railSearch'

const [name = '', pref = ''] = process.argv.slice(2)
const prefecture = prefectures.findIndex(value => value.startsWith(pref))
if (!name || prefecture < 0) {
  console.error('使い方  npm run stations -- 中野 東京')
  process.exitCode = 1
} else {
  const direct = stationMap.get(name)
  const query = normalizeRail(name)
  const results = new Set<string>()
  if (direct) results.add(direct.id)
  else {
    for (const hit of searchLines(name, prefecture)) {
      for (const s of hit.matches) results.add(s.id)
      if (!hit.matches.length && [hit.line.name, hit.line.shortName].some(line => normalizeRail(line) === query)) {
        for (const s of hit.line.stations) if (!prefecture || s.prefecture === prefecture) results.add(s.id)
      }
    }
  }
  if (!results.size) console.log('該当なし。駅名、読み、路線名または駅番号でお試しください。')
  for (const id of results) {
    const station = stationMap.get(id)!
    const related = lines.flatMap(line => {
      const stop = line.stations.find(s => s.id === id)
      if (!stop || line.id.startsWith('through-')) return []
      return [line.shortName + (stop.code ? ' ' + stop.code : '') + (stop.restriction ? '（' + stop.restriction + '）' : '')]
    })
    console.log([id, station.name, station.kana, prefectures[station.prefecture], related.join(' ／ ')].join('\t'))
  }
}
