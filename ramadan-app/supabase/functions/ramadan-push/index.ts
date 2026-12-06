import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
const cors={ "Access-Control-Allow-Origin":"*", "Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods":"POST, OPTIONS" };
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
const url=Deno.env.get("SUPABASE_URL")!,anon=Deno.env.get("SUPABASE_ANON_KEY")!,service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const pub=Deno.env.get("VAPID_PUBLIC_KEY")!,priv=Deno.env.get("VAPID_PRIVATE_KEY")!;
const admin=createClient(url,service,{auth:{persistSession:false}});
webpush.setVapidDetails(Deno.env.get("VAPID_SUBJECT")||"mailto:easyquranlearning10@gmail.com",pub,priv);
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return json({error:"POST required"},405);
 try{
  const body=await req.json(),auth=req.headers.get("Authorization")||"",cron=Deno.env.get("CRON_SECRET");
  if(cron&&auth==="Bearer "+cron){
   if(body.action!=="dispatch")return json({error:"Invalid cron action"},400);
   const {data:due,error}=await admin.from("scheduled_notifications").select("*").is("sent_at",null).lte("scheduled_at",new Date().toISOString()).limit(100);
   if(error)throw error;let sent=0,failed=0;
   for(const job of due||[]){
    let sentForJob=0;
    const {data:subs,error:se}=await admin.from("push_subscriptions").select("id,subscription").eq("user_id",job.user_id);if(se)throw se;
    for(const sub of subs||[]){try{await webpush.sendNotification(sub.subscription,JSON.stringify(job.payload));sent++;sentForJob++}catch(e){failed++;const code=(e as {statusCode?:number}).statusCode;if(code===404||code===410)await admin.from("push_subscriptions").delete().eq("id",sub.id)}}
    if(sentForJob>0||!(subs||[]).length)await admin.from("scheduled_notifications").update({sent_at:new Date().toISOString()}).eq("id",job.id);
   }
   return json({processed:(due||[]).length,sent,failed});
  }
  const token=auth.replace(/^Bearer\s+/i,"");if(!token)return json({error:"Authentication required"},401);
  const userClient=createClient(url,anon,{global:{headers:{Authorization:"Bearer "+token}},auth:{persistSession:false}});
  const {data:{user},error:ae}=await userClient.auth.getUser(token);if(ae||!user)return json({error:"Invalid session"},401);
  if(body.action==="test"){
   const {data:subs,error}=await admin.from("push_subscriptions").select("id,subscription").eq("user_id",user.id);if(error)throw error;let sent=0;
   for(const sub of subs||[]){try{await webpush.sendNotification(sub.subscription,JSON.stringify({title:"Ramadan Companion test",body:"Background push notifications are connected on this device.",url:"./"}));sent++}catch(e){const code=(e as {statusCode?:number}).statusCode;if(code===404||code===410)await admin.from("push_subscriptions").delete().eq("id",sub.id)}}
   return json({sent:sent>0,devices:sent});
  }
  if(body.action==="schedule"){
   const jobs=Array.isArray(body.jobs)?body.jobs.slice(0,20):[],now=Date.now();
   const valid=jobs.filter((j:any)=>typeof j.notification_key==="string"&&j.notification_key.length<100&&typeof j.scheduled_at==="string"&&Date.parse(j.scheduled_at)>now&&Date.parse(j.scheduled_at)<now+26*60*60*1000&&j.payload&&typeof j.payload.title==="string"&&typeof j.payload.body==="string");
   const {error:de}=await admin.from("scheduled_notifications").delete().eq("user_id",user.id).is("sent_at",null);if(de)throw de;
   if(valid.length){const rows=valid.map((j:any)=>({user_id:user.id,notification_key:j.notification_key,scheduled_at:j.scheduled_at,payload:{title:j.payload.title.slice(0,100),body:j.payload.body.slice(0,240),url:"./"}}));const {error}=await admin.from("scheduled_notifications").upsert(rows,{onConflict:"user_id,notification_key"});if(error)throw error}
   return json({scheduled:valid.length});
  }
  return json({error:"Unknown action"},400);
 }catch(e){console.error(e);return json({error:e instanceof Error?e.message:"Push delivery failed"},500)}
});
