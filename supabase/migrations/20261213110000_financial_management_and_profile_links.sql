-- Financial operations and linked-profile ID normalization.
create table if not exists public.academy_student_invoices (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete restrict,
 student_id uuid not null references public.students(id) on delete restrict,
 billing_period date not null,
 due_date date not null,
 amount numeric(12,2) not null check(amount>0),
 paid_amount numeric(12,2) not null default 0 check(paid_amount>=0 and paid_amount<=amount),
 currency text not null check(currency=upper(currency) and length(currency)=3),
 status text not null default 'unpaid' check(status in ('unpaid','partially_paid','paid','void')),
 notes text, created_by uuid, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint academy_student_invoices_one_period unique(academy_id,student_id,billing_period)
);
create index if not exists idx_academy_student_invoices_academy_due on public.academy_student_invoices(academy_id,due_date,status);
create index if not exists idx_academy_student_invoices_student_period on public.academy_student_invoices(student_id,billing_period desc);
alter table public.student_payments add column if not exists invoice_id uuid references public.academy_student_invoices(id) on delete set null;
create index if not exists idx_student_payments_invoice_status on public.student_payments(invoice_id,status) where invoice_id is not null;

create table if not exists public.academy_expenses (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references public.academies(id) on delete restrict,
 expense_date date not null, category text not null, description text not null,
 amount numeric(12,2) not null check(amount>0),
 currency text not null check(currency=upper(currency) and length(currency)=3),
 payment_method text, reference text,
 status text not null default 'recorded' check(status in ('recorded','void')),
 created_by uuid, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists idx_academy_expenses_academy_date on public.academy_expenses(academy_id,expense_date,status);

alter table public.academy_student_invoices enable row level security;
alter table public.academy_expenses enable row level security;
drop policy if exists academy_student_invoices_admin_manage on public.academy_student_invoices;
create policy academy_student_invoices_admin_manage on public.academy_student_invoices for all to authenticated
 using(is_platform_super_admin() or has_academy_role(academy_id,array['owner','admin']::text[]))
 with check(is_platform_super_admin() or has_academy_role(academy_id,array['owner','admin']::text[]));
drop policy if exists academy_student_invoices_student_parent_read on public.academy_student_invoices;
create policy academy_student_invoices_student_parent_read on public.academy_student_invoices for select to authenticated
 using(
  exists(select 1 from public.students s where s.id=academy_student_invoices.student_id
   and s.academy_id=academy_student_invoices.academy_id
   and coalesce(s.user_id,s.account_id,s.id)=(select auth.uid()))
  or exists(select 1 from public.academy_parent_links l where l.academy_id=academy_student_invoices.academy_id
   and l.student_id=academy_student_invoices.student_id and l.parent_user_id=(select auth.uid()) and l.consent_status='approved')
 );
drop policy if exists tenant_member_scope on public.academy_student_invoices;
create policy tenant_member_scope on public.academy_student_invoices as restrictive for all to authenticated
 using(
  is_platform_super_admin() or has_academy_role(academy_id,null::text[])
  or exists(select 1 from public.students s where s.id=academy_student_invoices.student_id
   and s.academy_id=academy_student_invoices.academy_id and coalesce(s.user_id,s.account_id,s.id)=(select auth.uid()))
  or exists(select 1 from public.academy_parent_links l where l.academy_id=academy_student_invoices.academy_id
   and l.student_id=academy_student_invoices.student_id and l.parent_user_id=(select auth.uid()) and l.consent_status='approved')
 )
 with check(is_platform_super_admin() or has_academy_role(academy_id,array['owner','admin']::text[]));

drop policy if exists academy_expenses_admin_manage on public.academy_expenses;
create policy academy_expenses_admin_manage on public.academy_expenses for all to authenticated
 using(is_platform_super_admin() or has_academy_role(academy_id,array['owner','admin']::text[]))
 with check(is_platform_super_admin() or has_academy_role(academy_id,array['owner','admin']::text[]));
drop policy if exists tenant_member_scope on public.academy_expenses;
create policy tenant_member_scope on public.academy_expenses as restrictive for all to authenticated
 using(is_platform_super_admin() or has_academy_role(academy_id,null::text[]))
 with check(is_platform_super_admin() or has_academy_role(academy_id,array['owner','admin']::text[]));

create or replace function public.set_academy_financial_updated_at()
returns trigger language plpgsql set search_path=pg_catalog,public,pg_temp as $$
begin new.updated_at=now(); return new; end; $$;
revoke all on function public.set_academy_financial_updated_at() from public,anon,authenticated;
drop trigger if exists trg_academy_student_invoices_updated_at on public.academy_student_invoices;
create trigger trg_academy_student_invoices_updated_at before update on public.academy_student_invoices for each row execute function public.set_academy_financial_updated_at();
drop trigger if exists trg_academy_expenses_updated_at on public.academy_expenses;
create trigger trg_academy_expenses_updated_at before update on public.academy_expenses for each row execute function public.set_academy_financial_updated_at();

create or replace function public.validate_invoice_payment_link()
returns trigger language plpgsql security definer set search_path=pg_catalog,public,pg_temp as $$
declare v_invoice public.academy_student_invoices%rowtype; v_student public.students%rowtype; v_paid numeric(12,2);
begin
 if new.invoice_id is null then return new; end if;
 select * into v_invoice from public.academy_student_invoices where id=new.invoice_id for update;
 if not found then raise exception 'Invoice not found'; end if;
 if v_invoice.status='void' then raise exception 'Payments cannot be linked to a void invoice'; end if;
 select * into v_student from public.students where id=v_invoice.student_id;
 if not found then raise exception 'Invoice student not found'; end if;
 if new.student_id is distinct from v_student.id and new.student_id is distinct from v_student.user_id
   and new.student_id is distinct from v_student.account_id then
  raise exception 'Payment student does not match the invoice student';
 end if;
 if new.academy_id is not null and new.academy_id<>v_invoice.academy_id then raise exception 'Payment and invoice belong to different academies'; end if;
 new.academy_id:=v_invoice.academy_id;
 if new.currency is null then new.currency:=v_invoice.currency; end if;
 if upper(new.currency)<>v_invoice.currency then raise exception 'Payment currency must match invoice currency'; end if;
 if new.amount is null or new.amount<=0 or new.amount>v_invoice.amount then raise exception 'Payment amount must be positive and cannot exceed invoice total'; end if;
 if new.status='paid' then
  select coalesce(sum(p.amount),0) into v_paid from public.student_payments p
   where p.invoice_id=new.invoice_id and p.status='paid' and (tg_op='INSERT' or p.id<>new.id);
  if v_paid+new.amount>v_invoice.amount then raise exception 'This payment would exceed the remaining invoice balance'; end if;
 end if;
 return new;
end; $$;
revoke all on function public.validate_invoice_payment_link() from public,anon,authenticated;
drop trigger if exists trg_validate_invoice_payment_link on public.student_payments;
create trigger trg_validate_invoice_payment_link before insert or update of invoice_id,student_id,academy_id,amount,currency,status on public.student_payments for each row execute function public.validate_invoice_payment_link();

create or replace function public.sync_invoice_paid_amount_from_payment()
returns trigger language plpgsql security definer set search_path=pg_catalog,public,pg_temp as $$
declare v_id uuid; v_paid numeric(12,2); v_previous_setting text;
begin
 v_previous_setting:=current_setting('app.invoice_sync',true);
 perform set_config('app.invoice_sync','true',true);
 if tg_op='INSERT' then
  if new.invoice_id is null or new.status<>'paid' then perform set_config('app.invoice_sync',coalesce(v_previous_setting,'false'),true); return new; end if;
  v_id:=new.invoice_id;
 elsif tg_op='DELETE' then
  if old.invoice_id is null or old.status<>'paid' then perform set_config('app.invoice_sync',coalesce(v_previous_setting,'false'),true); return old; end if;
  v_id:=old.invoice_id;
 else
  if old.invoice_id is not null and old.status='paid' and old.invoice_id is distinct from new.invoice_id then
   select coalesce(sum(amount),0) into v_paid from public.student_payments where invoice_id=old.invoice_id and status='paid';
   update public.academy_student_invoices set paid_amount=least(amount,v_paid),
    status=case when status='void' then 'void' when v_paid>=amount then 'paid' when v_paid>0 then 'partially_paid' else 'unpaid' end
    where id=old.invoice_id;
  end if;
  if new.invoice_id is null or (new.status<>'paid' and old.status<>'paid')
    or (new.status=old.status and new.amount=old.amount and new.invoice_id=old.invoice_id) then
    perform set_config('app.invoice_sync',coalesce(v_previous_setting,'false'),true); return new;
  end if;
  v_id:=new.invoice_id;
 end if;
 select coalesce(sum(amount),0) into v_paid from public.student_payments where invoice_id=v_id and status='paid';
 update public.academy_student_invoices set paid_amount=least(amount,v_paid),
  status=case when status='void' then 'void' when v_paid>=amount then 'paid' when v_paid>0 then 'partially_paid' else 'unpaid' end
  where id=v_id;
 perform set_config('app.invoice_sync',coalesce(v_previous_setting,'false'),true);
 if tg_op='DELETE' then return old; else return new; end if;
end; $$;
revoke all on function public.sync_invoice_paid_amount_from_payment() from public,anon,authenticated;
drop trigger if exists trg_sync_invoice_paid_amount on public.student_payments;
create trigger trg_sync_invoice_paid_amount after insert or update or delete on public.student_payments for each row execute function public.sync_invoice_paid_amount_from_payment();

create or replace function public.get_academy_financial_report(p_academy_id uuid,p_start_date date,p_end_date date)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_result jsonb;
begin
 if auth.uid() is null then raise exception 'Authentication required' using errcode='28000'; end if;
 if p_academy_id is null or p_start_date is null or p_end_date is null or p_end_date<p_start_date then raise exception 'A valid academy and date range are required'; end if;
 if p_end_date-p_start_date>366 then raise exception 'Report range is limited to 366 days'; end if;
 if not public.is_platform_super_admin() and not public.has_academy_role(p_academy_id,array['owner','admin']::text[]) then
  raise exception 'Academy owner/admin permission required' using errcode='42501';
 end if;
 select jsonb_build_object(
  'revenue',coalesce((select jsonb_agg(jsonb_build_object('currency',x.currency,'total',x.total,'count',x.count))
   from (select upper(coalesce(currency,'UNK')) currency,sum(amount) total,count(*) count from public.student_payments
    where academy_id=p_academy_id and status='paid' and coalesce(payment_date,paid_at::date,created_at::date) between p_start_date and p_end_date
    group by upper(coalesce(currency,'UNK'))) x),'[]'::jsonb),
  'pending_payments',coalesce((select jsonb_agg(jsonb_build_object('currency',x.currency,'total',x.total,'count',x.count))
   from (select upper(coalesce(currency,'UNK')) currency,sum(amount) total,count(*) count from public.student_payments
    where academy_id=p_academy_id and status='pending' and created_at::date between p_start_date and p_end_date
    group by upper(coalesce(currency,'UNK'))) x),'[]'::jsonb),
  'invoices',coalesce((select jsonb_agg(jsonb_build_object('currency',x.currency,'issued',x.issued,'collected',x.collected,'outstanding',x.outstanding,'count',x.count,'overdue_count',x.overdue_count))
   from (select currency,sum(amount) issued,sum(paid_amount) collected,sum(greatest(amount-paid_amount,0)) outstanding,count(*) count,
    count(*) filter(where due_date<current_date and status in ('unpaid','partially_paid')) overdue_count
    from public.academy_student_invoices where academy_id=p_academy_id and billing_period between p_start_date and p_end_date and status<>'void'
    group by currency) x),'[]'::jsonb),
  'outstanding_invoices',coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'student_id',x.student_id,'billing_period',x.billing_period,'due_date',x.due_date,
    'amount',x.amount,'paid_amount',x.paid_amount,'balance',greatest(x.amount-x.paid_amount,0),'currency',x.currency,'status',x.status))
   from (select i.id,i.student_id,i.billing_period,i.due_date,i.amount,i.paid_amount,i.currency,i.status from public.academy_student_invoices i
    where i.academy_id=p_academy_id and i.status in ('unpaid','partially_paid') and i.due_date<=p_end_date order by i.due_date asc limit 25) x),'[]'::jsonb),
  'payroll',coalesce((select jsonb_agg(jsonb_build_object('currency',x.currency,'paid',x.paid,'pending',x.pending,'paid_count',x.paid_count,'pending_count',x.pending_count))
   from (select upper(coalesce(currency,'UNK')) currency,
    coalesce(sum(amount) filter(where status='paid' and payment_date between p_start_date and p_end_date),0) paid,
    coalesce(sum(amount) filter(where status='pending' and salary_month between p_start_date and p_end_date),0) pending,
    count(*) filter(where status='paid' and payment_date between p_start_date and p_end_date) paid_count,
    count(*) filter(where status='pending' and salary_month between p_start_date and p_end_date) pending_count
    from public.teacher_salaries where academy_id=p_academy_id group by upper(coalesce(currency,'UNK'))) x),'[]'::jsonb),
  'expenses',coalesce((select jsonb_agg(jsonb_build_object('currency',x.currency,'total',x.total,'count',x.count))
   from (select currency,sum(amount) total,count(*) count from public.academy_expenses where academy_id=p_academy_id and status='recorded'
    and expense_date between p_start_date and p_end_date group by currency) x),'[]'::jsonb),
  'period',jsonb_build_object('start',p_start_date,'end',p_end_date)
 ) into v_result;
 return v_result;
