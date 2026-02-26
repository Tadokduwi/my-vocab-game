import type { AppState, WordItem } from "./types";

function pickWeighted<T>(items: T[], weights: number[]): T {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

export function getWrongPool(words: WordItem[], state: AppState) {
  // เอาคำที่ wrong > 0 มาเรียงจากผิดมากไปน้อย
  const pool = words
    .map((w) => {
      const st = state.stats[w.id];
      return {
        w,
        wrong: st?.wrong ?? 0,
        seen: st?.seen ?? 0,
      };
    })
    .filter((x) => x.wrong > 0)
    .sort((a, b) => b.wrong - a.wrong || a.seen - b.seen)
    .map((x) => x.w);

  return pool;
}

export function buildSession(words: WordItem[], state: AppState, count = 5): WordItem[] {
  // สุ่มแบบมีน้ำหนัก: คำที่ "ผิดเยอะ/เห็นน้อย" จะมีโอกาสออกมากขึ้น
  const pool = [...words];
  const session: WordItem[] = [];

  for (let k = 0; k < Math.min(count, pool.length); k++) {
    const weights = pool.map((w) => {
      const s = state.stats[w.id];
      const seen = s?.seen ?? 0;
      const wrong = s?.wrong ?? 0;
      const correct = s?.correct ?? 0;

      // weight สูงขึ้นถ้าผิดเยอะ และถ้ายังเห็นน้อย
      // + กันคำที่ถูกเยอะจนไม่โผล่เลย
      const base = 1;
      const wrongBoost = 1 + wrong * 1.2;
      const lowSeenBoost = 1 + Math.max(0, 3 - seen) * 0.8;
      const masteredPenalty = correct >= 5 && wrong === 0 ? 0.4 : 1;

      return base * wrongBoost * lowSeenBoost * masteredPenalty;
    });

    const chosen = pickWeighted(pool, weights);
    session.push(chosen);

    // remove chosen from pool
    const idx = pool.findIndex((x) => x.id === chosen.id);
    if (idx >= 0) pool.splice(idx, 1);
  }

  return session;
}

export function buildChoices(current: WordItem, words: WordItem[], choiceCount = 4): string[] {
  // ตัวเลือกเป็น meaning 4 ข้อ (1 ถูก + 3 หลอก)
  const meanings = new Set<string>();
  meanings.add(current.meaning);

  const shuffled = [...words].sort(() => Math.random() - 0.5);
  for (const w of shuffled) {
    if (meanings.size >= choiceCount) break;
    if (w.id === current.id) continue;
    meanings.add(w.meaning);
  }

  return [...meanings].sort(() => Math.random() - 0.5);
}
