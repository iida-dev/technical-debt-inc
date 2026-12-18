# 月影麻雀

CPU 3人と対局する四人打ちリーチ麻雀です。音声はありません。

- 初回は東風戦です。「対局設定」で一局戦・東風戦・半荘戦と進行速度を選び、新しい対局を開始できます。
- 牌を一度押すと、その牌を切った後の向聴数と有効牌、または待ちが表示されます。同じ牌をもう一度押すと打牌します。
- チー・ポン・カンや和了が可能なときには手牌の下にボタンが出ます。リーチ宣言後は和了や暗槓の選択がある場合を除き自動でツモ切りします。
- 中央の牌はドラ表示牌です。赤牌各1枚、喰いタンあり。和了時に役、点数と点棒の移動を表示します。

ローカルではこのディレクトリで `python -m http.server 3000` を実行し、ブラウザーで http://localhost:3000/ を開きます。

## ライブラリ

ルール判定に @kobalab/majiang-core 1.4.1、CPU に @kobalab/majiang-ai 1.3.0 を使用しています。両方とも Satoshi Kobayashi 氏の MIT ライセンスです。ライセンス全文は ENGINE-LICENSE にあります。

engine.js は次のエントリを esbuild でバンドルしたものです。

```js
export {default as AI} from '@kobalab/majiang-ai';
export {default as M} from '@kobalab/majiang-core';
```

上記を entry.js として保存し、依存パッケージをインストールした環境で `esbuild entry.js --bundle --format=esm --minify --outfile=engine.js` を実行すると再生成できます。
