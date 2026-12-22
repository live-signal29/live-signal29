import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, Copy, Crown, ExternalLink, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

const IB_LINK = "https://one.exnessonelink.com/a/dy8mlu37tb";
const PARTNER_CODE = "dy8mlu37tb";
const BOT = import.meta.env.VITE_TELEGRAM_BOT_USERNAME || "Queenisupport_bot";

function Step({ n, title, last, children }: { n: number; title: string; last?: boolean; children: React.ReactNode }) {
  return (
    <li className="relative flex gap-3">
      {!last && <span aria-hidden className="absolute bottom-[-1rem] left-[1.1rem] top-10 w-0.5 bg-primary/25" />}
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">
        {n}
      </span>
      <div className="min-w-0 flex-1 rounded-2xl border border-border bg-card p-4">
        <h2 className="mb-1 text-base font-semibold text-card-foreground">{title}</h2>
        {children}
      </div>
    </li>
  );
}

export default function FreePremium({ embedded = false }: { embedded?: boolean }) {
  const [claim, setClaim] = useState<{ status: string; expires_at: string | null } | null>(null);
  const [link, setLink] = useState("");

  const load = useCallback(async () => {
    const db = supabase as any;
    const { data } = await db.from("exness_claims").select("status, expires_at")
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    setClaim(data);
    const active = data?.status === "approved" && data.expires_at && new Date(data.expires_at) > new Date();
    if (active || data?.status === "pending") return setLink("");
    const { data: token } = await db.rpc("exness_start");
    if (token) setLink(`https://t.me/${BOT}?start=ex_${token}`);
  }, []);

  useEffect(() => {
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, [load]);

  const active = claim?.status === "approved" && claim.expires_at && new Date(claim.expires_at) > new Date();

  return (
    <div className={embedded ? "mx-auto max-w-lg space-y-4" : "mx-auto max-w-lg space-y-4 p-4 pb-24"}>
      <header className="rounded-3xl bg-gradient-to-br from-emerald-600 to-sky-600 p-5 text-white">
        <Crown className="mb-2 h-8 w-8 text-amber-300" />
        <h1 className="text-2xl font-bold leading-tight">Get 7 days of Premium free</h1>
        <p className="mt-1 text-sm text-white/90">Trade with Exness under our partner code and follow 3 easy steps.</p>
      </header>

      {active && (
        <p className="flex items-center gap-2 rounded-2xl border border-primary/40 bg-primary/10 p-4 text-sm font-medium">
          <Check className="h-5 w-5 text-primary" /> Premium active until {new Date(claim!.expires_at!).toLocaleDateString()}
        </p>
      )}
      {claim?.status === "pending" && <p className="rounded-2xl border border-accent/50 bg-accent/10 p-4 text-sm font-medium">⏳ Your request is under review.</p>}
      {claim?.status === "rejected" && <p className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm font-medium">Your last request was not approved. You can try again.</p>}

      <ol className="space-y-4">
        <Step n={1} title="Open your Exness account">
          <p className="text-sm text-muted-foreground">Create it with our link so it is under our partner code.</p>
          <button
            type="button"
            className="my-3 flex w-full items-center justify-between rounded-xl border-2 border-dashed border-primary/40 bg-primary/5 px-3 py-2 text-left"
            onClick={() => navigator.clipboard.writeText(PARTNER_CODE).then(() => toast.success("Partner code copied"))}
          >
            <span className="text-sm">Partner code <b className="block text-lg">{PARTNER_CODE}</b></span>
            <span className="flex items-center gap-1 text-sm font-semibold text-primary"><Copy className="h-4 w-4" /> Copy</span>
          </button>
          <Button asChild className="h-12 w-full rounded-xl text-sm font-semibold">
            <a href={IB_LINK} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="mr-2 h-4 w-4" /> Create new Exness account
            </a>
          </Button>
          <p className="mt-2 text-xs text-muted-foreground">
            Old account? Ask Exness support to change your partner to {PARTNER_CODE}, or open a new one.
          </p>
        </Step>

        <Step n={2} title="Send your details on Telegram">
          <p className="text-sm text-muted-foreground">
            Press Start in our bot, then send your account number and a screenshot. Never send your password or any code.
          </p>
          <Button
            variant="outline"
            className="mt-3 h-auto min-h-12 w-full whitespace-normal rounded-xl border-2 border-primary text-sm font-semibold text-primary"
            disabled={!link}
            onClick={() => {
              if (!link) return toast.error("Please try again");
              window.open(link, "_blank");
            }}
          >
            <Send className="mr-2 h-4 w-4 shrink-0" /> I already have an Exness account
          </Button>
        </Step>

        <Step n={3} title="Get Premium after approval" last>
          <p className="text-sm text-muted-foreground">
            We check your account, then Premium turns on for 7 days. To renew, send a new request.
          </p>
        </Step>
      </ol>

      <p className="text-xs text-muted-foreground">
        Trading forex and CFDs carries a high risk of losing money. Premium signals do not guarantee profit.
        We may earn a commission when you trade with our link.
      </p>
    </div>
  );
}
