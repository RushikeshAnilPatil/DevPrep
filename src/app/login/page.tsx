"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Code2, ShieldCheck } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const configured = isSupabaseConfigured();

  const handleGoogleLogin = async () => {
    setError(null);
    const supabase = createClient();
    if (!supabase) {
      setError(
        "Supabase credentials are not configured yet. Add them to .env.local or continue in Demo Mode below."
      );
      return;
    }

    setLoading(true);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });
    if (oauthError) {
      setError(oauthError.message);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-md">
            <Code2 className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold">Welcome to CodePath</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Batch 1T26B1 · Semester-1 Coding Mastery
          </p>
        </div>

        <div className="mt-6 space-y-3">
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
          >
            <ShieldCheck className="h-4 w-4 text-indigo-500" />
            {loading ? "Redirecting to Google..." : "Continue with Google (Supabase OAuth)"}
          </button>

          {!configured && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              <strong>Demo Mode available:</strong> Supabase env vars aren&apos;t set in{" "}
              <code>.env.local</code> yet. You can explore every feature locally right now!
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
              {error}
            </div>
          )}

          <Link
            href="/dashboard"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Continue to Dashboard <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <p className="mt-6 text-center text-[11px] text-slate-500 dark:text-slate-400">
          Your progress, attempts, and mistake notes are isolated per user with Supabase Row Level Security.
        </p>
      </div>
    </div>
  );
}
