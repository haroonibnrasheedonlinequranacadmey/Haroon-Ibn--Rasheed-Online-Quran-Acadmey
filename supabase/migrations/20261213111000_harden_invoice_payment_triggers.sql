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

create or replace function public.guard_academy_student_invoice_changes()
returns trigger language plpgsql set search_path=pg_catalog,public,pg_temp as $$
begin
 if current_setting('app.invoice_sync',true) is distinct from 'true' then
  if new.paid_amount is distinct from old.paid_amount then
   raise exception 'Invoice paid amount is calculated from approved payments';
  end if;
  if new.status is distinct from old.status then
   if new.status<>'void' or old.paid_amount>0 then
    raise exception 'Invoice status is managed by payment records; only unpaid invoices can be voided';
   end if;
  end if;
 end if;
 return new;
end; $$;
revoke all on function public.guard_academy_student_invoice_changes() from public,anon,authenticated;
drop trigger if exists trg_guard_academy_student_invoice_changes on public.academy_student_invoices;
create trigger trg_guard_academy_student_invoice_changes before update of paid_amount,status
 on public.academy_student_invoices for each row execute function public.guard_academy_student_invoice_changes();