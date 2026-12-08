import { CheckCircle2, Trash2 } from "lucide-react";
import type { RecallCard } from "../../types/recall";

interface Props {
  cards: RecallCard[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export default function QuestionDeckList({
  cards,
  selectedId,
  onSelect,
  onDelete,
  onClearAll,
}: Props) {
  function confirmDelete(recordId: string) {
    if (window.confirm(`Delete ${recordId} from your RecallDeck?`)) {
      onDelete(recordId);
    }
  }

  function confirmClearAll() {
    if (window.confirm(`Delete all ${cards.length} records? This cannot be undone.`)) {
      onClearAll();
    }
  }

  return (
    <section className="panel deck-panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">02 / YOUR DECK</span>
          <h2>Question deck <span className="count-pill">{cards.length}</span></h2>
        </div>
        {cards.length > 0 && (
          <button className="clear-deck-button" onClick={confirmClearAll} type="button">
            <Trash2 size={13} /> Clear all
          </button>
        )}
      </div>

      {cards.length === 0 ? (
        <div className="empty-state">Your validated questions will appear here.</div>
      ) : (
        <div className="question-list">
          {cards.map((card) => (
            <div className="question-row" key={card.record_id}>
              <button
                type="button"
                className={`question-item ${selectedId === card.record_id ? "selected" : ""}`}
                onClick={() => onSelect(card.record_id)}
              >
                <span className="question-status"><CheckCircle2 size={17} /></span>
                <span className="question-copy">
                  <small>{card.record_id} · {card.analysis.question_type}</small>
                  <b>{card.original.question}</b>
                </span>
                <span className="question-arrow">→</span>
              </button>
              <button
                type="button"
                className="delete-card-button"
                title={`Delete ${card.record_id}`}
                aria-label={`Delete ${card.record_id}`}
                onClick={() => confirmDelete(card.record_id)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
