import type { KeyChunk } from "../../types/recall";

export default function KeyChunksStrip({ chunks }: { chunks: KeyChunk[] }) {
  if (!chunks.length) return null;
  return <section className="study-subsection"><h3>Key chunks</h3>
    <div className="chunk-list">{chunks.map((chunk, i) =>
      <details className="chunk" key={`${chunk.phrase}-${i}`}>
        <summary>{chunk.phrase}</summary><p>{chunk.meaning}</p>
        <small>Source: “{chunk.source_segment}”</small>
      </details>)}</div>
  </section>;
}
