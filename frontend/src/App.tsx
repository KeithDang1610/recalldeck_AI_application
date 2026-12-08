import { useMemo, useState } from "react";
import { Brain, Lightbulb } from "lucide-react";
import TopBar from "./components/layout/TopBar";
import PasteTemplateBox from "./components/input-deck/PasteTemplateBox";
import ParsingProgress from "./components/input-deck/ParsingProgress";
import QuestionDeckList from "./components/input-deck/QuestionDeckList";
import RecallModeSwitcher from "./components/study-stage/RecallModeSwitcher";
import FlowBeatCard from "./components/study-stage/FlowBeatCard";
import KeyChunksStrip from "./components/study-stage/KeyChunksStrip";
import AnchorCue from "./components/study-stage/AnchorCue";
import PracticeToolbar from "./components/study-stage/PracticeToolbar";
import { useRecallStorage } from "./hooks/useRecallStorage";
import { useSpeech } from "./hooks/useSpeech";
import { parseQA } from "./services/parseApi";
import { exportDeck, importDeck } from "./utils/exportImport";
import { toPauseText, toSkeleton } from "./utils/textFormatter";
import type { RecallMode, MasteryLevel } from "./types/practice";
import type { ParseResponse } from "./types/parsing";
import type { RecallCard } from "./types/recall";
import "./styles.css";

/**
 * Backend IDs restart at Q001 for every parse request. Keep existing cards,
 * skip exact duplicates (same source hash), and assign a local suffix when a
 * new card collides with an existing record ID.
 */
function appendCardsWithoutCollisions(existing: RecallCard[], incoming: RecallCard[]): RecallCard[] {
  const merged = [...existing];
  const usedIds = new Set(existing.map((card) => card.record_id));
  const knownHashes = new Set(existing.map((card) => card.metadata.source_hash));

  for (const card of incoming) {
    if (knownHashes.has(card.metadata.source_hash)) continue;

    let uniqueId = card.record_id;
    let suffix = 2;
    while (usedIds.has(uniqueId)) {
      uniqueId = `${card.record_id}-${suffix}`;
      suffix += 1;
    }

    const savedCard = uniqueId === card.record_id ? card : { ...card, record_id: uniqueId };
    merged.push(savedCard);
    usedIds.add(uniqueId);
    knownHashes.add(card.metadata.source_hash);
  }

  return merged;
}

