import { useState } from "react";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Props = { userIds: string[]; title: string; template: string };

export default function AppNotificationBox({ userIds, title: startTitle, template }: Props) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(startTitle);
  const [message, setMessage] = useState(template);
  const [sure, setSure] = useState(false);
  const [sending, setSending] = useState(false);

  const send = async () => {
    // second tap confirms
    if (!sure) return setSure(true);
    setSending(true);
    const { data, error } = await (supabase as any).rpc("admin_send_notification", {
      p_user_ids: userIds, p_title: title, p_message: message,
    });
    setSending(false);
    setSure(false);
    if (error) return toast.error("Notification could not be sent");
    toast.success(`Notification sent to ${data} user(s)`);
    setOpen(false);
  };

  return (
    <div className="space-y-2">
      <Button size="sm" variant="outline" onClick={() => { setOpen(!open); setSure(false); }}>
        <Bell className="mr-2 h-4 w-4" /> App notification ({userIds.length})
      </Button>
      {open && (
        <div className="space-y-2 rounded-xl border bg-card p-3">
          <Input aria-label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Textarea aria-label="Message" rows={8} value={message} onChange={(e) => setMessage(e.target.value)} />
          <Button className="w-full" disabled={sending || !title.trim() || !message.trim()} onClick={send}>
            {sending ? "Sending…" : sure ? `Tap again to send to ${userIds.length}` : "Send notification"}
          </Button>
        </div>
      )}
    </div>
  );
}
