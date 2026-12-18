"""ローカルの Overture Places (Parquet) を抽出用の JSON Lines にする。docs/lines.md 参照。"""
import argparse
import json
from pathlib import Path

import pyarrow as pa
import pyarrow.compute as pc
import pyarrow.parquet as pq

CATEGORIES = pa.array([
    'park', 'garden', 'museum', 'art_gallery', 'library', 'public_plaza', 'historic_site',
    'books_music_and_video_store', 'cafe', 'coffee_shop',
])
COLUMNS = [
    'names.primary', 'confidence', 'basic_category', 'operating_status', 'bbox.xmin', 'bbox.ymin',
    'sources.list.element.dataset', 'sources.list.element.license',
]


def places(path):
    # データ全体を一度にメモリに載せない。必要な列だけを読む。
    for batch in pq.ParquetFile(path).iter_batches(columns=COLUMNS, batch_size=32768):
        bbox = batch.column('bbox')
        region = pc.and_(pc.and_(pc.greater_equal(bbox.field('xmin'), 122), pc.less_equal(bbox.field('xmin'), 146)),
                         pc.and_(pc.greater_equal(bbox.field('ymin'), 24), pc.less_equal(bbox.field('ymin'), 46)))
        suitable = pc.and_(pc.is_in(batch.column('basic_category'), value_set=CATEGORIES),
                           pc.greater_equal(batch.column('confidence'), 0.77))
        for row in batch.filter(pc.and_(region, suitable)).to_pylist():
            if row['operating_status'] not in (None, 'open') or not row['names'] or not row['names']['primary']:
                continue
            sources = sorted(set((s['dataset'], s['license']) for s in row['sources'] or []))
            yield [row['basic_category'], row['names']['primary'], row['bbox']['ymin'], row['bbox']['xmin'],
                   round(row['confidence'], 4), sources]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='Parquet ファイル、またはそれらだけを置いたフォルダ')
    parser.add_argument('output', type=Path, help='出力する .jsonl')
    args = parser.parse_args()
    paths = [args.source] if args.source.is_file() else sorted(args.source.rglob('*.parquet'))
    if not paths or args.output.suffix != '.jsonl':
        parser.error('入力の Parquet と出力先の拡張子を確認してください')
    count = 0
    with args.output.open('w', encoding='utf-8') as data:
        for path in paths:
            for row in places(path):
                data.write(json.dumps(row, ensure_ascii=False) + '\n')
                count += 1
    print(f'{len(paths)} ファイルから {count:,} 件を抽出')


if __name__ == '__main__':
    main()
