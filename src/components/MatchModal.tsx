import type { Profile } from "../types/profile";
import { FlameIcon } from "./icons";

import "./MatchModal.css";

type MatchModalProps = {
  open: boolean;
  profile: Profile | null;
  onClose: () => void;
};

export function MatchModal({
  open,
  profile,
  onClose,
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
          <img src={profile.image} alt={profile.name} />
        </div>

        <button type="button" className="match-button" onClick={onClose}>
          スワイプを続ける
        </button>
      </div>
    </div>
  );
}
