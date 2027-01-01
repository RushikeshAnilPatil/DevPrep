"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";

export interface VisualizerConfig {
  id: string;
  title: string;
  syllabusRef: string;
  subtitle: string;
  steps: Array<{
    label: string;
    caption: string;
    activeKey: string;
  }>;
}

export const VISUALIZERS: VisualizerConfig[] = [
  {
    id: "memory-hierarchy",
    title: "Computer Memory Hierarchy",
    syllabusRef: "101FPJ · L5",
    subtitle: "SSD/HDD → RAM (DRAM) → Cache (SRAM) → Registers · Loading vs. Saving",
    steps: [
      {
        label: "1. Saved on SSD/HDD",
        caption: "Your Java `.class` file lives persistently on Secondary Storage (non-volatile, slowest, largest).",
        activeKey: "ssd",
      },
      {
        label: "2. Loading → RAM (DRAM)",
        caption: "When you run the program, the OS copies bytecode from SSD into Main Memory (RAM). DRAM uses capacitors that must refresh.",
        activeKey: "ram",
      },
      {
        label: "3. Prefetch → Cache (SRAM)",
        caption: "Frequently used instructions & variables are cached in L1/L2/L3 SRAM (flip-flops, no refresh needed, ultra-fast).",
        activeKey: "cache",
      },
      {
        label: "4. CPU Registers & ALU",
        caption: "The exact operands (`a=12`, `b=8`) sit inside CPU Registers (<1 ns) while the ALU computes `a + b = 20`.",
        activeKey: "reg",
      },
      {
        label: "5. Saving back to SSD",
        caption: "When you click Save or write output to a file, data travels back from RAM → SSD so it survives power off.",
        activeKey: "save",
      },
    ],
  },
  {
    id: "data-representation",
    title: "Data Representation (Binary, IEEE-754, ASCII)",
    syllabusRef: "101FPJ · L16–L19",
    subtitle: "How `6`, `6.5`, and `'6'` look completely different inside memory bits",
    steps: [
      {
        label: "1. Integer `6` (Base-2)",
        caption: "`int x = 6;` stores raw binary `00000110` (32 bits in Java). Adding `6 + 1` gives `7` (`00000111`).",
        activeKey: "int",
      },
      {
        label: "2. Char `'6'` (ASCII / Unicode)",
        caption: "`char c = '6';` stores the character code `54` (`00110110`), NOT `6`! Subtract `'0'` (48) to convert `'6' → 6`.",
        activeKey: "char",
      },
      {
        label: "3. Float `6.5` (IEEE-754)",
        caption: "`float f = 6.5f;` splits 32 bits into 1 Sign bit + 8 Exponent bits + 23 Mantissa bits.",
        activeKey: "float",
      },
      {
        label: "4. Unicode Advantage",
        caption: "Java `char` is 16-bit UTF-16 (`0`–`65,535`), so it represents English, Devanagari (`अ`), and symbols — unlike 7-bit ASCII.",
        activeKey: "unicode",
      },
    ],
  },
  {
    id: "jvm-stack-heap",
    title: "JVM Memory Areas: Stack vs. Heap vs. Method Area",
    syllabusRef: "101FPJ · L33–L35, L63",
    subtitle: "Primitives vs. reference variables, `static` vs. instance members",
    steps: [
      {
        label: "1. Class Loads into Method Area",
        caption: "Class metadata & `static` variables (like `Student.college = \"SOT\"`) are stored once in the Method Area.",
        activeKey: "method",
      },
      {
        label: "2. `main()` Stack Frame",
        caption: "Local primitive `int x = 10;` holds its actual value directly inside the Stack frame.",
        activeKey: "stack",
      },
      {
        label: "3. `new Student()` on Heap",
        caption: "Objects and their instance variables live on the Heap. The Stack reference `s1` stores the address (e.g., `0x4A20`).",
        activeKey: "heap",
      },
      {
        label: "4. Reference Copy (`s2 = s1`)",
        caption: "`s2` copies the address `0x4A20` — NOT the object! Modifying `s2.name` updates the same Heap object seen by `s1`.",
        activeKey: "alias",
      },
    ],
  },
  {
    id: "arrays-string-pool",
    title: "Arrays & String Pool vs. StringBuilder",
    syllabusRef: "101FPJ · L46–L58",
    subtitle: "Contiguous 1D/Jagged arrays, String interning, and mutable buffers",
    steps: [
      {
        label: "1. 1D Array (Contiguous)",
        caption: "`int[] a = {10, 20, 30};` allocates contiguous slots on the Heap. Address math makes `a[i]` instant $O(1)$.",
        activeKey: "arr1d",
      },
      {
        label: "2. 2D Jagged Array",
        caption: "In Java, a 2D array is an array of references — rows can have DIFFERENT lengths (`[2]`, `[4]`, `[3]`).",
        activeKey: "jagged",
      },
      {
        label: "3. String Constant Pool (SCP)",
        caption: "`String s1 = \"Java\"; String s2 = \"Java\";` share ONE interned literal in SCP, so `s1 == s2` is `true`!",
        activeKey: "scp",
      },
      {
        label: "4. `new String()` & `StringBuilder`",
        caption: "`new String(\"Java\")` allocates a separate Heap object (`==` is `false`). `StringBuilder` mutates characters in-place without garbage!",
        activeKey: "builder",
      },
    ],
  },
  {
    id: "pass-by-value-ref",
    title: "Pass-by-Value vs. Object Reference Sharing",
    syllabusRef: "101FPJ · L38 · 103PSP · L33",
    subtitle: "Why `swap(a, b)` fails for primitives, yet mutating a list/object persists",
    steps: [
      {
        label: "1. Caller Frame Setup",
        caption: "Caller holds primitive `a = 5` and a list/array reference `arr → [1, 2, 3]`.",
        activeKey: "caller",
      },
      {
        label: "2. Primitive Passed (Copy)",
        caption: "Function receives a COPY of `5`. Changing `x = 99` inside the function leaves caller's `a = 5` untouched.",
        activeKey: "prim",
      },
      {
        label: "3. Reference Passed (Shared Target)",
        caption: "Function receives a copy of the pointer `0x9F10`. Mutating `arr[0] = 99` updates the SHARED object in caller!",
        activeKey: "ref",
      },
      {
        label: "4. Reassigning Parameter",
        caption: "Writing `arr = [7, 8]` inside the function only moves the local arrow — caller still points to `[99, 2, 3]`.",
        activeKey: "reassign",
      },
    ],
  },
  {
    id: "browser-pipeline",
    title: "Browser Rendering Pipeline",
    syllabusRef: "106FRD · L5, L32, L53",
    subtitle: "HTML → DOM · CSS → CSSOM · JS Engine → Render Tree → Paint",
    steps: [
      {
        label: "1. HTML Parser → DOM",
        caption: "Browser reads bytes → tokens → builds the **DOM Tree** (`document → html → body → header`).",
        activeKey: "dom",
      },
      {
        label: "2. CSS Parser → CSSOM",
        caption: "Stylesheets are parsed into the **CSSOM Tree** resolving cascade & specificity (`#id > .class > tag`).",
        activeKey: "cssom",
      },
      {
        label: "3. JS Engine Updates DOM",
        caption: "V8/SpiderMonkey executes JS and can dynamically mutate the DOM or styles (`element.textContent = ...`).",
        activeKey: "js",
      },
      {
        label: "4. Render Tree → Layout → Paint",
        caption: "DOM + CSSOM merge into the Render Tree, compute exact pixel boxes (Layout), and paint them onto your screen!",
        activeKey: "paint",
      },
    ],
  },
];

