-- Gym Log — run this once in the Supabase SQL editor (New query → paste → Run).
-- Each signed-in person gets one private row. Friends cannot read each other's workouts.

create table if not exists public.user_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  program jsonb not null default '{}'::jsonb,
  drafts jsonb not null default '{}'::jsonb,
  history jsonb not null default '[]'::jsonb,
  settings jsonb not null default '{}'::jsonb,
  active_day text,
  updated_at timestamptz not null default now(),
  constraint user_data_program_object check (jsonb_typeof(program) = 'object'),
  constraint user_data_drafts_object check (jsonb_typeof(drafts) = 'object'),
  constraint user_data_history_array check (jsonb_typeof(history) = 'array'),
  constraint user_data_settings_object check (jsonb_typeof(settings) = 'object')
);

alter table public.user_data enable row level security;

drop policy if exists "user_data_select_own" on public.user_data;
drop policy if exists "user_data_insert_own" on public.user_data;
drop policy if exists "user_data_update_own" on public.user_data;
drop policy if exists "user_data_delete_own" on public.user_data;

create policy "user_data_select_own"
  on public.user_data for select
  to authenticated
  using (auth.uid() = user_id);

create policy "user_data_insert_own"
  on public.user_data for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "user_data_update_own"
  on public.user_data for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "user_data_delete_own"
  on public.user_data for delete
  to authenticated
  using (auth.uid() = user_id);

grant select, insert, update, delete on table public.user_data to authenticated;
