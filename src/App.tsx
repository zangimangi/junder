import { useCallback, useEffect, useRef, useState } from "react";

import { Header } from "./components/Header";
import { Notification } from "./components/Notification";
import { SwipeCard, type ActionSignal, type CardAction } from "./components/SwipeCard";
import { MatchModal } from "./components/MatchModal";
import { ActionButtons } from "./components/ActionButtons";
import { InstallSheet } from "./components/InstallSheet";

import { profiles } from "./data/profiles";

import type { Profile } from "./types/profile";

import "./App.css";

type SwipeDirection = "left" | "right";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const detectStandalone = (): boolean => {
  if (typeof window === "undefined") {
    return false;
  }
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    nav.standalone === true
  );
};

const detectIOS = (): boolean => {
  if (typeof window === "undefined") {
    return false;
  }
  const ua = window.navigator.userAgent;
  return (
    /iphone|ipad|ipod/i.test(ua) ||
    (/macintosh/i.test(ua) && window.navigator.maxTouchPoints > 1)
  );
};

export default function App(): React.JSX.Element {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [history, setHistory] = useState<number[]>([]);

  const [matchedProfile, setMatchedProfile] = useState<Profile | null>(null);
  const [matchOpen, setMatchOpen] = useState<boolean>(false);

  const [notificationSeed, setNotificationSeed] = useState<number>(0);
  const [forcedNotification, setForcedNotification] = useState<string | null>(null);

  const [actionSignal, setActionSignal] = useState<ActionSignal | null>(null);
  const lastActionRef = useRef<CardAction>("like");

  const [isStandalone] = useState<boolean>(detectStandalone);
  const [isIOS] = useState<boolean>(detectIOS);
  const [installSheetOpen, setInstallSheetOpen] = useState<boolean>(false);
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const [hasInstallPrompt, setHasInstallPrompt] = useState<boolean>(false);

  useEffect(() => {
    const onBeforeInstallPrompt = (event: Event): void => {
      event.preventDefault();
      deferredPromptRef.current = event as BeforeInstallPromptEvent;
      setHasInstallPrompt(true);
    };
    const onAppInstalled = (): void => {
      deferredPromptRef.current = null;
      setHasInstallPrompt(false);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const handleInstall = useCallback(async (): Promise<void> => {
    const promptEvent = deferredPromptRef.current;
    if (promptEvent) {
      await promptEvent.prompt();
      try {
        await promptEvent.userChoice;
      } catch {
        // userChoice may reject in some browsers; the prompt itself is done.
      }
      deferredPromptRef.current = null;
      setHasInstallPrompt(false);
      return;
    }
    setInstallSheetOpen(true);
  }, []);

  const currentProfile: Profile = profiles[currentIndex];

  const advance = useCallback((): void => {
    setHistory((prev) => [...prev, currentIndex]);
    setCurrentIndex((prev) => (prev + 1) % profiles.length);
  }, [currentIndex]);

  const handleSwipe = useCallback(
    (direction: SwipeDirection): void => {
      const profile = profiles[currentIndex];
      const wasSuper = lastActionRef.current === "super";

      setForcedNotification(
        wasSuper && direction === "right"
          ? `${profile.name} にスーパーライクを送りました`
          : null
      );
      setNotificationSeed((prev) => prev + 1);
      lastActionRef.current = "like";

      if (direction === "right") {
        const matched = Math.random() < profile.matchRate;
        if (matched) {
          setMatchedProfile(profile);
          setMatchOpen(true);
          return;
        }
      }

      advance();
    },
    [currentIndex, advance]
  );

  const handleAction = useCallback((action: CardAction): void => {
    lastActionRef.current = action;
    setActionSignal((prev) => ({ action, nonce: (prev?.nonce ?? 0) + 1 }));
  }, []);

  const handleRewind = useCallback((): void => {
    setHistory((prev) => {
      if (prev.length === 0) {
        return prev;
      }
      const next = prev.slice(0, -1);
      setCurrentIndex(prev[prev.length - 1]);
      return next;
    });
  }, []);

  const closeMatch = (): void => {
    setMatchOpen(false);
    setMatchedProfile(null);
    advance();
  };

  const stackProfiles: Profile[] = [
    profiles[currentIndex],
    profiles[(currentIndex + 1) % profiles.length],
    profiles[(currentIndex + 2) % profiles.length],
  ];

  return (
    <div className="app">
      <div className="phone-frame">
        <Header showInstall={!isStandalone} onInstall={handleInstall} />

        <Notification key={notificationSeed} active={true} forcedMessage={forcedNotification} />

        <main className="main">
          <div className="card-stack">
            {stackProfiles
              .slice()
              .reverse()
              .map((profile, index) => {
                const isTopCard = profile.id === currentProfile.id;

                return (
                  <div
                    key={profile.id}
                    className="stack-layer"
                    style={{
                      zIndex: index,
                      transform: `scale(${1 - index * 0.04}) translateY(${index * 10}px)`,
                    }}
                  >
                    {isTopCard && (
                      <SwipeCard profile={profile} onSwipe={handleSwipe} actionSignal={actionSignal} />
                    )}

                    {!isTopCard && (
                      <div className="preview-card">
                        <img src={profile.image} alt={profile.name} className="preview-image" />
                      </div>
                    )}
                  </div>
                );
              })}
          </div>

          <ActionButtons onAction={handleAction} onRewind={handleRewind} canRewind={history.length > 0} />
        </main>

        <MatchModal open={matchOpen} profile={matchedProfile} onClose={closeMatch} />

        <InstallSheet open={installSheetOpen} isIOS={isIOS} onClose={() => setInstallSheetOpen(false)} />
      </div>
    </div>
  );
}
