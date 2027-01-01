import { NextResponse } from "next/server";
import { z } from "zod";
import { getSeedLesson } from "@/data/seed-lessons";
import { callGeminiJson } from "@/lib/gemini";
import { getVisualizerIdForTopic } from "@/lib/curriculum";
import { createServerSupabase } from "@/lib/supabase/server";
import type { LessonContent } from "@/types/curriculum";

const requestSchema = z.object({
  subjectCode: z.string().min(2),
  moduleName: z.string().min(1),
  topicName: z.string().min(1),
  subTopics: z.array(z.string()).default([]),
  lectureNumber: z.number().optional().default(1),
});

function buildMockLesson(
  subjectCode: string,
  moduleName: string,
  topicName: string,
  subTopics: string[],
  lectureNumber: number
): LessonContent {
  const bullets = subTopics.slice(0, 6).map((s) => `• **${s}**`).join("\n");
  const isWeb = subjectCode === "106FRD";
  const lang = subjectCode === "101FPJ" ? "java" : isWeb ? "html" : "python";
  const visualizerId = getVisualizerIdForTopic(subjectCode, topicName, lectureNumber);

  return {
    subject_code: subjectCode,
    module_name: moduleName,
    topic_name: topicName,
    source: "mock",
    simple_mode: `Think of **${topicName}** (from *${moduleName}*) like learning one clear rule before solving bigger puzzles.\n\nInstead of memorizing everything at once, break it into these small pieces:\n${bullets || `• Understand what ${topicName} solves.`}\n\nStart with the simplest example, trace it on paper step-by-step, and then try one tiny variation yourself.`,
    pro_mode: `**Technical Overview — ${topicName}**\n\nIn **${subjectCode}** (*${moduleName}*, Lecture ${lectureNumber}), **${topicName}** formalizes the following sub-concepts:\n${bullets || `• Core syntax and semantics of ${topicName}.`}\n\n**How it maps to the Simple analogy:**\nEach piece above acts as a predictable building block. Focus on exact syntax rules, memory behavior, edge cases, and time/space trade-offs when writing production or exam code.`,
    exam_mode: `• **Topic:** ${topicName} (${subjectCode} · L${lectureNumber})\n• **Key Sub-Topics to revise:** ${subTopics.slice(0, 5).join(", ") || topicName}\n• **Exam Strategy:** Write a clean 1-line definition first, then state syntax/rules, followed by one minimal traced example.\n• **Common Trap:** Double-check boundary conditions, naming/case sensitivity, and exact output formatting on paper.\n• *Add \`GEMINI_API_KEY\` in \`.env.local\` for custom AI-generated deep dives cached in Supabase.*`,
    syntax_example:
      lang === "java"
        ? `// ${topicName} — Java Skeleton\npublic class TopicDemo {\n    public static void main(String[] args) {\n        System.out.println("Practicing: ${topicName}");\n    }\n}`
        : lang === "html"
        ? `<!-- ${topicName} — Semantic HTML Starter -->\n<section class="card">\n  <h2>${topicName}</h2>\n  <p>Edit this in the Live Sandbox below!</p>\n</section>`
        : `# ${topicName} — Python Skeleton\ndef solve_demo():\n    print("Practicing: ${topicName}")\n\nsolve_demo()`,
    memory_map_json: {
      visualizerId: visualizerId ?? undefined,
      caption: visualizerId
        ? `Interactive diagram matched to ${topicName}.`
        : "Switch to the Memory Maps tab to explore all 6 core visualizers.",
    },
    practical_json: isWeb
      ? {
          kind: "web_sandbox",
          title: `Live Sandbox: ${topicName}`,
          instructions: `Experiment with HTML, CSS, and JavaScript for **${topicName}** below.`,
          starterHtml: `<div class="box">\n  <h2>${topicName}</h2>\n  <p>Module: ${moduleName}</p>\n  <button id="demoBtn">Test Action</button>\n</div>`,
          starterCss: `body { font-family: system-ui, sans-serif; padding: 24px; background: #0f172a; color: #f8fafc; }\n.box { border: 1px solid #334155; border-radius: 12px; padding: 20px; max-width: 420px; }\nbutton { margin-top: 12px; background: #0ea5e9; color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; }`,
          starterJs: `document.getElementById("demoBtn").addEventListener("click", () => {\n  alert("You clicked the ${topicName} sandbox button!");\n});`,
        }
      : {
          kind: "trace_lab",
          title: `Dry-Run Trace Lab: ${topicName}`,
          instructions: `Follow how a typical **${topicName}** problem flows step by step before writing code.`,
          language: lang,
          code:
            lang === "java"
              ? `// Dry-run checklist for ${topicName}\nint input = 5;\n// Step 1: Validate input\n// Step 2: Apply ${topicName} rule\n// Step 3: Verify output`
              : `# Dry-run checklist for ${topicName}\nitems = [1, 2, 3]\n# Step 1: Read input\n# Step 2: Apply ${topicName} logic\n# Step 3: Verify edge cases`,
          traceColumns: ["Step", "Action", "State / Variable", "Check"],
          traceRows: [
            ["1", "Initialize inputs", "Sample input loaded", "Valid type?"],
            ["2", `Apply ${topicName}`, "Intermediate state updated", "Loop/branch correct?"],
            ["3", "Handle edge case", "Empty / boundary input", "No crash?"],
            ["4", "Output result", "Matches expected format", "Done!"],
          ],
        },
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const { subjectCode, moduleName, topicName, subTopics, lectureNumber } = parsed.data;

    // 1. Check static seed content first (4 flagship topics)
    const seeded = getSeedLesson(subjectCode, topicName);
    if (seeded) {
      return NextResponse.json({ lesson: seeded });
    }

    // 2. Check shared Supabase lesson_cache
    const supabase = await createServerSupabase();
    if (supabase) {
      const { data: cached } = await supabase
        .from("lesson_cache")
        .select("*")
        .eq("subject_code", subjectCode)
        .eq("module_name", moduleName)
        .eq("topic_name", topicName)
        .maybeSingle();

      if (cached) {
        return NextResponse.json({
          lesson: {
            subject_code: cached.subject_code,
            module_name: cached.module_name,
            topic_name: cached.topic_name,
            simple_mode: cached.simple_mode,
            pro_mode: cached.pro_mode,
            exam_mode: cached.exam_mode,
            memory_map_json: cached.memory_map_json ?? {},
            practical_json: cached.practical_json ?? {
              kind: subjectCode === "106FRD" ? "web_sandbox" : "trace_lab",
              title: topicName,
              instructions: "Explore the example below.",
            },
            source: "cache",
          } satisfies LessonContent,
        });
      }
    }

    // 3. Generate with Gemini on server (graceful mock fallback if key missing)
    const prompt = `You are a friendly, ultra-clear CS professor teaching B.Tech 1st-year beginners (Batch 1T26B1).
Generate a 3-stage lesson in strict JSON for:
Subject: ${subjectCode}
Module: ${moduleName}
Topic: ${topicName}
Lecture: L${lectureNumber}
Sub-topics: ${subTopics.join(", ")}

Return ONLY valid JSON with these exact keys:
{
  "simple_mode": "Plain English everyday analogy with ZERO jargon, markdown bullets ok",
  "pro_mode": "Formal technical definition, syntax rules, complexity if relevant, and explicit mapping back to the Simple analogy",
  "exam_mode": "Concise bullet-point exam keywords, definitions for writing on paper, and 1-2 common traps",
  "syntax_example": "A clean, short, runnable code snippet (Java for 101FPJ, Python for 102FOP/103PSP, HTML/CSS/JS for 106FRD)"
}`;

    const ai = await callGeminiJson<{
      simple_mode: string;
      pro_mode: string;
      exam_mode: string;
      syntax_example?: string;
    }>(prompt);

    const fallback = buildMockLesson(
      subjectCode,
      moduleName,
      topicName,
      subTopics,
      lectureNumber
    );

    const lesson: LessonContent = ai
      ? {
          ...fallback,
          simple_mode: ai.simple_mode || fallback.simple_mode,
          pro_mode: ai.pro_mode || fallback.pro_mode,
          exam_mode: ai.exam_mode || fallback.exam_mode,
          syntax_example: ai.syntax_example || fallback.syntax_example,
          source: "ai",
        }
      : fallback;

    // 4. Persist AI-generated lesson to shared Supabase cache (saves credits for every friend!)
    if (ai && supabase) {
      await supabase.from("lesson_cache").upsert(
        {
          subject_code: subjectCode,
          module_name: moduleName,
          topic_name: topicName,
          simple_mode: lesson.simple_mode,
          pro_mode: lesson.pro_mode,
          exam_mode: lesson.exam_mode,
          memory_map_json: lesson.memory_map_json,
          practical_json: lesson.practical_json,
        },
        { onConflict: "subject_code,module_name,topic_name" }
      );
    }

    return NextResponse.json({ lesson });
  } catch {
    return NextResponse.json({ error: "Failed to load lesson" }, { status: 500 });
  }
}
