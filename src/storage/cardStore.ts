import AsyncStorage from '@react-native-async-storage/async-storage';
import { Card } from '../types/card';
import { INITIAL_CARDS } from '../data/cards';

const USER_CARDS_KEY = '@kanmonkun/userCards';

async function getUserCards(): Promise<Card[]> {
  const raw = await AsyncStorage.getItem(USER_CARDS_KEY);
  return raw ? (JSON.parse(raw) as Card[]) : [];
}

export async function getAllCards(): Promise<Card[]> {
  const userCards = await getUserCards();
  return [...INITIAL_CARDS, ...userCards];
}

export async function addUserCard(
  input: Omit<Card, 'id' | 'isUserAdded' | 'createdAt'>
): Promise<Card> {
  const userCards = await getUserCards();
  const newCard: Card = {
    ...input,
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    isUserAdded: true,
    createdAt: new Date().toISOString(),
  };
  await AsyncStorage.setItem(
    USER_CARDS_KEY,
    JSON.stringify([...userCards, newCard])
  );
  return newCard;
}

export async function getAllCategories(): Promise<string[]> {
  const cards = await getAllCards();
  return Array.from(new Set(cards.map((c) => c.category)));
}
