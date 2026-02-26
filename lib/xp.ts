export function xpToLevel(xp: number) {
  // สูตรง่าย ๆ: ต้องใช้ XP มากขึ้นเรื่อย ๆ
  // level 1: 0-99, level 2: 100-249, level 3: 250-449 ...
  let level = 1;
  let needed = 100;
  let remaining = xp;

  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = 100 + (level - 1) * 50;
  }

  return {
    level,
    current: remaining,
    next: needed,
    progress: needed === 0 ? 0 : remaining / needed
  };
}

export function gainXp(isCorrect: boolean): number {
  // ถูกได้ 10 XP, ผิดได้ 2 XP กันท้อ
  return isCorrect ? 10 : 2;
}
