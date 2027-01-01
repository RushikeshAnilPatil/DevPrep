import fs from "node:fs";
import path from "node:path";

/**
 * CodePath Curriculum Importer
 * Parses the 4 Semester-1 CSV files (handling RFC-4180 multiline quoted fields,
 * double-spaced headers like `Batch  Code`, and trailing spaces in filenames),
 * fixes obvious display typos without dropping ANY rows, and emits
 * `src/data/curriculum.json`.
 */

const CSV_DIR = path.resolve(process.cwd(), "curriculum_raw");
const OUT_FILE = path.resolve(process.cwd(), "src/data/curriculum.json");

const EXPECTED_FILES = [
  {
    code: "101FPJ",
    filename: "CPR__SOT26__Semester-1 - 101FPJ - Foundations of Programming in Java.csv",
    shortName: "Java with OOPs",
    accent: "orange",
    description: "Memory models, core Java, arrays, strings, JVM architecture & the 4 OOP pillars.",
  },
  {
    code: "102FOP",
    filename: "CPR__SOT26__Semester-1 - 102FOP - Fundamentals of Python.csv",
    shortName: "Python for Data Science",
    accent: "emerald",
    description: "Python fundamentals, data structures, functions, regex, OOP & file/exception handling.",
  },
  {
    code: "103PSP",
    filename: "CPR__SOT26__Semester-1 - 103PSP - Problem Solving in Python .csv",
    shortName: "Problem Solving in Python",
    accent: "violet",
    description: "Conditionals, loop patterns, maths, bit manipulation, 1D/2D arrays & string algorithms.",
  },
  {
    code: "106FRD",
    filename: "CPR__SOT26__Semester-1 - 106FRD - OJL_ Frontend Developer (HTML, CSS, JS) .csv",
    shortName: "Frontend Developer (HTML, CSS, JS)",
    accent: "sky",
    description: "Web architecture, semantic HTML, forms, Bootstrap, Flexbox/Grid, CSS & JavaScript DOM.",
  },
];

// Display typo fixes (non-destructive: never drops rows, only polishes obvious spelling errors)
const TYPO_REPLACEMENTS = [
  [/\bPrinitng\b/g, "Printing"],
  [/\bArthimetic\b/g, "Arithmetic"],
  [/\bcoardiantes\b/g, "coordinates"],
  [/\bmultieples\b/g, "multiples"],
  [/\bParallegram\b/g, "Parallelogram"],
  [/\bHallow Diamond\b/g, "Hollow Diamond"],
  [/\bTraingle\b/g, "Triangle"],
  [/\bTrangle\b/g, "Triangle"],
  [/\bdigitis\b/g, "digits"],
  [/\bCalcualte\b/g, "Calculate"],
  [/\bfactros\b/g, "factors"],
  [/\bcontinous\b/g, "continuous"],
  [/\beleemnts\b/g, "elements"],
  [/\belemenet\b/g, "element"],
  [/\bElemenets\b/g, "Elements"],
  [/\btrainlge\b/g, "triangle"],
  [/\bIdentiy\b/g, "Identity"],
  [/\bTranpose\b/g, "Transpose"],
  [/\bLowet\b/g, "Lower"],
  [/\bAangrams\b/g, "Anagrams"],
  [/\bpalindomric\b/g, "palindromic"],
  [/\barry\b/g, "array"],
  [/\bSDD,\s*HDD\b/g, "SSD, HDD"],
  [/\bExtentions\b/g, "Extensions"],
  [/\bPersistance\b/g, "Persistence"],
  [/\bbackround\b/g, "background"],
  [/\blist-syle\b/g, "list-style"],
  [/\battribuite\b/g, "attribute"],
  [/\battribures\b/g, "attributes"],
  [/\bmechainsm\b/g, "mechanism"],
  [/\bclaaes\b/g, "classes"],
  [/\blogicial\b/g, "logical"],
  [/\bproblelms\b/g, "problems"],
  [/\b  +/g, " "],
];

