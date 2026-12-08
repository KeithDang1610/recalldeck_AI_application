export type RecallMode = "full" | "pauses" | "skeleton" | "anchors";
export type MasteryLevel = "new" | "learning" | "known";

export interface PracticeProgress {
  [recordId: string]: {
    mastery: MasteryLevel;
    lastPracticedAt?: string;
    practiceCount: number;
  };
}
