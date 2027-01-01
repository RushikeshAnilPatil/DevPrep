"use client";

import React, { useMemo, useState } from "react";
import { RotateCcw, Play } from "lucide-react";

interface WebSandboxProps {
  title: string;
  instructions: string;
  starterHtml: string;
  starterCss: string;
  starterJs: string;
}

export function WebSandbox({
  title,
  instructions,
  starterHtml,
  starterCss,
  starterJs,
}: WebSandboxProps) {
  const [tab, setTab] = useState<"html" | "css" | "js">("html");
  const [html, setHtml] = useState(starterHtml);
  const [css, setCss] = useState(starterCss);
  const [js, setJs] = useState(starterJs);

  const srcDoc = useMemo(
    () => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>${css}</style>
</head>
<body>
${html}
<script>${js}</script>
</body>
</html>`,
    [html, css, js]
  );

  const reset = () => {
    setHtml(starterHtml);
    setCss(starterCss);
    setJs(starterJs);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold flex items-center gap-2">
            <Play className="h-4 w-4 text-sky-500" /> {title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">{instructions}</p>
        </div>
        <button
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Code
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
          <div className="flex border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
            {(["html", "css", "js"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 text-xs font-semibold uppercase ${
                  tab === t
                    ? "border-b-2 border-sky-500 bg-white text-sky-600 dark:bg-slate-900 dark:text-sky-400"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <textarea
            value={tab === "html" ? html : tab === "css" ? css : js}
            onChange={(e) => {
              if (tab === "html") setHtml(e.target.value);
              else if (tab === "css") setCss(e.target.value);
              else setJs(e.target.value);
            }}
            spellCheck={false}
            className="h-72 w-full resize-none bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-100 focus:outline-none"
          />
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800">
          <div className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950">
            Live Sandboxed Preview
          </div>
          <iframe
            title={title}
            srcDoc={srcDoc}
            sandbox="allow-scripts"
            className="h-72 w-full border-0 bg-white"
          />
        </div>
      </div>
    </div>
  );
}
