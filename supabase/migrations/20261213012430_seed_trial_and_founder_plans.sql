WITH trial_plan AS (
  INSERT INTO public.subscription_plans
    (name,description,monthly_price_pkr,yearly_price_pkr,student_limit,teacher_limit,admin_limit,storage_limit_mb,feature_permissions,duration_days,grace_period_days,is_active,is_public)
  VALUES ('Free Trial','14-day evaluation plan for new academies. Paid tiers can be configured by the platform administrator.',0,NULL,10,3,1,250,'{"student_portal":true,"teacher_portal":true,"parent_portal":true,"basic_reports":true}'::jsonb,14,7,true,true)
  ON CONFLICT(name) DO UPDATE SET description=EXCLUDED.description,is_active=true,is_public=true
  RETURNING id
),
legacy_plan AS (
  INSERT INTO public.subscription_plans
    (name,description,monthly_price_pkr,yearly_price_pkr,student_limit,teacher_limit,admin_limit,storage_limit_mb,feature_permissions,duration_days,grace_period_days,is_active,is_public)
  VALUES ('Founding Academy — Legacy','Non-public grandfathered plan for the original Haroon Ibn Rasheed academy tenant.',0,NULL,NULL,NULL,NULL,NULL,'{"legacy_unlimited":true}'::jsonb,3650,7,true,false)
  ON CONFLICT(name) DO UPDATE SET description=EXCLUDED.description,is_active=true,is_public=false
  RETURNING id
)
INSERT INTO public.academy_subscriptions(academy_id,plan_id,status,starts_at,current_period_start,custom_features)
SELECT '48cb4834-9759-4b7e-8ec0-746923dd201a'::uuid,legacy_plan.id,'active',now(),now(),'{"legacy_unlimited":true}'::jsonb
FROM legacy_plan
WHERE NOT EXISTS (SELECT 1 FROM public.academy_subscriptions s WHERE s.academy_id='48cb4834-9759-4b7e-8ec0-746923dd201a'::uuid);
