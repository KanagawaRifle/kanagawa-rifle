"""
射撃場ページの見出しの書体（public/fonts/range-display.woff2）を作る

Zen Kaku Gothic New Bold（SIL Open Font License 1.1）を、見出しに使う文字（app/_shooting-range/_lib/display-font-chars.txt）だけに
絞り、仮名と約物を詰める palt（プロポーショナルの字幅）の機能を足す。元の書体には palt が無く、仮名も約物も全角の幅のまま
並ぶので、大きな見出しでは「ア ク セ ス ・ 駐車場」のように字の間が空いて見えた（2026-12-07）。

- 仮名（ひらがな・カタカナ・長音記号）: 字の形の左右の端から、それぞれ 70/1000 em の余白を残して字幅を詰める（元の余白が
  それより狭い側はそのまま）。端は、いちばん外の点と、高さごとの端の平均の間（平均の側へ 1/4）に取る。いちばん外の点だけで
  決めると、「ス」の右下の払いのように一部だけ張り出した字の横が空き、小さな見出しで「コス モス」のように見えた
- 始め括弧（「『（）: 右の半分だけを残す（半角の幅）
- 終わり括弧・句読点（」』）、。）: 左の半分だけを残す（半角の幅）
- 中黒（・）: 中央に寄せて 640/1000 em にする（半角の幅まで詰めると、太い点が前後の字に付いて見えた）
- 漢字・英数字は元の字幅のまま

ページでは、見出しの書体の所で font-feature-settings: 'palt' を指定して使う（_lib/styles.ts の displayFont）。

使い方（Python の fontTools と brotli が要る。pip install fonttools brotli）:

  python3 scripts/build-range-display-font.py ZenKakuGothicNew-Bold.ttf

ZenKakuGothicNew-Bold.ttf は https://github.com/google/fonts/tree/main/ofl/zenkakugothicnew にある（version 1.002 で作った）。
"""

import sys
from pathlib import Path

from fontTools import subset
from fontTools.otlLib.builder import buildSinglePosSubtable
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables

PACKAGE_DIR = Path(__file__).resolve().parent.parent
CHARS_FILE = PACKAGE_DIR / 'app/_shooting-range/_lib/display-font-chars.txt'
OUTPUT_FILE = PACKAGE_DIR / 'public/fonts/range-display.woff2'

KANA_SIDE_BEARING = 70
OPTICAL_WEIGHT = 0.25
MIN_SIDE_BEARING = 10
MIDDLE_DOT_ADVANCE = 640
OPENING = set('「『（〔【〈《［｛')
CLOSING = set('」』）〕】〉》］｝、。，．')
MIDDLE_DOTS = set('・')


def is_kana(char: str) -> bool:
    return 'ぁ' <= char <= 'ゟ' or 'ァ' <= char <= 'ヺ' or char in 'ーヽヾ'


class SegmentPen(BasePen):
    """字の輪郭を短い線分の並びにする（曲線は 8 つに分ける）"""

    def __init__(self, glyph_set) -> None:
        super().__init__(glyph_set)
        self.segments: list[tuple[tuple[float, float], tuple[float, float]]] = []
        self.current = self.start = (0.0, 0.0)

    def _moveTo(self, point):
        self.current = self.start = point

    def _lineTo(self, point):
        self.segments.append((self.current, point))
        self.current = point

    def _curveToOne(self, p1, p2, p3):
        p0 = self.current
        self._flatten(lambda t: tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t**2 * c + t**3 * d
                                      for a, b, c, d in zip(p0, p1, p2, p3)))

    def _qCurveToOne(self, p1, p2):
        p0 = self.current
        self._flatten(lambda t: tuple((1 - t) ** 2 * a + 2 * (1 - t) * t * b + t**2 * c for a, b, c in zip(p0, p1, p2)))

    def _flatten(self, curve):
        for step in range(1, 9):
            self._lineTo(curve(step / 8))

    def _closePath(self):
        if self.current != self.start:
            self.segments.append((self.current, self.start))


def mean_edges(font: TTFont, glyph_name: str, bands: int = 24) -> tuple[float, float]:
    """字の高さを bands 段に分け、段ごとの左端・右端の平均"""
    pen = SegmentPen(font.getGlyphSet())
    font.getGlyphSet()[glyph_name].draw(pen)
    ys = [point[1] for segment in pen.segments for point in segment]
    bottom, top = min(ys), max(ys)
    lefts, rights = [], []
    for band in range(bands):
        y = bottom + (band + 0.5) * (top - bottom) / bands
        xs = [a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]) for a, b in pen.segments if (a[1] - y) * (b[1] - y) < 0]
        if xs:
            lefts.append(min(xs))
            rights.append(max(xs))
    return sum(lefts) / len(lefts), sum(rights) / len(rights)