function renderDiagram(id: string, activeKey: string) {
  const boxClass = (match: boolean) =>
    `rounded-xl border-2 p-3 transition-all duration-300 ${
      match
        ? "border-indigo-500 bg-indigo-50 shadow-md scale-[1.02] dark:bg-indigo-500/20 dark:border-indigo-400"
        : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    }`;

  switch (id) {
    case "memory-hierarchy":
      return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div className={boxClass(activeKey === "ssd" || activeKey === "save")}>
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Secondary · Non-Volatile
            </div>
            <div className="mt-1 text-base font-bold">SSD / HDD</div>
            <div className="mt-2 rounded bg-slate-100 px-2 py-1 font-mono text-xs dark:bg-slate-800">
              SumDemo.class
            </div>
            <div className="mt-2 text-xs text-slate-500">512 GB+ · ~100 μs</div>
          </div>
          <div className={boxClass(activeKey === "ram" || activeKey === "save")}>
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Primary · DRAM
            </div>
            <div className="mt-1 text-base font-bold">Main RAM</div>
            <div className="mt-2 rounded bg-slate-100 px-2 py-1 font-mono text-xs dark:bg-slate-800">
              a=12, b=8, sum=20
            </div>
            <div className="mt-2 text-xs text-slate-500">16 GB · ~60 ns</div>
          </div>
          <div className={boxClass(activeKey === "cache")}>
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              On-Chip · SRAM
            </div>
            <div className="mt-1 text-base font-bold">L1 / L2 / L3 Cache</div>
            <div className="mt-2 rounded bg-slate-100 px-2 py-1 font-mono text-xs dark:bg-slate-800">
              Hot lines: a, b
            </div>
            <div className="mt-2 text-xs text-slate-500">MB · ~1–15 ns</div>
          </div>
          <div className={boxClass(activeKey === "reg")}>
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Inside CPU · ALU
            </div>
            <div className="mt-1 text-base font-bold">Registers</div>
            <div className="mt-2 rounded bg-slate-100 px-2 py-1 font-mono text-xs dark:bg-slate-800">
              R1=12 + R2=8 → 20
            </div>
            <div className="mt-2 text-xs text-slate-500">Bytes · &lt;1 ns</div>
          </div>
        </div>
      );

    case "data-representation":
      return (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className={boxClass(activeKey === "int")}>
            <div className="text-xs font-bold text-orange-600 dark:text-orange-400">int x = 6;</div>
            <div className="mt-2 font-mono text-lg font-bold tracking-widest">0000 0110</div>
            <p className="mt-1 text-xs text-slate-500">Pure Base-2 (4 + 2 = 6)</p>
          </div>
          <div className={boxClass(activeKey === "char" || activeKey === "unicode")}>
            <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">char c = &apos;6&apos;;</div>
            <div className="mt-2 font-mono text-lg font-bold tracking-widest">0011 0110</div>
            <p className="mt-1 text-xs text-slate-500">
              {activeKey === "unicode" ? "UTF-16: 16 bits (0–65,535)" : "ASCII Code 54 ≠ 6!"}
            </p>
          </div>
          <div className={boxClass(activeKey === "float")}>
            <div className="text-xs font-bold text-sky-600 dark:text-sky-400">float f = 6.5f;</div>
            <div className="mt-2 flex gap-1 font-mono text-xs">
              <span className="rounded bg-rose-500/20 px-1.5 py-1">S:0</span>
              <span className="rounded bg-amber-500/20 px-1.5 py-1">Exp:8b</span>
              <span className="flex-1 rounded bg-sky-500/20 px-1.5 py-1 text-center">Mantissa:23b</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">IEEE-754 Single Precision</p>
          </div>
        </div>
      );

    case "jvm-stack-heap":
      return (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className={boxClass(activeKey === "method")}>
            <div className="text-xs font-bold uppercase text-violet-600 dark:text-violet-400">Method Area (Shared)</div>
            <div className="mt-2 space-y-1 font-mono text-xs">
              <div className="rounded bg-slate-100 p-1.5 dark:bg-slate-800">Student.class</div>
              <div className="rounded bg-slate-100 p-1.5 dark:bg-slate-800">static college = &quot;SOT&quot;</div>
            </div>
          </div>
          <div className={boxClass(activeKey === "stack" || activeKey === "alias")}>
            <div className="text-xs font-bold uppercase text-emerald-600 dark:text-emerald-400">Stack (Per Thread)</div>
            <div className="mt-2 space-y-1 font-mono text-xs">
              <div className="rounded bg-slate-100 p-1.5 dark:bg-slate-800">int x = 10</div>
              <div className="rounded bg-indigo-100 p-1.5 text-indigo-800 dark:bg-indigo-500/25 dark:text-indigo-200">
                s1 = 0x4A20 →
              </div>
              {activeKey === "alias" && (
                <div className="rounded bg-indigo-100 p-1.5 text-indigo-800 dark:bg-indigo-500/25 dark:text-indigo-200">
                  s2 = 0x4A20 → (same!)
                </div>
              )}
            </div>
          </div>
          <div className={boxClass(activeKey === "heap" || activeKey === "alias")}>
            <div className="text-xs font-bold uppercase text-orange-600 dark:text-orange-400">Heap (Objects)</div>
            <div className="mt-2 rounded-lg border border-dashed border-orange-400 p-2 font-mono text-xs">
              <div className="font-bold">0x4A20 · Student</div>
              <div>name = &quot;Aarav&quot;</div>
              <div>roll = 101</div>
            </div>
          </div>
        </div>
      );

    case "arrays-string-pool":
      return (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className={boxClass(activeKey === "arr1d" || activeKey === "jagged")}>
            <div className="text-xs font-bold uppercase text-slate-500">
              {activeKey === "jagged" ? "2D Jagged Array (Variable Row Lengths)" : "1D Contiguous Array"}
            </div>
            {activeKey === "jagged" ? (
              <div className="mt-2 space-y-1.5 font-mono text-xs">
                <div className="flex gap-1"><span className="w-12 text-slate-500">row[0]</span><span className="rounded bg-indigo-500/20 px-2 py-1">1</span><span className="rounded bg-indigo-500/20 px-2 py-1">2</span></div>
                <div className="flex gap-1"><span className="w-12 text-slate-500">row[1]</span><span className="rounded bg-indigo-500/20 px-2 py-1">3</span><span className="rounded bg-indigo-500/20 px-2 py-1">4</span><span className="rounded bg-indigo-500/20 px-2 py-1">5</span><span className="rounded bg-indigo-500/20 px-2 py-1">6</span></div>
                <div className="flex gap-1"><span className="w-12 text-slate-500">row[2]</span><span className="rounded bg-indigo-500/20 px-2 py-1">7</span></div>
              </div>
            ) : (
              <div className="mt-2 grid grid-cols-4 gap-1.5 font-mono text-xs text-center">
                {[10, 20, 30, 40].map((v, i) => (
                  <div key={i} className="rounded bg-slate-100 p-2 dark:bg-slate-800">
                    <div className="font-bold">{v}</div>
                    <div className="text-[10px] text-slate-500">[{i}]</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className={boxClass(activeKey === "scp" || activeKey === "builder")}>
            <div className="text-xs font-bold uppercase text-slate-500">
              {activeKey === "builder" ? "Mutable StringBuilder (In-Place)" : "String Constant Pool (Interning)"}
            </div>
            {activeKey === "builder" ? (
              <div className="mt-2 font-mono text-xs">
                <div className="rounded bg-emerald-500/15 p-2">
                  sb = [&apos;J&apos;,&apos;a&apos;,&apos;v&apos;,&apos;a&apos;] → append(&quot;21&quot;) → same buffer!
                </div>
              </div>
            ) : (
              <div className="mt-2 space-y-1 font-mono text-xs">
                <div className="rounded bg-sky-500/15 p-2">s1 &amp; s2 → &quot;Java&quot; (SCP · same address)</div>
                <div className="text-[11px] text-slate-500">s1 == s2 is true · s1.equals(s2) is true</div>
              </div>
            )}
          </div>
        </div>
      );

    case "pass-by-value-ref":
      return (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className={boxClass(activeKey === "caller" || activeKey === "prim")}>
            <div className="text-xs font-bold uppercase text-slate-500">Caller Frame</div>
            <div className="mt-2 space-y-1 font-mono text-xs">
              <div className="rounded bg-slate-100 p-1.5 dark:bg-slate-800">a = 5 (stays 5!)</div>
              <div className="rounded bg-indigo-100 p-1.5 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200">arr → 0x9F10</div>
            </div>
          </div>
          <div className={boxClass(activeKey === "prim" || activeKey === "reassign")}>
            <div className="text-xs font-bold uppercase text-slate-500">Callee Frame</div>
            <div className="mt-2 space-y-1 font-mono text-xs">
              <div className="rounded bg-slate-100 p-1.5 dark:bg-slate-800">x = {activeKey === "prim" ? "99 (copy!)" : "5"}</div>
              <div className="rounded bg-indigo-100 p-1.5 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200">
                param → {activeKey === "reassign" ? "0xBB00 [7,8]" : "0x9F10"}
              </div>
            </div>
          </div>
          <div className={boxClass(activeKey === "ref")}>
            <div className="text-xs font-bold uppercase text-emerald-600 dark:text-emerald-400">Heap 0x9F10</div>
            <div className="mt-2 rounded bg-emerald-500/15 p-2 font-mono text-xs font-bold">
              {activeKey === "ref" || activeKey === "reassign" ? "[99, 2, 3]" : "[1, 2, 3]"}
            </div>
          </div>
        </div>
      );

    case "browser-pipeline":
    default:
      return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          {[
            { k: "dom", title: "1. DOM Tree", sub: "HTML Parser → nodes" },
            { k: "cssom", title: "2. CSSOM Tree", sub: "CSS Parser → rules" },
            { k: "js", title: "3. JS Engine", sub: "V8 mutates DOM/CSS" },
            { k: "paint", title: "4. Paint Pixels", sub: "Layout + Composite" },
          ].map((item) => (
            <div key={item.k} className={boxClass(activeKey === item.k)}>
              <div className="text-sm font-bold">{item.title}</div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.sub}</div>
            </div>
          ))}
        </div>
      );
  }
}

export function MemoryVisualizerCard({
  visualizerId,
}: {
  visualizerId: string;
}) {
  const config =
    VISUALIZERS.find((v) => v.id === visualizerId) ?? VISUALIZERS[0];
  const [stepIdx, setStepIdx] = useState(0);
  const current = config.steps[stepIdx] ?? config.steps[0];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
            {config.syllabusRef}
          </span>
          <h3 className="mt-2 text-lg font-bold">{config.title}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">{config.subtitle}</p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
            disabled={stepIdx === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </button>
          <button
            onClick={() =>
              setStepIdx((s) => Math.min(config.steps.length - 1, s + 1))
            }
            disabled={stepIdx === config.steps.length - 1}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-40"
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setStepIdx(0)}
            title="Reset"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Step Indicator Pills */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {config.steps.map((s, idx) => (
          <button
            key={s.label}
            onClick={() => setStepIdx(idx)}
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
              idx === stepIdx
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mt-4">{renderDiagram(config.id, current.activeKey)}</div>

      <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
        <span className="font-semibold text-indigo-600 dark:text-indigo-400">
          Step {stepIdx + 1}/{config.steps.length}:
        </span>{" "}
        {current.caption}
      </div>
    </div>
  );
}
