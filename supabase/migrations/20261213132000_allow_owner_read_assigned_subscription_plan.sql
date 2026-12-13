drop policy if exists subscription_plans_assigned_academy_read on public.subscription_plans;
create policy subscription_plans_assigned_academy_read
on public.subscription_plans for select to authenticated
using (
 is_platform_super_admin()
 or exists(
  select 1 from public.academy_subscriptions s
  where s.plan_id=subscription_plans.id
    and has_academy_role(s.academy_id,array['owner','admin']::text[])
 )
);