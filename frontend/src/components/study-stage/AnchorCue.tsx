import type { Anchor } from "../../types/recall";

export default function AnchorCue({ anchors }: { anchors: Anchor[] }) {
  if (!anchors.length) return <p className="muted">No anchor cues were extracted for this answer.</p>;
  return <div className="anchor-cues">{anchors.map((anchor, i) =>
    <span className="anchor-cue" key={`${anchor.text}-${i}`} title={anchor.source_segment}>{anchor.text}</span>)}</div>;
}
