"""通学で使うことの多い直通区間。網羅的な列車ダイヤや乗換検索ではない。"""

# 事業者の境界で接続駅が一致することを検査し、重なる駅を一度だけ表示する。
def join(*parts):
    result = parts[0].copy()
    for segment in parts[1:]:
        if result[-1]['code'] != segment[0]['code']:
            raise ValueError(f"接続を確認してください {result[-1]['name']} / {segment[0]['name']}")
        result.extend(segment[1:])
    return result


def through_lines(raw):
    # 行ごとに出発駅と到着駅を指定し、駅の追加時も配列番号のずれを検出できるようにする。
    def part(code, start, end):
        names = [s['original_name'] for s in raw[code]]
        a, b = names.index(start), names.index(end)
        return raw[code][a:b + 1] if a <= b else raw[code][b:a + 1][::-1]

    tozai = join(part(11313, '三鷹', '中野'), raw[28004])
    toyoko = join(raw[26001], raw[99310])
    meguro = join(raw[26002], raw[26009][::-1])
    tojo = part(21001, '森林公園', '和光市')
    seibu = join(part(22001, '飯能', '練馬'), raw[22003][::-1])
    joban = [dict(s, number=s['number'].split('/')[-1]) for s in part(11320, '綾瀬', '我孫子')]
    corridors = [
        ('tozai-toyo', '中央線・東西線・東葉高速線', 'とうざいせん とうようこうそくせん',
         28004, [tozai, raw[99338]]),
        ('tozai-sobu', '中央線・東西線・総武線（津田沼方面）', 'とうざいせん そうぶせん',
         28004, [tozai, part(11313, '西船橋', '津田沼')]),
        ('hibiya-tobu', '日比谷線・東武スカイツリーライン', 'ひびやせん とうぶすかいつりーらいん',
         28003, [raw[28003][::-1], part(21002, '北千住', '東武動物公園')]),
        ('odakyu-chiyoda', '小田急線・千代田線・常磐線各駅停車', 'おだきゅうせん ちよだせん じょうばんせん',
         28005, [part(25001, '本厚木', '代々木上原'), part(28005, '代々木上原', '綾瀬'), joban]),
        ('tojo-yurakucho', '東武東上線・有楽町線', 'とうじょうせん ゆうらくちょうせん',
         28006, [tojo, raw[28006]]),
        ('seibu-yurakucho', '西武池袋線・西武有楽町線・有楽町線', 'せいぶいけぶくろせん ゆうらくちょうせん',
         28006, [seibu, part(28006, '小竹向原', '新木場')]),
        ('denen-hanzomon', '田園都市線・半蔵門線・東武伊勢崎線', 'でんえんとしせん はんぞうもんせん スカイツリーライン',
         28008, [raw[26003][::-1], raw[28008], part(21002, '押上（スカイツリー前）', '久喜')]),
        ('saitama-namboku', '埼玉高速鉄道・南北線・目黒線・東急新横浜線', 'さいたまこうそく なんぼくせん めぐろせん',
         28009, [raw[99307][::-1], raw[28009], meguro]),
        ('mita-meguro', '都営三田線・目黒線・東急新横浜線', 'みたせん めぐろせん しんよこはません',
         99303, [raw[99303][::-1], meguro]),
        ('tojo-toyoko', '東武東上線・副都心線・東横線・みなとみらい線', 'とうじょうせん ふくとしんせん とうよこせん',
         28010, [tojo, raw[28010], toyoko]),
        ('seibu-toyoko', '西武池袋線・副都心線・東横線・みなとみらい線', 'せいぶゆうらくちょうせん ふくとしんせん とうよこせん',
         28010, [seibu, part(28010, '小竹向原', '渋谷'), toyoko]),
        ('haneda-asakusa', '京急空港線・京急本線・都営浅草線・京成押上線', 'けいきゅうくうこうせん あさくさせん けいせいおしあげせん',
         99302, [raw[27002][::-1], part(27001, '京急蒲田', '泉岳寺'),
                 part(99302, '泉岳寺', '押上（スカイツリー前）'), raw[23002]]),
        ('haneda-yokohama', '京急空港線・本線・逗子線（横浜方面）', 'けいきゅうくうこうせん ずしせん',
         27002, [raw[27002][::-1], part(27001, '京急蒲田', '金沢八景'), raw[27004]]),
        ('keikyu-kurihama', '京急本線・久里浜線', 'けいきゅうほんせん くりはません',
         27001, [part(27001, '泉岳寺', '堀ノ内'), raw[27005]]),
        ('keio-shinjuku', '京王相模原線・京王新線・都営新宿線', 'さがみはらせん けいおうしんせん とえいしんじゅくせん',
         99304, [raw[24002][::-1], part(24001, '調布', '新宿'), raw[99304]]),
        ('kobe', '神戸市営地下鉄 西神・山手線・北神線', 'せいしんやまてせん ほくしんせん',
         99646, [raw[99636][::-1], raw[99646], raw[99645]]),
        ('midosuji', '北大阪急行・御堂筋線', 'きたおおさかきゅうこう みどうすじせん',
         99618, [raw[99614], raw[99618]]),
        ('chikuhi', '福岡市地下鉄空港線・JR筑肥線', 'くうこうせん ちくひせん',
         99905, [raw[99905], raw[11909]]),
    ]
    for slug, name, reading, ref, parts in corridors:
        yield slug, name, reading, ref, join(*parts)
