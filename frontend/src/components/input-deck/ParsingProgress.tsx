import type { ParseResponse } from "../../types/parsing";

interface Props { result: ParseResponse | null; loading: boolean; error: string | null; }

export default function ParsingProgress({ result, loading, error }: Props) {
  if (!loading && !result && !error) return null;
  const summary = result?.summary;
  return (
    <section className="panel progress-panel">
      <div className="section-heading"><div><span className="eyebrow">PROCESSING</span>
        <h2>{loading ? "Building your Recall Deck" : error ? "Could not build deck" : "Parsing finished"}</h2></div>
        {loading && <span className="spinner" />}
      </div>
      {summary && <>
        <div className="progress-count">{summary.validated} <span>/ {summary.total} validated</span></div>
        <div className="progress-track"><div style={{ width: `${summary.total ? summary.validated / summary.total * 100 : 0}%` }} /></div>
        <div className="progress-stats"><span>Validated <b>{summary.validated}</b></span>
          <span>Failed <b>{summary.failed}</b></span><span>Review <b>{summary.needs_review}</b></span></div>
      </>}
      {error && <p className="error-text">{error}</p>}
      {result && result.status !== "completed" && <p className="muted">Some records need attention. Validated cards are still available below.</p>}
    </section>
  );
}
