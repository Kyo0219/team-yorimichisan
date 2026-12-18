"""2つの配布ZIPをオフラインで検証し検索用JSONを作る。実行手順は docs/lines.md。"""
import csv
import hashlib
import io
import json
import re
import sys
from pathlib import Path
from zipfile import ZipFile

from catalog import ORIGINAL, NAMES, configure, connections, extra_lines
from operators import operator
from through import through_lines

HERE = Path(__file__).resolve().parent
DATA = HERE.parents[1] / 'src' / 'data'
CSV_SHA = '86639e3a68eddbc635aec7d766f65a60351d1cbfe08a5e46db84be56babf68ea'
MLIT_SHA = 'aaf76af133b2e771e538fabc4646d2e443dc1d5a67b221382a28d744e706cc9f'


def verified(path, expected):
    if hashlib.sha256(Path(path).read_bytes()).hexdigest() != expected:
        raise ValueError(f'{path}: 指定の版と異なります。駅順と変更点を点検してください。')
    return ZipFile(path)


def read_csv(archive, name):
    with archive.open(f'csv/{name}.csv') as file:
        return list(csv.DictReader(io.TextIOWrapper(file, encoding='utf-8-sig')))


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))


def save(filename, rows):
    path = DATA / 'rail' / (filename + '.json')
    path.parent.mkdir(exist_ok=True)
    # 差分を確認しやすいよう1レコード1行に固定
    content = ',\n'.join(json.dumps(row, ensure_ascii=False, separators=(',', ':')) for row in rows)
    path.write_text('[\n' + content + '\n]\n', encoding='utf-8')


def active(row):
    return row['closed'] == '0'


def stations_and_lines(file):
    with verified(file, CSV_SHA) as archive:
        lines = {int(r['code']): r for r in read_csv(archive, 'line') if active(r)}
        stations = {r['code']: r for r in read_csv(archive, 'station') if active(r)}
        registers = sorted(read_csv(archive, 'register'), key=lambda r: int(r['index']))
    raw = {k: [] for k in lines}
    for r in registers:
        code, key = int(r['line_code']), r['station_code']
        if code in lines and key in stations:
            raw[code].append(dict(stations[key], number=r['numbering']))
    return stations, lines, raw


def legacy_map(raw):
    old = [read_json(DATA / 'line.json')]
    for group in ('jr', 'metro', 'private'):
        old.extend(read_json(DATA / f'lines-{group}.json'))
    source = {row['id']: row for row in old}
    legacy, numbers = {}, {}

    def base(name):
        return re.split('[（(〈]', name)[0]

    for code, name in ORIGINAL.items():
        for old_station in source[name]['stations']:
            found, = [s for s in raw[code] if base(s['original_name']) == base(old_station['name'])]
            key = found['code']
            entry = (old_station['id'], old_station['name'])
            if legacy.setdefault(key, entry) != entry:
                raise ValueError(f'旧駅IDが重複しています {key}')
            numbers[code, key] = old_station['code']
    if len(set(legacy.values())) != 167 or len(legacy) != 167:
        raise ValueError('旧版の駅IDの変換を確認してください')
    return source, legacy, numbers


def cables(file, stations):
    with verified(file, MLIT_SHA) as archive:
        features = json.loads(archive.read('N02-25_GML/UTF-8/N02-25_Station.geojson'))['features']
    cable = {f['properties']['N02_005c']: f for f in features if f['properties']['N02_001'] == '13'}
    for row in read_json(HERE / 'cables.json'):
        route = []
        for code, name, reading in row['stops']:
            if len(code) == 7:  # 強羅、立山は既存の鉄道駅と共用
                s = stations[code]
                if s['original_name'] != name:
                    raise ValueError(name)
                route.append(dict(s, number=''))
                continue
            feature = cable[code]
            if feature['properties']['N02_005'] != ('虹' if name == '虹の駅' else name):
                raise ValueError(name)
            coords = feature['geometry']['coordinates']
            x, y = (sum(axis) / len(coords) for axis in zip(*coords))
            key = 'c' + code
            station = dict(code=key, original_name=name, name=name, name_kana=reading,
                           lat=y, lng=x, prefecture=row['pref'], number='')
            stations[key] = station
            route.append(station)
        line = dict(id='cable-' + row['stops'][-1][0], operator=row['operator'], name=row['name'],
                    color='#548572', search=row['kana'], sourceUrl=row['sourceUrl'],
                    note='観光用の路線です。営業日や乗車料金を公式サイトでご確認ください。')
        if row['name'] in ('立山ケーブルカー', '黒部ケーブルカー', '青函トンネル竜飛斜坑線'):
            line.update(restrictions={0: '冬季休業', 1: '冬季休業'},
                        note='冬季休業のため、営業再開後にデータを更新します。')
        yield line, route


