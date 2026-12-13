create or replace function public.review_academy_payment(
  p_payment_id uuid,
  p_approve boolean,
  p_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  payment_row public.academy_payments%rowtype;
  plan_days integer;
begin
  if not public.is_platform_super_admin() then
    raise exception 'Platform administrator permission required' using errcode='42501';
  end if;

  select * into payment_row
  from public.academy_payments
  where id=p_payment_id
  for update;

  if not found then
    raise exception 'Payment record not found' using errcode='P0002';
  end if;

  if payment_row.status <> 'pending' then
    raise exception 'Only pending payments can be reviewed' using errcode='22023';
  end if;

  update public.academy_payments
  set status=case when p_approve then 'verified' else 'rejected' end,
      reviewed_by=auth.uid(),
      reviewed_at=now(),
      review_notes=nullif(trim(coalesce(p_notes,'')),'')
  where id=p_payment_id;

  if payment_row.subscription_id is not null then
    if p_approve then
      select coalesce(sp.duration_days,30) into plan_days
      from public.academy_subscriptions s
      left join public.subscription_plans sp on sp.id=s.plan_id
      where s.id=payment_row.subscription_id;

      update public.academy_subscriptions
      set status='active',
          current_period_start=now(),
          current_period_end=now()+make_interval(days=>coalesce(plan_days,30)),
          updated_at=now()
      where id=payment_row.subscription_id;

      update public.academies set status='active',updated_at=now()
      where id=payment_row.academy_id;
    else
      update public.academy_subscriptions
      set status='pending_payment',updated_at=now()
      where id=payment_row.subscription_id;
    end if;
  end if;

  insert into public.audit_logs(academy_id,actor_user_id,action,entity_type,entity_id,metadata)
  values(payment_row.academy_id,auth.uid(),
    case when p_approve then 'academy_payment_verified' else 'academy_payment_rejected' end,
    'academy_payment',payment_row.id::text,
    jsonb_build_object('amount_pkr',payment_row.amount_pkr,'review_notes',p_notes));

  return jsonb_build_object('success',true,'status',case when p_approve then 'verified' else 'rejected' end);
end;
$function$;

revoke all on function public.review_academy_payment(uuid,boolean,text) from public;
grant execute on function public.review_academy_payment(uuid,boolean,text) to authenticated;
