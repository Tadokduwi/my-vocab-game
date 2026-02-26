import fs from "fs";

const inputPath = "data/raw_words.txt";
const outJsonPath = "data/words.json";
const outCsvPath = "data/words.csv";

const raw = fs.readFileSync(inputPath, "utf8");

// แยกบรรทัด + ตัดช่องว่าง
const lines = raw
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter(Boolean);

// รูปแบบ: "abandon แปลว่า ละทิ้ง"
const re = /^(.+?)\s+แปลว่า\s+(.+)$/;

const items = [];
const seen = new Map(); // กันคำซ้ำ

for (const line of lines) {
  const m = line.match(re);
  if (!m) continue;

  const word = m[1].trim();
  const meaning = m[2].trim();

  // กันคำซ้ำ: ถ้าเจอคำเดิมอีก จะรวมความหมายต่อท้ายด้วย " / "
  const key = word.toLowerCase();
  if (seen.has(key)) {
    const idx = seen.get(key);
    const prev = items[idx].meaning;
    if (!prev.includes(meaning)) items[idx].meaning = `${prev} / ${meaning}`;
    continue;
  }

  const id = `w${items.length + 1}`;
  seen.set(key, items.length);
  items.push({ id, word, meaning });
}

// เขียน JSON
fs.writeFileSync(outJsonPath, JSON.stringify(items, null, 2), "utf8");

// เขียน CSV (เผื่ออยากเปิดใน Excel)
const csvLines = ["id,word,meaning"];
for (const it of items) {
  const safeMeaning = `"${String(it.meaning).replace(/"/g, '""')}"`;
  const safeWord = `"${String(it.word).replace(/"/g, '""')}"`;
  csvLines.push(`${it.id},${safeWord},${safeMeaning}`);
}
fs.writeFileSync(outCsvPath, csvLines.join("\n"), "utf8");

console.log(`✅ Parsed ${items.length} items`);
console.log(`- JSON: ${outJsonPath}`);
console.log(`- CSV : ${outCsvPath}`);