def palt_adjustments(font: TTFont) -> dict[str, tuple[int, int]]:
    """字ごとの (XPlacement, XAdvance)。全角の幅の字だけを詰める"""
    em = font['head'].unitsPerEm
    glyf = font['glyf']
    hmtx = font['hmtx']
    adjustments: dict[str, tuple[int, int]] = {}
    for code_point, glyph_name in font.getBestCmap().items():
        char = chr(code_point)
        if hmtx[glyph_name][0] != em:
            continue
        if char in OPENING:
            adjustments[glyph_name] = (-em // 2, -em // 2)
        elif char in CLOSING:
            adjustments[glyph_name] = (0, -em // 2)
        elif char in MIDDLE_DOTS:
            trim = em - MIDDLE_DOT_ADVANCE
            adjustments[glyph_name] = (-trim // 2, -trim)
        elif is_kana(char):
            # 元の余白より広げない（「の」のように字の形が全角いっぱいの仮名は、右へずれて前の漢字との間が空いて見えた）
            glyph = glyf[glyph_name]
            glyph.recalcBounds(glyf)
            mean_left, mean_right = mean_edges(font, glyph_name)
            left_edge = glyph.xMin + OPTICAL_WEIGHT * (mean_left - glyph.xMin)
            right_edge = glyph.xMax - OPTICAL_WEIGHT * (glyph.xMax - mean_right)
            left = max(MIN_SIDE_BEARING, min(KANA_SIDE_BEARING, left_edge) - (left_edge - glyph.xMin))
            right = max(MIN_SIDE_BEARING, min(KANA_SIDE_BEARING, em - right_edge) - (glyph.xMax - right_edge))
            width = round(glyph.xMax - glyph.xMin + left + right)
            if width < em:
                adjustments[glyph_name] = (round(left - glyph.xMin), width - em)
    return adjustments


def add_palt(font: TTFont) -> int:
    values = {}
    for glyph_name, (placement, advance) in palt_adjustments(font).items():
        value = otTables.ValueRecord()
        value.XPlacement = placement
        value.XAdvance = advance
        values[glyph_name] = value

    lookup = otTables.Lookup()
    lookup.LookupType = 1
    lookup.LookupFlag = 0
    lookup.SubTable = [buildSinglePosSubtable(values, font.getReverseGlyphMap())]
    lookup.SubTableCount = 1

    gpos = font['GPOS'].table
    gpos.LookupList.Lookup.append(lookup)
    gpos.LookupList.LookupCount = len(gpos.LookupList.Lookup)

    feature = otTables.Feature()
    feature.FeatureParams = None
    feature.LookupListIndex = [gpos.LookupList.LookupCount - 1]
    feature.LookupCount = 1
    record = otTables.FeatureRecord()
    record.FeatureTag = 'palt'
    record.Feature = feature

    # FeatureList は機能の名前の順に並べる決まりなので、足した後に並べ直し、各言語の FeatureIndex も付け替える
    records = gpos.FeatureList.FeatureRecord + [record]
    order = sorted(range(len(records)), key=lambda index: records[index].FeatureTag)
    new_index = {old: new for new, old in enumerate(order)}
    gpos.FeatureList.FeatureRecord = [records[index] for index in order]
    gpos.FeatureList.FeatureCount = len(records)
    for script in gpos.ScriptList.ScriptRecord:
        lang_systems = [script.Script.DefaultLangSys] + [lang.LangSys for lang in script.Script.LangSysRecord]
        for lang_sys in lang_systems:
            if lang_sys is None:
                continue
            indices = [new_index[index] for index in lang_sys.FeatureIndex] + [new_index[len(records) - 1]]
            lang_sys.FeatureIndex = sorted(indices)
            lang_sys.FeatureCount = len(indices)
    return len(values)


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit('usage: python3 scripts/build-range-display-font.py ZenKakuGothicNew-Bold.ttf')
    text = CHARS_FILE.read_text(encoding='utf-8').replace('\n', '')

    options = subset.Options()
    options.layout_features = ['kern']
    options.hinting = False
    options.desubroutinize = True
    font = TTFont(sys.argv[1])
    subsetter = subset.Subsetter(options)
    subsetter.populate(text=text)
    subsetter.subset(font)

    adjusted = add_palt(font)
    font.flavor = 'woff2'
    font.save(OUTPUT_FILE)
    print(f'{OUTPUT_FILE.relative_to(PACKAGE_DIR)}: {len(font.getGlyphOrder())} glyphs, palt for {adjusted}')


if __name__ == '__main__':
    main()
