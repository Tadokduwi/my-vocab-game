"use client";

import { useEffect, useMemo, useState } from "react";
import type { AppState } from "@/lib/types";
import { loadState, saveState, todayKey } from "@/lib/storage";
import { gainXp } from "@/lib/xp";
import { buildMathSession, type MathQuestion } from "@/lib/mathQuiz";

export default function MathPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [qs, setQs] = useState<MathQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  useEffect(() => {
    const s = loadState();
    setState(s);

    // ปรับระดับความยากได้ตรงนี้
    const session = buildMathSession(5, {
      min: 0,
      max: 50,
      allowNegative: false,
      ops: ["+", "-"],
      choiceCount: 4,
    });

    setQs(session);
  }, []);

  const current = useMemo(() => qs[idx], [qs, idx]);

  if (!state) return <div className="p-6">กำลังโหลด…</div>;
  if (qs.length === 0) return <div className="p-6">ไม่มีโจทย์</div>;

  function commitAnswer(isCorrect: boolean) {
    const next = structuredClone(state) as AppState;

    next.xp += gainXp(isCorrect);

    // นับเข้า daily goal เหมือนกัน (ทำไปกี่ “ข้อ”)
    const t = todayKey();
    next.daily[t] = next.daily[t] ?? { learned: 0 };
    next.daily[t].learned += 1;

    saveState(next);
    setState(next);
  }

  function choose(choice: number) {
    if (showAnswer) return;
    setPicked(choice);

    const isCorrect = choice === current.answer;
    if (isCorrect) setCorrectCount((c) => c + 1);

    commitAnswer(isCorrect);

    // หน่วงให้ดูเฉลยทัน
    setShowAnswer(true);

    setTimeout(() => {
      const nextIndex = idx + 1;
      if (nextIndex >= qs.length) setIsDone(true);
      else setIdx(nextIndex);

      setPicked(null);
      setShowAnswer(false);
    }, 1200);
  }

  function restart() {
    const s = loadState();
    setState(s);

    const session = buildMathSession(5, {
      min: 0,
      max: 50,
      allowNegative: false,
      ops: ["+", "-"],
      choiceCount: 4,
    });

    setQs(session);
    setIdx(0);
    setPicked(null);
    setShowAnswer(false);
    setIsDone(false);
    setCorrectCount(0);
  }

  if (isDone) {
    return (
      <main className="max-w-xl mx-auto p-6 space-y-4">
        <section className="bg-white/80 backdrop-blur rounded-3xl shadow-xl shadow-sky-200/40 border border-white/60 p-6 space-y-2">
          <div className="text-2xl font-extrabold text-sky-700">จบเกมบวกลบ 🎉</div>
          <div className="text-slate-700">
            ได้ถูก <span className="font-extrabold text-emerald-700">{correctCount}</span> / {qs.length}
          </div>
          <div className="text-sm text-slate-600">เล่นต่อเพื่อเก็บ XP/Level ได้เลย</div>
        </section>

        <div className="flex gap-2">
          <button
            onClick={restart}
            className="flex-1 py-3 rounded-2xl font-extrabold text-white
                       bg-gradient-to-r from-sky-600 to-indigo-600
                       shadow-lg shadow-sky-300/40
                       hover:opacity-95 active:scale-95 transition"
          >
            เล่นต่ออีก 5 ข้อ ▶️
          </button>
          <a
            href="/"
            className="py-3 px-4 rounded-2xl font-bold bg-amber-100 text-amber-800 hover:bg-amber-200
                       active:scale-95 transition text-center"
          >
            Home 🏠
          </a>
        </div>
      </main>
    );
  }

  const isCorrectPicked = picked !== null ? picked === current.answer : null;

  return (
    <main className="max-w-xl mx-auto p-6 space-y-4">
      <header className="flex items-center justify-between">
        <a href="/" className="font-semibold text-indigo-700 underline">← Home</a>
        <div className="text-sm text-slate-600">
          ข้อ <span className="font-bold">{idx + 1}</span> / {qs.length}
        </div>
      </header>

      <section className="rounded-3xl p-6 border border-sky-100 shadow-xl shadow-sky-200/40
                          bg-gradient-to-br from-white to-sky-50">
        <div className="text-sm text-sky-600 font-semibold">เกมบวกลบ</div>
        <div className="text-4xl font-extrabold text-sky-700 tracking-tight mt-1">
          {current.prompt}
        </div>

        <div className="mt-4 space-y-1">
          <div className="text-xs text-slate-600 flex justify-between">
            <span>Progress</span>
            <span>{Math.round(((idx + 1) / qs.length) * 100)}%</span>
          </div>
          <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-sky-500 transition-all"
              style={{ width: `${((idx + 1) / qs.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="text-sm text-slate-500 mt-3">เลือกคำตอบที่ถูกต้อง</div>
      </section>

      <section className="grid gap-2">
        {current.choices.map((c) => {
          const isPicked = picked === c;
          const isAnswer = c === current.answer;

          let cls =
            "min-h-[56px] rounded-2xl p-4 text-left text-base font-bold shadow-md transition active:scale-[0.98] border-2 " +
            "bg-white/85 backdrop-blur border-transparent hover:border-sky-300 hover:bg-sky-50";

          if (showAnswer) {
            if (isAnswer)
              cls =
                "min-h-[56px] rounded-2xl p-4 text-left text-base font-extrabold border-2 " +
                "bg-emerald-200 border-emerald-500 text-emerald-900 shadow-lg shadow-emerald-300/60 scale-[1.02]";
            else if (isPicked && !isAnswer)
              cls =
                "min-h-[56px] rounded-2xl p-4 text-left text-base font-bold border-2 " +
                "bg-rose-200 border-rose-500 text-rose-900 shadow-md shadow-rose-300/60";
            else
              cls =
                "min-h-[56px] rounded-2xl p-4 text-left text-base font-bold " +
                "bg-white/60 border-2 border-transparent opacity-70";
          }

          return (
            <button key={c} onClick={() => choose(c)} className={cls} disabled={showAnswer}>
              {c}
            </button>
          );
        })}
      </section>

      {showAnswer && (
        <div className="text-base font-bold">
          {isCorrectPicked ? (
            <span className="text-emerald-700">ถูกต้อง ✅ คำตอบคือ {current.answer}</span>
          ) : (
            <span className="text-rose-700">ยังไม่ใช่ ❌ คำตอบที่ถูกคือ {current.answer}</span>
          )}
        </div>
      )}
    </main>
  );
}
