import rawCurriculum from "@/data/curriculum.json";
import type {
  CurriculumData,
  CurriculumModule,
  CurriculumSubject,
  CurriculumTopic,
  SubjectCode,
} from "@/types/curriculum";

export const curriculumData = rawCurriculum as unknown as CurriculumData;

export function getSubjects(): CurriculumSubject[] {
  return curriculumData.subjects;
}

export function getSubjectByCode(code: string): CurriculumSubject | undefined {
  return curriculumData.subjects.find(
    (s) => s.code.toLowerCase() === code.toLowerCase()
  );
}

export function getModuleById(
  subjectCode: string,
  moduleId: string
): CurriculumModule | undefined {
  const subject = getSubjectByCode(subjectCode);
  return subject?.modules.find((m) => m.id === moduleId);
}

export function getTopicById(
  subjectCode: string,
  topicId: string
): CurriculumTopic | undefined {
  const subject = getSubjectByCode(subjectCode);
  if (!subject) return undefined;
  for (const mod of subject.modules) {
    const found = mod.topics.find((t) => t.id === topicId);
    if (found) return found;
  }
  return undefined;
}

export function getAllTopics(): CurriculumTopic[] {
  const result: CurriculumTopic[] = [];
  for (const sub of curriculumData.subjects) {
    for (const mod of sub.modules) {
      result.push(...mod.topics);
    }
  }
  return result;
}

export function getVisualizerIdForTopic(
  subjectCode: string,
  topicName: string,
  lectureNumber: number
): string | null {
  const lower = topicName.toLowerCase();
  if (subjectCode === "101FPJ") {
    if (lower.includes("memory organization") || lectureNumber === 5) return "memory-hierarchy";
    if (
      lower.includes("integer data") ||
      lower.includes("real number") ||
      lower.includes("character data") ||
      (lectureNumber >= 16 && lectureNumber <= 19)
    ) {
      return "data-representation";
    }
    if (
      lower.includes("jvm") ||
      lower.includes("architecture") ||
      lower.includes("object creation") ||
      lower.includes("types of assignments") ||
      lower.includes("types of variables") ||
      lower.includes("static keyword") ||
      (lectureNumber >= 32 && lectureNumber <= 35) ||
      lectureNumber === 63
    ) {
      return "jvm-stack-heap";
    }
    if (
      lower.includes("array") ||
      lower.includes("string") ||
      (lectureNumber >= 45 && lectureNumber <= 59)
    ) {
      return "arrays-string-pool";
    }
    if (lower.includes("parameter passing") || lectureNumber === 38) {
      return "pass-by-value-ref";
    }
  }
  if (subjectCode === "103PSP") {
    if (lower.includes("pass by value") || lectureNumber === 33) {
      return "pass-by-value-ref";
    }
    if (lower.includes("bit")) return "data-representation";
    if (lower.includes("array") || lower.includes("mat") || lower.includes("string")) {
      return "arrays-string-pool";
    }
  }
  if (subjectCode === "106FRD") {
    if (
      lower.includes("browser") ||
      lower.includes("rendering") ||
      lower.includes("cssom") ||
      lower.includes("dom") ||
      lectureNumber === 5 ||
      lectureNumber === 32 ||
      lectureNumber === 53
    ) {
      return "browser-pipeline";
    }
  }
  return null;
}

export const SUBJECT_META: Record<
  SubjectCode,
  {
    color: string;
    bg: string;
    border: string;
    badge: string;
    hex: string;
    flagshipTopic: string;
  }
> = {
  "101FPJ": {
    color: "text-orange-600 dark:text-orange-400",
    bg: "bg-orange-500/10",
    border: "border-orange-500/30",
    badge: "bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300",
    hex: "#f97316",
    flagshipTopic: "Memory Organization of a Computer",
  },
  "102FOP": {
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
    hex: "#10b981",
    flagshipTopic: "Lists",
  },
  "103PSP": {
    color: "text-violet-600 dark:text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/30",
    badge: "bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300",
    hex: "#8b5cf6",
    flagshipTopic: "1D Arrays 5",
  },
  "106FRD": {
    color: "text-sky-600 dark:text-sky-400",
    bg: "bg-sky-500/10",
    border: "border-sky-500/30",
    badge: "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300",
    hex: "#0ea5e9",
    flagshipTopic: "Header Practical",
  },
};
