import { useEffect, useState, type JSX } from "react";

import "./Notification.css";

type NotificationProps = {
  active: boolean;
  forcedMessage?: string | null;
};

const notifications: string[] = [
  "ジュン liked you",
  "Hiro sent you a super like",
  "Jun viewed your profile",
  "ヒロキ liked you",
  "たかだ sent a message",
];

export const Notification = ({
  active,
  forcedMessage,
}: NotificationProps): JSX.Element | null => {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!active) {
      return;
    }

    const next =
      forcedMessage ??
      notifications[Math.floor(Math.random() * notifications.length)];

    setMessage(next);

    const timer = window.setTimeout(() => {
      setMessage("");
    }, 3000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [active, forcedMessage]);

  if (!message) {
    return null;
  }

  return <div className="notification">{message}</div>;
};
