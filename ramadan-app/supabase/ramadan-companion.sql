-- Ramadan Companion: run this entire script in the NEW Ramadan Companion Supabase project.
-- Safe to run more than once. Does not touch Quran Academy project/data.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  date_of_birth date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe migration for projects where profiles was created before full_name was added.
alter table public.profiles add column if not exists full_name text;

create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  fajr boolean not null default true,
  dhuhr boolean not null default true,
  asr boolean not null default true,
  maghrib boolean not null default true,
  isha boolean not null default true,
  suhoor boolean not null default true,
  iftar boolean not null default true,
  quran boolean not null default true,
  quran_time time not null default '18:30',
  timezone text not null default 'Asia/Karachi',
  city text,
  latitude double precision,
  longitude double precision,
  sound_enabled boolean not null default true,
  vibration_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.custom_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  reminder_time time not null,
  enabled boolean not null default true,
  weekdays smallint[] not null default array[0,1,2,3,4,5,6],
  created_at timestamptz not null default now()
);

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null,
  subscription jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, endpoint)
);

create index if not exists custom_reminders_user_id_idx on public.custom_reminders(user_id);
create index if not exists push_subscriptions_user_id_idx on public.push_subscriptions(user_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists notification_preferences_set_updated_at on public.notification_preferences;
create trigger notification_preferences_set_updated_at before update on public.notification_preferences
for each row execute function public.set_updated_at();

drop trigger if exists push_subscriptions_set_updated_at on public.push_subscriptions;
create trigger push_subscriptions_set_updated_at before update on public.push_subscriptions
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.custom_reminders enable row level security;
alter table public.push_subscriptions enable row level security;

drop policy if exists "profile_select_own" on public.profiles;
create policy "profile_select_own" on public.profiles for select to authenticated using (auth.uid() = id);
drop policy if exists "profile_insert_own" on public.profiles;
create policy "profile_insert_own" on public.profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists "profile_update_own" on public.profiles;
create policy "profile_update_own" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "preferences_select_own" on public.notification_preferences;
create policy "preferences_select_own" on public.notification_preferences for select to authenticated using (auth.uid() = user_id);
drop policy if exists "preferences_insert_own" on public.notification_preferences;
create policy "preferences_insert_own" on public.notification_preferences for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "preferences_update_own" on public.notification_preferences;
create policy "preferences_update_own" on public.notification_preferences for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "reminders_select_own" on public.custom_reminders;
create policy "reminders_select_own" on public.custom_reminders for select to authenticated using (auth.uid() = user_id);
drop policy if exists "reminders_insert_own" on public.custom_reminders;
create policy "reminders_insert_own" on public.custom_reminders for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "reminders_update_own" on public.custom_reminders;
create policy "reminders_update_own" on public.custom_reminders for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "reminders_delete_own" on public.custom_reminders;
create policy "reminders_delete_own" on public.custom_reminders for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "push_select_own" on public.push_subscriptions;
create policy "push_select_own" on public.push_subscriptions for select to authenticated using (auth.uid() = user_id);
drop policy if exists "push_insert_own" on public.push_subscriptions;
create policy "push_insert_own" on public.push_subscriptions for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "push_update_own" on public.push_subscriptions;
create policy "push_update_own" on public.push_subscriptions for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "push_delete_own" on public.push_subscriptions;
create policy "push_delete_own" on public.push_subscriptions for delete to authenticated using (auth.uid() = user_id);

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.notification_preferences to authenticated;
grant select, insert, update, delete on public.custom_reminders to authenticated;
grant select, insert, update, delete on public.push_subscriptions to authenticated;

-- No service_role key is needed in the browser. Never disable RLS.
