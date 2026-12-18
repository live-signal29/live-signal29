import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, X, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { MAX_PICK_BYTES, uploadPaymentProof } from "@/lib/applicationScreenshot";
import { toast } from "sonner";

type Sub = { id: string; plan_name: string; amount: number; transaction_id: string; proof_uploaded_at: string | null };
const db = supabase as any;

/** Opens from the "Payment not received" notification (/premium?proof=1). */
export const PaymentProofDialog = ({ open, onClose, submissionId }: { open: boolean; onClose: () => void; submissionId?: string | null }) => {
  const [sub, setSub] = useState<Sub | null>(null);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setDone(false);
    setFile(null);
    (async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }
      let q = db.from("payment_submissions")
        .select("id, plan_name, amount, transaction_id, proof_uploaded_at")
        .eq("user_id", user.id).eq("status", "pending");
      if (submissionId && submissionId !== "1") q = q.eq("id", submissionId);
      const { data } = await q.order("created_at", { ascending: false }).limit(1);
      setSub((data && data[0]) || null);
      setLoading(false);
    })();
  }, [open, submissionId]);

  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    e.target.value = "";
    if (!f) return;
    if (!f.type.startsWith("image/")) return void toast.error("Please choose an image");
    if (f.size > MAX_PICK_BYTES) return void toast.error("Image is too large (max 20 MB)");
    setFile(f);
  };

  const submit = async () => {
    if (!file || !sub) return;
    setBusy(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please login first");
      const path = await uploadPaymentProof(file, user.id);
      const { error } = await db.rpc("submit_payment_proof", { p_id: sub.id, p_path: path });
      if (error) throw error;
      setDone(true);
      toast.success("Proof sent to admin");
    } catch (e: any) {
      toast.error(e?.message || "Upload failed, please try again");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Upload payment proof</DialogTitle>
          <DialogDescription>Send a screenshot of your payment so our team can verify it.</DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin" /></div>
        ) : !sub ? (
          <p className="py-4 text-sm text-muted-foreground">No pending payment found for your account.</p>
        ) : done ? (
          <div className="space-y-3 py-4 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
            <p className="text-sm font-medium">Proof received. We will verify and activate Premium soon.</p>
            <Button className="w-full" onClick={onClose}>Done</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl bg-muted/40 p-3 text-xs space-y-1">
              <p><span className="text-muted-foreground">Plan:</span> {sub.plan_name} · ${Number(sub.amount).toFixed(2)}</p>
              <p className="break-all"><span className="text-muted-foreground">TxID:</span> {sub.transaction_id}</p>
            </div>

            <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={pick} />
            {file && preview ? (
              <div className="flex items-center gap-3 rounded-lg border p-2">
                <img src={preview} alt="Proof" className="h-16 w-16 rounded-md object-cover" />
                <p className="min-w-0 flex-1 truncate text-xs">{file.name}</p>
                <button type="button" onClick={() => setFile(null)} className="rounded-full p-1.5 hover:bg-muted" aria-label="Remove">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => inputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed px-3 py-6 text-sm font-medium text-muted-foreground hover:bg-muted/40">
                <ImagePlus className="h-5 w-5" /> Choose payment screenshot
              </button>
            )}

            <Button className="w-full" disabled={!file || busy} onClick={submit}>
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Send proof to admin
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PaymentProofDialog;