export default function App() {
  const { cards, setCards, progress, setProgress, deleteCard, clearCards } = useRecallStorage();
  const [rawText, setRawText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ParseResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(cards[0]?.record_id ?? null);
  const [mode, setMode] = useState<RecallMode>("full");
  const [hidden, setHidden] = useState(false);
  const { speak, stop, speaking } = useSpeech();

  const selected = useMemo(() => cards.find((card) => card.record_id === selectedId) ?? cards[0], [cards, selectedId]);
  const selectedProgress = selected ? progress[selected.record_id] : undefined;

  async function handleParse() {
    setLoading(true); setError(null); setResult(null);
    try {
      const response = await parseQA({
        raw_text: rawText,
        options: { extract_flow_beats: true, extract_anchors: true, extract_key_chunks: true },
      });
      setResult(response);
      const validated = response.records.filter((card) => card.metadata.status === "validated");
      const merged = appendCardsWithoutCollisions(cards, validated);
      setCards(merged);
      if (validated[0]) {
        const savedFirst = merged.find((card) => card.metadata.source_hash === validated[0].metadata.source_hash);
        if (savedFirst) setSelectedId(savedFirst.record_id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally { setLoading(false); }
  }

  async function handleImport(file: File) {
    try {
      const imported = await importDeck(file);
      const merged = appendCardsWithoutCollisions(cards, imported);
      setCards(merged);
      if (imported[0]) {
        const savedFirst = merged.find((card) => card.metadata.source_hash === imported[0].metadata.source_hash);
        if (savedFirst) setSelectedId(savedFirst.record_id);
      }
      setError(null);
    } catch (err) { setError(err instanceof Error ? err.message : "Import failed"); }
  }

  function setMastery(mastery: MasteryLevel) {
    if (!selected) return;
    setProgress((previous) => ({
      ...previous,
      [selected.record_id]: {
        mastery, practiceCount: (previous[selected.record_id]?.practiceCount ?? 0) + 1,
        lastPracticedAt: new Date().toISOString(),
      },
    }));
  }

  const answerForSpeech = selected?.original.answer ?? "";
  let displayAnswer = answerForSpeech;
  if (mode === "pauses") displayAnswer = toPauseText(answerForSpeech);
  if (mode === "skeleton") displayAnswer = toSkeleton(answerForSpeech);

  return <div className="app-shell">
    <TopBar onExport={() => exportDeck(cards)} onImport={handleImport} />
    <main className="workspace">
      <div className="left-column">
        <div className="intro"><span className="eyebrow">YOUR PERSONAL PRESENTATION COMPANION</span>
          <h1>Remember the <em>ideas.</em><br />Speak naturally.</h1>
          <p>Turn prepared answers into clear mental structures — not scripts to memorize.</p>
        </div>
        <PasteTemplateBox value={rawText} onChange={setRawText} onParse={handleParse}
          loading={loading} onLoadSample={() => setError(null)} />
        <ParsingProgress result={result} loading={loading} error={error} />
        <QuestionDeckList
          cards={cards}
          selectedId={selected?.record_id ?? null}
          onSelect={(id) => { setSelectedId(id); setHidden(false); setMode("full"); }}
          onDelete={(id) => {
            const remaining = cards.filter((card) => card.record_id !== id);
            deleteCard(id);
            if (selectedId === id) setSelectedId(remaining[0]?.record_id ?? null);
          }}
          onClearAll={() => { clearCards(); setSelectedId(null); setHidden(false); }}
        />
      </div>

      <div className="right-column">
        {!selected ? <section className="study-empty panel">
          <div className="empty-illustration"><Brain size={34} /></div>
          <h2>Your study space is ready</h2>
          <p>Build a deck from your prepared Q&A to see flow beats, anchors, and key chunks here.</p>
        </section> : <section className="study-panel panel">
          <div className="study-header"><div><span className="eyebrow">{selected.record_id} / STUDY CARD</span>
            <h2>{selected.original.question}</h2><div className="intent-line"><span>{selected.analysis.question_type}</span>
              {selected.analysis.intent && <span>· {selected.analysis.intent}</span>}</div></div>
            <span className="validated-label">✓ Validated</span></div>
          <RecallModeSwitcher mode={mode} onChange={(next) => { setMode(next); setHidden(false); }} />
          {mode === "anchors" ? <div className="study-subsection"><h3>Anchor cues</h3>
            <AnchorCue anchors={selected.analysis.anchors} /></div> :
            <div className="study-subsection"><div className="subsection-heading"><h3>
              {mode === "full" ? "Your original answer" : mode === "pauses" ? "Answer with pauses" : "Answer skeleton"}
            </h3><span className="source-note">Original wording preserved</span></div>
              <p className={`answer-text ${hidden ? "answer-hidden" : ""}`}>{hidden ? "Reveal the answer when you are ready to check your recall." : displayAnswer}</p>
            </div>}
          {mode !== "anchors" && <div className="study-subsection"><h3>Flow beats</h3>
            {selected.analysis.flow_beats.length ? selected.analysis.flow_beats.map((beat, index) =>
              <FlowBeatCard key={beat.beat_id} beat={beat} index={index} hidden={hidden} />) :
              <p className="muted">No flow beats available.</p>}
          </div>}
          <KeyChunksStrip chunks={selected.analysis.key_chunks} />
          <PracticeToolbar hidden={hidden} onToggleHidden={() => setHidden((v) => !v)}
            onSpeak={() => speak(answerForSpeech)} onStop={stop} speaking={speaking}
            mastery={selectedProgress?.mastery ?? "new"} onMastery={setMastery} />
          <div className="study-footer"><Lightbulb size={15} />
            Try recalling the next idea before revealing the full answer.</div>
        </section>}
      </div>
    </main>
    <footer className="app-footer">RecallDeck · Keep your original answer. Practice the structure.</footer>
  </div>;
}