end; $$;
revoke all on function public.get_academy_financial_report(uuid,date,date) from public,anon;
grant execute on function public.get_academy_financial_report(uuid,date,date) to authenticated;

-- Generate session rows with profile IDs, not the internal student/teacher record IDs.
create or replace function public.generate_teacher_class_sessions_internal(p_start_date date,p_end_date date,p_academy_id uuid default null)
returns integer language plpgsql security definer set search_path=pg_catalog,public,pg_temp as $$
declare v_inserted integer:=0;
begin
 if p_start_date is null or p_end_date is null or p_end_date<p_start_date then raise exception 'Invalid class-session generation date range'; end if;
 if p_end_date-p_start_date>90 then raise exception 'Class-session generation is limited to 90 days per run'; end if;
 insert into public.teacher_class_sessions(schedule_id,teacher_id,student_id,class_date,status,session_timezone,academy_id)
 select s.id,coalesce(t.account_id,t.id),coalesce(st.user_id,st.account_id,st.id),d.class_date,'upcoming',
  coalesce(nullif(s.schedule_timezone,''),'Asia/Karachi'),s.academy_id
 from public.class_schedules s
 join public.teachers t on t.id=s.teacher_id and t.academy_id=s.academy_id
 join public.students st on st.id=s.student_id and st.academy_id=s.academy_id
 join public.profiles tp on tp.id=coalesce(t.account_id,t.id)
 join public.profiles sp on sp.id=coalesce(st.user_id,st.account_id,st.id)
 cross join lateral generate_series(p_start_date,p_end_date,interval '1 day') as g(day_value)
 cross join lateral (select g.day_value::date class_date,
  case extract(dow from g.day_value)::integer when 0 then 'Sunday' when 1 then 'Monday' when 2 then 'Tuesday'
   when 3 then 'Wednesday' when 4 then 'Thursday' when 5 then 'Friday' when 6 then 'Saturday' end day_name) d
 where s.active=true and (p_academy_id is null or s.academy_id=p_academy_id)
  and exists(select 1 from unnest(s.class_days) as scheduled_day(day_name) where lower(trim(scheduled_day.day_name))=lower(d.day_name))
  and not exists(select 1 from public.academy_holidays h where h.academy_id=s.academy_id and h.holiday_date=d.class_date and (h.teacher_id is null or h.teacher_id=s.teacher_id))
  and not exists(select 1 from public.teacher_leaves tl where tl.academy_id=s.academy_id and tl.teacher_id=s.teacher_id
    and tl.status='approved' and tl.start_date<=d.class_date and tl.end_date>=d.class_date)
  and not exists(select 1 from public.leaves l where l.academy_id=s.academy_id and l.student_id in (st.id,st.user_id,st.account_id)
    and l.status='approved' and coalesce(l.start_date,l.leave_date)<=d.class_date and coalesce(l.end_date,l.leave_date)>=d.class_date)
 on conflict(schedule_id,class_date) do nothing;
 get diagnostics v_inserted=row_count; return v_inserted;
