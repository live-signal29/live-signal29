import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const BOT = Deno.env.get("TELEGRAM_BOT_TOKEN");
const headers = { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" };

// GET re-registers the webhook (exness-premium -> telegram-webhook). GET ?check=1 only reports.
Deno.serve(async (req) => {
  if (!BOT) return new Response(JSON.stringify({ error: "TELEGRAM_BOT_TOKEN missing" }), { status: 500, headers });
  let secret = Deno.env.get("TELEGRAM_WEBHOOK_SECRET_TOKEN") ?? null;
  if (!secret) {
    const { data } = await createClient(SUPABASE_URL, KEY).from("bot_secrets")
      .select("value").eq("key", "telegram_webhook_secret").maybeSingle();
    secret = data?.value ?? null;
  }
  const webhookUrl = `${SUPABASE_URL}/functions/v1/exness-premium`;
  const api = `https://api.telegram.org/bot${BOT}`;
  let setResult: unknown = null;
  if (new URL(req.url).searchParams.get("check") !== "1") {
    if (!secret) return new Response(JSON.stringify({ error: "webhook secret missing" }), { status: 500, headers });
    setResult = await (await fetch(`${api}/setWebhook`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: webhookUrl, allowed_updates: ["message", "callback_query"], drop_pending_updates: false, secret_token: secret }),
    })).json();
  }
  const webhookInfo = await (await fetch(`${api}/getWebhookInfo`)).json();
  return new Response(JSON.stringify({ webhookUrl, secretTokenConfigured: !!secret, setWebhookResult: setResult, webhookInfo }, null, 2), { headers });
});