function fixDisplayTypos(value) {
  let out = value.trim().replace(/\r\n/g, "\n").replace(/\n+/g, " / ");
  for (const [pattern, replacement] of TYPO_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  return out.replace(/\s+\/\s+/g, " / ").trim();
}

function normalizeHeader(header) {
  return header.replace(/\s+/g, " ").trim();
}

/**
 * RFC-4180 CSV parser supporting quoted multiline fields and escaped double quotes.
 */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field);
        field = "";
      } else if (ch === "\r" && next === "\n") {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
        i++;
      } else if (ch === "\n") {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += ch;
      }
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim().length > 0));
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function run() {
  const subjects = [];
  const allRows = [];

  for (const meta of EXPECTED_FILES) {
    const filePath = path.join(CSV_DIR, meta.filename);
    if (!fs.existsSync(filePath)) {
      console.error(`Missing CSV file: ${filePath}`);
      process.exit(1);
    }

    const raw = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
    const parsed = parseCsv(raw);
    const headers = parsed[0].map(normalizeHeader);
    const dataRows = parsed.slice(1);

    const moduleMap = new Map();
    let rowCount = 0;

    for (const cells of dataRows) {
      const record = {};
      headers.forEach((h, idx) => {
        record[h] = (cells[idx] ?? "").trim();
      });

      const batchCode = record["Batch Code"] || "1T26B1";
      const subjectName = fixDisplayTypos(record["Subject"] || meta.shortName);
      const subjectCode = (record["Subject Code"] || meta.code).trim();
      const moduleName = fixDisplayTypos(record["Module Name"] || "General");
      const topicName = fixDisplayTypos(record["Topic"] || "General");
      const subTopic = fixDisplayTypos(record["Sub Topic"] || topicName);
      const lectureNumber = Number.parseInt(record["Lecture Number"] || "0", 10) || 0;
      const pptSequence = record["Lecture PPT Sequence"] || "";
      const status = record["Status"] || "";
      const startDate = record["Start Date"] || "";
      const actualStartDate = record["Actual Start Date"] || "";
      const completionDate = record["Completion Date"] || "";
      const actualCompletionDate = record["Actual Completion date"] || "";
      const lectureId = record["Lecture ID"] || "";
      const lectureNotes = record["Lecture Notes"] || "";

      rowCount++;
      const id = `${subjectCode}-L${lectureNumber}-${rowCount}`;

      allRows.push({
        id,
        batchCode,
        subject: subjectName,
        subjectCode,
        moduleName,
        topic: topicName,
        subTopic,
        lectureNumber,
        pptSequence,
        status,
        startDate,
        actualStartDate,
        completionDate,
        actualCompletionDate,
        lectureId,
        lectureNotes,
      });

      if (!moduleMap.has(moduleName)) {
        moduleMap.set(moduleName, {
          id: `${subjectCode}-${slugify(moduleName)}`,
          name: moduleName,
          subjectCode,
          minLecture: lectureNumber || Infinity,
          maxLecture: lectureNumber || 0,
          topicsMap: new Map(),
        });
      }

      const mod = moduleMap.get(moduleName);
      if (lectureNumber > 0) {
        mod.minLecture = Math.min(mod.minLecture, lectureNumber);
        mod.maxLecture = Math.max(mod.maxLecture, lectureNumber);
      }

      if (!mod.topicsMap.has(topicName)) {
        mod.topicsMap.set(topicName, {
          id: `${subjectCode}-${slugify(topicName)}-${mod.topicsMap.size + 1}`,
          name: topicName,
          subjectCode,
          moduleName,
          minLecture: lectureNumber || Infinity,
          maxLecture: lectureNumber || 0,
          subTopics: [],
        });
      }

      const top = mod.topicsMap.get(topicName);
      if (lectureNumber > 0) {
        top.minLecture = Math.min(top.minLecture, lectureNumber);
        top.maxLecture = Math.max(top.maxLecture, lectureNumber);
      }
      top.subTopics.push({
        id,
        title: subTopic,
        lectureNumber,
        rawTopic: topicName,
      });
    }

    const modules = Array.from(moduleMap.values()).map((mod) => ({
      id: mod.id,
      name: mod.name,
      subjectCode: mod.subjectCode,
      minLecture: mod.minLecture === Infinity ? 1 : mod.minLecture,
      maxLecture: mod.maxLecture,
      topics: Array.from(mod.topicsMap.values()).map((top) => ({
        id: top.id,
        name: top.name,
        subjectCode: top.subjectCode,
        moduleName: top.moduleName,
        minLecture: top.minLecture === Infinity ? 1 : top.minLecture,
        maxLecture: top.maxLecture,
        subTopics: top.subTopics.sort((a, b) => a.lectureNumber - b.lectureNumber),
      })),
    }));

    const maxLecture = Math.max(...modules.map((m) => m.maxLecture), 0);

    subjects.push({
      code: meta.code,
      name: meta.shortName,
      description: meta.description,
      accent: meta.accent,
      batchCode: "1T26B1",
      totalSubTopics: rowCount,
      totalModules: modules.length,
      totalTopics: modules.reduce((acc, m) => acc + m.topics.length, 0),
      maxLecture,
      modules,
    });

    console.log(
      `[OK] ${meta.code}: ${rowCount} sub-topics, ${modules.length} modules, L1–L${maxLecture}`
    );
  }

  const output = {
    generatedAt: new Date().toISOString(),
    batchCode: "1T26B1",
    totalSubTopics: allRows.length,
    totalSubjects: subjects.length,
    subjects,
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(output, null, 2), "utf8");
  console.log(`\nWrote ${allRows.length} total sub-topics to ${OUT_FILE}`);
}

run();
