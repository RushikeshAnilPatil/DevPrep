"use client";

import React, { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PYTHON_JAVA_COMPARISONS } from "@/data/python-java-compare";

export default function ComparePage() {
  const [activeId, setActiveId] = useState(PYTHON_JAVA_COMPARISONS[0].id);
  const current =
    PYTHON_JAVA_COMPARISONS.find((c) => c.id === activeId) ?? PYTHON_JAVA_COMPARISONS[0];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Side-by-Side Python vs. Java Switcher</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Compare shared concepts across <code>102FOP</code>/<code>103PSP</code> and{" "}
            <code>101FPJ</code> so you stop mixing up syntax in exams.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PYTHON_JAVA_COMPARISONS.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveId(c.id)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                activeId === c.id
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {c.concept}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold">{current.concept}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {current.simpleNote}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="overflow-hidden rounded-xl border border-emerald-500/30">
              <div className="bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                Python (102FOP / 103PSP)
              </div>
              <pre className="overflow-x-auto bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
                <code>{current.pythonCode}</code>
              </pre>
            </div>
            <div className="overflow-hidden rounded-xl border border-orange-500/30">
              <div className="bg-orange-500/10 px-4 py-2 text-xs font-bold text-orange-700 dark:text-orange-300">
                Java (101FPJ)
              </div>
              <pre className="overflow-x-auto bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
                <code>{current.javaCode}</code>
              </pre>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <div>
              <strong>Common Exam Trap:</strong> {current.keyTrap}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