def main(csv_zip, mlit_zip):
    stations, lines, raw = stations_and_lines(csv_zip)
    source, legacy, numbers = legacy_map(raw)
    stations['9910503'].update(original_name='函館アリーナ前', name_kana='はこだてありーなまえ')
    result, used = [], set()

    def station(key):
        return dict(stations[key], number='')

    def station_info(key):
        return legacy.get(key, ('s' + key, stations[key]['original_name']))

    def add(item, route, code=0):
        if len(route) < 2 or len(route) != len(set(s['code'] for s in route)):
            raise ValueError(item['name'])
        item['stops'] = []
        for s in route:
            key = s['code']
            used.add(key)
            number = numbers.get((code, key), s['number']).split('/')[0]
            item['stops'].append([station_info(key)[0], '' if number == 'NULL' else number])
        result.append(item)

    routes = connections(raw, station)
    for code in [*ORIGINAL, *sorted(set(routes) - set(ORIGINAL))]:
        line = lines[code]
        color = line['color'] if re.fullmatch('#[0-9A-Fa-f]{6}', line['color']) else '#48876b'
        extra = ' '.join(dict.fromkeys(v for v in (line['name_kana'], line['name_formal'], line['name'])
                                       if v not in ('NULL', NAMES.get(code, line['name']))))
        item = dict(id=ORIGINAL.get(code, f'jp-{code}'), name=NAMES.get(code, line['name']),
                    operator=operator(line), color=color, search=extra)
        if code in ORIGINAL:
            row = source[item['id']]
            for key in ('name', 'shortName', 'operator', 'note', 'color', 'sourceUrl'):
                item[key] = row[key]
        configure(code, item, routes[code])
        add(item, routes[code], code)

    for slug, name, search, ref, route in extra_lines(raw, station):
        line = lines[ref]
        item = dict(id='jp-' + slug, name=name, operator=operator(line), search=search,
                    color=line['color'] if line['color'] != 'NULL' else '#48876b',
                    note='列車によって停車駅や直通区間が異なります。定期券の経路をご確認ください。')
        if slug == 'ueno-joban':
            item['restrictions'] = {i: '臨時駅' for i, s in enumerate(route) if s['original_name'] == '偕楽園'}
        add(item, route)
    for slug, name, reading, ref, route in through_lines(raw):
        color = lines[ref]['color']
        note = '複数の路線をまたぐ区間です。途中での乗り換えや通過駅があります。定期券の経路をご確認ください。'
        if slug == 'tozai-sobu':
            note = '西船橋〜津田沼への直通は平日の朝夕のみです。' + note
        item = dict(id='through-' + slug, name=name, operator='直通区間', search=reading,
                    color=color if color != 'NULL' else '#48876b', note=note)
        add(item, route)
    for item, route in cables(mlit_zip, stations):
        add(item, route)

    hubs = []
    for key in sorted(used):
        s = stations[key]
        uid, name = station_info(key)
        row = [uid, name, s['name_kana'], int(s['prefecture']), round(float(s['lat']), 5), round(float(s['lng']), 5)]
        if s['name'] != name:
            row.append(s['name'])
        hubs.append(row)

    if len(set(s[0] for s in hubs)) != len(hubs) or len({s[3] for s in hubs}) != 47:
        raise ValueError('駅IDまたは都道府県を確認してください')
    save('stations-east', [row for row in hubs if row[3] <= 23])
    save('stations-west', [row for row in hubs if row[3] > 23])
    save('lines', result)
    print(f"全国 {len(hubs):,}駅 / {len(result)}路線・運転系統。関東1都6県 {sum(8 <= s[3] <= 14 for s in hubs):,}駅")


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit('使い方: python3 scripts/rail/build.py csv.zip N02-25_GML.zip')
    main(*sys.argv[1:])
