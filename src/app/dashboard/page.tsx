"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Flame,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/components/AppContext";
import { getAllTopics, getSubjects, SUBJECT_META } from "@/lib/curriculum";
import { makeProgressKey } from "@/lib/storage";

export default function DashboardPage() {
  const { profile, updateExamDate, progressMap, attempts, completedSubTopics, mistakes } =
    useApp();

  const subjects = getSubjects();
  const allTopics = useMemo(() => getAllTopics(), []);

  const totalSubTopics = subjects.reduce((acc, s) => acc + s.totalSubTopics, 0);
  const completedCount = Object.values(completedSubTopics).filter(Boolean).length;

  const subjectStats = useMemo(() => {
    return subjects.map((sub) => {
      const topics = sub.modules.flatMap((m) => m.topics);
      const sumMastery = topics.reduce((acc, t) => {
        const rec = progressMap[makeProgressKey(sub.code, t.name)];
        return acc + (rec?.mastery_score ?? 0);
      }, 0);
      const avg = topics.length ? Math.round(sumMastery / topics.length) : 0;
      const doneTopics = topics.filter(
        (t) => progressMap[makeProgressKey(sub.code, t.name)]?.status === "mastered"
      ).length;
      return {
        code: sub.code,
        name: sub.name,
        avg,
        doneTopics,
        totalTopics: topics.length,
        maxLecture: sub.maxLecture,
        hex: SUBJECT_META[sub.code].hex,
        flagshipTopic: SUBJECT_META[sub.code].flagshipTopic,
      };
    });
  }, [subjects, progressMap]);

  const tierAccuracy = useMemo(() => {
    return [1, 2, 3, 4].map((lvl) => {
      const filtered = attempts.filter((a) => a.difficulty === lvl);
      const correct = filtered.filter((a) => a.is_correct).length;
      const pct = filtered.length ? Math.round((correct / filtered.length) * 100) : 0;
      return {
        tier: lvl === 1 ? "L1 Basic" : lvl === 2 ? "L2 Guided" : lvl === 3 ? "L3 Exam" : "L4 Hard",
        accuracy: pct,
        attempts: filtered.length,
      };
    });
  }, [attempts]);

  const weeklyStreakData = useMemo(() => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const todayIdx = (new Date().getDay() + 6) % 7;
    return days.map((day, i) => ({
      day,
      minutes: i === todayIdx ? Math.max(25, attempts.length * 5) : i < todayIdx ? 20 + (i * 7) % 30 : 0,
    }));
  }, [attempts.length]);

  const studyNextTopic = useMemo(() => {
    // Recommend the weakest upcoming topic (preferring seeded flagship topics when starting fresh)
    const ranked = allTopics
      .map((t) => {
        const rec = progressMap[makeProgressKey(t.subjectCode, t.name)];
        const isFlagship = SUBJECT_META[t.subjectCode].flagshipTopic === t.name;
        return {
          topic: t,
          score: rec?.mastery_score ?? 0,
          isFlagship,
        };
      })
      .sort((a, b) => {
        if (a.score === 0 && b.score === 0 && a.isFlagship !== b.isFlagship) {
          return a.isFlagship ? -1 : 1;
        }
        return a.score - b.score || a.topic.minLecture - b.topic.minLecture;
      });
    return ranked[0]?.topic ?? allTopics[0];
  }, [allTopics, progressMap]);

  const daysToExam = profile.exam_date
    ? Math.max(
        1,
        Math.ceil(
          (new Date(profile.exam_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
        )
      )
    : null;

  const remainingLectures = Math.max(
    1,
    allTopics.filter((t) => (progressMap[makeProgressKey(t.subjectCode, t.name)]?.mastery_score ?? 0) < 80).length
  );
  const dailyPace = daysToExam ? Math.max(1, Math.ceil(remainingLectures / daysToExam)) : null;

  const overallAccuracy = attempts.length
    ? Math.round((attempts.filter((a) => a.is_correct).length / attempts.length) * 100)
    : 0;

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Top Greeting & Exam Countdown */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Welcome back, {profile.full_name}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {completedCount}/{totalSubTopics} sub-topics checked ·{" "}
              {mistakes.filter((m) => !m.resolved).length} active mistake notes
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800">
              <Calendar className="h-4 w-4 text-indigo-500" />
              <span>Exam Date</span>
              <input
                type="date"
                value={profile.exam_date ?? ""}
                onChange={(e) => updateExamDate(e.target.value || null)}
                className="bg-transparent font-semibold text-slate-900 focus:outline-none dark:text-white"
              />
            </label>
            {dailyPace && (
              <span className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white">
                Pace: {dailyPace} topics/day
              </span>
            )}
          </div>
        </div>

        {/* Stat Strip */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Flame className="h-4 w-4 text-amber-500" /> Study Streak
            </div>
            <div className="mt-2 text-2xl font-bold">{profile.streak_count} days</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Sub-Topics Done
            </div>
            <div className="mt-2 text-2xl font-bold">
              {completedCount}{" "}
              <span className="text-sm font-normal text-slate-400">/ {totalSubTopics}</span>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Target className="h-4 w-4 text-indigo-500" /> Practice Accuracy
            </div>
            <div className="mt-2 text-2xl font-bold">{overallAccuracy}%</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <TrendingUp className="h-4 w-4 text-sky-500" /> Questions Solved
            </div>
            <div className="mt-2 text-2xl font-bold">{attempts.length}</div>
          </div>
        </div>

        {/* Study Next Recommendation */}
        {studyNextTopic && (
          <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-sky-600 p-5 text-white shadow-sm sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold">
                <Sparkles className="h-3.5 w-3.5" /> Study Next Recommendation
              </div>
              <h2 className="mt-2 text-xl font-bold">
                {studyNextTopic.subjectCode}: {studyNextTopic.name}
              </h2>
              <p className="mt-0.5 text-sm text-indigo-100">
                {studyNextTopic.moduleName} · Lecture {studyNextTopic.minLecture}
              </p>
            </div>
            <Link
              href={`/topic/${studyNextTopic.subjectCode}/${encodeURIComponent(studyNextTopic.id)}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-indigo-700 hover:bg-indigo-50"
            >
              Launch Lesson <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Per-Subject Mastery Bars */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {subjectStats.map((s) => (
            <Link
              key={s.code}
              href={`/syllabus?subject=${s.code}`}
              className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${SUBJECT_META[s.code].badge}`}>
                  {s.code}
                </span>
                <span className="text-xs font-bold">{s.avg}%</span>
              </div>
              <div className="mt-2 text-sm font-bold">{s.name}</div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${Math.max(4, s.avg)}%`, backgroundColor: s.hex }}
                />
              </div>
              <div className="mt-2 text-[11px] text-slate-500">
                {s.doneTopics}/{s.totalTopics} topics mastered · L1–L{s.maxLecture}
              </div>
            </Link>
          ))}
        </div>

        {/* Analytics Charts */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold">Accuracy Across Difficulty Tiers (L1–L4)</h3>
            <p className="text-xs text-slate-500">Complete practice questions to populate live accuracy.</p>
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={tierAccuracy}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="tier" fontSize={12} />
                  <YAxis domain={[0, 100]} fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="accuracy" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold">Weekly Focus Minutes</h3>
            <p className="text-xs text-slate-500">Consistency beats cramming before Sem-1 finals.</p>
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyStreakData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="day" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="minutes" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
