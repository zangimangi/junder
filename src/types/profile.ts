// プロフィールの型定義。
// 候補ユーザーの追加方法は src/data/profiles.ts の冒頭コメントを見てください。
export type Profile = {
  /** 識別番号（他の人と重複しない連番） */
  id: number;
  /** 名前 */
  name: string;
  /** 年齢 */
  age: number;
  /** 一言（自己紹介） */
  bio: string;
  /** 画像のファイル名（例 "jun1.png"。src/data/images/ に置いたファイル名を書く） */
  image: string;
  /** マッチ率 0〜1（いいねしたときにマッチする確率） */
  matchRate: number;
  /** 距離 km */
  distanceKm: number;
  /** 趣味タグ */
  tags: string[];
  /** マッチ後のチャットの自動返信 */
  replies: string[];
};

export type MyProfile = {
  name: string;
  age: number;
  bio: string;
  tags: string[];
};
