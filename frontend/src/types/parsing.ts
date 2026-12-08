import type { RecallCard } from "./recall";

export interface ParseOptions {
  extract_flow_beats: boolean;
  extract_anchors: boolean;
  extract_key_chunks: boolean;
}

export interface ParseRequest {
  raw_text: string;
  options: ParseOptions;
}

export interface ParseResponse {
  job_id: string;
  status: string;
  summary: {
    total: number;
    validated: number;
    failed: number;
    needs_review: number;
  };
  records: RecallCard[];
  errors: string[];
}
