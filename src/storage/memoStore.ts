import AsyncStorage from '@react-native-async-storage/async-storage';
import { PinnedMemo } from '../types/memo';

const PINNED_MEMOS_KEY = '@kanmonkun/pinnedMemos';

export async function getPinnedMemos(): Promise<PinnedMemo[]> {
  const raw = await AsyncStorage.getItem(PINNED_MEMOS_KEY);
  return raw ? (JSON.parse(raw) as PinnedMemo[]) : [];
}

export async function addPinnedMemo(text: string): Promise<PinnedMemo> {
  const memos = await getPinnedMemos();
  const newMemo: PinnedMemo = {
    id: `memo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    text,
    createdAt: new Date().toISOString(),
  };
  await AsyncStorage.setItem(
    PINNED_MEMOS_KEY,
    JSON.stringify([...memos, newMemo])
  );
  return newMemo;
}

export async function deletePinnedMemo(id: string): Promise<void> {
  const memos = await getPinnedMemos();
  await AsyncStorage.setItem(
    PINNED_MEMOS_KEY,
    JSON.stringify(memos.filter((m) => m.id !== id))
  );
}
