import type { RecallCard } from "../types/recall";

export function exportDeck(cards: RecallCard[]) {
  const blob = new Blob([JSON.stringify({
    app: "RecallDeck",
    version: 1,
    exportedAt: new Date().toISOString(),
    cards,
  }, null, 2)], { type: "application/json" });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `recalldeck-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export async function importDeck(file: File): Promise<RecallCard[]> {
  const parsed = JSON.parse(await file.text());
  const cards = Array.isArray(parsed) ? parsed : parsed.cards;
  if (!Array.isArray(cards)) throw new Error("Invalid RecallDeck JSON file.");
  return cards.filter((card) =>
    card?.record_id && card?.original?.question && card?.original?.answer
    && card?.metadata?.status === "validated"
  ) as RecallCard[];
}
