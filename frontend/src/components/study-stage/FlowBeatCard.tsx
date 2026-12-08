import type { FlowBeat } from "../../types/recall";

interface Props { beat: FlowBeat; index: number; hidden: boolean; }

export default function FlowBeatCard({ beat, index, hidden }: Props) {
  return <article className="beat-card">
    <div className="beat-number">{String(index + 1).padStart(2, "0")}</div>
    <div className="beat-content"><div className="beat-title">{beat.title}</div>
      <p>{hidden ? "••••••••••••••••••••" : beat.content}</p>
      <span className="anchor-tag">{beat.anchor}</span>
      <details><summary>View source segment</summary><blockquote>{beat.source_segment}</blockquote></details>
    </div>
  </article>;
}
