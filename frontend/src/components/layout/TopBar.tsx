import { BookOpen, Download, Upload } from "lucide-react";

interface Props {
  onExport: () => void;
  onImport: (file: File) => void;
}

export default function TopBar({ onExport, onImport }: Props) {
  return (
    <header className="topbar">
      <div className="brand"><span className="brand-mark"><BookOpen size={19} /></span>
        <span>RecallDeck</span><small>Think in ideas, not scripts.</small>
      </div>
      <div className="top-actions">
        <button className="button button-ghost" onClick={onExport}><Download size={16} /> Export</button>
        <label className="button button-ghost file-button"><Upload size={16} /> Import
          <input type="file" accept="application/json,.json"
            onChange={(e) => e.target.files?.[0] && onImport(e.target.files[0])} />
        </label>
      </div>
    </header>
  );
}
