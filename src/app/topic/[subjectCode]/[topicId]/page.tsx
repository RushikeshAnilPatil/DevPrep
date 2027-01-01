"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Sparkles,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/components/AppContext";
import { MarkdownLite } from "@/components/MarkdownLite";
import { MemoryVisualizerCard } from "@/components/MemoryVisualizers";
import { WebSandbox } from "@/components/WebSandbox";
import { getSeedQuestions } from "@/data/seed-lessons";
import { getTopicById, getVisualizerIdForTopic, SUBJECT_META } from "@/lib/curriculum";
import { makeProgressKey } from "@/lib/storage";
import type { LessonContent, PracticeQuestion } from "@/types/curriculum";

export default function TopicDetailPage({
  params,
}: {
  params: Promise<{ subjectCode: string; topicId: string }>;
}) {
  const { subjectCode, topicId } = use(params);
  const decodedId = decodeURIComponent(topicId);
  const topic = getTopicById(subjectCode, decodedId);

  const { progressMap, updateTopicProgress, recordAttempt, mistakes } = useApp();

  const [lesson, setLesson] = useState<LessonContent | null>(null);
  const [loadingLesson, setLoadingLesson] = useState(true);
  const [stage, setStage] = useState<"simple" | "pro" | "exam">("simple");

  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [generatingQs, setGeneratingQs] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!topic) return;
    let cancelled = false;
    setLoadingLesson(true);
    setQuestions(getSeedQuestions(topic.subjectCode, topic.name));

    fetch("/api/ai/lesson", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subjectCode: topic.subjectCode,
        moduleName: topic.moduleName,
        topicName: topic.name,
        subTopics: topic.subTopics.map((s) => s.title),
        lectureNumber: topic.minLecture,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data.lesson) {
          setLesson(data.lesson);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingLesson(false);
      });

    return () => {
      cancelled = true;
    };
  }, [topic]);

  if (!topic) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-xl font-bold">Topic not found</h1>
          <Link href="/syllabus" className="mt-4 inline-block text-sm font-semibold text-indigo-500">
            ← Back to Syllabus
          </Link>
        </div>
      </AppShell>
    );
  }

  const prog = progressMap[makeProgressKey(topic.subjectCode, topic.name)];
  const mastery = prog?.mastery_score ?? 0;
  const vizId =
    lesson?.memory_map_json?.visualizerId ??
    getVisualizerIdForTopic(topic.subjectCode, topic.name, topic.minLecture);

  const handleGeneratePractice = async () => {
    setGeneratingQs(true);
    try {
      const recentMistakeSummaries = mistakes
        .slice(0, 4)
        .map((m) => `${m.topic_name}: ${m.personal_note || m.prompt || "missed"}`);

      const res = await fetch("/api/ai/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectCode: topic.subjectCode,
          topicName: topic.name,
          subTopics: topic.subTopics.map((s) => s.title),
          recentMistakes: recentMistakeSummaries,
          masteryScore: mastery,
        }),
      });
      const data = await res.json();
      if (Array.isArray(data.questions) && data.questions.length > 0) {
        setQuestions(data.questions);
        setSelectedAnswers({});
        setSubmitted({});
      }
    } finally {
      setGeneratingQs(false);
    }
  };

  const handleCheckAnswer = async (q: PracticeQuestion) => {
    const picked = selectedAnswers[q.id];
    if (!picked) return;
    const isCorrect = picked === q.solution;
    setSubmitted((prev) => ({ ...prev, [q.id]: true }));

    await recordAttempt(
      {
        question_id: q.id,
        subject_code: topic.subjectCode,
        topic_name: topic.name,
        difficulty: q.difficulty,
        is_correct: isCorrect,
        user_answer: picked,
        ai_feedback: q.explanation,
      },
      q.prompt,
      q.solution
    );

    const delta = isCorrect ? 15 : 5;
    const nextScore = Math.min(100, mastery + delta);
    const nextStatus =
      nextScore >= 85 ? "mastered" : nextScore >= 40 ? "practicing" : "learning";
    await updateTopicProgress(
      topic.subjectCode,
      topic.moduleName,
      topic.name,
      nextScore,
      nextStatus
    );
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <Link
              href={`/syllabus?subject=${topic.subjectCode}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to {topic.subjectCode} Syllabus
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${SUBJECT_META[topic.subjectCode].badge}`}>
                {topic.subjectCode} · L{topic.minLecture}
                {topic.maxLecture > topic.minLecture ? `–${topic.maxLecture}` : ""}
              </span>
              {lesson?.source && (
                <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  Source: {lesson.source}
                </span>
              )}
            </div>
            <h1 className="mt-2 text-2xl font-bold">{topic.name}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{topic.moduleName}</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-900">
              Mastery: {mastery}%
            </span>
            <button
              onClick={() =>
                updateTopicProgress(
                  topic.subjectCode,
                  topic.moduleName,
                  topic.name,
                  100,
                  "mastered"
                )
              }
              className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              Mark Mastered
            </button>
          </div>
        </div>

        {/* 3-Stage Learning Engine */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold">3-Stage Learning Engine</h2>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
              {(
                [
                  { id: "simple", label: "Simple Mode" },
                  { id: "pro", label: "Pro Mode" },
                  { id: "exam", label: "Exam Mode" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setStage(t.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    stage === t.id
                      ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {loadingLesson ? (
            <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading lesson...
            </div>
          ) : lesson ? (
            <div className="space-y-4">
              <MarkdownLite
                content={
                  stage === "simple"
                    ? lesson.simple_mode
                    : stage === "pro"
                    ? lesson.pro_mode
                    : lesson.exam_mode
                }
              />
              {lesson.syntax_example && (
                <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
                  <code>{lesson.syntax_example}</code>
                </pre>
              )}
            </div>
          ) : null}
        </section>

        {/* Interactive Memory Map (when matched) */}
        {vizId && (
          <section>
            <MemoryVisualizerCard visualizerId={vizId} />
          </section>
        )}

        {/* Guided Practical: Web Sandbox OR Dry-Run Trace Lab */}
        {lesson?.practical_json &&
          (lesson.practical_json.kind === "web_sandbox" ? (
            <WebSandbox
              title={lesson.practical_json.title}
              instructions={lesson.practical_json.instructions}
              starterHtml={lesson.practical_json.starterHtml ?? "<h1>Hello CodePath</h1>"}
              starterCss={lesson.practical_json.starterCss ?? "body { font-family: sans-serif; }"}
              starterJs={lesson.practical_json.starterJs ?? ""}
            />
          ) : (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold">{lesson.practical_json.title}</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {lesson.practical_json.instructions}
              </p>
              {lesson.practical_json.code && (
                <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs text-slate-100">
                  <code>{lesson.practical_json.code}</code>
                </pre>
              )}
              {lesson.practical_json.traceColumns && lesson.practical_json.traceRows && (
                <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      <tr>
                        {lesson.practical_json.traceColumns.map((col) => (
                          <th key={col} className="px-3 py-2 font-semibold">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {lesson.practical_json.traceRows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-3 py-2 font-mono">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}

        {/* Tiered Practice (L1-L4) + Adaptive AI Generator */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold">Tiered Practice (L1 Basic → L4 Hard)</h2>
              <p className="text-xs text-slate-500">
                Missed questions automatically save to your Mistake Notebook for spaced review.
              </p>
            </div>
            <button
              onClick={handleGeneratePractice}
              disabled={generatingQs}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
            >
              {generatingQs ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Generate Practice for Me
            </button>
          </div>

          {questions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700">
              Click <strong>&quot;Generate Practice for Me&quot;</strong> to create 4 adaptive questions (L1–L4) for this topic!
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((q) => {
                const isDone = submitted[q.id];
                const picked = selectedAnswers[q.id];
                const isCorrect = isDone && picked === q.solution;
                const tierLabel =
                  q.difficulty === 1
                    ? "L1 Basic"
                    : q.difficulty === 2
                    ? "L2 Guided"
                    : q.difficulty === 3
                    ? "L3 Exam"
                    : "L4 Hard";

                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                        {tierLabel}
                      </span>
                      {q.is_ai_generated && (
                        <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                          AI Adaptive
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm font-semibold">{q.prompt}</p>
                    {q.code_snippet && (
                      <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-xs text-slate-100">
                        <code>{q.code_snippet}</code>
                      </pre>
                    )}

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options_json.map((opt) => {
                        const chosen = picked === opt;
                        const style = isDone
                          ? opt === q.solution
                            ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200"
                            : chosen
                            ? "border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-500/15 dark:text-rose-200"
                            : "border-slate-200 opacity-60 dark:border-slate-800"
                          : chosen
                          ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/20"
                          : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800";

                        return (
                          <button
                            key={opt}
                            disabled={isDone}
                            onClick={() =>
                              setSelectedAnswers((prev) => ({ ...prev, [q.id]: opt }))
                            }
                            className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {!isDone && (
                        <button
                          onClick={() => handleCheckAnswer(q)}
                          disabled={!picked}
                          className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-40"
                        >
                          Check Answer
                        </button>
                      )}
                      {q.hint && (
                        <button
                          onClick={() =>
                            setRevealedHints((prev) => ({
                              ...prev,
                              [q.id]: !prev[q.id],
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <Lightbulb className="h-3.5 w-3.5 text-amber-500" /> Hint
                        </button>
                      )}
                    </div>

                    {revealedHints[q.id] && q.hint && (
                      <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
                        💡 {q.hint}
                      </p>
                    )}

                    {isDone && (
                      <div
                        className={`mt-3 flex items-start gap-2 rounded-lg p-3 text-xs ${
                          isCorrect
                            ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200"
                            : "bg-rose-50 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200"
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                        ) : (
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        )}
                        <div>
                          <div className="font-bold">
                            {isCorrect ? "Spot on!" : `Not quite — Correct answer: ${q.solution}`}
                          </div>
                          <p className="mt-1">{q.explanation}</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
