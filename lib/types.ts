export type WordItem = {
  id: string;
  word: string;
  meaning: string;
};

export type WordStat = {
  seen: number;
  correct: number;
  wrong: number;
  lastSeenAt?: number;
};

export type AppState = {
  version: number;
  xp: number;
  dailyGoal: number;
  daily: Record<string, { learned: number }>; // YYYY-MM-DD
  stats: Record<string, WordStat>; // wordId -> stat
};
