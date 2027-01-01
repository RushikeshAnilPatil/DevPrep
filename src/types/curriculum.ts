export type SubjectCode = "101FPJ" | "102FOP" | "103PSP" | "106FRD";

export type ProgressStatus =
  | "not_started"
  | "learning"
  | "practicing"
  | "mastered";

export interface CurriculumSubTopic {
  id: string;
  title: string;
  lectureNumber: number;
  rawTopic: string;
}

export interface CurriculumTopic {
  id: string;
  name: string;
  subjectCode: SubjectCode;
  moduleName: string;
  minLecture: number;
  maxLecture: number;
  subTopics: CurriculumSubTopic[];
}

export interface CurriculumModule {
  id: string;
  name: string;
  subjectCode: SubjectCode;
  minLecture: number;
  maxLecture: number;
  topics: CurriculumTopic[];
}

export interface CurriculumSubject {
  code: SubjectCode;
  name: string;
  description: string;
  accent: "orange" | "emerald" | "violet" | "sky";
  batchCode: string;
  totalSubTopics: number;
  totalModules: number;
  totalTopics: number;
  maxLecture: number;
  modules: CurriculumModule[];
}

export interface CurriculumData {
  generatedAt: string;
  batchCode: string;
  totalSubTopics: number;
  totalSubjects: number;
  subjects: CurriculumSubject[];
}

export interface TopicProgressRecord {
  id?: string;
  user_id?: string;
  subject_code: string;
  module_name: string;
  topic_name: string;
  mastery_score: number;
  status: ProgressStatus;
  updated_at?: string;
}

export interface PracticalData {
  kind: "web_sandbox" | "trace_lab";
  title: string;
  instructions: string;
  starterHtml?: string;
  starterCss?: string;
  starterJs?: string;
  language?: "java" | "python" | "html";
  code?: string;
  traceColumns?: string[];
  traceRows?: string[][];
}

export interface MemoryMapStep {
  title: string;
  description: string;
  highlight: string;
}

export interface LessonContent {
  subject_code: string;
  module_name: string;
  topic_name: string;
  simple_mode: string;
  pro_mode: string;
  exam_mode: string;
  syntax_example?: string;
  memory_map_json: {
    visualizerId?: string;
    caption?: string;
    steps?: MemoryMapStep[];
  };
  practical_json: PracticalData;
  source?: "seed" | "cache" | "ai" | "mock";
}

export interface PracticeQuestion {
  id: string;
  subject_code: string;
  topic_name: string;
  difficulty: 1 | 2 | 3 | 4;
  type: "mcq" | "output" | "bug_spot" | "short_answer";
  prompt: string;
  code_snippet?: string | null;
  options_json: string[];
  solution: string;
  explanation: string;
  hint?: string;
  is_ai_generated?: boolean;
}

export interface MistakeEntry {
  id: string;
  question_id: string;
  topic_name: string;
  subject_code?: string;
  prompt?: string;
  solution?: string;
  personal_note: string;
  resolved: boolean;
  review_due_at: string;
  created_at: string;
}

export interface UserProfile {
  id: string;
  full_name: string;
  email?: string;
  avatar_url?: string | null;
  exam_date: string | null;
  streak_count: number;
  last_active_date: string | null;
}

export interface QuestionAttempt {
  id: string;
  question_id: string;
  subject_code: string;
  topic_name: string;
  difficulty: 1 | 2 | 3 | 4;
  is_correct: boolean;
  user_answer: string;
  ai_feedback?: string | null;
  created_at: string;
}
