import type { Profile } from "../types/profile";
import "./CardMenuSheet.css";

type CardMenuSheetProps = {
  profile: Profile | null;
  onBlock: (profile: Profile) => void;
  onReport: (profile: Profile) => void;
  onClose: () => void;
};

export function CardMenuSheet({
  profile,
  onBlock,
  onReport,
  onClose,
}: CardMenuSheetProps): React.JSX.Element | null {
  if (profile === null) {
    return null;
  }

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div
        className="menu-sheet"
        role="dialog"
        aria-label={`${profile.name}のメニュー`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet-handle" />
        <p className="menu-sheet-name">{profile.name}</p>
        <button
          type="button"
          className="menu-sheet-item danger"
          onClick={() => onBlock(profile)}
        >
          ブロックする
        </button>
        <button
          type="button"
          className="menu-sheet-item danger"
          onClick={() => onReport(profile)}
        >
          通報する
        </button>
        <button type="button" className="menu-sheet-item" onClick={onClose}>
          キャンセル
        </button>
      </div>
    </div>
  );
}
