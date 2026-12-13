import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const allowedOrigins=new Set(["https://haroonibnrasheedonlinequranacadmey.github.io","http://localhost:5500","http://127.0.0.1:5500"]);
function cors(origin:string|null){return {"Access-Control-Allow-Origin":origin&&allowedOrigins.has(origin)?origin:"null","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};}
function reply(body:unknown,status:number,origin:string|null){return new Response(JSON.stringify(body),{status,headers:{...cors(origin),"Content-Type":"application/json"}});}
async function sha256(value:string){const bytes=new TextEncoder().encode(value);const digest=await crypto.subtle.digest("SHA-256",bytes);return Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,"0")).join("");}

Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin");
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors(origin)});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405,origin);
 if(origin&&!allowedOrigins.has(origin))return reply({error:"Origin not allowed"},403,origin);
 let createdUserId:string|null=null,createdAcademyId:string|null=null;
 try{
  const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!anon||!service)return reply({error:"Registration is not configured on the server."},500,origin);
  const body=await req.json().catch(()=>({}));
  const academyName=String(body.academy_name||"").trim().slice(0,120);
  const ownerName=String(body.owner_name||"").trim().slice(0,120);
  const email=String(body.email||"").trim().toLowerCase();
  const slug=String(body.slug||"").trim().toLowerCase();
  const password=String(body.password||"");
  const planId=String(body.plan_id||"");
  if(academyName.length<3||ownerName.length<2)return reply({error:"Academy name and owner name are required."},400,origin);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return reply({error:"Enter a valid email address."},400,origin);
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||slug.length<3||slug.length>63)return reply({error:"Use a URL slug with 3–63 lowercase letters, numbers or hyphens."},400,origin);
  if(password.length<12)return reply({error:"Choose a password with at least 12 characters."},400,origin);
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(planId))return reply({error:"Select an available subscription plan."},400,origin);

  const ip=req.headers.get("cf-connecting-ip")||req.headers.get("x-real-ip")||(req.headers.get("x-forwarded-for")||"unknown").split(",")[0].trim();
  const emailHash=await sha256(email),ipHash=await sha256(ip);
  const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:allowed,error:rateError}=await admin.rpc("consume_academy_registration_attempt",{p_email_hash:emailHash,p_ip_hash:ipHash});
  if(rateError||allowed!==true)return reply({error:"Registration limit reached. Please try again later."},429,origin);

  const {data:plan,error:planError}=await admin.from("subscription_plans")
   .select("id,name,monthly_price_pkr,duration_days,grace_period_days,student_limit,teacher_limit,admin_limit,storage_limit_mb,feature_permissions")
   .eq("id",planId).eq("is_active",true).eq("is_public",true).maybeSingle();
  if(planError||!plan)return reply({error:"The selected subscription plan is unavailable."},400,origin);

  const auth=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:userResult,error:signupError}=await auth.auth.signUp({
   email,password,
   options:{data:{full_name:ownerName},emailRedirectTo:"https://haroonibnrasheedonlinequranacadmey.github.io/Haroon-Ibn--Rasheed-Online-Quran-Acadmey/academy-owner/login.html"}
  });
  if(signupError||!userResult.user)return reply({error:signupError?.message||"Could not create the owner account."},400,origin);
  if(userResult.user.identities&&userResult.user.identities.length===0)return reply({error:"This email may already be registered. Sign in or use password recovery instead."},409,origin);
  createdUserId=userResult.user.id;

  const freeTrial=Number(plan.monthly_price_pkr)===0;
  const academyStatus=freeTrial?"trial":"trial";
  const {data:academy,error:academyError}=await admin.from("academies").insert({
   name:academyName,slug,status:academyStatus,owner_email:email,website_title:academyName,
   contact_email:email,timezone:"Asia/Karachi",currency:"PKR",setup_completed:false
  }).select("id").single();
  if(academyError||!academy)throw new Error(academyError?.message||"Could not create academy workspace.");
  createdAcademyId=academy.id;

  const {error:memberError}=await admin.from("academy_members").insert({academy_id:academy.id,user_id:createdUserId,role:"owner",status:"active"});
  if(memberError)throw new Error("Could not create academy owner membership: "+memberError.message);

  const now=new Date();
  const end=new Date(now.getTime()+Number(plan.duration_days||30)*86400000);
  const {data:sub,error:subError}=await admin.from("academy_subscriptions").insert({
   academy_id:academy.id,plan_id:plan.id,status:freeTrial?"trial":"pending_payment",
   starts_at:now.toISOString(),current_period_start:freeTrial?now.toISOString():null,
   current_period_end:freeTrial?end.toISOString():null,trial_ends_at:freeTrial?end.toISOString():null,
   custom_features:{}
  }).select("id").single();
  if(subError||!sub)throw new Error("Could not initialize subscription: "+subError?.message);

  const branding={academy_name:academyName,website_title:academyName,primary_color:"#142b4a",secondary_color:"#c8a45d"};
  const {error:settingsError}=await admin.from("academy_settings").insert({
   academy_id:academy.id,branding,operational:{timezone:"Asia/Karachi",currency:"PKR",working_days:[1,2,3,4,5,6],work_start:"09:00",work_end:"21:00"}
  });
  if(settingsError)throw new Error("Could not initialize academy settings: "+settingsError.message);
  const {error:usageError}=await admin.from("academy_usage").insert({academy_id:academy.id});
  if(usageError)throw new Error("Could not initialize academy usage: "+usageError.message);

  await admin.from("audit_logs").insert({academy_id:academy.id,actor_user_id:createdUserId,action:"academy_self_registered",entity_type:"academy",entity_id:academy.id,metadata:{plan_id:plan.id,plan_name:plan.name,subscription_status:freeTrial?"trial":"pending_payment"}});
  return reply({success:true,message:"Academy registration received. Check your email to verify the owner account. After verification, sign in to complete your academy setup.",academy_id:academy.id,subscription_status:freeTrial?"trial":"pending_payment"},200,origin);
 }catch(error){
  const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(url&&service){const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});if(createdAcademyId)await admin.from("academies").delete().eq("id",createdAcademyId);if(createdUserId)await admin.auth.admin.deleteUser(createdUserId);}
  return reply({error:error instanceof Error?error.message:"Unexpected registration error."},500,origin);
 }
});
