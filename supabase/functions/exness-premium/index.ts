// Telegram webhook entry: handles the Exness "free weekly premium" flow and
// passes every other update, unchanged, to telegram-webhook.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const db = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN")!;
const ADMIN = Deno.env.get("TELEGRAM_ADMIN_CHAT_ID");

const tg = (method: string, body: Record<string, unknown>) =>
  fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  }).then((r) => r.json());
const say = (chat_id: number | string, text: string) => tg("sendMessage", { chat_id, text });
const now = () => new Date().toISOString();

async function secret(): Promise<string | null> {
  const env = Deno.env.get("TELEGRAM_WEBHOOK_SECRET_TOKEN");
  if (env) return env;
  const { data } = await db.from("bot_secrets").select("value").eq("key", "telegram_webhook_secret").maybeSingle();
  return data?.value ?? null;
}

async function grant(userId: string): Promise<string> {
  const { data: p, error } = await db.from("profiles")
    .select("subscription_status, subscription_end_date").eq("id", userId).single();
  if (error) throw error;
  const until = new Date(Date.now() + 7 * 86400000);
  const current = p.subscription_end_date ? new Date(p.subscription_end_date) : null;
  // never shorten a longer paid plan
  if (!(p.subscription_status === "premium" && current && current > until)) {
    const { error: e } = await db.from("profiles").update({
      subscription_status: "premium", subscription_plan: "premium-weekly",
      subscription_start_date: now(), subscription_end_date: until.toISOString(),
    }).eq("id", userId);
    if (e) throw e;
  }
  return until.toISOString();
}

async function review(cb: any) {
  const answer = (text: string) => tg("answerCallbackQuery", { callback_query_id: cb.id, text });
  if (!ADMIN || String(cb.message?.chat?.id) !== String(ADMIN)) return answer("Admins only");
  const [, action, id] = cb.data.split(":");
  const status = action === "a" ? "approved" : "rejected";
  const { data: c } = await db.from("exness_claims").update({ status, updated_at: now() })
    .eq("id", id).eq("status", "pending").select().maybeSingle();
  if (!c) return answer("Already reviewed");
  if (status === "approved") {
    try {
      const expires_at = await grant(c.user_id);
      await db.from("exness_claims").update({ expires_at }).eq("id", id);
    } catch (e) {
      console.error("grant failed", e);
      await db.from("exness_claims").update({ status: "pending" }).eq("id", id);
      return answer("Premium could not be added, try again");
    }
    await say(c.chat_id, "✅ Approved! Your free weekly Premium is now active for 7 days. Reopen the app to see it. After 7 days, send a new request from the app.");
  } else {
    await say(c.chat_id, "❌ Your request was not approved. Please make sure your Exness account was opened with our link (or partner changed to ours), then try again from the app.");
  }
  await answer(status);
  await tg("editMessageCaption", {
    chat_id: cb.message.chat.id, message_id: cb.message.message_id,
    caption: `${status === "approved" ? "✅ APPROVED" : "❌ REJECTED"}\n${cb.message.caption ?? ""}`,
  });
}

/** true = the update belongs to this flow */
async function handle(update: any): Promise<boolean> {
  const cb = update.callback_query;
  if (cb?.data?.startsWith("ex:")) { await review(cb); return true; }
  const m = update.message;
  if (!m || m.chat?.type !== "private") return false;
  const chat = m.chat.id;
  const text: string = (m.text ?? "").trim();

  const start = text.match(/^\/start ex_([a-f0-9]{32})$/);
  if (start) {
    const { data: c } = await db.from("exness_claims").select("id")
      .eq("token", start[1]).in("status", ["new", "await_account", "await_shot"]).maybeSingle();
    if (!c) { await say(chat, "This link has already been used. Please open Free Premium in the app again."); return true; }
    await db.from("exness_claims").update({ status: "cancelled" }).eq("chat_id", chat).in("status", ["await_account", "await_shot"]).neq("id", c.id);
    await db.from("exness_claims").update({ chat_id: chat, status: "await_account", updated_at: now() }).eq("id", c.id);
    await say(chat, "Send your Exness trading account number (numbers only).\n\nNever send your password or any code.\nSend /cancel to stop.");
    return true;
  }

  const { data: c } = await db.from("exness_claims").select("*")
    .eq("chat_id", chat).in("status", ["await_account", "await_shot"])
    .gt("updated_at", new Date(Date.now() - 3600000).toISOString())
    .order("updated_at", { ascending: false }).limit(1).maybeSingle();
  if (!c) return false;
  const set = (v: Record<string, unknown>) => db.from("exness_claims").update({ ...v, updated_at: now() }).eq("id", c.id);

  if (text === "/cancel") { await set({ status: "cancelled" }); await say(chat, "Cancelled."); return true; }
  if (text.startsWith("/")) { await set({ status: "cancelled" }); return false; }

  if (c.status === "await_account") {
    if (!/^\d{6,12}$/.test(text)) { await say(chat, "Please send only your account number, or /cancel."); return true; }
    const { data: other } = await db.from("exness_claims").select("id").eq("account_number", text)
      .neq("user_id", c.user_id).in("status", ["pending", "approved"]).limit(1);
    if (other?.length) { await say(chat, "This account number is already used by another user."); return true; }
    await set({ account_number: text, status: "await_shot" });
    await say(chat, "Now send a screenshot of your Exness account that shows this account number (as a photo).");
    return true;
  }

  const photo = m.photo?.at(-1)?.file_id;
  if (!photo) { await say(chat, "Please send the screenshot as a photo, or /cancel."); return true; }
  if (!ADMIN) { await say(chat, "Review is not available right now. Please try later."); return true; }
  const { error } = await set({ screenshot_file_id: photo, status: "pending" });
  if (error) { await say(chat, "This account already has a request under review."); return true; }
  const { data: p } = await db.from("profiles").select("full_name").eq("id", c.user_id).maybeSingle();
  const sent = await tg("sendPhoto", {
    chat_id: ADMIN, photo,
    caption: `Exness premium request\nAccount: ${c.account_number}\nUser: ${p?.full_name ?? "-"} ${m.from?.username ? "@" + m.from.username : ""}\n\nCheck this number in your Exness Partner Area before approving.`,
    reply_markup: { inline_keyboard: [[
      { text: "✅ Approve", callback_data: `ex:a:${c.id}` },
      { text: "❌ Reject", callback_data: `ex:r:${c.id}` },
    ]] },
  });
  if (!sent.ok) { await set({ status: "await_shot" }); await say(chat, "Could not send your request. Please send the screenshot again."); return true; }
  await say(chat, "Request received. Your account is under review. You will get a message here once it is checked.");
  return true;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  const expected = await secret();
  const provided = req.headers.get("x-telegram-bot-api-secret-token");
  // without a secret anyone could fake an admin approval
  if (!expected || provided !== expected) return new Response("forbidden", { status: 403 });
  const raw = await req.text();
  try {
    if (await handle(JSON.parse(raw))) return new Response("ok");
  } catch (e) {
    console.error("exness flow error", e);
  }
  const res = await fetch(`${URL_}/functions/v1/telegram-webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-telegram-bot-api-secret-token": expected },
    body: raw,
  });
  return new Response(await res.text(), { status: res.status });
});
