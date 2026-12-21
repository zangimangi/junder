# Junder

Tinder風UIのマッチングアプリ風Webアプリ（React + TypeScript + Vite）。
GitHub Pages で公開しています: https://zangimangi.github.io/junder/

スワイプ／マッチ判定／疑似チャット／絞り込みなどはすべてブラウザ内で完結し、
履歴やチャットは端末の localStorage に保存されます（サーバー送信なし）。

## ユーザーの追加方法

候補ユーザー（プロフィール）の追加は **`src/data/profiles.ts` の1ファイルだけ**を編集します。
ファイルの冒頭にも同じ手順と記入例が書いてあります。

1. **画像を置く**
   画像ファイル（jpg / jpeg / png / webp）を `src/data/images/` に置きます。
   例）`src/data/images/jun8.jpg`
   ※ import 文を書く必要はありません。フォルダに入れるだけで自動で読み込まれます。
2. **プロフィールを1件追加する**
   `src/data/profiles.ts` の `profiles` 配列の末尾に1件追加します。各項目の意味はファイル冒頭のコメント参照。
   ```ts
   {
     id: 8, // 既存の最大値 + 1（重複させない）
     name: "名前",
     age: 23,
     bio: "一言を書きます。",
     image: "jun8.jpg", // 手順1で置いた画像のファイル名
     matchRate: 0.6, // マッチ率 0〜1
     distanceKm: 3, // 距離 km
     tags: ["ゲーム", "映画"],
     replies: ["マッチありがとう！よろしくね", "返信その2", "返信その3", "返信その4"],
   },
   ```
   ※ ファイル名の綴りや拡張子を間違えてもビルドエラーにはなりません。その人だけ写真の代わりに名前の頭文字が表示されるので、公開後に気づいて直せます。
3. **push する**
   変更を push すると GitHub Pages に反映されます。

※ ユーザーの追加はこのコード経由のみです（アプリ内に追加フォームはありません）。

## 開発

```bash
npm install
npm run dev    # 開発サーバー
npm run build  # 型チェック + ビルド（出力先: docs/）
```
