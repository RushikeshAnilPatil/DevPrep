"use client";

import React, { useState } from "react";
import { Printer } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { MarkdownLite } from "@/components/MarkdownLite";
import { SEED_LESSONS } from "@/data/seed-lessons";
import { getSubjects } from "@/lib/curriculum";
import type { SubjectCode } from "@/types/curriculum";

export default function CheatSheetPage() {
  const subjects = getSubjects();
  const [selectedCode, setSelectedCode] = useState<SubjectCode>("101FPJ");
  const subject = subjects.find((s) => s.code === selectedCode) ?? subjects[0];

  const seededForSubject = Object.values(SEED_LESSONS).filter(
    (l) => l.subject_code === selectedCode
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">One-Click Printable Cheat Sheet</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Clean print layout summarizing Simple analogy, Pro definition, Exam keywords, and syntax.
            </p>
          </div>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <Printer className="h-4 w-4" /> Print / Save PDF
          </button>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          {subjects.map((s) => (
            <button
              key={s.code}
              onClick={() => setSelectedCode(s.code)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                selectedCode === s.code
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200"
                  : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              }`}
            >
              {s.code} · {s.name}
            </button>
          ))}
        </div>

        {/* Printable Document Header */}
        <div className="print-card rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
            <h2 className="text-xl font-extrabold">
              {subject.code} — {subject.name} Cheat Sheet
            </h2>
            <p className="text-xs text-slate-500">
              CodePath · Batch 1T26B1 · {subject.totalModules} Modules · {subject.totalSubTopics} Sub-topics (L1–L{subject.maxLecture})
            </p>
          </div>

          {/* Seeded Flagship Deep Dive */}
          {seededForSubject.map((lesson) => (
            <div key={lesson.topic_name} className="mt-5 space-y-4">
              <h3 className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                Flagship: {lesson.topic_name} ({lesson.module_name})
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <div className="mb-2 text-xs font-bold uppercase tracking-wide text-emerald-600">
                    Simple Analogy
                  </div>
                  <MarkdownLite content={lesson.simple_mode} />
                </div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <div className="mb-2 text-xs font-bold uppercase tracking-wide text-indigo-600">
                    Exam-Ready Keywords
                  </div>
                  <MarkdownLite content={lesson.exam_mode} />
                </div>
              </div>
              {lesson.syntax_example && (
                <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs text-slate-100">
                  <code>{lesson.syntax_example}</code>
                </pre>
              )}
            </div>
          ))}

          {/* Full Module Roadmap */}
          <div className="mt-6">
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">
              Module-by-Module Exam Checklist
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {subject.modules.map((mod) => (
                <div
                  key={mod.id}
                  className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800"
                >
                  <div className="font-bold">
                    {mod.name}{" "}
                    <span className="font-mono text-slate-400">
                      (L{mod.minLecture}–L{mod.maxLecture})
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600 dark:text-slate-400">
                    {mod.topics.map((t) => t.name).join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
