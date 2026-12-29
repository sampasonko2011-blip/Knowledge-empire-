import { createClient } from "npm:@supabase/supabase-js@2";
import { validateRhythmRequest } from "./validation.js";
import { mapRhythmAttemptError } from "./attemptErrors.js";
import { getRhythmCorsHeaders } from "./cors.js";
import { mapRhythmAssistanceError } from "./assistanceErrors.js";

const corsHeaders = (origin: string | null) =>
  getRhythmCorsHeaders(
    origin ?? "",
    Deno.env.get("RHYTHM_ALLOWED_ORIGINS") ?? ""
  );

Deno.serve(async (req: Request) => {
  const requestCorsHeaders = corsHeaders(req.headers.get("Origin"));
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...requestCorsHeaders, "Content-Type": "application/json" },
    });
  if (req.method === "OPTIONS") return new Response("ok", { headers: requestCorsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return json({ error: "authentication_required" }, 401);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return json({ error: "server_configuration_missing" }, 500);

  const authClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) return json({ error: "invalid_session" }, 401);

  const userId = authData.user.id;
  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  if (!validateRhythmRequest(body).valid) {
    return json({ error: "invalid_request" }, 400);
  }

  if (body.action === "progress") {
    const { data, error } = await admin
      .from("rhythm_progress")
      .select("unlocked_level, consecutive_exact")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) return json({ error: "progress_read_failed" }, 500);
    return json(data ?? { unlocked_level: 1, consecutive_exact: 0 });
  }

  if (body.action === "assistance") {
    if (typeof body.challenge_id !== "string") return json({ error: "invalid_challenge" }, 400);
    const { error } = await admin.rpc("mark_rhythm_assistance", {
      p_user_id: userId,
      p_challenge_id: body.challenge_id,
    });
    if (error) {
      const mapped = mapRhythmAssistanceError(error);
      return json(mapped.body, mapped.status);
    }
    return json({ status: "assistance_marked" });
  }

  if (body.action === "attempt") {
    if (typeof body.idempotency_key !== "string" || typeof body.challenge_id !== "string"
      || !Array.isArray(body.selected_steps)
      || body.selected_steps.some(step => !Number.isInteger(step))) {
      return json({ error: "invalid_attempt_payload" }, 400);
    }
    const { data, error } = await admin.rpc("record_rhythm_attempt", {
      p_user_id: userId,
      p_idempotency_key: body.idempotency_key,
      p_challenge_id: body.challenge_id,
      p_selected_steps: body.selected_steps,
    });
    if (error) {
      const mapped = mapRhythmAttemptError(error);
      return json(mapped.body, mapped.status);
    }
    return json(data);
  }

  return json({ error: "unknown_action" }, 400);
});
