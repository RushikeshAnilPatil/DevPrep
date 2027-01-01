import { NextResponse } from "next/server";
import { z } from "zod";
import { callGeminiJson } from "@/lib/gemini";
import { createServerSupabase } from "@/lib/supabase/server";
import type { PracticeQuestion } from "@/types/curriculum";

const requestSchema = z.object({
  subjectCode: z.string().min(2),
  topicName: z.string().min(1),
  subTopics: z.array(z.string()).default([]),
  recentMistakes: z.array(z.string()).default([]),
  masteryScore: z.number().min(0).max(100).default(0),
});

function buildFallbackQuestions(
  subjectCode: string,
  topicName: string,
  subTopics: string[]
): PracticeQuestion[] {
  const focus = subTopics[0] || topicName;
  const stamp = Date.now();
  return [
    {
      id: `mock-${subjectCode}-${stamp}-1`,
      subject_code: subjectCode,
      topic_name: topicName,
      difficulty: 1,
      type: "mcq",
      prompt: `[L1 Basic] Which statement best describes the main goal of "${focus}" in ${topicName}?`,
      options_json: [
        `It helps structure or solve problems involving ${topicName} clearly and predictably`,
        `It disables all compiler/runtime checks permanently`,
        `It is only used in hardware design, never in software`,
        `It replaces the operating system kernel`,
      ],
      solution: `It helps structure or solve problems involving ${topicName} clearly and predictably`,
      explanation: `Simple: Every concept in ${subjectCode} solves one practical task cleanly. "${focus}" is a core building block of ${topicName}.`,
      hint: `Pick the option that accurately describes a programming concept.`,
      is_ai_generated: false,
    },
    {
      id: `mock-${subjectCode}-${stamp}-2`,
      subject_code: subjectCode,
      topic_name: topicName,
      difficulty: 2,
      type: "bug_spot",
      prompt: `[L2 Guided] When writing code for "${topicName}" in an exam, what is the FIRST thing you should verify after drafting the logic?`,
      options_json: [
        "Trace a small sample input line-by-line by hand",
        "Skip reading the problem constraints",
        "Hardcode the answer for only one input",
        "Remove all indentation and formatting",
      ],
      solution: "Trace a small sample input line-by-line by hand",
      explanation:
        "Dry-running a small input catches off-by-one errors, uninitialized variables, and wrong branch conditions immediately.",
      hint: "Think about paper exam dry-run tables.",
      is_ai_generated: false,
    },
    {
      id: `mock-${subjectCode}-${stamp}-3`,
      subject_code: subjectCode,
      topic_name: topicName,
      difficulty: 3,
      type: "mcq",
      prompt: `[L3 Exam] A strong university exam answer for "${topicName}" should always include which trio?`,
      options_json: [
        "Definition, exact syntax/rules, and a traced example",
        "Only a joke analogy with no code",
        "Only an unlabelled diagram",
        "A copy-pasted stack trace",
      ],
      solution: "Definition, exact syntax/rules, and a traced example",
      explanation:
        "Examiners grade on clarity of definition, syntactical accuracy, and proof that you understand execution via an example.",
      hint: "Combine Simple intuition with Pro accuracy.",
      is_ai_generated: false,
    },
    {
      id: `mock-${subjectCode}-${stamp}-4`,
      subject_code: subjectCode,
      topic_name: topicName,
      difficulty: 4,
      type: "short_answer",
      prompt: `[L4 Hard] Which edge case is most important to test for solutions built with "${topicName}"?`,
      options_json: [
        "Empty/zero input, boundary values, and duplicate/extreme cases",
        "Only the single happy-path example from the textbook",
        "Changing the font size of your IDE",
        "Commenting out the return statement",
      ],
      solution: "Empty/zero input, boundary values, and duplicate/extreme cases",
      explanation:
        "Full-marks solutions handle boundary conditions cleanly instead of crashing on empty inputs, negative numbers, or maximum bounds.",
      hint: "Always ask: what if input is 0, 1, or negative?",
      is_ai_generated: false,
    },
  ];
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const { subjectCode, topicName, subTopics, masteryScore } = parsed.data;
    let recentMistakes = parsed.data.recentMistakes;
    let currentUserId: string | null = null;

    // Pull real user context from Supabase if signed in
    const supabase = await createServerSupabase();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        currentUserId = user.id;
        const { data: attempts } = await supabase
          .from("question_attempts")
          .select("topic_name, user_answer, ai_feedback")
          .eq("user_id", user.id)
          .eq("is_correct", false)
          .order("created_at", { ascending: false })
          .limit(5);

        if (attempts && attempts.length > 0) {
          recentMistakes = [
            ...recentMistakes,
            ...attempts.map(
              (a) => `${a.topic_name}: answered "${a.user_answer}"`
            ),
          ].slice(0, 6);
        }
      }
    }

    const prompt = `Create 4 adaptive multiple-choice practice questions (exactly one each for difficulty 1, 2, 3, 4) for a B.Tech 1st-year student.
Subject: ${subjectCode}
Topic: ${topicName}
Sub-topics: ${subTopics.join(", ")}
Current Mastery: ${masteryScore}%
Recent wrong answers: ${recentMistakes.join(" | ") || "None yet"}

Return ONLY a valid JSON object:
{
  "questions": [
    {
      "difficulty": 1,
      "type": "mcq",
      "prompt": "...",
      "code_snippet": "optional code or null",
      "options_json": ["opt A", "opt B", "opt C", "opt D"],
      "solution": "exact text matching one of options_json",
      "explanation": "Simple analogy -> Pro technical reason",
      "hint": "short gentle hint"
    }
  ]
}`;

    const ai = await callGeminiJson<{
      questions: Array<{
        difficulty: number;
        type?: "mcq" | "output" | "bug_spot" | "short_answer";
        prompt: string;
        code_snippet?: string | null;
        options_json: string[];
        solution: string;
        explanation: string;
        hint?: string;
      }>;
    }>(prompt);

    const questions: PracticeQuestion[] =
      ai?.questions && Array.isArray(ai.questions) && ai.questions.length > 0
        ? ai.questions.slice(0, 4).map((q, idx) => ({
            id: `ai-${subjectCode}-${Date.now()}-${idx + 1}`,
            subject_code: subjectCode,
            topic_name: topicName,
            difficulty: (Math.min(4, Math.max(1, q.difficulty || idx + 1)) as 1 | 2 | 3 | 4),
            type: q.type ?? "mcq",
            prompt: q.prompt,
            code_snippet: q.code_snippet ?? null,
            options_json: Array.isArray(q.options_json) ? q.options_json.slice(0, 4) : [],
            solution: q.solution,
            explanation: q.explanation,
            hint: q.hint,
            is_ai_generated: true,
          }))
        : buildFallbackQuestions(subjectCode, topicName, subTopics);

    // Save generated questions to Supabase question_bank for reuse
    if (supabase && currentUserId && ai?.questions?.length) {
      const inserts = questions.map((q) => ({
        subject_code: q.subject_code,
        topic_name: q.topic_name,
        difficulty: q.difficulty,
        type: q.type,
        prompt: q.prompt,
        code_snippet: q.code_snippet,
        options_json: q.options_json,
        solution: q.solution,
        explanation: q.explanation,
        is_ai_generated: true,
        created_by: currentUserId,
      }));
      await supabase.from("question_bank").insert(inserts);
    }

    return NextResponse.json({
      questions,
      source: ai?.questions?.length ? "ai" : "mock",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate practice questions" },
      { status: 500 }
    );
  }
}
