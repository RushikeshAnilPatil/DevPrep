import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Cpu,
  GitCompareArrows,
  Layers,
  Sparkles,
  Target,
} from "lucide-react";
import { getSubjects, SUBJECT_META } from "@/lib/curriculum";

export default function LandingPage() {
  const subjects = getSubjects();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white">
              <Code2 className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight">CodePath</span>
            <span className="hidden rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 sm:inline-block">
              Batch 1T26B1
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Sign in
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Open Dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <section className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" /> Built for B.Tech 1st-Year Beginners · Semester-1
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Master every lecture from{" "}
            <span className="bg-gradient-to-r from-indigo-500 to-sky-500 bg-clip-text text-transparent">
              zero jargon to full marks
            </span>
          </h1>
          <p className="mt-4 text-base text-slate-600 dark:text-slate-400 sm:text-lg">
            All <strong>1,124 sub-topics</strong> across Java, Python, Problem Solving, and Frontend Dev —
            powered by the <strong>Simple → Pro → Exam</strong> 3-stage engine, interactive memory maps,
            live web sandboxes, and adaptive AI practice.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
            >
              Start Learning Free <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/syllabus"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <BookOpen className="h-4 w-4" /> Browse 1,124 Sub-topics
            </Link>
          </div>
        </section>

        {/* 4 Subjects */}
        <section className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {subjects.map((sub) => {
            const meta = SUBJECT_META[sub.code];
            return (
              <Link
                key={sub.code}
                href={`/syllabus?subject=${sub.code}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${meta.badge}`}>
                  {sub.code}
                </span>
                <h2 className="mt-3 text-base font-bold group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                  {sub.name}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {sub.description}
                </p>
                <div className="mt-4 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <span>{sub.totalSubTopics} sub-topics</span>
                  <span>L1–L{sub.maxLecture}</span>
                </div>
              </Link>
            );
          })}
        </section>

        {/* Feature Highlights */}
        <section className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <Layers className="h-6 w-6 text-indigo-500" />
            <h3 className="mt-3 font-bold">3-Stage Learning Engine</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Toggle every topic between Simple analogies, Pro definitions, and paper-ready Exam keywords.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <Cpu className="h-6 w-6 text-emerald-500" />
            <h3 className="mt-3 font-bold">6 Interactive Memory Maps</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Step through SSD→RAM→Cache→Registers, JVM Stack/Heap, String Pool, and the Browser Pipeline.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <GitCompareArrows className="h-6 w-6 text-sky-500" />
              <Target className="h-5 w-5 text-violet-500" />
            </div>
            <h3 className="mt-3 font-bold">Exam-Boost Toolkit</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Python vs Java switcher, timed Paper Exam dry-run mode, Mistake Notebook, and printable cheat sheets.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
