-- Ramadan Companion completion migration (run in the SEPARATE Ramadan Companion Supabase project).
-- Safe/idempotent: adds fields and per-user app-state storage; does not delete existing rows.

alter table public.notification_preferences
  add column if not exists extra_time time not null default '20:30',
  add column if not exists extra_label text not null default 'Personal activity',
  add column if not exists audio_url text,
  add column if not exists enabled boolean not null default false;

-- Enforce the same minimum age on the database, not only in the signup form.
create or replace function public.validate_ramadan_profile_dob()
returns trigger language plpgsql as $$
begin
  if new.date_of_birth > (current_date - interval '13 years')::date then
    raise exception 'Ramadan Companion accounts require users to be at least 13 years old.';
  end if;
  if new.date_of_birth < (current_date - interval '120 years')::date then
    raise exception 'Please enter a valid date of birth.';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_validate_ramadan_dob on public.profiles;
create trigger profiles_validate_ramadan_dob
before insert or update of date_of_birth on public.profiles
for each row execute function public.validate_ramadan_profile_dob();

create table if not exists public.user_app_data (
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_key text not null check (char_length(storage_key) between 1 and 180),
  value text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, storage_key)
);

create index if not exists user_app_data_updated_at_idx
  on public.user_app_data(user_id, updated_at desc);

drop trigger if exists user_app_data_set_updated_at on public.user_app_data;
create trigger user_app_data_set_updated_at before update on public.user_app_data
for each row execute function public.set_updated_at();

alter table public.user_app_data enable row level security;
drop policy if exists "app_data_select_own" on public.user_app_data;
create policy "app_data_select_own" on public.user_app_data
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "app_data_insert_own" on public.user_app_data;
create policy "app_data_insert_own" on public.user_app_data
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "app_data_update_own" on public.user_app_data;
create policy "app_data_update_own" on public.user_app_data
  for update to authenticated using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
drop policy if exists "app_data_delete_own" on public.user_app_data;
create policy "app_data_delete_own" on public.user_app_data
  for delete to authenticated using (auth.uid() = user_id);

grant select, insert, update, delete on public.user_app_data to authenticated;

-- Existing users keep their local data. Once they sign in on each device,
-- app storage keys are synced into this per-user table under RLS.
