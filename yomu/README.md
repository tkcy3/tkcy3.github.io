# よむ

読みづらい記事ページを、本文だけの読みやすい表示に切り替えるブックマークレット。

- 登録ページ: https://tkcy3.github.io/yomu/
- `yomu.js`: 本体。ブックマークの読み込み用コードが毎回これを読み込む（`src/full.js` から作る）
- `src/mini.js`: 本体を読み込めないサイト用の軽量版「よむ軽」（ブックマークに丸ごと入れるため5,000文字未満）

作り直すとき（Node.js）:

```
npm install @mozilla/readability terser
node src/build-full.mjs   # yomu.js と読み込み用コード
node src/build-mini.mjs   # 軽量版
```

本体には Mozilla Readability（Apache License 2.0）を含む。
