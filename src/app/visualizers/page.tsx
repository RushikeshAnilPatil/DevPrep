"use client";

import React from "react";
import { AppShell } from "@/components/AppShell";
import { MemoryVisualizerCard, VISUALIZERS } from "@/components/MemoryVisualizers";

export default function VisualizersPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Interactive Memory Maps & Architecture Visualizers</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Step through all 6 syllabus-aligned diagrams using Prev / Next / Reset controls.
          </p>
        </div>

        <div className="space-y-6">
          {VISUALIZERS.map((v) => (
            <MemoryVisualizerCard key={v.id} visualizerId={v.id} />
          ))}
        </div>
      </div>
    </AppShell>
  );
}
