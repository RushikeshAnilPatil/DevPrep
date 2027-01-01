"use client";

import type {
  MistakeEntry,
  ProgressStatus,
  QuestionAttempt,
  TopicProgressRecord,
  UserProfile,
} from "@/types/curriculum";

const KEYS = {
  PROFILE: "codepath_profile_v1",
  PROGRESS: "codepath_progress_v1",
  ATTEMPTS: "codepath_attempts_v1",
  MISTAKES: "codepath_mistakes_v1",
  COMPLETED_SUBTOPICS: "codepath_completed_subtopics_v1",
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function getLocalProfile(): UserProfile {
  return readJson<UserProfile>(KEYS.PROFILE, {
    id: "local-demo-user",
    full_name: "Batch 1T26B1 Learner",
    exam_date: null,
    streak_count: 3,
    last_active_date: new Date().toISOString().slice(0, 10),
  });
}

export function saveLocalProfile(profile: UserProfile) {
  writeJson(KEYS.PROFILE, profile);
}

export function getLocalProgress(): Record<string, TopicProgressRecord> {
  return readJson<Record<string, TopicProgressRecord>>(KEYS.PROGRESS, {});
}

export function makeProgressKey(subjectCode: string, topicName: string): string {
  return `${subjectCode}::${topicName}`;
}

export function saveLocalTopicProgress(
  subjectCode: string,
  moduleName: string,
  topicName: string,
  masteryScore: number,
  status: ProgressStatus
): Record<string, TopicProgressRecord> {
  const all = getLocalProgress();
  const key = makeProgressKey(subjectCode, topicName);
  all[key] = {
    subject_code: subjectCode,
    module_name: moduleName,
    topic_name: topicName,
    mastery_score: Math.max(0, Math.min(100, Math.round(masteryScore))),
    status,
    updated_at: new Date().toISOString(),
  };
  writeJson(KEYS.PROGRESS, all);
  return all;
}

export function getLocalCompletedSubTopics(): Record<string, boolean> {
  return readJson<Record<string, boolean>>(KEYS.COMPLETED_SUBTOPICS, {});
}

export function toggleLocalSubTopic(id: string): Record<string, boolean> {
  const current = getLocalCompletedSubTopics();
  current[id] = !current[id];
  writeJson(KEYS.COMPLETED_SUBTOPICS, current);
  return current;
}

export function getLocalAttempts(): QuestionAttempt[] {
  return readJson<QuestionAttempt[]>(KEYS.ATTEMPTS, []);
}

export function saveLocalAttempt(attempt: QuestionAttempt): QuestionAttempt[] {
  const list = getLocalAttempts();
  const next = [attempt, ...list].slice(0, 300);
  writeJson(KEYS.ATTEMPTS, next);
  return next;
}

export function getLocalMistakes(): MistakeEntry[] {
  return readJson<MistakeEntry[]>(KEYS.MISTAKES, []);
}

export function saveLocalMistake(entry: MistakeEntry): MistakeEntry[] {
  const list = getLocalMistakes();
  const idx = list.findIndex((m) => m.question_id === entry.question_id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...entry };
  } else {
    list.unshift(entry);
  }
  writeJson(KEYS.MISTAKES, list);
  return list;
}

export function saveAllLocalMistakes(list: MistakeEntry[]) {
  writeJson(KEYS.MISTAKES, list);
}
