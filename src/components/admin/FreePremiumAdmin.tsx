import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import TelegramBroadcastDialog from "@/components/admin/TelegramBroadcastDialog";
import EmailBlastDialog from "@/components/admin/EmailBlastDialog";
import AppNotificationBox from "@/components/admin/AppNotificationBox";

const db = supabase as any;
const TABS = [
  { id: "requests", label: "Requests" },
  { id: "history", label: "History" },
  { id: "expiring", label: "Expiring" },
  { id: "inactive", label: "Inactive" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const TEMPLATES = {
  expiring: `Hello {name} 👋

Thank you for being a Premium member. Your Premium is about to end or has just ended.

Renew now so you don't miss:
• Instant access to all live signals
• Complete entry, take-profit and stop-loss levels
• Priority support from our team

We would love to have you stay with us 💚`,
  inactive: `Hello {name} 👋

We miss you! It has been a while since your last visit.

New signals and market ideas are waiting for you in the app. You can also get 7 days of Premium free: open Premium, then tap "Free Premium".

Come back and take a look. If you need any help, just reply here. 💚

Trading carries risk, so always manage it carefully.`,
};

const SUBJECTS = {
  expiring: "Your Premium is ending - stay with us",
  inactive: "We miss you! Come back and take a look",
};
// emails cannot fill in {name}
const emailText = (t: string) =>
  `${t.replace("Hello {name} 👋", "Hello 👋").replace("just reply here", "contact our support")}\n\nhttps://livesignals29.online/premium`;

const day = (v?: string | null) => (v ? new Date(v).toLocaleDateString() : "never");

export default function FreePremiumAdmin() {
  const [tab, setTab] = useState<Tab>("requests");
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [shot, setShot] = useState<{ id: string; url: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setRows([]);
    let res;
    if (tab === "expiring") res = await db.rpc("admin_expiring_users");
    else if (tab === "inactive") res = await db.rpc("admin_inactive_users");
    else {
      res = await db.from("exness_claims").select("*")
        .in("status", tab === "requests" ? ["pending"] : ["approved", "rejected"])
        .order("updated_at", { ascending: false }).limit(300);
      const ids = (res.data ?? []).map((r: any) => r.user_id);
      if (ids.length) {
        const { data: people } = await db.from("profiles").select("id, email, full_name").in("id", ids);
        const byId = new Map((people ?? []).map((p: any) => [p.id, p]));
        res.data = res.data.map((r: any) => ({ ...r, person: byId.get(r.user_id) }));
      }
    }
    if (res.error) toast.error("Could not load the list");
    setRows(res.data ?? []);
    setLoading(false);
  }, [tab]);

  useEffect(() => { load(); }, [load]);

  const call = async (action: string, id: string) => {
    setBusy(id);
    const { data, error } = await supabase.functions.invoke("exness-admin", { body: { action, id } });
    setBusy("");
    if (error) return toast.error("Action failed. Refresh and try again.");
    if (action === "screenshot") {
      // the function returns the image bytes
      return setShot({ id, url: URL.createObjectURL(new Blob([data as Blob], { type: "image/jpeg" })) });
    }
    toast.success(action === "approve" ? "Approved" : "Rejected");
    load();
  };

  const isUsers = tab === "expiring" || tab === "inactive";
  const approvals = (account: string) =>
    rows.filter((r) => r.account_number === account && r.status === "approved").length;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-1 rounded-xl border bg-card p-1">
        {TABS.map((t) => (
          <Button key={t.id} size="sm" variant={tab === t.id ? "default" : "ghost"} className="px-1 text-xs" onClick={() => setTab(t.id)}>
            {t.label}
          </Button>
        ))}
      </div>

      {isUsers && rows.length > 0 && (
        <div className="space-y-2">
          <span className="text-sm text-muted-foreground">{rows.length} user(s)</span>
          <div className="flex flex-wrap gap-2">
            <TelegramBroadcastDialog
              key={`tg-${tab}`}
              template={TEMPLATES[tab as "expiring" | "inactive"]}
              userIds={rows.map((r) => r.id)}
              connectedIds={new Set(rows.filter((r) => r.has_telegram).map((r) => r.id))}
            />
            {/* email only for those who cannot be reached on Telegram */}
            <EmailBlastDialog
              key={`mail-${tab}`}
              subject={SUBJECTS[tab as "expiring" | "inactive"]}
              template={emailText(TEMPLATES[tab as "expiring" | "inactive"])}
              emails={rows.filter((r) => !r.has_telegram).map((r) => r.email)}
            />
          </div>
          <AppNotificationBox
            key={`app-${tab}`}
            userIds={rows.map((r) => r.id)}
            title={SUBJECTS[tab as "expiring" | "inactive"]}
            template={TEMPLATES[tab as "expiring" | "inactive"].replace("just reply here", "contact our support")}
          />
        </div>
      )}

      {loading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {!loading && !rows.length && <p className="text-sm text-muted-foreground">Nothing here right now.</p>}

      {rows.map((r) => (
        <div key={r.id} className="space-y-2 rounded-xl border bg-card p-3 text-sm">
          {isUsers ? (
            <>
              <p className="font-semibold">{r.full_name || r.email}</p>
              <p className="break-all text-xs text-muted-foreground">{r.email}</p>
              <p className="text-xs">
                {tab === "expiring"
                  ? `${new Date(r.ends_at) < new Date() ? "Ended" : "Ends"} ${day(r.ends_at)}`
                  : `Last active: ${day(r.last_active)}`}
                {r.has_telegram ? " · Telegram connected" : ""}
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold">Account {r.account_number}</p>
              <p className="break-all text-xs text-muted-foreground">{r.person?.full_name} {r.person?.email}</p>
              <p className="text-xs">
                {r.status} · {day(r.updated_at)}
                {r.expires_at ? ` · until ${day(r.expires_at)}` : ""}
                {tab === "history" ? ` · approved ${approvals(r.account_number)} time(s)` : ""}
              </p>
              {shot?.id === r.id && <img src={shot.url} alt={`Screenshot for account ${r.account_number}`} className="w-full rounded-lg" />}
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" disabled={busy === r.id} onClick={() => call("screenshot", r.id)}>Screenshot</Button>
                {r.status === "pending" && (
                  <>
                    <Button size="sm" disabled={busy === r.id} onClick={() => call("approve", r.id)}>Approve</Button>
                    <Button size="sm" variant="destructive" disabled={busy === r.id} onClick={() => call("reject", r.id)}>Reject</Button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
