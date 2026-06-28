// Bengali → Katakana transliterator
// Based on JICA "ベンガル語テキスト" (2024.01) phonetic system
//
// Limitations (manual override recommended for):
// - Word-final ত sometimes keeps o (কত → コト)
// - Word-medial implicit ɔ may be silent or kept
// - য in conjuncts often elongates preceding vowel
// - Long ī/ū are not always pronounced long
//
// 個別の見出しで自動結果を上書きしたい場合は、entries.js の各文字列の隣に
// bnKana: "上書き値" フィールドを追加すること(将来実装)

(function () {
  'use strict';

  // 独立母音
  const BN_INDEP = {
    'অ':'オ', 'আ':'アー', 'ই':'イ', 'ঈ':'イー', 'উ':'ウ', 'ঊ':'ウー',
    'ঋ':'リ', 'এ':'エ', 'ঐ':'オイ', 'ও':'オ', 'ঔ':'オウ'
  };

  // 母音記号 → 内部識別子
  const BN_VS = {
    'া':'aa', 'ি':'i', 'ী':'ii', 'ু':'u', 'ূ':'uu', 'ৃ':'ri',
    'ে':'e', 'ৈ':'oi', 'ো':'o', 'ৌ':'ou'
  };

  // 子音 → ローマ字基底
  const BN_CONS = {
    'ক':'k','খ':'k','গ':'g','ঘ':'g','ঙ':'ng',
    'চ':'c','ছ':'c','জ':'j','ঝ':'j','ঞ':'n',
    'ট':'t','ঠ':'t','ড':'d','ঢ':'d','ণ':'n',
    'ত':'t','থ':'t','দ':'d','ধ':'d','ন':'n',
    'প':'p','ফ':'p','ব':'b','ভ':'b','ম':'m',
    'য':'j','র':'r','ল':'l',
    'শ':'sh','ষ':'sh','স':'sh',
    'হ':'h',
    'ড়':'r','ঢ়':'r','য়':'y'
  };

  // ローマ字基底 → カナ行
  // 列: [implicit(ɔ/o), aa, i, ii, u, uu, e, oi, o, ou, ri, coda(子音のみ)]
  const KANA = {
    'k':  ['コ','カー','キ','キー','ク','クー','ケ','コイ','コ','コウ','クリ','ク'],
    'g':  ['ゴ','ガー','ギ','ギー','グ','グー','ゲ','ゴイ','ゴ','ゴウ','グリ','グ'],
    'ng': ['ンゴ','ンガー','ンギ','ンギー','ング','ングー','ンゲ','ンゴイ','ンゴ','ンゴウ','ングリ','ン'],
    'c':  ['チョ','チャー','チ','チー','チュ','チュー','チェ','チョイ','チョ','チョウ','チュリ','チ'],
    'j':  ['ジョ','ジャー','ジ','ジー','ジュ','ジュー','ジェ','ジョイ','ジョ','ジョウ','ジュリ','ジ'],
    'n':  ['ノ','ナー','ニ','ニー','ヌ','ヌー','ネ','ノイ','ノ','ノウ','ヌリ','ン'],
    't':  ['ト','ター','ティ','ティー','トゥ','トゥー','テ','トイ','ト','トウ','トリ','ト'],
    'd':  ['ド','ダー','ディ','ディー','ドゥ','ドゥー','デ','ドイ','ド','ドウ','ドリ','ド'],
    'p':  ['ポ','パー','ピ','ピー','プ','プー','ペ','ポイ','ポ','ポウ','プリ','プ'],
    'b':  ['ボ','バー','ビ','ビー','ブ','ブー','ベ','ボイ','ボ','ボウ','ブリ','ブ'],
    'm':  ['モ','マー','ミ','ミー','ム','ムー','メ','モイ','モ','モウ','ムリ','ム'],
    'r':  ['ロ','ラー','リ','リー','ル','ルー','レ','ロイ','ロ','ロウ','ルリ','ル'],
    'l':  ['ロ','ラー','リ','リー','ル','ルー','レ','ロイ','ロ','ロウ','ルリ','ル'],
    'sh': ['ショ','シャー','シ','シー','シュ','シュー','シェ','ショイ','ショ','ショウ','シュリ','シュ'],
    'h':  ['ホ','ハー','ヒ','ヒー','フ','フー','ヘ','ホイ','ホ','ホウ','フリ','ホ'],
    'y':  ['ヨ','ヤー','イ','イー','ユ','ユー','イェ','ヨイ','ヨ','ヨウ','ユリ','イ'],
    'w':  ['ウォ','ワー','ウィ','ウィー','ウ','ウー','ウェ','ウォイ','ウォ','ウォウ','ウリ','ウ']
  };

  const VS_IDX = { 'aa':1,'i':2,'ii':3,'u':4,'uu':5,'e':6,'oi':7,'o':8,'ou':9,'ri':10 };
  const IMPLICIT_IDX = 0;
  const CODA_IDX = 11;

  const BN_NUMS = {'০':'0','১':'1','২':'2','৩':'3','৪':'4','৫':'5','৬':'6','৭':'7','৮':'8','৯':'9'};

  const VIRAMA = '্';
  const ANUSVAR = 'ং';
  const VISARGA = 'ঃ';
  const CHANDRABINDU = 'ঁ';

  function isBengaliLetter(ch) {
    // 0980-09FF Bengali block, excluding spaces & punctuation
    return /[অ-হ়-্ড়-য়০-৯ঀ-ঃ]/.test(ch);
  }

  function bnToKana(text) {
    if (!text) return '';
    let result = '';
    const N = text.length;
    let i = 0;
    while (i < N) {
      const ch = text[i];

      if (BN_NUMS[ch]) { result += BN_NUMS[ch]; i++; continue; }
      if (BN_INDEP[ch]) { result += BN_INDEP[ch]; i++; continue; }
      if (ch === ANUSVAR) { result += 'ン'; i++; continue; }
      if (ch === VISARGA) { result += 'ッ'; i++; continue; }
      if (ch === CHANDRABINDU) { result += 'ン'; i++; continue; }

      if (BN_CONS[ch]) {
        const cluster = [ch];
        i++;
        // virama+子音を吸収して連結クラスタを形成
        while (i + 1 < N && text[i] === VIRAMA && BN_CONS[text[i+1]]) {
          i++; cluster.push(text[i]); i++;
        }
        // virama 後に子音が無い場合(虚字、語末virama)
        if (i < N && text[i] === VIRAMA) { i++; } // virama単独はスキップ
        // 末尾の母音記号
        let vs = null;
        if (i < N && BN_VS[text[i]]) { vs = BN_VS[text[i]]; i++; }
        // 単語境界判定: 次が母音記号でなく、ベンガル文字でもなければ単語末
        const nextCh = i < N ? text[i] : '';
        const isFinal = !nextCh || !isBengaliLetter(nextCh) ||
                        nextCh === ' ' || /[,.;:!?\s]/.test(nextCh);
        result += clusterToKana(cluster, vs, isFinal);
        continue;
      }

      // それ以外(英字、記号、空白など)はそのまま
      result += ch;
      i++;
    }
    return result;
  }

  function clusterToKana(cluster, vs, isFinal) {
    // 単一子音
    if (cluster.length === 1) {
      const base = BN_CONS[cluster[0]];
      const row = KANA[base];
      if (!row) return cluster[0];
      if (vs) {
        const idx = VS_IDX[vs];
        return row[idx] || row[IMPLICIT_IDX];
      }
      // 母音記号なし
      if (isFinal) {
        // 特例: হ は語末でも母音(o)を保持
        if (base === 'h') return row[IMPLICIT_IDX];
        // 一般の語末: 母音を落として coda形(子音のみ)
        return row[CODA_IDX] || '';
      }
      // 語中: デフォルト(o-row)
      return row[IMPLICIT_IDX];
    }

    // 連結クラスタ(複数子音)
    let out = '';
    for (let k = 0; k < cluster.length - 1; k++) {
      const base = BN_CONS[cluster[k]];
      const nextBase = BN_CONS[cluster[k+1]];
      const row = KANA[base];
      if (!row) continue;

      // 鼻音 + 子音 → ン
      if (['n','m','ng'].includes(base)) {
        out += 'ン';
      }
      // 同子音重複(促音化)
      else if (base === nextBase && ['k','t','p','c','s','sh'].includes(base)) {
        out += 'ッ';
      }
      // r → 前置として ル (英borrowingに準ずる)
      else if (base === 'r') {
        out += 'ル';
      }
      else {
        out += row[CODA_IDX] || '';
      }
    }
    // 末尾子音 + 母音
    const last = cluster[cluster.length - 1];
    const lastBase = BN_CONS[last];
    const lastRow = KANA[lastBase];
    if (lastRow) {
      if (vs) {
        const idx = VS_IDX[vs];
        out += lastRow[idx] || lastRow[IMPLICIT_IDX];
      } else if (isFinal) {
        if (lastBase === 'h') out += lastRow[IMPLICIT_IDX];
        else out += lastRow[CODA_IDX] || '';
      } else {
        out += lastRow[IMPLICIT_IDX];
      }
    }
    return out;
  }

  // 公開API
  window.bnToKana = bnToKana;
})();
