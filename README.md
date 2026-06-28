# 基礎日本語学習辞典 ビューア (日本語–ベンガル語)

জাপানী-বাংলা প্রয়োগ অভিধান의 Web ビューア。本編辞書(2,816 見出し / p.1–923)と
**語例索引**(2,251 例 / p.924–952)をブラウザ上で横断検索できます。

> ⚠️ **著作権**: 辞書本文は © The Japan Foundation 1988。**個人学習用**です。
> 公開リポジトリ / GitHub Pages にすると内容がインターネット上で閲覧可能になります。
> 取り扱いにご注意ください(プライベートリポジトリ推奨)。

## 使い方

`viewer/index.html` をブラウザで開くだけです。`fetch` を使わず相対パスの
`<script src>` で読むため、ローカルファイルとして直接開いても動作します。

- ヘッダーの **📖 辞書 / 📑 語例索引** で表示を切替
- 検索: ローマ字 / かな / 漢字 / বাংলা を横断
- 「かな ON/OFF」でベンガル語のカナ発音表示を切替
- 辞書モードには学習(穴埋め・隠す)・10問テスト機能あり

## 構成

```
viewer/index.html       … ビューア本体(CSS/JS インライン)
viewer/bengali-kana.js  … ベンガル語→カナ自動変換(JICA表準拠)
data/entries.js         … 本編辞書データ window.DICT_DATA
data/goirei.js          … 語例索引データ window.GOIREI_DATA
```

データは元プロジェクトの Markdown ソース(`md_new/`, `md_index/`)から
`build_entries_js.py` / `build_goirei_js.py` で生成しています(本リポジトリには未収録)。

## GitHub Pages で公開する場合

リポジトリを Public にし、Settings → Pages → Deploy from a branch → `main` / `(root)`。
ビューアは `https://<user>.github.io/<repo>/viewer/` で開けます。
(※ 公開は上記の著作権に留意)
