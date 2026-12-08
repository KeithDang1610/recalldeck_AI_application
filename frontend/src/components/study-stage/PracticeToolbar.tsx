import { Eye, EyeOff, Volume2, Square, Check, RotateCcw } from "lucide-react";
import type { MasteryLevel } from "../../types/practice";

interface Props {
  hidden: boolean; onToggleHidden: () => void; onSpeak: () => void; onStop: () => void;
  speaking: boolean; mastery: MasteryLevel; onMastery: (level: MasteryLevel) => void;
}
export default function PracticeToolbar(props: Props) {
  return <div className="practice-toolbar">
    <button className="button button-ghost" onClick={props.onToggleHidden}>
      {props.hidden ? <Eye size={16} /> : <EyeOff size={16} />}{props.hidden ? "Reveal" : "Hide answer"}
    </button>
    <button className="button button-ghost" onClick={props.speaking ? props.onStop : props.onSpeak}>
      {props.speaking ? <Square size={15} /> : <Volume2 size={16} />}{props.speaking ? "Stop" : "Listen"}
    </button>
    <span className="toolbar-divider" />
    <span className="muted">How well do you know it?</span>
    <button className={`mastery-button ${props.mastery === "learning" ? "chosen" : ""}`}
      onClick={() => props.onMastery("learning")}><RotateCcw size={14} /> Learning</button>
    <button className={`mastery-button ${props.mastery === "known" ? "chosen" : ""}`}
      onClick={() => props.onMastery("known")}><Check size={14} /> Known</button>
  </div>;
}
