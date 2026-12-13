import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://haroonibnrasheedonlinequranacadmey.github.io",
  "http://localhost:5500",
  "http://127.0.0.1:5500"
]);
function cors(origin:string|null){return {"Access-Control-Allow-Origin":origin&&allowedOrigins.has(origin)?origin:"null","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};}
function reply(body:unknown,status:number,origin:string|null){return new Response(JSON.stringify(body),{status,headers:{...cors(origin),"Content-Type":"application/json"}});}

Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin");
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors(origin)});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405,origin);
 if(origin&&!allowedOrigins.has(origin))return reply({error:"Origin not allowed"},403,origin);
 try{
  const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!anon||!service)return reply({error:"Server authentication is not configured."},500,origin);
  const jwt=(req.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
  if(!jwt)return reply({error:"Authentication required."},401,origin);
  const auth=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:userData,error:userError}=await auth.auth.getUser(jwt);
  if(userError||!userData.user)return reply({error:"Invalid session."},401,origin);
  const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
  const body=await req.json().catch(()=>({}));
  const academyId=String(body.academy_id||"");
  const email=String(body.email||"").trim().toLowerCase();
  const fullName=String(body.full_name||"").trim().slice(0,120);
  const role=String(body.role||"").trim().toLowerCase();
  const timezone=String(body.timezone||"Asia/Karachi").trim();
  const studentId=String(body.student_id||"").trim();
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(academyId))return reply({error:"A valid academy ID is required."},400,origin);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return reply({error:"A valid email address is required."},400,origin);
  if(!fullName)return reply({error:"Full name is required."},400,origin);
  if(!["teacher","student","parent"].includes(role))return reply({error:"Only teacher, student and parent invitations are supported."},400,origin);
  if(role==="parent"&&!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(studentId))return reply({error:"A valid student_id is required for a parent invitation."},400,origin);

  const {data:membership}=await admin.from("academy_members").select("role").eq("academy_id",academyId).eq("user_id",userData.user.id).eq("status","active").maybeSingle();
  if(!membership||!["owner","admin"].includes(membership.role))return reply({error:"Academy owner/admin permission required."},403,origin);
  if(role==="parent"){const {data:linkedStudent,error:studentLookupError}=await admin.from("students").select("id").eq("id",studentId).eq("academy_id",academyId).maybeSingle();if(studentLookupError||!linkedStudent)return reply({error:"The selected student does not belong to this academy."},404,origin);}
  const {data:academy,error:academyError}=await admin.from("academies").select("id,name,slug,status").eq("id",academyId).maybeSingle();
  if(academyError||!academy)return reply({error:"Academy not found."},404,origin);
  if(["suspended","cancelled","archived"].includes(academy.status))return reply({error:"This academy is not currently allowed to add portal accounts."},403,origin);

  const {data:subscriptions}=await admin.from("academy_subscriptions")
    .select("id,status,custom_student_limit,custom_teacher_limit,subscription_plans(student_limit,teacher_limit)")
    .eq("academy_id",academyId).order("created_at",{ascending:false}).limit(1);
  const sub=subscriptions?.[0]||null;
  const legacy=academy.slug==="haroon-ibn-rasheed-online-quran-academy";
  if(!sub&&!legacy)return reply({error:"An active trial or subscription is required before adding portal accounts."},403,origin);
  if(sub&&!["trial","active","grace_period"].includes(sub.status))return reply({error:"Subscription is not active for adding portal accounts."},403,origin);

  if(sub && role!=="parent"){
   const table=role==="teacher"?"teachers":"students";
   const {count,error:countError}=await admin.from(table).select("id",{count:"exact",head:true}).eq("academy_id",academyId);
   if(countError)return reply({error:"Could not verify subscription usage."},500,origin);
   const plan=sub.subscription_plans||{};
   const limit=role==="teacher"?(sub.custom_teacher_limit??plan.teacher_limit):(sub.custom_student_limit??plan.student_limit);
   if(limit!==null&&limit!==undefined&&count>=Number(limit))return reply({error:`The ${role} limit for this subscription has been reached. Upgrade the plan or request a platform limit exception.`},409,origin);
  }

  const {data:invite,error:inviteError}=await admin.auth.admin.inviteUserByEmail(email,{data:{full_name:fullName}});
  if(inviteError||!invite.user)return reply({error:inviteError?.message||"Invitation could not be sent."},400,origin);
  const userId=invite.user.id;
  const {error:memberError}=await admin.from("academy_members").insert({academy_id:academyId,user_id:userId,role,status:"active"});
  if(memberError){await admin.auth.admin.deleteUser(userId);return reply({error:"Could not create academy membership: "+memberError.message},500,origin);}

  let recordError:any=null;
  if(role==="teacher"){
   const {error}=await admin.from("profiles").update({role:"teacher",full_name:fullName}).eq("id",userId);
   if(error)recordError=error;
   if(!recordError){
    const {error:teacherError}=await admin.from("teachers").insert({academy_id:academyId,name:fullName,account_id:userId,active:true,timezone});
    if(teacherError)recordError=teacherError;
   }
  }else if(role==="student"){
   const {error}=await admin.from("profiles").update({full_name:fullName}).eq("id",userId);
   if(error)recordError=error;
   if(!recordError){
    const {error:studentError}=await admin.from("students").insert({academy_id:academyId,full_name:fullName,user_id:userId,status:"active",timezone});
    if(studentError)recordError=studentError;
   }
  }else{
   const {error}=await admin.from("profiles").update({role:"parent",full_name:fullName}).eq("id",userId);
   if(error)recordError=error;
   if(!recordError){
    const {error:linkError}=await admin.from("academy_parent_links").insert({academy_id:academyId,parent_user_id:userId,student_id:studentId,relationship:"parent"});
    if(linkError)recordError=linkError;
   }
  }
  if(recordError){
   await admin.from("teachers").delete().eq("account_id",userId);
   await admin.from("students").delete().eq("user_id",userId);
   await admin.auth.admin.deleteUser(userId);
   return reply({error:"Portal profile creation failed; the invited account was rolled back. "+recordError.message},500,origin);
  }

  await admin.from("audit_logs").insert({academy_id:academyId,actor_user_id:userData.user.id,action:"academy_portal_user_invited",entity_type:role,entity_id:userId,metadata:{email,role}});
  return reply({success:true,message:`${role} invitation sent to ${email}. They must accept the email invitation and set their password.`,user_id:userId},200,origin);
 }catch(error){return reply({error:error instanceof Error?error.message:"Unexpected server error."},500,origin);}
});