end; $$;
revoke all on function public.generate_teacher_class_sessions_internal(date,date,uuid) from public,anon,authenticated;
grant execute on function public.generate_teacher_class_sessions_internal(date,date,uuid) to service_role;

-- Teacher sessions use auth profile IDs; preserve access for linked teacher records.
drop policy if exists tenant_member_scope on public.teacher_class_sessions;
create policy tenant_member_scope on public.teacher_class_sessions as restrictive for all to authenticated
 using(is_platform_super_admin() or has_academy_role(academy_id,null::text[])
  or exists(select 1 from public.teachers t where t.academy_id=teacher_class_sessions.academy_id
   and (t.account_id=teacher_class_sessions.teacher_id or t.id=teacher_class_sessions.teacher_id)
   and (t.account_id=(select auth.uid()) or t.id=(select auth.uid()))))
 with check(is_platform_super_admin() or has_academy_role(academy_id,null::text[])
  or exists(select 1 from public.teachers t where t.academy_id=teacher_class_sessions.academy_id
   and (t.account_id=teacher_class_sessions.teacher_id or t.id=teacher_class_sessions.teacher_id)
   and (t.account_id=(select auth.uid()) or t.id=(select auth.uid()))));
drop policy if exists "Teachers can view own sessions" on public.teacher_class_sessions;
create policy "Teachers can view own sessions" on public.teacher_class_sessions for select to authenticated
 using(exists(select 1 from public.teachers t where t.academy_id=teacher_class_sessions.academy_id
  and (t.account_id=teacher_class_sessions.teacher_id or t.id=teacher_class_sessions.teacher_id)
  and (t.account_id=(select auth.uid()) or t.id=(select auth.uid()))));
