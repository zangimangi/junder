import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Header } from "./components/Header";
import { Notification } from "./components/Notification";
import { SwipeCard, type ActionSignal, type CardAction } from "./components/SwipeCard";
import { MatchModal } from "./components/MatchModal";
import { ActionButtons } from "./components/ActionButtons";
import { InstallSheet } from "./components/InstallSheet";
import { TabBar, type TabKey } from "./components/TabBar";
import { MatchesScreen, type MatchListItem } from "./components/MatchesScreen";
import { ChatScreen } from "./components/ChatScreen";
import { ProfileScreen } from "./components/ProfileScreen";
import { FilterSheet } from "./components/FilterSheet";
import { CardMenuSheet } from "./components/CardMenuSheet";
import { AddUserSheet } from "./components/AddUserSheet";

import { allTags, profiles } from "./data/profiles";
import {
  createMessage,
  loadState,
  saveState,
  type JunderState,
} from "./store";

import type { MyProfile, Profile } from "./types/profile";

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

const findIn = (list: Profile[], id: number): Profile | undefined =>
  list.find((profile) => profile.id === id);

export default function App(): React.JSX.Element {
  const [store, setStore] = useState<JunderState>(loadState);
  const [tab, setTab] = useState<TabKey>("discover");
  const [openChatId, setOpenChatId] = useState<number | null>(null);
  const [typingId, setTypingId] = useState<number | null>(null);

  const [matchedProfile, setMatchedProfile] = useState<Profile | null>(null);
  const [matchOpen, setMatchOpen] = useState<boolean>(false);

  const [notificationSeed, setNotificationSeed] = useState<number>(0);
  const [forcedNotification, setForcedNotification] = useState<string | null>(null);

  const [actionSignal, setActionSignal] = useState<ActionSignal | null>(null);
  const lastActionRef = useRef<CardAction>("like");

  const [filterOpen, setFilterOpen] = useState<boolean>(false);
  const [menuProfile, setMenuProfile] = useState<Profile | null>(null);
  const [addUserOpen, setAddUserOpen] = useState<boolean>(false);

  const [isStandalone] = useState<boolean>(detectStandalone);
  const [isIOS] = useState<boolean>(detectIOS);
  const [installSheetOpen, setInstallSheetOpen] = useState<boolean>(false);
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const [, setHasInstallPrompt] = useState<boolean>(false);

  const openChatIdRef = useRef<number | null>(null);
  openChatIdRef.current = openChatId;
  const replyTimersRef = useRef<number[]>([]);

  useEffect(() => {
    saveState(store);
  }, [store]);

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

  useEffect(() => {
    const timers = replyTimersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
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

  const notify = useCallback((message: string | null): void => {
    setForcedNotification(message);
    setNotificationSeed((prev) => prev + 1);
  }, []);

  // ---- deck ----

  const allProfiles = useMemo<Profile[]>(
    () => [...profiles, ...store.customProfiles],
    [store.customProfiles]
  );

  const candidates = useMemo<Profile[]>(() => {
    const swipedIds = new Set(store.swipes.map((record) => record.profileId));
    return allProfiles.filter(
      (profile) =>
        !swipedIds.has(profile.id) &&
        !store.blocked.includes(profile.id) &&
        !store.reported.includes(profile.id) &&
        profile.distanceKm <= store.filters.maxDistance &&
        (store.filters.tag === null || profile.tags.includes(store.filters.tag))
    );
  }, [allProfiles, store.swipes, store.blocked, store.reported, store.filters]);

  const currentProfile: Profile | undefined = candidates[0];
  const stackProfiles = candidates.slice(0, 3);
  const canRewind = store.swipes.length > 0;
  const filterActive =
    store.filters.maxDistance < 50 || store.filters.tag !== null;
  const allSeen =
    allProfiles.every(
      (profile) =>
        store.swipes.some((record) => record.profileId === profile.id) ||
        store.blocked.includes(profile.id) ||
        store.reported.includes(profile.id)
    );

  const handleSwipe = useCallback(
    (direction: SwipeDirection): void => {
      const profile = currentProfile;
      if (!profile) {
        return;
      }
      const wasSuper = lastActionRef.current === "super";
      const action = direction === "left" ? "pass" : wasSuper ? "super" : "like";
      lastActionRef.current = "like";

      notify(
        wasSuper && direction === "right"
          ? `${profile.name} にスーパーライクを送りました`
          : null
      );

      let matched = false;
      if (direction === "right") {
        const alreadyMatched = store.matches.some(
          (match) => match.profileId === profile.id
        );
        matched = !alreadyMatched && Math.random() < profile.matchRate;
      }

      setStore((prev) => {
        const next: JunderState = {
          ...prev,
          swipes: [
            ...prev.swipes,
            { profileId: profile.id, action, at: Date.now() },
          ],
        };
        if (matched) {
          next.matches = [...prev.matches, { profileId: profile.id, at: Date.now() }];
          next.newMatches = [...prev.newMatches, profile.id];
        }
        return next;
      });

      if (matched) {
        setMatchedProfile(profile);
        setMatchOpen(true);
      }
    },
    [currentProfile, store.matches, notify]
  );

  const handleAction = useCallback((action: CardAction): void => {
    lastActionRef.current = action;
    setActionSignal((prev) => ({ action, nonce: (prev?.nonce ?? 0) + 1 }));
  }, []);

  const handleRewind = useCallback((): void => {
    setStore((prev) => {
      const last = prev.swipes[prev.swipes.length - 1];
      if (!last) {
        return prev;
      }
      const next: JunderState = {
        ...prev,
        swipes: prev.swipes.slice(0, -1),
      };
      // Undoing a like/super that created a match removes the match and its chat.
      if (
        last.action !== "pass" &&
        prev.matches.some((match) => match.profileId === last.profileId)
      ) {
        next.matches = prev.matches.filter(
          (match) => match.profileId !== last.profileId
        );
        const chats = { ...prev.chats };
        delete chats[last.profileId];
        next.chats = chats;
        const unread = { ...prev.unread };
        delete unread[last.profileId];
        next.unread = unread;
        next.newMatches = prev.newMatches.filter((id) => id !== last.profileId);
      }
      return next;
    });
    if (openChatIdRef.current !== null) {
      setOpenChatId(null);
    }
  }, []);

  const resetSwipes = useCallback((): void => {
    setStore((prev) => ({ ...prev, swipes: [] }));
  }, []);

  const closeMatch = (): void => {
    setMatchOpen(false);
    setMatchedProfile(null);
  };

  // ---- chat ----

  const openChat = useCallback((profile: Profile): void => {
    setStore((prev) => {
      if (!prev.unread[profile.id] && !prev.newMatches.includes(profile.id)) {
        return prev;
      }
      const unread = { ...prev.unread };
      delete unread[profile.id];
      return {
        ...prev,
        unread,
        newMatches: prev.newMatches.filter((id) => id !== profile.id),
      };
    });
    setOpenChatId(profile.id);
  }, []);

  const sendMessage = useCallback(
    (profile: Profile, text: string): void => {
      setStore((prev) => ({
        ...prev,
        chats: {
          ...prev.chats,
          [profile.id]: [...(prev.chats[profile.id] ?? []), createMessage("me", text)],
        },
      }));

      setTypingId(profile.id);
      const delay = 1600 + Math.random() * 1800;
      const timer = window.setTimeout(() => {
        setTypingId((prev) => (prev === profile.id ? null : prev));
        setStore((prev) => {
          if (prev.blocked.includes(profile.id)) {
            return prev;
          }
          const history = prev.chats[profile.id] ?? [];
          const lastThem = [...history].reverse().find((m) => m.from === "them");
          const pool = profile.replies.filter((reply) => reply !== lastThem?.text);
          const reply =
            pool[Math.floor(Math.random() * pool.length)] ?? profile.replies[0];
          const next: JunderState = {
            ...prev,
            chats: {
              ...prev.chats,
              [profile.id]: [...history, createMessage("them", reply)],
            },
          };
          if (openChatIdRef.current !== profile.id) {
            next.unread = {
              ...prev.unread,
              [profile.id]: (prev.unread[profile.id] ?? 0) + 1,
            };
          }
          return next;
        });
      }, delay);
      replyTimersRef.current.push(timer);
    },
    []
  );

  // ---- block / report ----

  const handleBlock = useCallback(
    (profile: Profile): void => {
      setMenuProfile(null);
      setStore((prev) => {
        const chats = { ...prev.chats };
        delete chats[profile.id];
        const unread = { ...prev.unread };
        delete unread[profile.id];
        return {
          ...prev,
          blocked: prev.blocked.includes(profile.id)
            ? prev.blocked
            : [...prev.blocked, profile.id],
          matches: prev.matches.filter((match) => match.profileId !== profile.id),
          chats,
          unread,
          newMatches: prev.newMatches.filter((id) => id !== profile.id),
        };
      });
      if (openChatIdRef.current === profile.id) {
        setOpenChatId(null);
      }
      notify(`${profile.name}をブロックしました`);
    },
    [notify]
  );

  const handleReport = useCallback(
    (profile: Profile): void => {
      setMenuProfile(null);
      setStore((prev) => ({
        ...prev,
        reported: prev.reported.includes(profile.id)
          ? prev.reported
          : [...prev.reported, profile.id],
      }));
      notify("通報を受け付けました");
    },
    [notify]
  );

  // ---- custom profiles ----

  const addCustomProfile = useCallback(
    (profile: Profile): void => {
      setStore((prev) => ({
        ...prev,
        customProfiles: [...prev.customProfiles, profile],
      }));
      notify(`${profile.name}を追加しました`);
    },
    [notify]
  );

  const deleteCustomProfile = useCallback((profile: Profile): void => {
    setStore((prev) => {
      const chats = { ...prev.chats };
      delete chats[profile.id];
      const unread = { ...prev.unread };
      delete unread[profile.id];
      return {
        ...prev,
        customProfiles: prev.customProfiles.filter((item) => item.id !== profile.id),
        swipes: prev.swipes.filter((record) => record.profileId !== profile.id),
        matches: prev.matches.filter((match) => match.profileId !== profile.id),
        chats,
        unread,
        newMatches: prev.newMatches.filter((id) => id !== profile.id),
        blocked: prev.blocked.filter((id) => id !== profile.id),
        reported: prev.reported.filter((id) => id !== profile.id),
      };
    });
  }, []);

  // ---- tabs ----

  const handleTabChange = useCallback(
    (next: TabKey): void => {
      setTab(next);
      setOpenChatId(null);
      if (next === "matches") {
        setStore((prev) =>
          prev.newMatches.length === 0 ? prev : { ...prev, newMatches: [] }
        );
      }
    },
    []
  );

  const matchBadge = useMemo(() => {
    const unreadTotal = Object.values(store.unread).reduce((sum, n) => sum + n, 0);
    return unreadTotal + store.newMatches.length;
  }, [store.unread, store.newMatches]);

  const matchItems = useMemo<MatchListItem[]>(() => {
    return store.matches
      .map((match) => {
        const profile = findIn(allProfiles, match.profileId);
        if (!profile) {
          return null;
        }
        const history = store.chats[match.profileId] ?? [];
        return {
          profile,
          match,
          lastMessage: history[history.length - 1] ?? null,
          unread: store.unread[match.profileId] ?? 0,
          isNew: store.newMatches.includes(match.profileId),
        } as MatchListItem;
      })
      .filter((item): item is MatchListItem => item !== null)
      .sort((a, b) => {
        const aAt = a.lastMessage ? a.lastMessage.at : a.match.at;
        const bAt = b.lastMessage ? b.lastMessage.at : b.match.at;
        return bAt - aAt;
      });
  }, [allProfiles, store.matches, store.chats, store.unread, store.newMatches]);

  const openChatProfile =
    openChatId !== null ? findIn(allProfiles, openChatId) : undefined;
  const showChat = tab === "matches" && openChatProfile !== undefined;

  return (
    <div className="app">
      <div className="phone-frame">
        <Header
          showInstall={!isStandalone}
          onInstall={handleInstall}
          onFilter={tab === "discover" && !showChat ? () => setFilterOpen(true) : undefined}
          filterActive={filterActive}
        />

        <Notification key={notificationSeed} active={true} forcedMessage={forcedNotification} />

        {showChat ? (
          <ChatScreen
            profile={openChatProfile}
            messages={store.chats[openChatProfile.id] ?? []}
            typing={typingId === openChatProfile.id}
            onBack={() => setOpenChatId(null)}
            onSend={(text) => sendMessage(openChatProfile, text)}
          />
        ) : tab === "discover" ? (
          <main className="main">
            {currentProfile ? (
              <>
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
                            <SwipeCard
                              profile={profile}
                              onSwipe={handleSwipe}
                              actionSignal={actionSignal}
                              onMenu={setMenuProfile}
                            />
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

                <ActionButtons onAction={handleAction} onRewind={handleRewind} canRewind={canRewind} />
              </>
            ) : (
              <div className="deck-empty">
                {allSeen ? (
                  <>
                    <p className="deck-empty-title">全員チェックしました</p>
                    <p className="deck-empty-sub">スワイプ履歴をリセットすると、もう一度最初から見られます</p>
                    <button type="button" className="deck-empty-button" onClick={resetSwipes}>
                      リセットする
                    </button>
                    <button type="button" className="deck-empty-link" onClick={() => setAddUserOpen(true)}>
                      ユーザーを追加する
                    </button>
                  </>
                ) : (
                  <>
                    <p className="deck-empty-title">条件に合う相手がいません</p>
                    <p className="deck-empty-sub">絞り込みの条件をゆるめてみてください</p>
                    <button type="button" className="deck-empty-button" onClick={() => setFilterOpen(true)}>
                      条件を変更する
                    </button>
                    {canRewind && (
                      <button type="button" className="deck-empty-link" onClick={resetSwipes}>
                        スワイプ履歴をリセット
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </main>
        ) : tab === "matches" ? (
          <MatchesScreen
            items={matchItems}
            onOpenChat={openChat}
            onAddUser={() => setAddUserOpen(true)}
          />
        ) : (
          <ProfileScreen
            myProfile={store.myProfile}
            tagPool={allTags}
            onSave={(profile: MyProfile) =>
              setStore((prev) => ({ ...prev, myProfile: profile }))
            }
            onResetSwipes={resetSwipes}
            customProfiles={store.customProfiles}
            onDeleteCustom={deleteCustomProfile}
          />
        )}

        {!showChat && (
          <TabBar tab={tab} matchBadge={matchBadge} onChange={handleTabChange} />
        )}

        <MatchModal
          open={matchOpen}
          profile={matchedProfile}
          onClose={closeMatch}
          onSendMessage={(profile) => {
            closeMatch();
            setTab("matches");
            openChat(profile);
          }}
        />

        <FilterSheet
          open={filterOpen}
          filters={store.filters}
          tags={allTags}
          onChange={(filters) => setStore((prev) => ({ ...prev, filters }))}
          onClose={() => setFilterOpen(false)}
        />

        <CardMenuSheet
          profile={menuProfile}
          onBlock={handleBlock}
          onReport={handleReport}
          onClose={() => setMenuProfile(null)}
        />

        <AddUserSheet
          open={addUserOpen}
          onAdd={addCustomProfile}
          onClose={() => setAddUserOpen(false)}
        />

        <InstallSheet open={installSheetOpen} isIOS={isIOS} onClose={() => setInstallSheetOpen(false)} />
      </div>
    </div>
  );
}
