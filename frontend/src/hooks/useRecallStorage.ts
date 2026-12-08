import { useEffect, useState } from "react";
import type { RecallCard } from "../types/recall";
import type { PracticeProgress } from "../types/practice";

// Keep these keys stable so existing browser data remains compatible.
const DECK_KEY = "recalldeck.cards.v1";
const PROGRESS_KEY = "recalldeck.progress.v1";
const LEGACY_DECK_KEY = "recalldeck_cards_v1";

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error(`RecallDeck could not read ${key} from localStorage.`, error);
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // This can happen when browser storage is disabled or its quota is exceeded.
    console.error(`RecallDeck could not save ${key} to localStorage.`, error);
  }
}

export function useRecallStorage() {
  const [cards, setCards] = useState<RecallCard[]>(() =>
    readJSON(DECK_KEY, readJSON(LEGACY_DECK_KEY, []))
  );
  const [progress, setProgress] = useState<PracticeProgress>(
    () => readJSON(PROGRESS_KEY, {})
  );

  // Persist every deck/progress change, including deletes and practice updates.
  useEffect(() => writeJSON(DECK_KEY, cards), [cards]);
  useEffect(() => writeJSON(PROGRESS_KEY, progress), [progress]);

  function deleteCard(recordId: string) {
    setCards((current) => current.filter((card) => card.record_id !== recordId));
    setProgress((current) => {
      const next = { ...current };
      delete next[recordId];
      return next;
    });
  }

  function clearCards() {
    setCards([]);
    setProgress({});
  }

  return { cards, setCards, progress, setProgress, deleteCard, clearCards };
}
