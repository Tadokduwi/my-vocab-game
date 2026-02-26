"use client";

import { useEffect, useMemo, useState } from "react";
import words from "@/data/words.json";
import type { AppState, WordItem } from "@/lib/types";
import { buildChoices, buildSession } from "@/lib/quiz";
import { ensureWordStat, loadState, saveState, todayKey } from "@/lib/storage";
import { gainXp } from "@/lib/xp";


type Q = {
  item: WordItem;
  choices: string[];
  answer: string;
};

export default function PlayPage() {
  const allWords = words as WordItem[];

  const [state, setState] = useState<AppState | null>(null);
  const [qs, setQs] = useState<Q[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    const s = loadState();
    setState(s);

    const session = buildSession(allWords, s, 5);
    const built: Q[] = session.map((it) => ({
      item: it,
      choices: buildChoices(it, allWords, 4),
      answer: it.meaning,
    }));

    setQs(built);
  }, []);

  const current = useMemo(() => qs[idx], [qs, idx]);

  if (!state) return <div className="p-6">กำลังโหลด…</div>;
  if (qs.length === 0) return <div className="p-6">ไม่มีคำศัพท์พอให้เล่น</div>;

  function commitAnswer(isCorrect: boolean) {
    if (!current) return;

    const next = structuredClone(state) as AppState;

    const ws = ensureWordStat(next, current.item.id);
    ws.seen += 1;
    ws.lastSeenAt = Date.now();
    if (isCorrect) ws.correct += 1;
    else ws.wrong += 1;

    next.xp += gainXp(isCorrect);

    const t = todayKey();
    next.daily[t] = next.daily[t] ?? { learned: 0 };
    next.daily[t].learned += 1;

    saveState(next);
    setState(next);
  }

  function choose(choice: string) {
    if (picked) return;
    setPicked(choice);

    const isCorrect = choice === current.answer;
    if (isCorrect) setCorrectCount((c) => c + 1);

    commitAnswer(isCorrect);
    setShowAnswer(true);

    setTimeout(() => {
      const nextIndex = idx + 1;

      if (nextIndex >= qs.length) {
        setIsDone(true);
      } else {
        setIdx(nextIndex);
      }

      setPicked(null);
      setShowAnswer(false);
    }, 1200); // 👈 ปรับได้ 1000–1500
  }

  function restart() {
    const s = loadState();
    setState(s);

    const session = buildSession(allWords, s, 5);
    const built: Q[] = session.map((it) => ({
      item: it,
      choices: buildChoices(it, allWords, 4),
      answer: it.meaning,
    }));

    setQs(built);
    setIdx(0);
    setPicked(null);
    setIsDone(false);
    setCorrectCount(0);
  }

  if (isDone) {
    return (
      <main className="max-w-xl mx-auto p-6 space-y-4">
        <section className="bg-white/80 backdrop-blur rounded-3xl shadow-xl shadow-indigo-200/40 border border-white/60 p-6 space-y-2">
          <div className="text-2xl font-extrabold text-indigo-700">
            จบรอบแล้ว 🎉
          </div>
          <div className="text-slate-700">
            ได้ถูก{" "}
            <span className="font-extrabold text-emerald-700">
              {correctCount}
            </span>{" "}
            / {qs.length}
          </div>
          <div className="text-sm text-slate-600">
            คำที่ผิดบ่อยจะโผล่มาถี่ขึ้น เพื่อให้จำได้จริง 🔥
          </div>
        </section>

        <div className="flex gap-2">
          <button
            onClick={restart}
            className="flex-1 py-3 rounded-2xl font-extrabold text-white
                       bg-gradient-to-r from-indigo-600 to-violet-600
                       shadow-lg shadow-indigo-300/40
                       hover:opacity-95 active:scale-95 transition"
          >
            เล่นต่ออีก 5 คำ ▶️
          </button>
          <a
            href="/"
            className="py-3 px-4 rounded-2xl font-bold
                       bg-amber-100 text-amber-800 hover:bg-amber-200
                       active:scale-95 transition text-center"
          >
            Home 🏠
          </a>
        </div>

        <a
          href="/stats"
          className="block text-center font-semibold text-indigo-700 underline"
        >
          ไปดู “ผิดบ่อย 10 คำ” →
        </a>
      </main>
    );
  }

  const isCorrectPicked = picked ? picked === current.answer : null;

  return (
    <main className="max-w-xl mx-auto p-6 space-y-4">
      <header className="flex items-center justify-between">
        <a href="/" className="font-semibold text-indigo-700 underline">
          ← Home
        </a>
        <div className="text-sm text-slate-600">
          ข้อ <span className="font-bold">{idx + 1}</span> / {qs.length}
        </div>
      </header>

      {/* Card */}
      <section
        className="rounded-3xl p-6 border border-indigo-100 shadow-xl shadow-indigo-200/40
                          bg-gradient-to-br from-white to-indigo-50"
      >
        <div className="text-sm text-indigo-600 font-semibold">คำศัพท์</div>
        <div className="text-4xl font-extrabold text-indigo-700 tracking-tight mt-1">
          {current.item.word}
        </div>

        <div className="mt-4 space-y-1">
          <div className="text-xs text-slate-600 flex justify-between">
            <span>Progress</span>
            <span>{Math.round(((idx + 1) / qs.length) * 100)}%</span>
          </div>
          <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-indigo-500 transition-all"
              style={{ width: `${((idx + 1) / qs.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="text-sm text-slate-500 mt-3">
          เลือกความหมายที่ถูกต้อง
        </div>
      </section>

      {/* Choices */}
      <section className="grid gap-2">
        {current.choices.map((c) => {
          const isPicked = picked === c;
          const isAnswer = c === current.answer;

          let cls =
            "rounded-2xl p-4 text-left font-bold shadow-md transition active:scale-[0.98] border-2 " +
            "bg-white/85 backdrop-blur border-transparent hover:border-indigo-300 hover:bg-indigo-50";

          if (picked) {
            if (isAnswer)
              cls =
                "rounded-2xl p-4 text-left font-bold border-2 bg-emerald-100 border-emerald-400 text-emerald-800 shadow-md shadow-emerald-200/60";
            else if (isPicked && !isAnswer)
              cls =
                "rounded-2xl p-4 text-left font-bold border-2 bg-rose-100 border-rose-400 text-rose-800 shadow-md shadow-rose-200/60";
            else
              cls =
                "rounded-2xl p-4 text-left font-bold bg-white/60 border-2 border-transparent opacity-70";
          }

          return (
            <button
              key={c}
              onClick={() => choose(c)}
              className={cls}
              disabled={!!picked}
            >
              {c}
            </button>
          );
        })}
      </section>

      {picked && (
        <div className="text-sm">
          {isCorrectPicked ? (
            <span className="font-extrabold text-emerald-700">
              ถูกต้อง ✅ +10 XP
            </span>
          ) : (
            <span className="font-extrabold text-rose-700">
              ยังไม่ใช่ ❌ (คำตอบ: {current.answer}) +2 XP
            </span>
          )}
        </div>
      )}
    </main>
  );
}
