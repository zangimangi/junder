/**
 * プロフィール画像の読み込み（自動）。
 *
 * src/data/images/ フォルダに入っている画像ファイル（jpg / jpeg / png / webp）を
 * すべて自動で読み込み、ファイル名で引けるようにしています。
 * ユーザーを追加するときに import 文を書く必要はありません。
 * profiles.ts の image にはファイル名（例 "jun8.jpg"）を文字列で書くだけです。
 *
 * 指定したファイル名の画像が存在しない場合は undefined を返し、
 * 表示側（ProfileImage）がイニシャル表示にフォールバックします。
 * ファイル名の綴りや拡張子を間違えても、ビルドエラーにはなりません。
 */
const imageModules = import.meta.glob<string>("./images/*.{jpg,jpeg,png,webp}", {
  eager: true,
  query: "?url",
  import: "default",
});

const imageByFileName: Record<string, string> = {};

for (const [path, url] of Object.entries(imageModules)) {
  const fileName = path.split("/").pop();
  if (fileName) {
    imageByFileName[fileName] = url;
  }
}

/** ファイル名（例 "jun1.png"）から画像URLを引く。見つからなければ undefined。 */
export function resolveProfileImage(fileName: string): string | undefined {
  return imageByFileName[fileName];
}
