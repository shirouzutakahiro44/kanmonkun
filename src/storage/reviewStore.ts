import AsyncStorage from '@react-native-async-storage/async-storage';

const REVIEW_STATE_KEY = '@kanmonkun/reviewState';

export type CardReviewState = {
  lastSeenAt: string;
  seenCount: number;
};

type ReviewStateMap = Record<string, CardReviewState>;

export async function getReviewState(): Promise<ReviewStateMap> {
  const raw = await AsyncStorage.getItem(REVIEW_STATE_KEY);
  return raw ? (JSON.parse(raw) as ReviewStateMap) : {};
}

export async function recordReviewed(cardId: string): Promise<void> {
  const state = await getReviewState();
  const prev = state[cardId];
  state[cardId] = {
    lastSeenAt: new Date().toISOString(),
    seenCount: (prev?.seenCount ?? 0) + 1,
  };
  await AsyncStorage.setItem(REVIEW_STATE_KEY, JSON.stringify(state));
}
