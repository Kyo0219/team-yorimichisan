"""駅周辺の地図候補を抽出する。入力形式と出典は docs/lines.md に記載。標準ライブラリのみ。"""
import collections
import hashlib
import json
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'src' / 'data' / 'rail'

# 分類と施設名が合うものに限定。最低信頼度と距離は掲載の目安で、営業の確認には使わない。
RULES = {
    'library': ('library', r'図書館|図書室|図書センター', 0),
    'museum': ('museum', r'博物館|資料館|科学館|文学館|郷土館|歴史館|記念館|展示館|美術館|ミュージアム', 20),
    'art_gallery': ('gallery', r'ギャラリー|美術館|画廊', 75),
    'garden': ('garden', r'公園|庭園|植物園|花の広場|バラ園', 15),
    'park': ('park', r'公園$|公園[（(]|緑地$|広場$|緑道$|遊歩道$|親水公園|中央公園', 30),
    'public_plaza': ('plaza', r'広場$|公園$|駅前広場', 45),
    'historic_site': ('view', r'城址公園|城跡公園|展望台$|展望広場$|庭園$|記念公園', 55),
    'books_music_and_video_store': ('bookstore', r'書店|書房|書館|堂書|書籍|ブックセンター|本屋|ブックス', 85),
    'coffee_shop': ('cafe', r'珈琲|コーヒー|喫茶|カフェ|Coffee|Caf[eé]|スターバックス|ドトール', 130),
    'cafe': ('cafe', r'珈琲|コーヒー|喫茶|カフェ|スターバックス|ドトール', 150),
}
EXCLUDE = re.compile(
    r'休業|閉店|移転|閉館|閉鎖|廃止|跡地|予約制|会員制|関係者|本社|事務所|営業所|本部|工場|管理所|中学校|高校|高等学校|'
    r'大学|専門学校|小学校|幼稚園|保育|校内|病院|医療|クリニック|療養|介護|保険|墓|霊園|教会|葬祭|福祉|駐車|'
    r'ゴルフ|ドッグ|ペット|ドックラン|遊技|パチンコ|カラオケ|スナック|メイド|コンカフェ|風俗|麻雀|競馬|'
    r'レンタル|個室|深夜|アダルト|ネットカフェ|漫画喫茶|まんが喫茶|インターネット|シーシャ|ホテル|旅館|ゲストハウス|'
    r'酒場|居酒屋|バー[＆・]|ビール|カフェバー|カフェ&バー|煙草|バー$|Bar\b|クラブ|キャバ|出会い|宿泊|喫煙|'
    r'図書館資料整備|書庫|非公開|学校教育|仮設|仮店舗|倉庫|株式会社|研修所|研究所|会員|学生専用|動物カフェ|猫喫茶|'
    r'ジュピターコーヒー|カルディ|珈琲豆|コーヒー豆|サティ店|アニメガカフェ|ペコスビル|ミュージアムショップ|'
    r'ハイツ|[＆&]?Bar|酒|猫カフェ|ねこカフェ|保護猫|漫画|メイド|ライブハウス|焙煎所|豆専門|結婚|会議室|管理棟|空港制限|搭乗|検査場|改札内|税関|入国|工事中|自動販売|https?[:/]|[@<>{}\n\r]|[0-9]{6}', re.I)
LICENSES = {
    'Foursquare': 'Apache-2.0', 'AllThePlaces': 'CC0-1.0',
    'Overture': 'CDLA-Permissive-2.0', 'Microsoft': 'CDLA-Permissive-2.0', 'Uberall': 'CDLA-Permissive-2.0',
}


def cell(y, x):
    return int(y * 80), int(x * 80)


def distance(y, x, lat, lng):
    return 111195 * math.hypot(y - lat, (x - lng) * math.cos(math.radians(lat)))


def build(path):
    stations = []
    for region in ('east', 'west'):
        stations.extend(json.loads((DATA / f'stations-{region}.json').read_text(encoding='utf-8')))
    grid = collections.defaultdict(list)
    lines = json.loads((DATA / 'lines.json').read_text(encoding='utf-8'))
    enabled = {sid for row in lines for i, (sid, _) in enumerate(row['stops'])
               if str(i) not in row.get('restrictions', {})}
    for sid, _, _, _, lat, lng, *_ in stations:
        if sid.startswith('s') and sid in enabled:  # 初期対応駅の個別データを優先
            grid[cell(lat, lng)].append((sid, lat, lng))
    choices = collections.defaultdict(list)
    with open(path, encoding='utf-8') as file:
        for line in file:
            category, name, y, x, score, providers = json.loads(line)
            if category not in RULES or not score or not providers:
                continue
            # SNS由来のピンには同名別地域や駅所在地への誤登録があったので採用しない。
            if any(src == 'meta' for src, _ in providers):
                continue
            # 公共施設は名称の特徴でも絞り込む。Foursquare の信頼度は提供元の固定値。
            is_shop = category in ('cafe', 'coffee_shop', 'books_music_and_video_store', 'art_gallery')
            is_foursquare = any(src == 'Foursquare' for src, _ in providers)
            floor = 0.77 if is_foursquare else (0.9 if is_shop else 0.8)
            if score < floor:
                continue
            if any(src not in LICENSES for src, _ in providers):
                continue
            if any(license_id != LICENSES[src] for src, license_id in providers):
                raise ValueError(f'提供元と利用条件を確認してください {providers}')
            tag, pattern, penalty = RULES[category]
            name = name.strip()
            if not 3 <= len(name) <= 32 or EXCLUDE.search(name) or not re.search(pattern, name, re.I):
                continue
            if tag in ('park', 'plaza') and re.search(r'会社|サロン|店|マンション|住宅|団地|管理|アパート|駐輪|駐車|工業|私有|スタジオ|エステ|コーポ|園児|施設内|ビル|喫茶', name):
                continue
            if not re.search('[ぁ-んァ-ン一-龯]', name):
                continue
            i, j = cell(y, x)
            for a in (i - 1, i, i + 1):
                for b in (j - 1, j, j + 1):
                    for sid, lat, lng in grid[a, b]:
                        meters = distance(y, x, lat, lng)
                        if meters <= 700:
                            # 近接した候補の中では公共の場所や、移転リスクの低い施設を先に。
                            rank = round(meters + penalty + (1 - score) * 500 + (250 if is_shop else 0), 1)
                            choices[sid].append((rank, name, tag, round(y, 5), round(x, 5), providers))
    places, sources = [], set()
    for sid, candidates in sorted(choices.items()):
        _, name, tag, lat, lng, providers = min(candidates)
        sources.update(src for src, _ in providers)
        identifier = hashlib.sha256(f'{name}/{lat}/{lng}'.encode()).hexdigest()[:10]
        places.append([sid, identifier, tag, name, lat, lng])
    if not places:
        raise ValueError('入力から駅周辺の地点を抽出できませんでした')
    content = ',\n'.join(json.dumps(row, ensure_ascii=False, separators=(',', ':')) for row in places)
    (DATA / 'places.json').write_text('[\n' + content + '\n]\n', encoding='utf-8')
    print(f'{len(places)} 駅、{len(set(p[1] for p in places))} 地点')
    print(collections.Counter(p[2] for p in places))
    print('出典', ', '.join(sorted(sources)))


if __name__ == '__main__':
    build(sys.argv[1])