drop policy if exists "Teachers can create own sessions" on public.teacher_class_sessions;
create policy "Teachers can create own sessions" on public.teacher_class_sessions for insert to authenticated
 with check(exists(select 1 from public.teachers t where t.academy_id=teacher_class_sessions.academy_id
  and (t.account_id=teacher_class_sessions.teacher_id or t.id=teacher_class_sessions.teacher_id)
  and (t.account_id=(select auth.uid()) or t.id=(select auth.uid()))));
drop policy if exists "Teachers can update own sessions" on public.teacher_class_sessions;
create policy "Teachers can update own sessions" on public.teacher_class_sessions for update to authenticated
 using(exists(select 1 from public.teachers t where t.academy_id=teacher_class_sessions.academy_id
  and (t.account_id=teacher_class_sessions.teacher_id or t.id=teacher_class_sessions.teacher_id)
  and (t.account_id=(select auth.uid()) or t.id=(select auth.uid()))))
 with check(exists(select 1 from public.teachers t where t.academy_id=teacher_class_sessions.academy_id
  and (t.account_id=teacher_class_sessions.teacher_id or t.id=teacher_class_sessions.teacher_id)
  and (t.account_id=(select auth.uid()) or t.id=(select auth.uid()))));

-- Include invoice balances in the existing parent overview; consent remains mandatory.
create or replace function public.get_parent_portal_overview()
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_uid uuid:=auth.uid(); v_result jsonb;
begin
 if v_uid is null then raise exception 'Authentication required' using errcode='28000'; end if;
 if not exists(select 1 from public.academy_parent_links l where l.parent_user_id=v_uid
  and public.has_academy_role(l.academy_id,array['parent']::text[])) then
  raise exception 'Parent membership required' using errcode='42501';
 end if;
 select jsonb_build_object('children',coalesce(jsonb_agg(jsonb_build_object(
  'academy_id',l.academy_id,'student_id',s.id,'full_name',s.full_name,'course',s.course,'status',s.status,'timezone',s.timezone,
  'schedules',coalesce((select jsonb_agg(jsonb_build_object('course',cs.course,'days',cs.class_days,'time',cs.class_time,'duration_minutes',cs.duration_minutes,'timezone',cs.schedule_timezone) order by cs.class_time)
   from public.class_schedules cs where cs.academy_id=l.academy_id and cs.student_id=s.id and cs.active=true),'[]'::jsonb),
  'attendance',coalesce((select jsonb_agg(jsonb_build_object('status',x.status,'date',x.created_at))
   from (select status,created_at from public.attendance where academy_id=l.academy_id and student_id in (s.id,s.user_id,s.account_id) order by created_at desc limit 10) x),'[]'::jsonb),
  'payments',coalesce((select jsonb_agg(jsonb_build_object('amount',x.amount,'currency',x.currency,'method',x.method,'status',x.status,'payment_date',x.payment_date,'paid_at',x.paid_at,'course',x.course))
   from (select amount,currency,method,status,payment_date,paid_at,course from public.student_payments where academy_id=l.academy_id
    and student_id in (s.id,s.user_id,s.account_id) order by coalesce(paid_at,created_at) desc limit 10) x),'[]'::jsonb),
  'invoices',coalesce((select jsonb_agg(jsonb_build_object('billing_period',i.billing_period,'due_date',i.due_date,'amount',i.amount,
    'paid_amount',i.paid_amount,'balance',greatest(i.amount-i.paid_amount,0),'currency',i.currency,'status',i.status) order by i.billing_period desc)
    from public.academy_student_invoices i where i.academy_id=l.academy_id and i.student_id=s.id and i.status<>'void'),'[]'::jsonb),
  'lessons',coalesce((select jsonb_agg(jsonb_build_object('date',x.class_date,'status',x.status,'lesson_name',x.lesson_name,'description',x.description,'performance',x.student_performance))
   from (select class_date,status,lesson_name,description,student_performance from public.teacher_class_sessions where academy_id=l.academy_id
    and student_id in (s.id,s.user_id,s.account_id) order by class_date desc limit 10) x),'[]'::jsonb)
 ) order by s.full_name),'[]'::jsonb))
 into v_result from public.academy_parent_links l join public.students s on s.id=l.student_id and s.academy_id=l.academy_id
 where l.parent_user_id=v_uid and l.consent_status='approved'
  and public.has_academy_role(l.academy_id,array['parent']::text[]);
 return coalesce(v_result,jsonb_build_object('children','[]'::jsonb));
end; $$;
revoke all on function public.get_parent_portal_overview() from public,anon;
grant execute on function public.get_parent_portal_overview() to authenticated;
