import { ChatIcon, FlameIcon, UserIcon } from "./icons";
import "./TabBar.css";

export type TabKey = "discover" | "matches" | "me";

type TabBarProps = {
  tab: TabKey;
  matchBadge: number;
  onChange: (tab: TabKey) => void;
};

export function TabBar({ tab, matchBadge, onChange }: TabBarProps): React.JSX.Element {
  return (
    <nav className="tab-bar" aria-label="メイン">
      <button
        type="button"
        className={`tab-item${tab === "discover" ? " is-active" : ""}`}
        onClick={() => onChange("discover")}
        aria-label="発見"
      >
        <FlameIcon size={27} />
        <span>発見</span>
      </button>

      <button
        type="button"
        className={`tab-item${tab === "matches" ? " is-active" : ""}`}
        onClick={() => onChange("matches")}
        aria-label="マッチ"
      >
        <span className="tab-icon-wrap">
          <ChatIcon size={26} />
          {matchBadge > 0 && <span className="tab-badge">{matchBadge}</span>}
        </span>
        <span>マッチ</span>
      </button>

      <button
        type="button"
        className={`tab-item${tab === "me" ? " is-active" : ""}`}
        onClick={() => onChange("me")}
        aria-label="プロフィール"
      >
        <UserIcon size={26} />
        <span>プロフィール</span>
      </button>
    </nav>
  );
}
