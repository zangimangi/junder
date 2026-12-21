import { useEffect, useRef, useState } from "react";

import type { Profile } from "../types/profile";
import { formatTime, type ChatMessage } from "../store";
import { BackIcon, SendIcon } from "./icons";
import { ProfileImage } from "./ProfileImage";
import "./ChatScreen.css";

type ChatScreenProps = {
  profile: Profile;
  messages: ChatMessage[];
  typing: boolean;
  onBack: () => void;
  onSend: (text: string) => void;
};

export function ChatScreen({
  profile,
  messages,
  typing,
  onBack,
  onSend,
}: ChatScreenProps): React.JSX.Element {
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, typing]);

  const submit = (): void => {
    const text = draft.trim();
    if (!text) {
      return;
    }
    setDraft("");
    onSend(text);
  };

  return (
    <div className="chat-screen">
      <div className="chat-header">
        <button type="button" className="chat-back" onClick={onBack} aria-label="戻る">
          <BackIcon size={24} />
        </button>
        <ProfileImage profile={profile} className="chat-header-avatar" />
        <span className="chat-header-name">
          {profile.name}, {profile.age}
        </span>
      </div>

      <div className="chat-messages" ref={scrollRef}>
        {messages.length === 0 && (
          <p className="chat-start-note">
            {profile.name}とマッチしました。最初のメッセージを送ってみよう
          </p>
        )}
        {messages.map((message, index) => {
          const isRead =
            message.from === "me" &&
            messages.slice(index + 1).some((later) => later.from === "them");
          return (
            <div
              key={message.id}
              className={`chat-row ${message.from === "me" ? "is-me" : "is-them"}`}
            >
              {message.from === "them" && (
                <ProfileImage profile={profile} alt="" className="chat-msg-avatar" />
              )}
              <div className="chat-bubble-wrap">
                <div className="chat-bubble">{message.text}</div>
                <span className="chat-meta">
                  {isRead && <span className="chat-read">既読</span>}
                  {formatTime(message.at)}
                </span>
              </div>
            </div>
          );
        })}
        {typing && (
          <div className="chat-row is-them">
            <ProfileImage profile={profile} alt="" className="chat-msg-avatar" />
            <div className="chat-bubble chat-typing" aria-label="入力中">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
      </div>

      <div className="chat-input-bar">
        <input
          type="text"
          className="chat-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              submit();
            }
          }}
          placeholder="メッセージを入力"
          aria-label="メッセージを入力"
        />
        <button
          type="button"
          className="chat-send"
          onClick={submit}
          disabled={!draft.trim()}
          aria-label="送信"
        >
          <SendIcon size={21} />
        </button>
      </div>
    </div>
  );
}
