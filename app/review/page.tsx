"use client";

import { useEffect, useMemo, useState } from "react";
import words from "@/data/words.json";
import type { AppState, WordItem } from "@/lib/types";
import { buildChoices, buildSession, getWrongPool } from "@/lib/quiz";
import { ensureWordStat, loadState, saveState, todayKey } from "@/lib/storage";
import { gainXp } from "@/lib/xp";

type Q = { item: WordItem; choices: string[]; answer: string };

export default function ReviewPage() {
  const allWords = words as WordItem[];

  const [state, setState] = useState<AppState | null>(null);
  const [qs, setQs] = useState<Q[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  function buildReviewRound(s: AppState) {
    const wrongPool = getWrongPool(allWords, s);

    // ถ้ายังไม่เคยทำผิดเลย ให้ fallback ไปสุ่มปกติ
    const pool = wrongPool.length >= 5 ? wrongPool : allWords;

    const session = buildSession(pool, s, 5);
    const built: Q[] = session.map((it) => ({
      item: it,
      choices: buildChoices(it, allWords, 4), // หลอกช้อยส์จากทั้งชุด
      answer: it.meaning,
    }));

    setQs(built);
    setIdx(0);
    setPicked(null);
    setShowAnswer(false);
    setIsDone(false);
    setCorrectCount(0);
  }

  useEffect(() => {
    const s = loadState();
    setState(s);
    buildReviewRound(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = useMemo(() => qs[idx], [qs, idx]);

  if (!state) return <div className="p-6">กำลังโหลด…</div>;
  if (qs.length === 0) return <div className="p-6">ไม่มีคำศัพท์พอให้ฝึก</div>;

  function commitAnswer(isCorrect: boolean) {
    if (!current) return;
    const next = structuredClone(state) as AppState;

    const ws = ensureWordStat(next, current.item.id);
    ws.seen += 1;
    ws.lastSeenAt = Date.now();
    if (isCorrect) ws.correct += 1;
    else ws.wrong += 1;

    // โหมดฝึกคำผิด: ให้ XP น้อยลงนิดนึงก็ได้ แต่ผมใช้เท่าเดิมก่อน
    next.xp += gainXp(isCorrect);

    // จะนับเข้า daily ด้วย หรือไม่นับก็ได้ — ผม “นับ” ให้เหมือนเล่นปกติ
    const t = todayKey();
    next.daily[t] = next.daily[t] ?? { learned: 0 };
    next.daily[t].learned += 1;

    saveState(next);
    setState(next);
  }

  function choose(choice: string) {
    if (showAnswer) return;
    setPicked(choice);

    const isCorrect = choice === current.answer;
    if (isCorrect) setCorrectCount((c) => c + 1);
    commitAnswer(isCorrect);

    // ✅ หน่วงให้ดูเฉลยทัน (ตามที่คุณขอ)
    setShowAnswer(true);

    setTimeout(() => {
      const nextIndex = idx + 1;
      if (nextIndex >= qs.length) setIsDone(true);
      else setIdx(nextIndex);

      setPicked(null);
      setShowAnswer(false);
    }, 1200);
  }

  if (isDone) {
    return (
      <main className="max-w-xl mx-auto p-6 space-y-4">
        <section className="bg-white/80 backdrop-blur rounded-3xl shadow-xl shadow-rose-200/40 border border-white/60 p-6 space-y-2">
          <div className="text-2xl font-extrabold text-rose-700">ฝึกคำที่ผิดจบแล้ว 🔥</div>
          <div className="text-slate-700">
            ได้ถูก <span className="font-extrabold text-emerald-700">{correctCount}</span> / {qs.length}
          </div>
          <div className="text-sm text-slate-600">
            ถ้าคำไหนยังผิดอยู่ มันจะโผล่มาให้ฝึกอีกเรื่อย ๆ จนจำได้
          </div>
        </section>

        <div className="flex gap-2">
          <button
            onClick={() => buildReviewRound(loadState())}
            className="flex-1 py-3 rounded-2xl font-extrabold text-white
                       bg-gradient-to-r from-rose-600 to-fuchsia-600
                       shadow-lg shadow-rose-300/40
                       hover:opacity-95 active:scale-95 transition"
          >
            ฝึกต่ออีก 5 คำ ▶️
          </button>
          <a
            href="/"
            className="py-3 px-4 rounded-2xl font-bold bg-amber-100 text-amber-800 hover:bg-amber-200
                       active:scale-95 transition text-center"
          >
            Home 🏠
          </a>
        </div>

        <a href="/stats" className="block text-center font-semibold text-indigo-700 underline">
          ดูผิดบ่อย 10 คำ →
        </a>
      </main>
    );
  }

  const isCorrectPicked = picked ? picked === current.answer : null;

  return (
    <main className="max-w-xl mx-auto p-6 space-y-4">
      <header className="flex items-center justify-between">
        <a href="/" className="font-semibold text-indigo-700 underline">← Home</a>
        <div className="text-sm text-slate-600">
          ฝึกคำที่ผิด: <span className="font-bold">{idx + 1}</span> / {qs.length}
        </div>
      </header>

      <section className="rounded-3xl p-6 border border-rose-100 shadow-xl shadow-rose-200/40
                          bg-gradient-to-br from-white to-rose-50">
        <div className="text-sm text-rose-600 font-semibold">คำศัพท์ (โหมดฝึกคำที่ผิด)</div>
        <div className="text-4xl font-extrabold text-rose-700 tracking-tight mt-1">
          {current.item.word}
        </div>
        <div className="text-sm text-slate-500 mt-3">เลือกความหมายที่ถูกต้อง</div>
      </section>

      <section className="grid gap-2">
        {current.choices.map((c) => {
          const isPicked = picked === c;
          const isAnswer = c === current.answer;

          let cls =
            "min-h-[56px] rounded-2xl p-4 text-left text-base font-bold shadow-md transition active:scale-[0.98] border-2 " +
            "bg-white/85 backdrop-blur border-transparent hover:border-rose-300 hover:bg-rose-50";

          if (showAnswer) {
            if (isAnswer) cls = "min-h-[56px] rounded-2xl p-4 text-left text-base font-extrabold border-2 bg-emerald-200 border-emerald-500 text-emerald-900 shadow-lg shadow-emerald-300/60 scale-[1.02]";
            else if (isPicked && !isAnswer) cls = "min-h-[56px] rounded-2xl p-4 text-left text-base font-bold border-2 bg-rose-200 border-rose-500 text-rose-900 shadow-md shadow-rose-300/60";
            else cls = "min-h-[56px] rounded-2xl p-4 text-left text-base font-bold bg-white/60 border-2 border-transparent opacity-70";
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
            <span className="text-emerald-700">ถูกต้อง ✅ คำตอบคือ “{current.answer}”</span>
          ) : (
            <span className="text-rose-700">ยังไม่ใช่ ❌ คำตอบที่ถูกคือ “{current.answer}”</span>
          )}
        </div>
      )}
    </main>
  );
}
