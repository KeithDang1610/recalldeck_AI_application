import { FileText, Sparkles } from "lucide-react";
import { SAMPLE_TEMPLATE } from "../../constants/sampleTemplate";

interface Props {
  value: string;
  onChange: (value: string) => void;
  onParse: () => void;
  loading: boolean;
  onLoadSample: () => void;
}

export default function PasteTemplateBox({ value, onChange, onParse, loading, onLoadSample }: Props) {
  return (
    <section className="panel input-panel">
      <div className="section-heading"><div><span className="eyebrow">01 / INPUT</span>
        <h2>Bring your Q&A</h2><p>Paste the answers you already prepared. We’ll organize the ideas.</p></div>
        <button className="text-button" onClick={() => { onChange(SAMPLE_TEMPLATE); onLoadSample(); }}>
          <FileText size={15} /> Load sample
        </button>
      </div>
      <textarea value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={"Q: ...\nA: ...\n\nQ: ...\nA: ..."}
        rows={12} />
      <div className="input-footer"><span>Format: Question / Answer blocks</span>
        <button className="button button-primary" onClick={onParse} disabled={loading || !value.trim()}>
          <Sparkles size={16} /> {loading ? "Building cards..." : "Parse & Build Cards"}
        </button>
      </div>
    </section>
  );
}
