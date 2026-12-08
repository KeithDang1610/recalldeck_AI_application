import type { RecallMode } from "../../types/practice";

interface Props { mode: RecallMode; onChange: (mode: RecallMode) => void; }

const modes: { id: RecallMode; label: string }[] = [
  { id: "full", label: "Full answer" }, { id: "pauses", label: "Pauses" },
  { id: "skeleton", label: "Skeleton" }, { id: "anchors", label: "Anchor cues" },
];

export default function RecallModeSwitcher({ mode, onChange }: Props) {
  return <div className="mode-switcher">{modes.map((item) =>
    <button key={item.id} className={mode === item.id ? "active" : ""}
      onClick={() => onChange(item.id)}>{item.label}</button>)}</div>;
}
