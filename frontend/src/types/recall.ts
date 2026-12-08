export type ProcessingStatus = "pending" | "processing" | "validated" | "failed" | "needs_review";

export interface OriginalQA {
  question: string;
  answer: string;
}

export interface FlowBeat {
  beat_id: string;
  title: string;
  content: string;
  anchor: string;
  source_segment: string;
}

export interface Anchor {
  text: string;
  source_segment: string;
}

export interface KeyChunk {
  phrase: string;
  meaning: string;
  source_segment: string;
}

export interface RecallAnalysis {
  question_type: string;
  intent: string;
  flow_beats: FlowBeat[];
  anchors: Anchor[];
  key_chunks: KeyChunk[];
  answer_blueprint: string[];
}

export interface ProcessingMetadata {
  status: ProcessingStatus;
  batch_id?: string | null;
  attempt: number;
  error_type?: string | null;
  last_error?: string | null;
  source_hash: string;
  processed_at?: string | null;
  validation_warnings: string[];
}

export interface RecallCard {
  record_id: string;
  original: OriginalQA;
  analysis: RecallAnalysis;
  metadata: ProcessingMetadata;
  source_position: { start: number; end: number };
}
