import type { Profile } from "../types/profile";
import { formatTime, type ChatMessage, type MatchRecord } from "../store";
import "./MatchesScreen.css";

export type MatchListItem = {
  profile: Profile;
  match: MatchRecord;
  lastMessage: ChatMessage | null;
  unread: number;
  isNew: boolean;
};

type MatchesScreenProps = {
  items: MatchListItem[];
  onOpenChat: (profile: Profile) => void;
  onAddUser: () => void;
};

export function MatchesScreen({ items, onOpenChat, onAddUser }: MatchesScreenProps): React.JSX.Element {
  return (
    <div className="matches-screen">
      <div className="screen-heading-row">
        <h2 className="screen-heading">マッチ</h2>
        <button type="button" className="add-user-button" onClick={onAddUser}>
          ＋追加
        </button>
      </div>
      {items.length === 0 ? (
        <div className="screen-empty">
          <p className="screen-empty-title">まだマッチがありません</p>
          <p className="screen-empty-sub">いいねして相手とマッチしよう</p>
        </div>
      ) : (
      <ul className="match-list">
        {items.map(({ profile, match, lastMessage, unread, isNew }) => (
          <li key={profile.id}>
            <button
              type="button"
              className="match-row"
              onClick={() => onOpenChat(profile)}
            >
              <span className="match-avatar-wrap">
                <img src={profile.image} alt={profile.name} className="match-avatar" />
                {isNew && <span className="match-new-dot" />}
              </span>
              <span className="match-row-main">
                <span className="match-row-top">
                  <span className="match-name">{profile.name}</span>
                  <span className="match-time">
                    {formatTime(lastMessage ? lastMessage.at : match.at)}
                  </span>
                </span>
                <span className="match-row-bottom">
                  <span className={`match-preview${unread > 0 ? " is-unread" : ""}`}>
                    {lastMessage
                      ? `${lastMessage.from === "me" ? "あなた: " : ""}${lastMessage.text}`
                      : "マッチしました！メッセージを送ってみよう"}
                  </span>
                  {unread > 0 && <span className="match-unread-badge">{unread}</span>}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      )}
    </div>
  );
}
