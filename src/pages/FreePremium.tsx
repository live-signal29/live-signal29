import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Crown, ExternalLink, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const IB_LINK = "https://one.exnessonelink.com/a/dy8mlu37tb";
const PARTNER_CODE = "dy8mlu37tb";
const BOT = import.meta.env.VITE_TELEGRAM_BOT_USERNAME || "Queenisupport_bot";

const STEPS = [
  "Create a new Exness account with the button below. It must be opened with our link (partner code: dy8mlu37tb).",
  "Already have an account? It must be under our partner. If not, open a new one with our link or ask Exness support to change your partner to dy8mlu37tb.",
  "Tap \"I already have an Exness account\". Telegram opens our bot, then press Start.",
  "Send your account number and a screenshot. Never send your password or any code.",
  "After we verify it, Premium is active for 7 days. Then send a new request to renew.",
];

export default function FreePremium() {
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
    <div className="mx-auto max-w-lg space-y-4 p-4 pb-24">
      <h1 className="flex items-center gap-2 text-xl font-bold">
        <Crown className="h-6 w-6 text-amber-400" /> Free Weekly Premium
      </h1>
      {active && <Card className="p-4 text-sm">✅ Active until {new Date(claim!.expires_at!).toLocaleDateString()}</Card>}
      {claim?.status === "pending" && <Card className="p-4 text-sm">⏳ Your request is under review.</Card>}
      {claim?.status === "rejected" && <Card className="p-4 text-sm">❌ Last request was not approved. You can try again.</Card>}

      <Card className="p-4">
        <ol className="list-decimal space-y-3 pl-5 text-sm">
          {STEPS.map((s) => <li key={s}>{s}</li>)}
        </ol>
      </Card>

      <Card className="flex items-center justify-between p-4 text-sm">
        <span>Partner code: <b>{PARTNER_CODE}</b></span>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => navigator.clipboard.writeText(PARTNER_CODE).then(() => toast.success("Copied"))}
        >
          Copy
        </Button>
      </Card>

      <Button asChild className="w-full">
        <a href={IB_LINK} target="_blank" rel="noopener noreferrer">
          <ExternalLink className="mr-2 h-4 w-4" /> Create new Exness broker account
        </a>
      </Button>
      <Button
        variant="outline"
        className="w-full"
        disabled={!link}
        onClick={() => {
          if (!link) return toast.error("Please try again");
          window.open(link, "_blank");
        }}
      >
        <Send className="mr-2 h-4 w-4" /> I already have an Exness account
      </Button>

      <p className="text-xs text-muted-foreground">
        Trading forex and CFDs carries a high risk of losing money. Premium signals do not guarantee profit.
        We may earn a commission when you trade with our link.
      </p>
    </div>
  );
}
