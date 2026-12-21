import { HeartIcon, NopeIcon, RewindIcon, StarIcon } from "./icons";
import type { CardAction } from "./SwipeCard";
import "./ActionButtons.css";

type ActionButtonsProps = {
  onAction: (action: CardAction) => void;
  onRewind: () => void;
  canRewind: boolean;
};

export function ActionButtons({
  onAction,
  onRewind,
  canRewind,
}: ActionButtonsProps): React.JSX.Element {
  return (
    <div className="action-buttons">
      <button
        type="button"
        className="action-button small rewind"
        onClick={onRewind}
        disabled={!canRewind}
        aria-label="巻き戻し"
      >
        <RewindIcon size={24} />
      </button>

      <button
        type="button"
        className="action-button large nope"
        onClick={() => onAction("nope")}
        aria-label="Nope"
      >
        <NopeIcon size={32} />
      </button>

      <button
        type="button"
        className="action-button small super"
        onClick={() => onAction("super")}
        aria-label="スーパーライク"
      >
        <StarIcon size={22} />
      </button>

      <button
        type="button"
        className="action-button large like"
        onClick={() => onAction("like")}
        aria-label="Like"
      >
        <HeartIcon size={32} />
      </button>
    </div>
  );
}
