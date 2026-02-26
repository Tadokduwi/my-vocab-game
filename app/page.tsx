"use client";

import { useEffect, useMemo, useState } from "react";
import words from "@/data/words.json";
import type { AppState, WordItem } from "@/lib/types";
import { loadState, saveState, todayKey } from "@/lib/storage";
import { xpToLevel } from "@/lib/xp";

export default function HomePage() {
  const allWords = words as WordItem[];
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    setState(loadState());
  }, []);

  const info = useMemo(() => {
    if (!state) return null;
    const t = todayKey();
    const learnedToday = state.daily?.[t]?.learned ?? 0;
    const goal = state.dailyGoal ?? 20;
    const levelInfo = xpToLevel(state.xp);
    const pct = Math.min(1, goal === 0 ? 0 : learnedToday / goal);
    return { learnedToday, goal, pct, levelInfo };
  }, [state]);

  if (!state || !info) return <div className="p-6">กำลังโหลด…</div>;

  const { learnedToday, goal, pct, levelInfo } = info;

  function setGoal(newGoal: number) {
    const next = structuredClone(state) as AppState;
    next.dailyGoal = Math.max(5, Math.min(100, newGoal));
    saveState(next);
    setState(next);
  }

  return (
    <main className="max-w-xl mx-auto p-6 space-y-4">
      <header className="text-center space-y-1">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/70 backdrop-blur border border-white/60 shadow-sm">
          <span className="text-xl">🧸</span>
          <span className="font-extrabold text-indigo-700">Vocab Quest</span>
          <span className="text-xl">🎮</span>
        </div>
        <p className="text-slate-600">
          เกมจำคำศัพท์ทีละ 5 คำ แบบค่อยเป็นค่อยไป
        </p>
      </header>

      {/* Level / XP */}
      <section
        className="rounded-3xl p-5 text-white shadow-xl shadow-indigo-300/40 border border-white/40
                          bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500"
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm opacity-90">Level</div>
            <div className="text-3xl font-extrabold">
              Lv. {levelInfo.level} ⭐
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm opacity-90">XP</div>
            <div className="text-3xl font-extrabold">{state.xp}</div>
          </div>
        </div>

        <div className="mt-4 space-y-1">
          <div className="flex justify-between text-xs opacity-90">
            <span>ไปเลเวลถัดไป</span>
            <span>
              {Math.floor(levelInfo.current)}/{levelInfo.next}
            </span>
          </div>
          <div className="h-3 bg-white/30 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-300 to-emerald-300 transition-all"
              style={{ width: `${levelInfo.progress * 100}%` }}
            />
          </div>
        </div>
      </section>

      {/* Daily Goal */}
      <section className="bg-white/80 backdrop-blur rounded-3xl shadow-lg shadow-indigo-100 border border-white/60 p-5 space-y-3">
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-sm text-indigo-600 font-semibold">
              Daily goal
            </div>
            <div className="text-2xl font-extrabold text-slate-900">
              {goal} คำ/วัน
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-slate-600">วันนี้ทำแล้ว</div>
            <div className="text-2xl font-extrabold text-emerald-700">
              {learnedToday} ✅
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs text-slate-600">
            <span>ความคืบหน้า</span>
            <span>{Math.round(pct * 100)}%</span>
          </div>
          <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-indigo-500 transition-all"
              style={{ width: `${pct * 100}%` }}
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setGoal(goal - 5)}
            className="flex-1 py-3 rounded-2xl bg-amber-100 text-amber-800 font-bold hover:bg-amber-200 active:scale-95 transition"
          >
            -5
          </button>
          <button
            onClick={() => setGoal(goal + 5)}
            className="flex-1 py-3 rounded-2xl bg-amber-100 text-amber-800 font-bold hover:bg-amber-200 active:scale-95 transition"
          >
            +5
          </button>
        </div>

        <div className="flex gap-2 pt-1">
          <a
            href="/play"
            className="flex-1 text-center py-3 rounded-2xl font-extrabold text-white
                       bg-gradient-to-r from-indigo-600 to-violet-600
                       shadow-lg shadow-indigo-300/40
                       hover:opacity-95 active:scale-95 transition"
          >
            เริ่มเล่น 5 คำ 🚀
          </a>
          <a
            href="/review"
            className="flex-1 text-center py-3 rounded-2xl font-extrabold text-white
             bg-gradient-to-r from-rose-600 to-fuchsia-600
             shadow-lg shadow-rose-300/40
             hover:opacity-95 active:scale-95 transition"
          >
            ฝึกคำที่ผิด 🔥
          </a>
          <a
            href="/math"
            className="flex-1 text-center py-3 rounded-2xl font-extrabold text-white
             bg-gradient-to-r from-sky-600 to-indigo-600
             shadow-lg shadow-sky-300/40
             hover:opacity-95 active:scale-95 transition"
          >
            เกมบวกลบ ➕➖
          </a>
          <a
            href="/stats"
            className="text-center py-3 px-4 rounded-2xl font-bold
                       bg-sky-100 text-sky-800 hover:bg-sky-200 active:scale-95 transition"
          >
            สถิติ 📊
          </a>
        </div>

        <div className="text-xs text-slate-500">
          คำศัพท์ทั้งหมด:{" "}
          <span className="font-semibold">{allWords.length}</span> คำ
        </div>
      </section>

      <footer className="text-center text-xs text-slate-500">
        ทิป: คำที่คุณ “ผิดบ่อย” จะโผล่มาถี่ขึ้นเอง 🔥
      </footer>
    </main>
  );
}
