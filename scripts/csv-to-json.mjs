import fs from "fs";

const csvPath = "data/words.csv";
const jsonPath = "data/words.json";

const csv = fs.readFileSync(csvPath, "utf8").trim();
const lines = csv.split(/\r?\n/);

// เอา header ออก
const [header, ...rows] = lines;

function parseCSVLine(line) {
  const result = [];
  let cur = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];

    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur);

  return result.map(v => v.replace(/^"|"$/g, "").trim());
}

const data = rows
  .filter(Boolean)
  .map((line) => {
    const [id, word, meaning] = parseCSVLine(line);
    return { id, word, meaning };
  });

fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2), "utf8");

console.log(`✅ Converted ${data.length} words to ${jsonPath}`);
