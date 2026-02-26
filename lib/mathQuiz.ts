export type MathOp = "+" | "-";

export type MathQuestion = {
  a: number;
  b: number;
  op: MathOp;
  prompt: string; // เช่น "17 + 5 = ?"
  answer: number;
  choices: number[];
};

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export function buildMathQuestion(opts?: {
  min?: number; // ค่าต่ำสุดของตัวเลข
  max?: number; // ค่าสูงสุดของตัวเลข
  allowNegative?: boolean; // ให้คำตอบติดลบได้ไหม
  ops?: MathOp[]; // ["+","-"] หรือแยกโหมด
  choiceCount?: number; // ปกติ 4
}): MathQuestion {
  const min = opts?.min ?? 0;
  const max = opts?.max ?? 50;
  const allowNegative = opts?.allowNegative ?? false;
  const ops = opts?.ops ?? ["+", "-"];
  const choiceCount = opts?.choiceCount ?? 4;

  const op = ops[randInt(0, ops.length - 1)];
  let a = randInt(min, max);
  let b = randInt(min, max);

  // กันคำตอบติดลบถ้าไม่อนุญาต
  if (op === "-" && !allowNegative && b > a) {
    [a, b] = [b, a];
  }

  const answer = op === "+" ? a + b : a - b;

  // สร้างช้อยส์หลอก
  const choicesSet = new Set<number>();
  choicesSet.add(answer);

  // ให้ช้อยส์ใกล้เคียงคำตอบ (ดูสมจริง)
  while (choicesSet.size < choiceCount) {
    const delta = randInt(1, 12);
    const sign = Math.random() < 0.5 ? -1 : 1;
    const fake = answer + sign * delta;
    if (!allowNegative && fake < 0) continue;
    choicesSet.add(fake);
  }

  const choices = shuffle([...choicesSet]);
  return {
    a,
    b,
    op,
    prompt: `${a} ${op} ${b} = ?`,
    answer,
    choices,
  };
}

export function buildMathSession(count = 5, opts?: Parameters<typeof buildMathQuestion>[0]) {
  const qs: MathQuestion[] = [];
  for (let i = 0; i < count; i++) qs.push(buildMathQuestion(opts));
  return qs;
}
