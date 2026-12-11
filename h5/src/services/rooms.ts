import type { LocalText, Room, RoomTopic, Snapshot } from "./state";
import { BridgeError } from "./bridge";
import caseFold from "./room-case-fold.json" with { type: "json" };
import { simplifiedChinese } from "../locales/catalog";

// Preserve the former Swift en_US_POSIX case fold and Unicode White_Space
// semantics (not JS trim: FEFF is significant; NEL is whitespace).
const folds: Record<string, string> = caseFold;
export function normalizedRoomQuery(value: string): string {
  return Array.from(
    value
      .replace(/\p{White_Space}+/gu, " ")
      .replace(/^ | $/g, "")
      .normalize("NFC")
      .toLocaleLowerCase("en-US"),
    (letter) => folds[letter] ?? letter,
  )
    .join("")
    .normalize("NFC");
}

export function searchRooms(
  query: string,
  rooms: Room[],
  topics: RoomTopic[],
): Room[] {
  // The retired Bridge method accepted at most 500 Swift Characters.
  // Count graphemes, preserving Thai combining marks and emoji sequences.
  let length = 0;
  for (const _ of new Intl.Segmenter("en", { granularity: "grapheme" }).segment(
    query,
  )) {
    if (++length > 500) throw new BridgeError("rooms.loadFailed");
  }
  const key = normalizedRoomQuery(query);
  if (!key) return [];
  const matches = (value: LocalText | undefined) => {
    if (!value) return false;
    return [value.en, value.th, simplifiedChinese(value.en)].some(
      (text) => text && normalizedRoomQuery(text).includes(key),
    );
  };
  const matchingTopics = new Set(
    topics
      .filter((topic) => matches(topic.title))
      .map((topic) => topic.id),
  );
  // Preserve catalogue order. Recommendation-only tags never enter this index.
  return rooms.filter(
    (room) =>
      matches(room.title) ||
      matches(room.summary) ||
      room.topicIDs.some((id) => matchingTopics.has(id)),
  );
}

const tags = {
  L: "thoughtful_talk",
  Q: "quiet_moments",
  S: "small_wins",
  P: "at_your_pace",
} as const;
export function recommendedRooms(
  data: Snapshot,
  testID: string | undefined,
  all = false,
): Room[] {
  const result = testID ? data.mindRecords[testID]?.latest : undefined;
  if (
    !data.account ||
    !data.tests.some((test) => test.id === testID) ||
    !result ||
    !data.recommendationMetadata ||
    data.recommendationMetadata.version !== 1 ||
    !Object.hasOwn(tags, result.dimension)
  )
    throw new BridgeError("save.failed");
  const { tagsByRoomID } = data.recommendationMetadata;
  const interests = new Set(data.account.interestIDs ?? []);
  const score = (room: Room) =>
    new Set(room.topicIDs.filter((id) => interests.has(id))).size;
  return data.rooms
    .filter(
      (room) => all || tagsByRoomID[room.id]?.includes(tags[result.dimension]),
    )
    .sort((a, b) => {
      const difference = all ? 0 : score(b) - score(a);
      return difference || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    });
}
