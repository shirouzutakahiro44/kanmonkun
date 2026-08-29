import { useCallback, useEffect, useState } from 'react';
import { Card } from '../types/card';
import { getAllCards } from '../storage/cardStore';
import { getReviewState, recordReviewed } from '../storage/reviewStore';
import { getSettings } from '../storage/settingsStore';

function pickTodaysCards(
  cards: Card[],
  reviewState: Awaited<ReturnType<typeof getReviewState>>,
  count: number
): Card[] {
  const scored = cards.map((card) => {
    const state = reviewState[card.id];
    // 未出題（-Infinity）を最優先、以降は最終閲覧が古い順
    const lastSeenAt = state ? new Date(state.lastSeenAt).getTime() : -Infinity;
    return { card, lastSeenAt };
  });
  scored.sort((a, b) => a.lastSeenAt - b.lastSeenAt);
  return scored.slice(0, count).map((s) => s.card);
}

export function useSpiralReview() {
  const [todaysCards, setTodaysCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [allCards, reviewState, settings] = await Promise.all([
      getAllCards(),
      getReviewState(),
      getSettings(),
    ]);
    const filtered = allCards.filter((c) =>
      settings.enabledCategories.includes(c.category)
    );
    const pool = filtered.length > 0 ? filtered : allCards;
    setTodaysCards(pickTodaysCards(pool, reviewState, settings.cardsPerSession));
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markReviewed = useCallback(async (cardId: string) => {
    await recordReviewed(cardId);
  }, []);

  return { todaysCards, loading, markReviewed, reload: load };
}
