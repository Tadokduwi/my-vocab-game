"use client";

import { useEffect, useMemo, useState } from "react";
import words from "@/data/words.json";
import type { AppState, WordItem } from "@/lib/types";
import { loadState } from "@/lib/storage";

export default function StatsPage() {
  const allWords = words as WordItem[];
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    setState(loadState());
  }, []);

  const topWrong = useMemo(() => {
    if (!state) return [];
    const entries = Object.entries(state.stats ?? {})
      .map(([id, st]) => ({ id, ...st }))
      .filter((x) => x.wrong > 0)
      .sort((a, b) => b.wrong - a.wrong)
      .slice(0, 10);

    return entries.map((e) => {
      const w = allWords.find((x) => x.id === e.id);
      return {
        id: e.id,
        word: w?.word ?? "(ไม่พบคำ)",
        meaning: w?.meaning ?? "",
        wrong: e.wrong,
        correct: e.correct,
        seen: e.seen,
      };
    });
  }, [state, allWords]);

  if (!state) return <div className="p-6">กำลังโหลด…</div>;

  return (
    <main className="max-w-xl mx-auto p-6 space-y-4">
      <header className="flex items-center justify-between">
        <a href="/" className="font-semibold text-indigo-700 underline">← Home</a>
        <div className="font-extrabold text-indigo-700">สถิติ 📊</div>
      </header>

      <section className="bg-white/80 backdrop-blur rounded-3xl shadow-lg shadow-indigo-100 border border-white/60 p-5">
        <div className="flex justify-between">
          <div>
            <div className="text-xs text-slate-600">XP รวม</div>
            <div className="text-3xl font-extrabold text-indigo-700">{state.xp}</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-600">Daily goal</div>
            <div className="text-3xl font-extrabold text-amber-700">{state.dailyGoal}</div>
          </div>
        </div>
      </section>

      <section className="bg-white/80 backdrop-blur rounded-3xl shadow-lg shadow-indigo-100 border border-white/60 p-5 space-y-3">
        <h2 className="text-lg font-extrabold text-rose-700">ผิดบ่อย 10 คำ 🔥</h2>

        {topWrong.length === 0 ? (
          <div className="text-slate-600">ยังไม่มีคำที่ผิด ลองเล่นก่อนนะ</div>
        ) : (
          <div className="space-y-2">
            {topWrong.map((x) => (
              <div key={x.id} className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
                <div className="flex justify-between items-baseline">
                  <div className="text-xl font-extrabold text-slate-900">{x.word}</div>
                  <div className="text-sm font-extrabold text-rose-700">ผิด {x.wrong}</div>
                </div>
                <div className="text-slate-700">{x.meaning}</div>
                <div className="text-xs text-slate-500 mt-1">
                  seen {x.seen} • correct {x.correct} • wrong {x.wrong}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <a
        href="/play"
        className="block text-center py-3 rounded-2xl font-extrabold text-white
                   bg-gradient-to-r from-indigo-600 to-violet-600
                   shadow-lg shadow-indigo-300/40
                   hover:opacity-95 active:scale-95 transition"
      >
        กลับไปเล่น 5 คำ 🎮
      </a>
    </main>
  );
}
