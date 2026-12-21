import type { MyProfile, Profile } from "./types/profile";

export type SwipeAction = "like" | "pass" | "super";

export type SwipeRecord = {
  profileId: number;
  action: SwipeAction;
  at: number;
};

export type ChatMessage = {
  id: string;
  from: "me" | "them";
  text: string;
  at: number;
};

export type MatchRecord = {
  profileId: number;
  at: number;
};

export type Filters = {
  maxDistance: number;
  tag: string | null;
};

export type JunderState = {
  swipes: SwipeRecord[];
  matches: MatchRecord[];
  chats: Record<number, ChatMessage[]>;
  unread: Record<number, number>;
  newMatches: number[];
  myProfile: MyProfile;
  filters: Filters;
  blocked: number[];
  reported: number[];
  customProfiles: Profile[];
};

export const STORAGE_KEY = "junder-v1";
export const MAX_DISTANCE_LIMIT = 50;

export const defaultMyProfile: MyProfile = {
  name: "あなた",
  age: 25,
  bio: "",
  tags: [],
};

export const defaultState: JunderState = {
  swipes: [],
  matches: [],
  chats: {},
  unread: {},
  newMatches: [],
  myProfile: defaultMyProfile,
  filters: { maxDistance: MAX_DISTANCE_LIMIT, tag: null },
  blocked: [],
  reported: [],
  customProfiles: [],
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const toNumberArray = (value: unknown): number[] =>
  Array.isArray(value)
    ? value.filter((item): item is number => typeof item === "number")
    : [];

const toStringArray = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];

export function loadState(): JunderState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return defaultState;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return defaultState;
    }

    const myProfileRaw = isRecord(parsed.myProfile) ? parsed.myProfile : {};
    const filtersRaw = isRecord(parsed.filters) ? parsed.filters : {};

    const swipes: SwipeRecord[] = Array.isArray(parsed.swipes)
      ? parsed.swipes.filter(
          (item): item is SwipeRecord =>
            isRecord(item) &&
            typeof item.profileId === "number" &&
            (item.action === "like" || item.action === "pass" || item.action === "super") &&
            typeof item.at === "number"
        )
      : [];

    const matches: MatchRecord[] = Array.isArray(parsed.matches)
      ? parsed.matches.filter(
          (item): item is MatchRecord =>
            isRecord(item) &&
            typeof item.profileId === "number" &&
            typeof item.at === "number"
        )
      : [];

    const chats: Record<number, ChatMessage[]> = {};
    if (isRecord(parsed.chats)) {
      for (const [key, value] of Object.entries(parsed.chats)) {
        const id = Number(key);
        if (!Number.isFinite(id) || !Array.isArray(value)) {
          continue;
        }
        chats[id] = value.filter(
          (item): item is ChatMessage =>
            isRecord(item) &&
            typeof item.id === "string" &&
            (item.from === "me" || item.from === "them") &&
            typeof item.text === "string" &&
            typeof item.at === "number"
        );
      }
    }

    const unread: Record<number, number> = {};
    if (isRecord(parsed.unread)) {
      for (const [key, value] of Object.entries(parsed.unread)) {
        const id = Number(key);
        if (Number.isFinite(id) && typeof value === "number" && value > 0) {
          unread[id] = value;
        }
      }
    }

    return {
      swipes,
      matches,
      chats,
      unread,
      newMatches: toNumberArray(parsed.newMatches),
      myProfile: {
        name: typeof myProfileRaw.name === "string" ? myProfileRaw.name : defaultMyProfile.name,
        age: typeof myProfileRaw.age === "number" ? myProfileRaw.age : defaultMyProfile.age,
        bio: typeof myProfileRaw.bio === "string" ? myProfileRaw.bio : defaultMyProfile.bio,
        tags: toStringArray(myProfileRaw.tags),
      },
      filters: {
        maxDistance:
          typeof filtersRaw.maxDistance === "number"
            ? Math.min(Math.max(filtersRaw.maxDistance, 1), MAX_DISTANCE_LIMIT)
            : MAX_DISTANCE_LIMIT,
        tag: typeof filtersRaw.tag === "string" ? filtersRaw.tag : null,
      },
      blocked: toNumberArray(parsed.blocked),
      reported: toNumberArray(parsed.reported),
      customProfiles: Array.isArray(parsed.customProfiles)
        ? parsed.customProfiles.filter(
            (item): item is Profile =>
              isRecord(item) &&
              typeof item.id === "number" &&
              typeof item.name === "string" &&
              typeof item.age === "number" &&
              typeof item.bio === "string" &&
              typeof item.image === "string" &&
              item.image.startsWith("data:image/") &&
              typeof item.matchRate === "number" &&
              typeof item.distanceKm === "number" &&
              Array.isArray(item.tags) &&
              Array.isArray(item.replies)
          )
        : [],
    };
  } catch {
    return defaultState;
  }
}

export function saveState(state: JunderState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage may be unavailable (private mode quota etc.); the app keeps running in memory.
  }
}

let messageCounter = 0;

export function createMessage(from: "me" | "them", text: string): ChatMessage {
  messageCounter += 1;
  return {
    id: `${Date.now()}-${messageCounter}`,
    from,
    text,
    at: Date.now(),
  };
}

export function formatTime(at: number): string {
  const date = new Date(at);
  const now = new Date();
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  if (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  ) {
    return `${hh}:${mm}`;
  }
  return `${date.getMonth() + 1}/${date.getDate()} ${hh}:${mm}`;
}
