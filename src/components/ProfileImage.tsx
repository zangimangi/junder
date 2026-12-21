import { resolveProfileImage } from "../data/images";
import type { Profile } from "../types/profile";

import "./ProfileImage.css";

type ProfileImageProps = {
  profile: Profile;
  className?: string;
  alt?: string;
};

/**
 * プロフィール画像。profile.image はファイル名（例 "jun1.png"）。
 * 画像ファイルが見つからない場合は、名前の頭文字を表示する
 * プレースホルダーにフォールバックする（画面全体は壊れない）。
 */
export function ProfileImage({ profile, className, alt }: ProfileImageProps): React.JSX.Element {
  const src = resolveProfileImage(profile.image);

  if (src) {
    return <img src={src} alt={alt ?? profile.name} className={className} draggable={false} />;
  }

  return (
    <div
      className={`profile-image-fallback${className ? ` ${className}` : ""}`}
      role="img"
      aria-label={alt ?? profile.name}
    >
      {profile.name.charAt(0)}
    </div>
  );
}
