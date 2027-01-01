-- =============================================================================
-- CodePath — Semester-1 Coding Mastery Platform (Batch 1T26B1)
-- Supabase PostgreSQL Schema + Row Level Security (RLS)
-- Run this script once in your Supabase SQL Editor.
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  exam_date date,
  streak_count integer not null default 0,
  last_active_date date,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-create profile row on new auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', 'Student'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. TOPIC PROGRESS
create table if not exists public.topic_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject_code text not null,
  module_name text not null,
  topic_name text not null,
  mastery_score integer not null default 0 check (mastery_score >= 0 and mastery_score <= 100),
  status text not null default 'not_started' check (status in ('not_started', 'learning', 'practicing', 'mastered')),
  updated_at timestamptz not null default now(),
  unique (user_id, subject_code, module_name, topic_name)
);

create index if not exists idx_topic_progress_user on public.topic_progress (user_id, subject_code);

alter table public.topic_progress enable row level security;

drop policy if exists "Users manage own topic progress" on public.topic_progress;
create policy "Users manage own topic progress"
  on public.topic_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. LESSON CACHE (Shared read across authenticated users to save AI credits)
create table if not exists public.lesson_cache (
  id uuid primary key default gen_random_uuid(),
  subject_code text not null,
  module_name text not null,
  topic_name text not null,
  simple_mode text not null,
  pro_mode text not null,
  exam_mode text not null,
  memory_map_json jsonb not null default '{}'::jsonb,
  practical_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (subject_code, module_name, topic_name)
);

create index if not exists idx_lesson_cache_lookup on public.lesson_cache (subject_code, topic_name);

alter table public.lesson_cache enable row level security;

drop policy if exists "Authenticated users read lesson cache" on public.lesson_cache;
create policy "Authenticated users read lesson cache"
  on public.lesson_cache for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users insert lesson cache" on public.lesson_cache;
create policy "Authenticated users insert lesson cache"
  on public.lesson_cache for insert
  to authenticated
  with check (true);

-- 4. QUESTION BANK (Shared read across authenticated users)
create table if not exists public.question_bank (
  id uuid primary key default gen_random_uuid(),
  subject_code text not null,
  topic_name text not null,
  difficulty integer not null check (difficulty between 1 and 4),
  type text not null default 'mcq',
  prompt text not null,
  code_snippet text,
  options_json jsonb not null default '[]'::jsonb,
  solution text not null,
  explanation text not null,
  is_ai_generated boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_question_bank_lookup on public.question_bank (subject_code, topic_name, difficulty);

alter table public.question_bank enable row level security;

drop policy if exists "Authenticated users read question bank" on public.question_bank;
create policy "Authenticated users read question bank"
  on public.question_bank for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users insert question bank" on public.question_bank;
create policy "Authenticated users insert question bank"
  on public.question_bank for insert
  to authenticated
  with check (auth.uid() = created_by or created_by is null);

-- 5. QUESTION ATTEMPTS
create table if not exists public.question_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  question_id text not null,
  subject_code text not null,
  topic_name text not null,
  difficulty integer not null check (difficulty between 1 and 4),
  is_correct boolean not null,
  user_answer text not null,
  ai_feedback text,
  created_at timestamptz not null default now()
);

create index if not exists idx_question_attempts_user on public.question_attempts (user_id, created_at desc);

alter table public.question_attempts enable row level security;

drop policy if exists "Users manage own question attempts" on public.question_attempts;
create policy "Users manage own question attempts"
  on public.question_attempts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 6. MISTAKE NOTEBOOK
create table if not exists public.mistake_notebook (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  question_id text not null,
  topic_name text not null,
  personal_note text not null default '',
  resolved boolean not null default false,
  review_due_at timestamptz not null default (now() + interval '1 day'),
  created_at timestamptz not null default now(),
  unique (user_id, question_id)
);

create index if not exists idx_mistake_notebook_user on public.mistake_notebook (user_id, resolved, review_due_at);

alter table public.mistake_notebook enable row level security;

drop policy if exists "Users manage own mistake notebook" on public.mistake_notebook;
create policy "Users manage own mistake notebook"
  on public.mistake_notebook for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
