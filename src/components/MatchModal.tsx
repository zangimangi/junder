import type { Profile } from "../types/profile";
import { FlameIcon } from "./icons";
import { ProfileImage } from "./ProfileImage";

import "./MatchModal.css";

type MatchModalProps = {
  open: boolean;
  profile: Profile | null;
  onClose: () => void;
  onSendMessage?: (profile: Profile) => void;
};

export function MatchModal({
  open,
  profile,
  onClose,
  onSendMessage,
}: MatchModalProps): React.JSX.Element | null {
  if (!open || profile === null) {
    return null;
  }

  return (
    <div className="match-overlay">
      <div className="match-modal">
        <div className="match-flame">
          <FlameIcon size={44} />
        </div>
        <h1 className="match-title">It's a Match!</h1>

        <p className="match-sub">
          You and {profile.name} liked each other.
        </p>

        <div className="match-images">
          <ProfileImage profile={profile} />
        </div>

        {onSendMessage && (
          <button
            type="button"
            className="match-button"
            onClick={() => onSendMessage(profile)}
          >
            メッセージを送る
          </button>
        )}

        <button type="button" className="match-button secondary" onClick={onClose}>
          スワイプを続ける
        </button>
      </div>
    </div>
  );
}
