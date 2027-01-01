"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  getLocalAttempts,
  getLocalCompletedSubTopics,
  getLocalMistakes,
  getLocalProfile,
  getLocalProgress,
  makeProgressKey,
  saveAllLocalMistakes,
  saveLocalAttempt,
  saveLocalMistake,
  saveLocalProfile,
  saveLocalTopicProgress,
  toggleLocalSubTopic,
} from "@/lib/storage";
import type {
  MistakeEntry,
  ProgressStatus,
  QuestionAttempt,
  TopicProgressRecord,
  UserProfile,
} from "@/types/curriculum";

interface AppContextValue {
  ready: boolean;
  theme: "light" | "dark";
  toggleTheme: () => void;
  profile: UserProfile;
  isDemoMode: boolean;
  isAuthenticated: boolean;
  updateExamDate: (date: string | null) => Promise<void>;
  signOut: () => Promise<void>;
  progressMap: Record<string, TopicProgressRecord>;
  updateTopicProgress: (
    subjectCode: string,
    moduleName: string,
    topicName: string,
    masteryScore: number,
    status: ProgressStatus
  ) => Promise<void>;
  completedSubTopics: Record<string, boolean>;
  toggleSubTopic: (subTopicId: string) => void;
  attempts: QuestionAttempt[];
  recordAttempt: (attempt: Omit<QuestionAttempt, "id" | "created_at">, prompt?: string, solution?: string) => Promise<void>;
  mistakes: MistakeEntry[];
  updateMistakeNote: (questionId: string, note: string) => Promise<void>;
  toggleMistakeResolved: (questionId: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [profile, setProfile] = useState<UserProfile>({
    id: "local-demo-user",
    full_name: "Batch 1T26B1 Learner",
    exam_date: null,
    streak_count: 3,
    last_active_date: null,
  });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [progressMap, setProgressMap] = useState<Record<string, TopicProgressRecord>>({});
  const [completedSubTopics, setCompletedSubTopics] = useState<Record<string, boolean>>({});
  const [attempts, setAttempts] = useState<QuestionAttempt[]>([]);
  const [mistakes, setMistakes] = useState<MistakeEntry[]>([]);
  const configured = isSupabaseConfigured();

  // Apply theme to <html>
  useEffect(() => {
    const saved = window.localStorage.getItem("codepath_theme");
    const initial: "light" | "dark" = saved === "light" ? "light" : "dark";
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      window.localStorage.setItem("codepath_theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  }, []);

  // Hydrate from localStorage first, then overlay Supabase if signed in
  useEffect(() => {
    setProfile(getLocalProfile());
    setProgressMap(getLocalProgress());
    setCompletedSubTopics(getLocalCompletedSubTopics());
    setAttempts(getLocalAttempts());
    setMistakes(getLocalMistakes());

    const supabase = createClient();
    if (!supabase) {
      setReady(true);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user || cancelled) {
          setReady(true);
          return;
        }

        setIsAuthenticated(true);

        const [profRes, progRes, attRes, misRes] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
          supabase.from("topic_progress").select("*").eq("user_id", user.id),
          supabase
            .from("question_attempts")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(200),
          supabase
            .from("mistake_notebook")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false }),
        ]);

        if (cancelled) return;

        if (profRes.data) {
          setProfile({
            id: profRes.data.id,
            full_name: profRes.data.full_name ?? user.user_metadata?.full_name ?? "Student",
            email: user.email,
            avatar_url: profRes.data.avatar_url ?? user.user_metadata?.avatar_url,
            exam_date: profRes.data.exam_date,
            streak_count: profRes.data.streak_count ?? 1,
            last_active_date: profRes.data.last_active_date,
          });
        } else {
          setProfile({
            id: user.id,
            full_name: user.user_metadata?.full_name ?? user.email ?? "Student",
            email: user.email,
            avatar_url: user.user_metadata?.avatar_url,
            exam_date: null,
            streak_count: 1,
            last_active_date: new Date().toISOString().slice(0, 10),
          });
        }

        if (progRes.data && progRes.data.length > 0) {
          const map: Record<string, TopicProgressRecord> = {};
          for (const row of progRes.data) {
            map[makeProgressKey(row.subject_code, row.topic_name)] = row as TopicProgressRecord;
          }
          setProgressMap(map);
        }

        if (attRes.data) {
          setAttempts(attRes.data as QuestionAttempt[]);
        }

        if (misRes.data) {
          setMistakes(misRes.data as MistakeEntry[]);
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const updateExamDate = useCallback(
    async (date: string | null) => {
      const updated = { ...profile, exam_date: date };
      setProfile(updated);
      saveLocalProfile(updated);

      const supabase = createClient();
      if (supabase && isAuthenticated) {
        await supabase.from("profiles").update({ exam_date: date }).eq("id", profile.id);
      }
    },
    [profile, isAuthenticated]
  );

  const signOut = useCallback(async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setIsAuthenticated(false);
    window.location.href = "/";
  }, []);

  const updateTopicProgress = useCallback(
    async (
      subjectCode: string,
      moduleName: string,
      topicName: string,
      masteryScore: number,
      status: ProgressStatus
    ) => {
      const next = saveLocalTopicProgress(
        subjectCode,
        moduleName,
        topicName,
        masteryScore,
        status
      );
      setProgressMap({ ...next });

      const supabase = createClient();
      if (supabase && isAuthenticated) {
        await supabase.from("topic_progress").upsert(
          {
            user_id: profile.id,
            subject_code: subjectCode,
            module_name: moduleName,
            topic_name: topicName,
            mastery_score: Math.max(0, Math.min(100, Math.round(masteryScore))),
            status,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,subject_code,module_name,topic_name" }
        );
      }
    },
    [isAuthenticated, profile.id]
  );

  const toggleSubTopic = useCallback((subTopicId: string) => {
    const next = toggleLocalSubTopic(subTopicId);
    setCompletedSubTopics({ ...next });
  }, []);

  const recordAttempt = useCallback(
    async (
      attemptInput: Omit<QuestionAttempt, "id" | "created_at">,
      prompt?: string,
      solution?: string
    ) => {
      const newAttempt: QuestionAttempt = {
        ...attemptInput,
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        created_at: new Date().toISOString(),
      };
      setAttempts(saveLocalAttempt(newAttempt));

      const supabase = createClient();
      if (supabase && isAuthenticated) {
        await supabase.from("question_attempts").insert({
          user_id: profile.id,
          question_id: newAttempt.question_id,
          subject_code: newAttempt.subject_code,
          topic_name: newAttempt.topic_name,
          difficulty: newAttempt.difficulty,
          is_correct: newAttempt.is_correct,
          user_answer: newAttempt.user_answer,
          ai_feedback: newAttempt.ai_feedback ?? null,
        });
      }

      if (!attemptInput.is_correct) {
        const due = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
        const entry: MistakeEntry = {
          id: `mis-${Date.now()}`,
          question_id: attemptInput.question_id,
          topic_name: attemptInput.topic_name,
          subject_code: attemptInput.subject_code,
          prompt,
          solution,
          personal_note: "",
          resolved: false,
          review_due_at: due,
          created_at: new Date().toISOString(),
        };
        setMistakes(saveLocalMistake(entry));

        if (supabase && isAuthenticated) {
          await supabase.from("mistake_notebook").upsert(
            {
              user_id: profile.id,
              question_id: entry.question_id,
              topic_name: entry.topic_name,
              personal_note: entry.personal_note,
              resolved: false,
              review_due_at: entry.review_due_at,
            },
            { onConflict: "user_id,question_id" }
          );
        }
      }
    },
    [isAuthenticated, profile.id]
  );

  const updateMistakeNote = useCallback(
    async (questionId: string, note: string) => {
      const next = mistakes.map((m) =>
        m.question_id === questionId ? { ...m, personal_note: note } : m
      );
      setMistakes(next);
      saveAllLocalMistakes(next);

      const supabase = createClient();
      if (supabase && isAuthenticated) {
        await supabase
          .from("mistake_notebook")
          .update({ personal_note: note })
          .eq("user_id", profile.id)
          .eq("question_id", questionId);
      }
    },
    [mistakes, isAuthenticated, profile.id]
  );

  const toggleMistakeResolved = useCallback(
    async (questionId: string) => {
      let targetResolved = false;
      const next = mistakes.map((m) => {
        if (m.question_id === questionId) {
          targetResolved = !m.resolved;
          return { ...m, resolved: targetResolved };
        }
        return m;
      });
      setMistakes(next);
      saveAllLocalMistakes(next);

      const supabase = createClient();
      if (supabase && isAuthenticated) {
        await supabase
          .from("mistake_notebook")
          .update({ resolved: targetResolved })
          .eq("user_id", profile.id)
          .eq("question_id", questionId);
      }
    },
    [mistakes, isAuthenticated, profile.id]
  );

  return (
    <AppContext.Provider
      value={{
        ready,
        theme,
        toggleTheme,
        profile,
        isDemoMode: !configured || !isAuthenticated,
        isAuthenticated,
        updateExamDate,
        signOut,
        progressMap,
        updateTopicProgress,
        completedSubTopics,
        toggleSubTopic,
        attempts,
        recordAttempt,
        mistakes,
        updateMistakeNote,
        toggleMistakeResolved,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
