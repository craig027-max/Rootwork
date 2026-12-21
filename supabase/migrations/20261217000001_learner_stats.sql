-- Learner stats: streaks, XP, and quiz/rush scores for one parent account,
-- optionally attributed to one student. Completed roots already live in
-- lesson_progress. This table is the cross-device copy of the local
-- GameStats blob (src/core/stats.ts).
--
-- NOT auto-applied. Applying this to the production project needs Craig's yes.
-- Until it is applied, the client keeps stats in localStorage and treats a
-- missing table as "remote stats unavailable" — play must not error.
--
-- One row per (parent, student). student_id NULL is anonymous / free-play
-- recorded before a student profile exists. NULLS NOT DISTINCT matches
-- lesson_progress so those free-play rows de-dupe instead of piling up.
-- The parent's auth user always owns the row. Students have no login.

create table if not exists public.learner_stats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  student_id uuid references public.student_profiles (id) on delete cascade,
  xp int not null default 0,
  total_stars int not null default 0,
  questions_answered int not null default 0,
  questions_correct int not null default 0,
  best_stars int not null default 0,
  best_pct int not null default 0,
  best_score int not null default 0,
  runs int not null default 0,
  streak_current int not null default 0,
  streak_longest int not null default 0,
  last_active_day date,
  last_daily_day date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint learner_stats_user_student_key unique nulls not distinct (user_id, student_id),
  constraint learner_stats_xp_nonneg check (xp >= 0),
  constraint learner_stats_stars_nonneg check (total_stars >= 0),
  constraint learner_stats_answered_nonneg check (questions_answered >= 0),
  constraint learner_stats_correct_range check (
    questions_correct >= 0 and questions_correct <= questions_answered
  ),
  constraint learner_stats_best_stars_range check (best_stars between 0 and 5),
  constraint learner_stats_best_pct_range check (best_pct between 0 and 100),
  constraint learner_stats_best_score_nonneg check (best_score >= 0),
  constraint learner_stats_runs_nonneg check (runs >= 0),
  constraint learner_stats_streak_nonneg check (streak_current >= 0 and streak_longest >= 0),
  constraint learner_stats_streak_longest check (streak_longest >= streak_current)
);

comment on table public.learner_stats is
  'Per-learner XP, streak, and quiz scores. user_id is the parent auth user. '
  'student_id NULL = free-play before a student profile exists. Clients merge '
  'with greatest-wins so two devices cannot lower XP or a best score.';

create index if not exists learner_stats_user_idx
  on public.learner_stats (user_id);

-- BEFORE UPDATE keeps the higher counter / best and the newer streak day, so a
-- racing upsert from a second device cannot clobber a better score. Mirrors
-- mergeGameStats in src/core/stats.ts. SECURITY INVOKER: RLS still applies.
create or replace function public.learner_stats_keep_progress()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  next_answered int;
  next_correct int;
  next_day date;
  next_streak int;
  next_daily date;
begin
  if tg_op <> 'UPDATE' then
    return new;
  end if;

  next_answered := greatest(old.questions_answered, new.questions_answered);
  next_correct := least(next_answered, greatest(old.questions_correct, new.questions_correct));

  if old.last_active_day is null and new.last_active_day is null then
    next_day := null;
    next_streak := 0;
  elsif new.last_active_day is null then
    next_day := old.last_active_day;
    next_streak := old.streak_current;
  elsif old.last_active_day is null then
    next_day := new.last_active_day;
    next_streak := new.streak_current;
  elsif new.last_active_day = old.last_active_day then
    next_day := new.last_active_day;
    next_streak := greatest(old.streak_current, new.streak_current);
  elsif new.last_active_day > old.last_active_day then
    next_day := new.last_active_day;
    next_streak := new.streak_current;
  else
    next_day := old.last_active_day;
    next_streak := old.streak_current;
  end if;

  if old.last_daily_day is null then
    next_daily := new.last_daily_day;
  elsif new.last_daily_day is null then
    next_daily := old.last_daily_day;
  elsif new.last_daily_day >= old.last_daily_day then
    next_daily := new.last_daily_day;
  else
    next_daily := old.last_daily_day;
  end if;

  new.xp := greatest(old.xp, new.xp);
  new.total_stars := greatest(old.total_stars, new.total_stars);
  new.questions_answered := next_answered;
  new.questions_correct := next_correct;
  new.best_stars := greatest(old.best_stars, new.best_stars);
  new.best_pct := greatest(old.best_pct, new.best_pct);
  new.best_score := greatest(old.best_score, new.best_score);
  new.runs := greatest(old.runs, new.runs);
  new.streak_current := next_streak;
  new.streak_longest := greatest(old.streak_longest, new.streak_longest, next_streak);
  new.last_active_day := next_day;
  new.last_daily_day := next_daily;
  return new;
end;
$$;

drop trigger if exists learner_stats_keep_progress on public.learner_stats;
create trigger learner_stats_keep_progress
  before update on public.learner_stats
  for each row
  execute function public.learner_stats_keep_progress();

drop trigger if exists learner_stats_set_updated_at on public.learner_stats;
create trigger learner_stats_set_updated_at
  before update on public.learner_stats
  for each row
  execute function public.set_updated_at();

alter table public.learner_stats enable row level security;

-- Data API access is explicit (tables are not exposed automatically).
-- anon has no grant: a signed-out request cannot read or write stats.
-- Anonymous sign-in uses the authenticated role and is limited to its own
-- user_id by the policies below. service_role bypasses RLS for support jobs.
revoke all on table public.learner_stats from public, anon;
grant select, insert, update, delete on table public.learner_stats to authenticated;
grant select, insert, update, delete on table public.learner_stats to service_role;

drop policy if exists "learner_stats_select_own" on public.learner_stats;
create policy "learner_stats_select_own"
  on public.learner_stats
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "learner_stats_insert_own" on public.learner_stats;
create policy "learner_stats_insert_own"
  on public.learner_stats
  for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and (
      student_id is null
      or exists (
        select 1 from public.student_profiles sp
        where sp.id = student_id
          and sp.parent_id = (select auth.uid())
      )
    )
  );

drop policy if exists "learner_stats_update_own" on public.learner_stats;
create policy "learner_stats_update_own"
  on public.learner_stats
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and (
      student_id is null
      or exists (
        select 1 from public.student_profiles sp
        where sp.id = student_id
          and sp.parent_id = (select auth.uid())
      )
    )
  );

drop policy if exists "learner_stats_delete_own" on public.learner_stats;
create policy "learner_stats_delete_own"
  on public.learner_stats
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
