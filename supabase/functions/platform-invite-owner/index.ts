import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://haroonibnrasheedonlinequranacadmey.github.io",
  "http://localhost:5500",
  "http://127.0.0.1:5500"
]);

function cors(origin: string | null) {
  const allowed = origin && allowedOrigins.has(origin) ? origin : "null";
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin"
  };
}
function reply(body: unknown, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(origin), "Content-Type": "application/json" }
  });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405, origin);
  if (origin && !allowedOrigins.has(origin)) return reply({ error: "Origin not allowed" }, 403, origin);

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anonKey || !serviceKey) {
      return reply({ error: "Server authentication is not configured." }, 500, origin);
    }

    const authHeader = req.headers.get("Authorization") || "";
    const jwt = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!jwt) return reply({ error: "Authentication required." }, 401, origin);

    const authClient = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${jwt}` } }
    });
    const { data: userData, error: userError } = await authClient.auth.getUser(jwt);
    if (userError || !userData.user) return reply({ error: "Invalid session." }, 401, origin);

    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { data: platformAdmin, error: adminError } = await admin
      .from("platform_admins")
      .select("user_id")
      .eq("user_id", userData.user.id)
      .eq("is_active", true)
      .maybeSingle();
    if (adminError || !platformAdmin) return reply({ error: "Platform administrator permission required." }, 403, origin);

    const body = await req.json().catch(() => ({}));
    const academyId = String(body.academy_id || "");
    const email = String(body.email || "").trim().toLowerCase();
    const fullName = String(body.full_name || "").trim().slice(0, 120);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(academyId)) {
      return reply({ error: "A valid academy ID is required." }, 400, origin);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return reply({ error: "A valid owner email is required." }, 400, origin);
    }

    const { data: academy, error: academyError } = await admin
      .from("academies").select("id,name").eq("id", academyId).maybeSingle();
    if (academyError || !academy) return reply({ error: "Academy not found." }, 404, origin);

    const { data: existingMembership } = await admin
      .from("academy_members").select("id")
      .eq("academy_id", academyId).eq("role", "owner").maybeSingle();
    if (existingMembership) return reply({ error: "This academy already has an owner membership." }, 409, origin);

    const { data: invitation, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
      data: { full_name: fullName || academy.name + " Owner" }
    });
    if (inviteError || !invitation.user) {
      return reply({ error: inviteError?.message || "Could not send the owner invitation." }, 400, origin);
    }

    const { error: membershipError } = await admin.from("academy_members").insert({
      academy_id: academyId,
      user_id: invitation.user.id,
      role: "owner",
      status: "invited"
    });
    if (membershipError) {
      await admin.auth.admin.deleteUser(invitation.user.id);
      return reply({ error: "Invitation could not be linked to the academy. No account was retained." }, 500, origin);
    }

    await admin.from("audit_logs").insert({
      academy_id: academyId,
      actor_user_id: userData.user.id,
      action: "academy_owner_invited",
      entity_type: "academy_member",
      entity_id: invitation.user.id,
      metadata: { invited_email: email, role: "owner" }
    });

    return reply({ success: true, message: "Owner invitation sent. The owner must accept the email invitation and set a password.", invited_email: email }, 200, origin);
  } catch (error) {
    return reply({ error: error instanceof Error ? error.message : "Unexpected server error." }, 500, origin);
  }
});
