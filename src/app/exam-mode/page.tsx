"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";
import { AppShell } from "@/components/AppShell";

const DRY_RUN_PROMPTS = [
  {
    id: "dr-1",
    subject: "103PSP",
    title: "Loop & Digit Sum Dry-Run",
    code: `n = 472\ntotal = 0\nwhile n > 0:\n    digit = n % 10\n    total += digit\n    n = n // 10\nprint(total)`,
    expectedOutput: "13",
    cols: ["Iteration", "n (start)", "digit", "total", "n (end)"],
  },
  {
    id: "dr-2",
    subject: "101FPJ",
    title: "Pre/Post Increment Output Prediction",
    code: `int a = 5;\nint b = a++ + ++a;\nSystem.out.println(a + " " + b);`,
    expectedOutput: "7 12",
    cols: ["Step", "Expression", "Value used", "a after", "b"],
  },
  {
    id: "dr-3",
    subject: "102FOP",
    title: "List Aliasing Trap",
    code: `x = [1, 2, 3]\ny = x\ny.append(4)\nprint(len(x), len(y))`,
    expectedOutput: "4 4",
    cols: ["Line", "x", "y", "Same id?", "Output"],
  },
];

export default function ExamModePage() {
  const [seconds, setSeconds] = useState(15 * 60);
  const [running, setRunning] = useState(false);
  const [promptIdx, setPromptIdx] = useState(0);
  const [answer, setAnswer] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [rows, setRows] = useState<string[][]>([
    ["1", "", "", "", ""],
    ["2", "", "", "", ""],
    ["3", "", "", "", ""],
  ]);

  const current = DRY_RUN_PROMPTS[promptIdx];

  useEffect(() => {
    if (!running || seconds <= 0) return;
    const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [running, seconds]);

  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  const updateCell = (r: number, c: number, val: string) => {
    setRows((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((cell, ci) => (ci === c ? val : cell)) : row))
    );
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Paper Exam / Dry-Run Mode</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Zero autocomplete, timed variable tracing — train exactly like university paper exams.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <Timer className="h-4 w-4 text-rose-500" />
            <span className="font-mono text-lg font-bold">
              {mins}:{secs}
            </span>
            <button
              onClick={() => setRunning((r) => !r)}
              className="rounded-lg bg-indigo-600 p-1.5 text-white hover:bg-indigo-500"
              aria-label={running ? "Pause timer" : "Start timer"}
            >
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={() => {
                setRunning(false);
                setSeconds(15 * 60);
              }}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              aria-label="Reset timer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Prompt Picker */}
        <div className="flex flex-wrap gap-2">
          {DRY_RUN_PROMPTS.map((p, i) => (
            <button
              key={p.id}
              onClick={() => {
                setPromptIdx(i);
                setAnswer("");
                setRevealed(false);
              }}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                i === promptIdx
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200"
                  : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              }`}
            >
              {p.subject} · {p.title}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold">{current.title}</h2>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-sm text-slate-100">
            <code>{current.code}</code>
          </pre>

          <h3 className="mt-5 text-sm font-bold">Variable Trace Table (Fill by Hand)</h3>
          <div className="mt-2 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800">
                <tr>
                  {current.cols.map((col) => (
                    <th key={col} className="px-3 py-2 font-semibold">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci} className="p-1.5">
                        <input
                          type="text"
                          value={cell}
                          autoComplete="off"
                          spellCheck={false}
                          onChange={(e) => updateCell(ri, ci, e.target.value)}
                          className="w-full rounded border border-slate-200 bg-transparent px-2 py-1 font-mono text-xs focus:border-indigo-500 focus:outline-none dark:border-slate-700"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[200px]">
              <label className="text-xs font-semibold text-slate-500">
                Your Predicted Output
              </label>
              <input
                type="text"
                value={answer}
                autoComplete="off"
                spellCheck={false}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type exact output..."
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <button
              onClick={() => setRevealed(true)}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Reveal Answer
            </button>
          </div>

          {revealed && (
            <div
              className={`mt-4 rounded-xl p-3 text-sm font-semibold ${
                answer.trim() === current.expectedOutput
                  ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200"
                  : "bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200"
              }`}
            >
              Expected Output: <code className="font-mono">{current.expectedOutput}</code>
              {answer.trim() === current.expectedOutput ? " — Exact match!" : " — Review your trace table."}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
