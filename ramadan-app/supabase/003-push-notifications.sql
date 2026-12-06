-- Ramadan Companion Web Push delivery and scheduled reminder queue.
-- Run only in the separate Ramadan Companion Supabase project after 001/002 migrations.
create table if not exists public.scheduled_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  notification_key text not null,
  scheduled_at timestamptz not null,
  payload jsonb not null,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  unique(user_id, notification_key)
);
create index if not exists scheduled_notifications_due_idx on public.scheduled_notifications(scheduled_at) where sent_at is null;
create index if not exists scheduled_notifications_user_idx on public.scheduled_notifications(user_id, scheduled_at);
alter table public.scheduled_notifications enable row level security;
drop policy if exists "scheduled_notifications_select_own" on public.scheduled_notifications;
create policy "scheduled_notifications_select_own" on public.scheduled_notifications for select to authenticated using (auth.uid() = user_id);
drop policy if exists "scheduled_notifications_insert_own" on public.scheduled_notifications;
create policy "scheduled_notifications_insert_own" on public.scheduled_notifications for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "scheduled_notifications_update_own" on public.scheduled_notifications;
create policy "scheduled_notifications_update_own" on public.scheduled_notifications for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "scheduled_notifications_delete_own" on public.scheduled_notifications;
create policy "scheduled_notifications_delete_own" on public.scheduled_notifications for delete to authenticated using (auth.uid() = user_id);
grant select, insert, update, delete on public.scheduled_notifications to authenticated;
