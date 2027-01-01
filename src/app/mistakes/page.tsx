"use client";

import React from "react";
import { CheckCircle2, Circle, NotebookPen } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/components/AppContext";

export default function MistakesPage() {
  const { mistakes, updateMistakeNote, toggleMistakeResolved } = useApp();
  const openCount = mistakes.filter((m) => !m.resolved).length;

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Mistake Notebook</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Missed practice questions are auto-saved here with personal &quot;why I missed this&quot; notes for spaced review ({openCount} pending).
          </p>
        </div>

        {mistakes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
            <NotebookPen className="mx-auto h-8 w-8 text-slate-400" />
            <h2 className="mt-3 text-base font-bold">Your notebook is spotless!</h2>
            <p className="mt-1 text-sm text-slate-500">
              Any wrong answer in Tiered Practice automatically appears here so you never repeat it in exams.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {mistakes.map((m) => (
              <div
                key={m.question_id}
                className={`rounded-2xl border bg-white p-5 transition dark:bg-slate-900 ${
                  m.resolved
                    ? "border-emerald-300 opacity-75 dark:border-emerald-800"
                    : "border-slate-200 dark:border-slate-800"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {m.subject_code ? `${m.subject_code} · ` : ""}
                      {m.topic_name}
                    </span>
                    <h3 className="mt-2 text-sm font-bold">
                      {m.prompt || `Question ${m.question_id}`}
                    </h3>
                    {m.solution && (
                      <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                        Correct answer: <strong>{m.solution}</strong>
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => toggleMistakeResolved(m.question_id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                      m.resolved
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200"
                        : "border border-slate-200 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                    }`}
                  >
                    {m.resolved ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Resolved
                      </>
                    ) : (
                      <>
                        <Circle className="h-3.5 w-3.5" /> Mark Reviewed
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-3">
                  <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Why I missed this (personal note)
                  </label>
                  <textarea
                    value={m.personal_note}
                    onChange={(e) => updateMistakeNote(m.question_id, e.target.value)}
                    placeholder="e.g., Forgot that == checks reference instead of content in Java..."
                    rows={2}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
