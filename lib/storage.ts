import type { AppState, WordStat } from "./types";

const KEY = "vocab_game_state_v1";
const VERSION = 1;

export const DEFAULT_DAILY_GOAL = 20;

export function todayKey(): string {
  // ใช้เวลาท้องถิ่นเครื่องผู้ใช้
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function getInitialState(): AppState {
  const t = todayKey();
  return {
    version: VERSION,
    xp: 0,
    dailyGoal: DEFAULT_DAILY_GOAL,
    daily: { [t]: { learned: 0 } },
    stats: {}
  };
}

export function loadState(): AppState {
  if (typeof window === "undefined") return getInitialState();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return getInitialState();
    const parsed = JSON.parse(raw) as AppState;

    // basic migrate
    if (!parsed.version || parsed.version !== VERSION) {
      return { ...getInitialState(), ...parsed, version: VERSION };
    }

    // ensure today exists
    const t = todayKey();
    if (!parsed.daily?.[t]) {
      parsed.daily = { ...(parsed.daily ?? {}), [t]: { learned: 0 } };
    }

    if (!parsed.stats) parsed.stats = {};
    if (!parsed.dailyGoal) parsed.dailyGoal = DEFAULT_DAILY_GOAL;
    if (typeof parsed.xp !== "number") parsed.xp = 0;

    return parsed;
  } catch {
    return getInitialState();
  }
}

export function saveState(state: AppState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function ensureWordStat(state: AppState, wordId: string): WordStat {
  const existing = state.stats[wordId];
  if (existing) return existing;
  const fresh: WordStat = { seen: 0, correct: 0, wrong: 0 };
  state.stats[wordId] = fresh;
  return fresh;
}
