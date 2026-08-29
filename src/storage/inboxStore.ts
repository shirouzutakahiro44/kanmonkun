import AsyncStorage from '@react-native-async-storage/async-storage';
import { InboxMemo } from '../types/inboxMemo';

const INBOX_MEMOS_KEY = '@kanmonkun/inboxMemos';

export async function getInboxMemos(): Promise<InboxMemo[]> {
  const raw = await AsyncStorage.getItem(INBOX_MEMOS_KEY);
  return raw ? (JSON.parse(raw) as InboxMemo[]) : [];
}

export async function addInboxMemo(input: {
  title: string;
  content: string;
  tags: string[];
}): Promise<InboxMemo> {
  const memos = await getInboxMemos();
  const newMemo: InboxMemo = {
    ...input,
    id: `inbox-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  await AsyncStorage.setItem(
    INBOX_MEMOS_KEY,
    JSON.stringify([newMemo, ...memos])
  );
  return newMemo;
}

export async function deleteInboxMemo(id: string): Promise<void> {
  const memos = await getInboxMemos();
  await AsyncStorage.setItem(
    INBOX_MEMOS_KEY,
    JSON.stringify(memos.filter((m) => m.id !== id))
  );
}
