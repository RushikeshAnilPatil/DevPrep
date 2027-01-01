"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  GitBranch,
  Search,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/components/AppContext";
import { getSubjects, SUBJECT_META } from "@/lib/curriculum";
import { makeProgressKey } from "@/lib/storage";
import type { SubjectCode } from "@/types/curriculum";

function SyllabusInner() {
  const searchParams = useSearchParams();
  const initialSubject = (searchParams.get("subject") as SubjectCode) || "101FPJ";
  const subjects = getSubjects();
  const [activeCode, setActiveCode] = useState<SubjectCode>(
    subjects.some((s) => s.code === initialSubject) ? initialSubject : "101FPJ"
  );
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const { progressMap, completedSubTopics, toggleSubTopic } = useApp();

  const subject = subjects.find((s) => s.code === activeCode) ?? subjects[0];

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return subject.modules;
    return subject.modules
      .map((mod) => {
        const topics = mod.topics
          .map((t) => {
            const matchesTopic =
              t.name.toLowerCase().includes(q) ||
              mod.name.toLowerCase().includes(q);
            const matchingSubs = matchesTopic
              ? t.subTopics
              : t.subTopics.filter((st) => st.title.toLowerCase().includes(q));
            if (matchesTopic || matchingSubs.length > 0) {
              return { ...t, subTopics: matchingSubs };
            }
            return null;
          })
          .filter((t): t is NonNullable<typeof t> => Boolean(t));
        if (topics.length === 0) return null;
        return { ...mod, topics };
      })
      .filter((m): m is NonNullable<typeof m> => Boolean(m));
  }, [subject, query]);

  const toggleModule = (id: string) =>
    setExpandedModules((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold">Syllabus Navigator</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {subject.code} · {subject.totalSubTopics} sub-topics · {subject.totalModules} modules (L1–L{subject.maxLecture})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode("list")}
              className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                viewMode === "list"
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
              }`}
            >
              Syllabus Tree
            </button>
            <button
              onClick={() => setViewMode("map")}
              className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold ${
                viewMode === "map"
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
              }`}
            >
              <GitBranch className="h-3.5 w-3.5" /> Dependency Map
            </button>
          </div>
        </div>

        {/* Subject Tabs */}
        <div className="flex flex-wrap gap-2">
          {subjects.map((s) => (
            <button
              key={s.code}
              onClick={() => setActiveCode(s.code)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                activeCode === s.code
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {s.code} · {s.name}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${subject.code} modules, topics, or sub-topics...`}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900"
          />
        </div>

        {viewMode === "map" ? (
          /* Visual Subject Dependency / Mastery Mind Map */
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold">
              {subject.code} Concept Dependency Map (Color-Coded by Mastery)
            </h2>
            <p className="mb-4 text-xs text-slate-500">
              Click any module node to jump directly to its first topic.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {subject.modules.map((mod, idx) => {
                const avg = Math.round(
                  mod.topics.reduce(
                    (acc, t) =>
                      acc + (progressMap[makeProgressKey(subject.code, t.name)]?.mastery_score ?? 0),
                    0
                  ) / Math.max(1, mod.topics.length)
                );
                const firstTopic = mod.topics[0];
                const nodeColor =
                  avg >= 80
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15"
                    : avg > 0
                    ? "border-amber-500 bg-amber-50 dark:bg-amber-500/15"
                    : "border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-800";

                return (
                  <React.Fragment key={mod.id}>
                    <Link
                      href={`/topic/${subject.code}/${encodeURIComponent(firstTopic.id)}`}
                      className={`w-full max-w-[230px] rounded-xl border-2 p-3 transition hover:scale-[1.02] ${nodeColor}`}
                    >
                      <div className="text-[10px] font-bold uppercase text-slate-500">
                        Module {idx + 1} · L{mod.minLecture}–L{mod.maxLecture}
                      </div>
                      <div className="mt-1 text-sm font-bold leading-snug">{mod.name}</div>
                      <div className="mt-2 flex items-center justify-between text-[11px] font-semibold">
                        <span>{mod.topics.length} topics</span>
                        <span>{avg}% mastery</span>
                      </div>
                    </Link>
                    {idx < subject.modules.length - 1 && (
                      <ArrowRight className="hidden h-4 w-4 shrink-0 text-slate-400 sm:block" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        ) : (
          /* Accordion Syllabus List */
          <div className="space-y-3">
            {filteredModules.map((mod, mIdx) => {
              const isOpen = expandedModules[mod.id] ?? (mIdx === 0 || Boolean(query));
              return (
                <div
                  key={mod.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                >
                  <button
                    onClick={() => toggleModule(mod.id)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  >
                    <div className="flex items-center gap-3">
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                      ) : (
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                      )}
                      <div>
                        <div className="text-sm font-bold">{mod.name}</div>
                        <div className="text-xs text-slate-500">
                          L{mod.minLecture}–L{mod.maxLecture} · {mod.topics.length} topics
                        </div>
                      </div>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="divide-y divide-slate-100 border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800">
                      {mod.topics.map((topic) => {
                        const prog = progressMap[makeProgressKey(subject.code, topic.name)];
                        const isFlagship = SUBJECT_META[subject.code].flagshipTopic === topic.name;
                        const statusLabel = prog?.status ?? "not_started";
                        return (
                          <div key={topic.id} className="p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                  L{topic.minLecture}
                                  {topic.maxLecture > topic.minLecture ? `–${topic.maxLecture}` : ""}
                                </span>
                                <Link
                                  href={`/topic/${subject.code}/${encodeURIComponent(topic.id)}`}
                                  className="text-sm font-bold hover:text-indigo-600 dark:hover:text-indigo-400"
                                >
                                  {topic.name}
                                </Link>
                                {isFlagship && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                                    <Sparkles className="h-3 w-3" /> Seeded Flagship
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                  {statusLabel.replace("_", " ")} · {prog?.mastery_score ?? 0}%
                                </span>
                                <Link
                                  href={`/topic/${subject.code}/${encodeURIComponent(topic.id)}`}
                                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-500"
                                >
                                  Study <ArrowRight className="h-3 w-3" />
                                </Link>
                              </div>
                            </div>

                            {/* Sub-topic checkboxes */}
                            <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                              {topic.subTopics.map((st) => {
                                const checked = Boolean(completedSubTopics[st.id]);
                                return (
                                  <button
                                    key={st.id}
                                    onClick={() => toggleSubTopic(st.id)}
                                    className={`flex items-start gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                                      checked
                                        ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300"
                                        : "hover:bg-slate-50 text-slate-600 dark:text-slate-400 dark:hover:bg-slate-800/60"
                                    }`}
                                  >
                                    {checked ? (
                                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                                    ) : (
                                      <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300 dark:text-slate-600" />
                                    )}
                                    <span className={checked ? "line-through opacity-80" : ""}>
                                      {st.title}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function SyllabusPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading syllabus...</div>}>
      <SyllabusInner />
    </Suspense>
  );
}
